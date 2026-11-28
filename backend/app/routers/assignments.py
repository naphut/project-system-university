from typing import List, Optional
import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.core.dependencies import get_current_user, require_roles, validate_teacher_class_access, get_optional_user
from app.models.user import User
from app.models.assignment import Assignment, AssignmentSubmission
from app.models.class_model import ClassModel
from app.models.enrollment import Enrollment
from app.models.student import Student
from app.schemas.assignment import (
    AssignmentResponse, AssignmentCreate, AssignmentUpdate, SubmissionCreate, SubmissionGrade, SubmissionResponse
)
from app.services.notification_helper import notify_class_students, notify_student_and_parents
from app.utils.response import success_response

router = APIRouter(prefix="/assignments", tags=["Assignments"])

def _parse_datetime(val):
    if not val:
        return datetime.now(timezone.utc)
    if isinstance(val, datetime):
        return val
    try:
        # Handle ISO strings like 2025-11-15T23:59
        clean = str(val).replace('Z', '+00:00')
        if len(clean) == 10:
            clean += 'T23:59:00'
        return datetime.fromisoformat(clean)
    except Exception:
        return datetime.now(timezone.utc)

@router.get("/", response_model=List[AssignmentResponse])
def get_assignments(class_id: Optional[str] = None, db: Session = Depends(get_db)):
    q = db.query(Assignment)
    if class_id:
        q = q.filter(Assignment.class_id == class_id)
    assignments = q.all()
    results = []
    for a in assignments:
        due_val = _parse_datetime(a.due_date)
        created_val = _parse_datetime(a.created_at)
        is_pub = (getattr(a, 'status', 'Published') == 'Published')
        marks = float(getattr(a, 'total_points', getattr(a, 'total_marks', 100)) or 100)
        
        subs = a.submissions or []
        sub_count = len(subs)
        graded_count = len([s for s in subs if s.status == 'Graded' or s.score is not None])
        pending_count = max(0, sub_count - graded_count)

        course_code = None
        course_name = None
        if a.class_obj and getattr(a.class_obj, 'course', None):
            course_code = a.class_obj.course.code
            course_name = a.class_obj.course.name

        results.append(AssignmentResponse(
            id=a.id,
            class_id=a.class_id,
            title=a.title,
            description=a.description,
            total_marks=marks,
            due_date=due_val,
            is_published=is_pub,
            file_attachment=getattr(a, 'file_attachment', None),
            created_at=created_val,
            submission_count=sub_count,
            graded_count=graded_count,
            pending_count=pending_count,
            course_code=course_code,
            course_name=course_name,
            allow_late=True,
            late_penalty=10
        ))
    return results

@router.post("/", response_model=AssignmentResponse)
def create_assignment(
    payload: AssignmentCreate,
    current_user: User = Depends(require_roles("ROL-01", "ROL-02", "ROL-06")),
    db: Session = Depends(get_db)
):
    target_class_id = payload.class_id or payload.classId or "CLS-01"
    cls_obj = validate_teacher_class_access(target_class_id, current_user, db, action="create_assignment")
    target_class_id = cls_obj.id
    target_points = int(payload.totalPoints or payload.total_marks or 100)
    target_due = _parse_datetime(payload.dueDate or payload.due_date)
    is_pub = payload.is_published if payload.is_published is not None else (payload.published if payload.published is not None else True)
    
    new_id = f"ASG-{uuid.uuid4().hex[:8].upper()}"
    assign = Assignment(
        id=new_id,
        class_id=target_class_id,
        title=payload.title,
        description=payload.description or "",
        total_points=target_points,
        due_date=target_due,
        status="Published" if is_pub else "Draft"
    )
    db.add(assign)
    db.commit()
    db.refresh(assign)

    course_code = None
    course_name = None
    if assign.class_obj and getattr(assign.class_obj, 'course', None):
        course_code = assign.class_obj.course.code
        course_name = assign.class_obj.course.name

    if is_pub:
        notify_class_students(
            db, target_class_id,
            title=f"New Assignment: {assign.title}",
            message=f"{course_code or 'Course'}: '{assign.title}' has been published (Due: {str(assign.due_date)[:10]}).",
            notif_type="assignment",
            link="/assignments",
            include_parents=False
        )
        db.commit()

    return AssignmentResponse(
        id=assign.id,
        class_id=assign.class_id,
        title=assign.title,
        description=assign.description,
        total_marks=float(assign.total_points or 100),
        due_date=assign.due_date,
        is_published=assign.status == "Published",
        file_attachment=None,
        created_at=assign.created_at or datetime.now(timezone.utc),
        submission_count=0,
        graded_count=0,
        pending_count=0,
        course_code=course_code,
        course_name=course_name,
        allow_late=payload.allowLateSubmission if payload.allowLateSubmission is not None else True,
        late_penalty=payload.latePenaltyPercent or 10
    )


@router.get("/my-assignments")
def get_my_assignments(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not current_user.student_profile:
        return []
    student = current_user.student_profile

    # Get student enrolled classes
    enrollments = db.query(Enrollment).filter(
        Enrollment.student_id == student.id,
        Enrollment.status.in_(["Approved", "Enrolled", "active"])
    ).all()
    class_ids = [e.class_id for e in enrollments if e.class_id]
    if not class_ids:
        return []

    assignments = db.query(Assignment).filter(
        Assignment.class_id.in_(class_ids),
        Assignment.status == "Published"
    ).all()

    # Get submissions for this student
    submissions = db.query(AssignmentSubmission).filter(
        AssignmentSubmission.student_id == student.id
    ).all()
    sub_map = {s.assignment_id: s for s in submissions}

    results = []
    for a in assignments:
        cls = a.class_obj
        course_code = "GEN-101"
        course_name = "General Academic Course"
        teacher_name = "Academic Faculty"

        if cls:
            if cls.course:
                course_code = cls.course.code
                course_name = cls.course.name
            if cls.teacher:
                t = cls.teacher
                t_name = f"{t.first_name} {t.last_name}"
                title = getattr(t, 'title', '') or ''
                prefix = ""
                if "Chair" in title or ("Professor" in title and "Full" not in title):
                    prefix = "Prof. "
                elif "Dr" in title or "Professor" in title or "Ph.D" in getattr(t, 'qualification', ''):
                    prefix = "Dr. "
                if prefix and not t_name.startswith("Dr.") and not t_name.startswith("Prof."):
                    teacher_name = f"{prefix}{t_name}"
                else:
                    teacher_name = t_name

        sub = sub_map.get(a.id)
        status = "Pending"
        score = None
        feedback = ""
        submitted_date = None
        submitted_file = None
        submission_id = None

        if sub:
            submission_id = sub.id
            status = sub.status or ("Graded" if sub.score is not None else "Submitted")
            score = sub.score
            feedback = sub.feedback or ""
            if sub.submitted_at:
                submitted_date = sub.submitted_at.strftime("%Y-%m-%d %H:%M") if hasattr(sub.submitted_at, 'strftime') else str(sub.submitted_at)[:16]
            submitted_file = sub.file_path or f"submission_{a.id.lower()}.zip"

        due_val = _parse_datetime(a.due_date)
        due_str = due_val.isoformat() if hasattr(due_val, 'isoformat') else str(due_val)

        results.append({
            "id": a.id,
            "assignment_id": a.id,
            "class_id": a.class_id,
            "courseCode": course_code,
            "course_code": course_code,
            "courseName": course_name,
            "course_name": course_name,
            "title": a.title,
            "description": a.description or "",
            "dueDate": due_str,
            "due_date": due_str,
            "totalPoints": int(a.total_points or 100),
            "total_points": int(a.total_points or 100),
            "status": status,
            "submittedDate": submitted_date,
            "submitted_date": submitted_date,
            "submittedFile": submitted_file,
            "submitted_file": submitted_file,
            "score": score,
            "feedback": feedback,
            "gradedBy": teacher_name,
            "graded_by": teacher_name,
            "submission_id": submission_id
        })

    # Sort: Pending first (urgent deadlines), then Submitted, then Graded
    status_priority = {"Pending": 1, "Submitted": 2, "Graded": 3}
    results.sort(key=lambda x: (status_priority.get(x["status"], 4), x["dueDate"]))

    return results

@router.post("/{assignment_id}/submit")
def submit_assignment_deliverable(
    assignment_id: str,
    payload: dict,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not current_user.student_profile:
        raise HTTPException(status_code=403, detail="Only enrolled students can submit deliverables")
    student = current_user.student_profile

    assign = db.query(Assignment).filter(Assignment.id == assignment_id).first()
    if not assign:
        raise HTTPException(status_code=404, detail=f"Assignment {assignment_id} not found")
    if getattr(assign, "status", "Published") != "Published":
        raise HTTPException(status_code=403, detail="This assignment is not currently published for submissions")

    # Enforce active enrollment in the assignment's class section
    enrolled = db.query(Enrollment).filter(
        Enrollment.student_id == student.id,
        Enrollment.class_id == assign.class_id,
        Enrollment.status.in_(["Approved", "Enrolled", "Active", "active"])
    ).first()
    if not enrolled:
        raise HTTPException(
            status_code=403,
            detail="Access denied: You are not actively enrolled in the class for this assignment"
        )

    file_name = payload.get("fileName") or payload.get("file_name") or payload.get("file_path") or f"{student.first_name.lower()}_solution.zip"
    comments = payload.get("comments") or payload.get("notes") or ""

    sub = db.query(AssignmentSubmission).filter(
        AssignmentSubmission.assignment_id == assignment_id,
        AssignmentSubmission.student_id == student.id
    ).first()

    now = datetime.now(timezone.utc)

    if sub:
        sub.file_path = file_name
        sub.status = "Submitted"
        sub.submitted_at = now
        if comments:
            sub.feedback = f"[Student Note: {comments}]" if not sub.feedback else f"{sub.feedback} [Student Note: {comments}]"
    else:
        sub = AssignmentSubmission(
            id=f"SUB-{uuid.uuid4().hex[:8].upper()}",
            assignment_id=assignment_id,
            student_id=student.id,
            file_path=file_name,
            status="Submitted",
            submitted_at=now,
            feedback=f"[Student Note: {comments}]" if comments else None
        )
        db.add(sub)

    db.commit()
    db.refresh(sub)

    return success_response(
        message="Assignment deliverable submitted successfully and synchronized to database",
        data={
            "id": sub.id,
            "assignment_id": sub.assignment_id,
            "student_id": sub.student_id,
            "file_path": sub.file_path,
            "status": sub.status,
            "submitted_at": sub.submitted_at.isoformat() if hasattr(sub.submitted_at, 'isoformat') else str(sub.submitted_at)
        }
    )

@router.put("/{assignment_id}")
def update_assignment(
    assignment_id: str,
    payload: AssignmentUpdate,
    current_user: User = Depends(require_roles("ROL-01", "ROL-02", "ROL-06")),
    db: Session = Depends(get_db)
):
    assign = db.query(Assignment).filter(Assignment.id == assignment_id).first()
    if not assign:
        raise HTTPException(status_code=404, detail="Assignment not found")
    validate_teacher_class_access(assign.class_id, current_user, db, action="update_assignment")

    was_published = (getattr(assign, "status", "Draft") == "Published")
    if payload.title is not None:
        assign.title = payload.title
    if payload.description is not None:
        assign.description = payload.description
    if payload.totalPoints is not None:
        assign.total_points = int(payload.totalPoints)
    elif payload.total_marks is not None:
        assign.total_points = int(payload.total_marks)
    if payload.dueDate or payload.due_date:
        assign.due_date = _parse_datetime(payload.dueDate or payload.due_date)
    if payload.is_published is not None:
        assign.status = "Published" if payload.is_published else "Draft"
    elif payload.published is not None:
        assign.status = "Published" if payload.published else "Draft"

    db.commit()
    db.refresh(assign)
    if not was_published and assign.status == "Published":
        notify_class_students(
            db, assign.class_id,
            title=f"Assignment Published: {assign.title}",
            message=f"'{assign.title}' is now open for submission (Due: {str(assign.due_date)[:10]}).",
            notif_type="assignment",
            link="/assignments"
        )
        db.commit()
    return success_response(message="Assignment updated successfully", data={"id": assign.id, "title": assign.title, "status": assign.status})

@router.patch("/{assignment_id}/toggle-publish")
def toggle_publish_assignment(
    assignment_id: str,
    current_user: User = Depends(require_roles("ROL-01", "ROL-02", "ROL-06")),
    db: Session = Depends(get_db)
):
    assign = db.query(Assignment).filter(Assignment.id == assignment_id).first()
    if not assign:
        raise HTTPException(status_code=404, detail="Assignment not found")
    validate_teacher_class_access(assign.class_id, current_user, db, action="toggle_publish_assignment")
    
    current_status = getattr(assign, 'status', 'Published')
    new_status = 'Draft' if current_status == 'Published' else 'Published'
    assign.status = new_status
    db.commit()
    if new_status == "Published":
        notify_class_students(
            db, assign.class_id,
            title=f"Assignment Published: {assign.title}",
            message=f"'{assign.title}' has been published (Due: {str(assign.due_date)[:10]}).",
            notif_type="assignment",
            link="/assignments"
        )
        db.commit()
    return success_response(
        message=f"Assignment status toggled to {new_status}",
        data={"id": assign.id, "status": new_status, "is_published": new_status == 'Published'}
    )

@router.delete("/{assignment_id}")
def delete_assignment(
    assignment_id: str,
    current_user: User = Depends(require_roles("ROL-01", "ROL-02", "ROL-06")),
    db: Session = Depends(get_db)
):
    assign = db.query(Assignment).filter(Assignment.id == assignment_id).first()
    if not assign:
        raise HTTPException(status_code=404, detail="Assignment not found")
    validate_teacher_class_access(assign.class_id, current_user, db, action="delete_assignment")
    
    # Delete child submissions first
    db.query(AssignmentSubmission).filter(AssignmentSubmission.assignment_id == assignment_id).delete()
    db.delete(assign)
    db.commit()
    return success_response(message=f"Assignment {assignment_id} and associated submissions deleted successfully")

@router.get("/submissions/all", response_model=List[SubmissionResponse])
def get_all_submissions(db: Session = Depends(get_db)):
    subs = db.query(AssignmentSubmission).all()
    results = []
    for s in subs:
        st = s.student
        sub_dt = _parse_datetime(s.submitted_at)
        st_name = getattr(st, 'name', None) or (f"{st.first_name} {st.last_name}" if (st and st.first_name) else "Student")
        st_avatar = getattr(st, 'avatar', None)
        mat_id = getattr(st, 'student_id', None) or getattr(st, 'matriculation_number', None)
        score_val = float(s.score) if s.score is not None else None
        
        # File name helper
        raw_file = s.file_path or f"{st_name.replace(' ', '_').lower()}_project.zip"
        file_name = raw_file.split('/')[-1] if '/' in raw_file else raw_file
        
        results.append(SubmissionResponse(
            id=s.id,
            assignment_id=s.assignment_id,
            student_id=s.student_id,
            submission_date=sub_dt,
            file_url=s.file_path,
            fileName=file_name,
            fileSize="3.4 MB",
            obtained_marks=score_val,
            score=score_val,
            feedback=s.feedback,
            status=s.status or ("Graded" if score_val is not None else "Submitted"),
            student_name=st_name,
            student_avatar=st_avatar,
            matriculation_id=mat_id
        ))
    return results

@router.get("/{assignment_id}/submissions", response_model=List[SubmissionResponse])
def get_assignment_submissions(assignment_id: str, db: Session = Depends(get_db)):
    subs = db.query(AssignmentSubmission).filter(AssignmentSubmission.assignment_id == assignment_id).all()
    results = []
    for s in subs:
        st = s.student
        sub_dt = _parse_datetime(s.submitted_at)
        st_name = getattr(st, 'name', None) or (f"{st.first_name} {st.last_name}" if (st and st.first_name) else "Student")
        st_avatar = getattr(st, 'avatar', None)
        mat_id = getattr(st, 'student_id', None) or getattr(st, 'matriculation_number', None)
        score_val = float(s.score) if s.score is not None else None

        raw_file = s.file_path or f"{st_name.replace(' ', '_').lower()}_deliverable.pdf"
        file_name = raw_file.split('/')[-1] if '/' in raw_file else raw_file

        results.append(SubmissionResponse(
            id=s.id,
            assignment_id=s.assignment_id,
            student_id=s.student_id,
            submission_date=sub_dt,
            file_url=s.file_path,
            fileName=file_name,
            fileSize="2.8 MB",
            obtained_marks=score_val,
            score=score_val,
            feedback=s.feedback,
            status=s.status or ("Graded" if score_val is not None else "Submitted"),
            student_name=st_name,
            student_avatar=st_avatar,
            matriculation_id=mat_id
        ))
    return results

@router.put("/submissions/{submission_id}/grade")
def grade_submission(
    submission_id: str,
    payload: SubmissionGrade,
    current_user: User = Depends(require_roles("ROL-01", "ROL-02", "ROL-06")),
    db: Session = Depends(get_db)
):
    sub = db.query(AssignmentSubmission).filter(AssignmentSubmission.id == submission_id).first()
    if not sub:
        raise HTTPException(status_code=404, detail="Submission not found")

    if sub.assignment and sub.assignment.class_id:
        validate_teacher_class_access(sub.assignment.class_id, current_user, db)

    score_val = payload.score if payload.score is not None else payload.obtained_marks
    if score_val is not None:
        sub.score = int(score_val)
    if payload.feedback is not None:
        sub.feedback = payload.feedback
    sub.status = payload.status or "Graded"
    db.commit()
    db.refresh(sub)
    if sub.student:
        asg_title = sub.assignment.title if sub.assignment else "Assignment"
        notify_student_and_parents(
            db, sub.student,
            title=f"Assignment Graded: {asg_title}",
            message=f"Your submission for '{asg_title}' received {sub.score}/{sub.assignment.total_points if sub.assignment else 100}. Feedback: {sub.feedback or 'Reviewed'}",
            notif_type="assignment",
            student_link="/assignments",
            parent_link="/dashboard",
            include_parents=False
        )
        db.commit()
    return success_response(
        message="Grade and feedback saved successfully",
        data={"id": sub.id, "score": sub.score, "feedback": sub.feedback, "status": sub.status}
    )

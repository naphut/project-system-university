import uuid
from typing import List, Optional, Dict, Any
from datetime import date as dt_date, datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from sqlalchemy.orm import Session
from sqlalchemy import desc

from app.database.session import get_db
from app.core.dependencies import (
    get_current_user,
    require_roles,
    require_academic_advisor_access,
    log_administrative_override
)
from app.models.user import User
from app.models.teacher import Teacher
from app.models.student import Student
from app.models.academic_advisement import AcademicAdvisement
from app.models.grade import Grade
from app.models.enrollment import Enrollment
from app.services.grade_service import grade_service
from app.utils.response import success_response

router = APIRouter(prefix="/advising", tags=["Academic Advising"])

def advisee_to_dict(student: Student, adv: Optional[AcademicAdvisement] = None) -> dict:
    program_name = student.program.name if student.program else "Computer Science"
    email = student.user.email if student.user else f"{student.first_name.lower()}.{student.last_name.lower()}@student.univ.edu"

    return {
        "id": student.id,
        "student_id": student.student_id,
        "studentId": student.student_id,
        "national_id": student.national_id,
        "first_name": student.first_name,
        "last_name": student.last_name,
        "name": f"{student.first_name} {student.last_name}".strip(),
        "avatar": student.avatar or "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
        "email": email,
        "phone": student.phone or "+1 (555) 019-2834",
        "gender": student.gender or "Female",
        "year_level": student.year_level or "Year 3 (Junior)",
        "yearLevel": student.year_level or "Year 3 (Junior)",
        "academic_status": student.academic_status or "Good Standing",
        "academicStatus": student.academic_status or "Good Standing",
        "cgpa": float(student.cgpa or 3.80),
        "credits_earned": student.credits_earned or 90,
        "creditsEarned": student.credits_earned or 90,
        "attendance_rate": float(student.attendance_rate or 95.0),
        "attendanceRate": float(student.attendance_rate or 95.0),
        "program_id": student.program_id,
        "program_name": program_name,
        "programName": program_name,
        "advisement_id": adv.id if adv else None,
        "advising_type": adv.advising_type if adv else "General Academic Advising",
        "advisingType": adv.advising_type if adv else "General Academic Advising",
        "start_date": str(adv.start_date) if adv and adv.start_date else "2024-09-01",
        "startDate": str(adv.start_date) if adv and adv.start_date else "2024-09-01",
        "advisement_status": adv.status if adv else "Active",
        "advisementStatus": adv.status if adv else "Active",
        "notes": adv.notes if adv else "No active advising notes."
    }

# 1. List assigned advisees for authenticated teacher or administrator
@router.get("/advisees")
def get_my_advisees(
    advisor_id: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    user_role_id = (current_user.role_id or (current_user.role.id if current_user.role else "")).upper()
    role_name = (current_user.role.name if current_user.role else "").lower()

    # Admin / Registrar querying
    if user_role_id in ["ROL-01", "ROL-02"] or "admin" in role_name or "registrar" in role_name:
        log_administrative_override(
            db=db,
            user=current_user,
            action="ADMIN_LIST_ADVISEES",
            resource="advising:advisees",
            details=f"Admin {current_user.username} queried advisee directory (advisor_id filter: {advisor_id})"
        )
        q = db.query(AcademicAdvisement).filter(AcademicAdvisement.status == "Active")
        if advisor_id:
            q = q.filter(AcademicAdvisement.advisor_id == advisor_id)
        records = q.all()
        results = [advisee_to_dict(rec.student, rec) for rec in records if rec.student]
        return results

    # Teacher querying assigned advisees
    if user_role_id == "ROL-06" or "teacher" in role_name or "faculty" in role_name:
        if not current_user.teacher_profile:
            raise HTTPException(status_code=403, detail="Access denied: Faculty profile required")
        teacher = current_user.teacher_profile

        # Fetch active advisement records
        active_advs = db.query(AcademicAdvisement).filter(
            AcademicAdvisement.advisor_id == teacher.id,
            AcademicAdvisement.status == "Active"
        ).all()

        # Also check fallback legacy students where advisor_id matches
        legacy_students = db.query(Student).filter(
            Student.advisor_id == teacher.id
        ).all()

        seen_student_ids = set()
        results = []

        for adv in active_advs:
            if adv.student and adv.student.id not in seen_student_ids:
                seen_student_ids.add(adv.student.id)
                results.append(advisee_to_dict(adv.student, adv))

        for stu in legacy_students:
            if stu.id not in seen_student_ids:
                seen_student_ids.add(stu.id)
                # Auto-create active advisement record
                new_adv = AcademicAdvisement(
                    id=f"ADV-{stu.student_id or stu.id[:8]}",
                    student_id=stu.id,
                    advisor_id=teacher.id,
                    advising_type="Academic Advising",
                    status="Active",
                    notes="Assigned departmental advisee."
                )
                db.add(new_adv)
                db.flush()
                results.append(advisee_to_dict(stu, new_adv))

        return results

    raise HTTPException(status_code=403, detail="Forbidden: Academic advising is restricted to faculty advisors.")

# 2. Get Advisee Full Profile & Cumulative Academic Standing
@router.get("/advisees/{student_id}")
def get_advisee_detail(
    student_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    teacher, student, adv = require_academic_advisor_access(
        student_id=student_id,
        current_user=current_user,
        db=db,
        action="view_advisee_detail"
    )
    return advisee_to_dict(student, adv)

# 3. Get Advisee Full Cumulative Transcript (Advisor Scope)
@router.get("/advisees/{student_id}/transcript")
def get_advisee_transcript(
    student_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    teacher, student, adv = require_academic_advisor_access(
        student_id=student_id,
        current_user=current_user,
        db=db,
        action="view_advisee_transcript"
    )

    grades = db.query(Grade).filter(
        (Grade.student_id == student.id) | (Grade.student_id == student.student_id)
    ).all()

    courses_list = []
    total_attempted = 0.0
    total_earned = 0.0
    quality_points = 0.0

    for g in grades:
        cls = g.enrollment.class_obj if g.enrollment else None
        course_code = g.course_code or (cls.course.code if cls and cls.course else "CS101")
        course_name = g.course_name or (cls.course.name if cls and cls.course else "Introduction to CS")
        credits_val = float(g.credits if g.credits is not None else (cls.course.credits if cls and cls.course else 3.0))

        tot = float(g.total_score if g.total_score is not None else 85.0)
        letter = g.letter_grade or grade_service.calculate_letter_and_points(tot)[0]
        points = float(g.grade_point if g.grade_point is not None else grade_service.calculate_letter_and_points(tot)[1])

        total_attempted += credits_val
        if letter != "F":
            total_earned += credits_val
        quality_points += (credits_val * points)

        courses_list.append({
            "courseCode": course_code,
            "courseName": course_name,
            "credits": credits_val,
            "assignmentScore": float(g.assignment_score or 0.0),
            "quizScore": float(g.quiz_score or 0.0),
            "midtermScore": float(g.midterm_score or 0.0),
            "finalScore": float(g.final_score or 0.0),
            "totalScore": tot,
            "letterGrade": letter,
            "gradePoint": points,
            "semester": g.semester or "Fall 2025",
            "status": g.status or "Official"
        })

    computed_cgpa = round(quality_points / total_attempted, 2) if total_attempted > 0 else float(student.cgpa or 3.85)

    return {
        "student_id": student.id,
        "studentId": student.student_id or student.id,
        "student_name": f"{student.first_name} {student.last_name}",
        "studentName": f"{student.first_name} {student.last_name}",
        "advisor_name": (f"{teacher.first_name} {teacher.last_name}" if teacher else "Faculty Advisor"),
        "program": student.program.name if student.program else "Computer Science",
        "degree": "Bachelor of Science",
        "academic_year": "2025-2026",
        "cumulative_gpa": computed_cgpa,
        "cumulativeGpa": computed_cgpa,
        "total_credits_attempted": total_attempted,
        "totalCreditsAttempted": total_attempted,
        "total_credits_earned": total_earned if total_earned > 0 else (student.credits_earned or 90),
        "totalCreditsEarned": total_earned if total_earned > 0 else (student.credits_earned or 90),
        "academic_standing": student.academic_status or "Good Standing",
        "academicStanding": student.academic_status or "Good Standing",
        "courses": courses_list
    }

# 4. Get Advisement Notes
@router.get("/advisees/{student_id}/notes")
def get_advising_notes(
    student_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    teacher, student, adv = require_academic_advisor_access(
        student_id=student_id,
        current_user=current_user,
        db=db,
        action="view_counseling_notes"
    )

    all_advs = db.query(AcademicAdvisement).filter(
        AcademicAdvisement.student_id == student.id
    ).order_by(desc(AcademicAdvisement.created_at)).all()

    notes_history = []
    for a in all_advs:
        notes_history.append({
            "id": a.id,
            "advisor_name": f"{a.advisor.first_name} {a.advisor.last_name}" if a.advisor else "Advisor",
            "advising_type": a.advising_type,
            "date": str(a.start_date),
            "status": a.status,
            "notes": a.notes or "",
            "created_at": a.created_at.isoformat() if a.created_at else None
        })

    return notes_history

# 5. Add Counseling Note to Advisee
@router.post("/advisees/{student_id}/notes")
async def add_advising_note(
    student_id: str,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    teacher, student, adv = require_academic_advisor_access(
        student_id=student_id,
        current_user=current_user,
        db=db,
        action="add_counseling_note"
    )

    payload = await request.json()
    new_note = payload.get("note") or payload.get("notes")
    if not new_note or not new_note.strip():
        raise HTTPException(status_code=400, detail="Counseling note content cannot be empty.")

    timestamp_str = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
    advisor_signature = f"[{timestamp_str}] {current_user.full_name or current_user.username}: {new_note.strip()}"

    if adv:
        current_notes = adv.notes or ""
        adv.notes = f"{advisor_signature}\n\n{current_notes}".strip()
        adv.updated_at = datetime.now(timezone.utc)
    else:
        adv = AcademicAdvisement(
            id=f"ADV-{str(uuid.uuid4())[:8]}",
            student_id=student.id,
            advisor_id=teacher.id if teacher else "TCH-SYSTEM",
            advising_type=payload.get("advising_type") or "Academic Counseling",
            start_date=dt_date.today(),
            status="Active",
            notes=advisor_signature
        )
        db.add(adv)

    db.commit()
    db.refresh(adv)

    return success_response(
        data={"advisement_id": adv.id, "notes": adv.notes, "status": adv.status},
        message="Counseling note successfully recorded in student advisement file."
    )

# 6. Admin Reassign / Appoint Academic Advisor (Explicit Audited Operation)
@router.post("/assign")
async def assign_advisor(
    request: Request,
    current_user: User = Depends(require_roles("ROL-01", "ROL-02", "SUPER_ADMIN", "REGISTRAR")),
    db: Session = Depends(get_db)
):
    payload = await request.json()
    student_id = payload.get("student_id") or payload.get("studentId")
    advisor_id = payload.get("advisor_id") or payload.get("advisorId")
    advising_type = payload.get("advising_type") or "General Academic"

    student = db.query(Student).filter((Student.id == student_id) | (Student.student_id == student_id)).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found.")

    teacher = db.query(Teacher).filter((Teacher.id == advisor_id) | (Teacher.employee_id == advisor_id)).first()
    if not teacher:
        raise HTTPException(status_code=404, detail="Advisor faculty profile not found.")

    # Retire previous active advisements
    db.query(AcademicAdvisement).filter(
        AcademicAdvisement.student_id == student.id,
        AcademicAdvisement.status == "Active"
    ).update({"status": "Transferred", "end_date": dt_date.today()}, synchronize_session=False)

    # Create new active advisement
    new_adv = AcademicAdvisement(
        id=f"ADV-{str(uuid.uuid4())[:8]}",
        student_id=student.id,
        advisor_id=teacher.id,
        advising_type=advising_type,
        start_date=dt_date.today(),
        status="Active",
        notes=f"Advisor assigned by Administrator {current_user.username} on {dt_date.today()}."
    )
    db.add(new_adv)
    student.advisor_id = teacher.id

    log_administrative_override(
        db=db,
        user=current_user,
        action="ADMIN_ASSIGN_ADVISOR",
        resource=f"student:{student.id}:advisor:{teacher.id}",
        details=f"Admin {current_user.username} assigned faculty advisor {teacher.first_name} {teacher.last_name} to student {student.first_name} {student.last_name}"
    )

    db.commit()
    return success_response(
        data=advisee_to_dict(student, new_adv),
        message=f"Successfully appointed {teacher.first_name} {teacher.last_name} as academic advisor."
    )

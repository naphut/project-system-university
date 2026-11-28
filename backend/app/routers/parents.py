from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.core.dependencies import get_current_user, require_roles, validate_parent_child_access
from app.models.user import User
from app.models.parent import Parent
from app.models.student import Student
from app.models.attendance import Attendance
from app.models.assignment import Assignment, AssignmentSubmission
from app.models.enrollment import Enrollment
from app.services.student_service import student_service
from app.services.enrollment_service import enrollment_service
from app.services.attendance_service import attendance_service
from app.repositories.grade_repository import grade_repo
from app.repositories.payment_repository import payment_repo

router = APIRouter(prefix="/parents", tags=["Parent Portal"])

@router.get("/profile/me")
def get_parent_profile(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not current_user.parent_profile:
        raise HTTPException(status_code=404, detail="Parent profile not found")
    p = current_user.parent_profile
    return {
        "id": p.id,
        "name": p.name,
        "primary_contact": p.primary_contact,
        "relation": p.relation,
        "email": current_user.email,
        "phone": p.phone,
        "occupation": p.occupation,
        "address": p.address
    }

@router.get("/children")
def get_my_children(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not current_user.parent_profile:
        return []
    children = current_user.parent_profile.students
    results = []
    for c in children:
        prog = c.program
        dept = prog.department if prog else None
        fac = dept.faculty if dept else None
        adv = getattr(c, "advisor", None)
        adv_name = f"{adv.title or 'Prof.'} {adv.first_name} {adv.last_name}".strip() if adv else "Department Academic Advisor"
        adv_email = (adv.user.email if (adv and adv.user) else "academic@beltei.edu.kh")
        adv_office = (adv.office_room if adv else "Faculty Office")
        adv_phone = (adv.phone if adv else "+855 23 999 992")

        dorm_raw = c.dormitory_room or "Phnom Penh Campus Residence"
        if "," in dorm_raw:
            res_part, room_part = [p.strip() for p in dorm_raw.split(",", 1)]
        else:
            res_part, room_part = dorm_raw, "Standard"

        # Real weekly schedule from child's active enrollments
        enrs = db.query(Enrollment).filter(
            Enrollment.student_id == c.id,
            Enrollment.status.in_(["Enrolled", "Approved", "Active"])
        ).all()
        schedule_items = []
        for e in enrs:
            cls = e.class_obj
            if not cls:
                continue
            crs = cls.course
            rm = cls.room
            rm_label = f"{rm.room_number}" if (rm and rm.room_number) else "TBA"
            for s in (cls.schedules or []):
                schedule_items.append({
                    "id": s.id,
                    "day": s.day_of_week,
                    "startTime": s.start_time if isinstance(s.start_time, str) else s.start_time.strftime("%H:%M"),
                    "endTime": s.end_time if isinstance(s.end_time, str) else s.end_time.strftime("%H:%M"),
                    "courseCode": crs.code if crs else "COURSE",
                    "courseName": crs.name if crs else "Course",
                    "room": rm_label,
                    "type": s.session_type or "Lecture",
                    "instructor": f"{cls.teacher.title or 'Prof.'} {cls.teacher.first_name} {cls.teacher.last_name}".strip() if cls.teacher else "Faculty"
                })

        results.append({
            "id": c.id,
            "student_id": c.student_id,
            "first_name": c.first_name,
            "last_name": c.last_name,
            "full_name": f"{c.first_name} {c.last_name}",
            "email": c.user.email if c.user else f"{c.first_name.lower()}.{c.last_name.lower()}@student.beltei.edu.kh",
            "phone": c.phone or "+855 23 999 992",
            "gender": c.gender or "—",
            "dob": str(c.dob) if c.dob else "—",
            "blood_group": c.blood_group or "—",
            "admission_date": str(c.admission_date) if c.admission_date else "—",
            "expected_graduation": c.expected_graduation or "—",
            "program_name": prog.name if prog else "Undergraduate Program",
            "department_name": dept.name if dept else "Academic Department",
            "faculty_name": fac.name if fac else "University Faculty",
            "year_level": c.year_level or "Year 1",
            "academic_status": c.academic_status or "Good Standing",
            "cgpa": float(c.cgpa or 0.0),
            "credits_earned": int(c.credits_earned or 0),
            "total_required_credits": int(prog.total_credits if prog and prog.total_credits else 132),
            "attendance_rate": float(c.attendance_rate or 0.0),
            "avatar": c.avatar,
            "academic_advisor": {
                "name": adv_name,
                "email": adv_email,
                "office": adv_office,
                "phone": adv_phone
            },
            "dormitory": {
                "residence": res_part,
                "room": room_part
            },
            "schedule": schedule_items
        })
    return results

@router.get("/children/{student_id}/courses")
def get_child_courses(
    student_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    child = validate_parent_child_access(student_id, current_user, db)
    return enrollment_service.get_student_courses(db, child.id)

@router.get("/children/{student_id}/grades")
def get_child_grades(
    student_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    child = validate_parent_child_access(student_id, current_user, db)
    grades = grade_repo.get_by_student(db, child.id)
    results = []
    for g in grades:
        if (g.status or "Official").strip().lower() in {"draft", "unpublished", "pending_draft"}:
            continue
        cls = g.enrollment.class_obj if g.enrollment else None
        results.append({
            "id": g.id,
            "course_code": cls.course.code if cls and cls.course else (g.course_code or "CS-301"),
            "course_name": cls.course.name if cls and cls.course else (g.course_name or "Course"),
            "credits": cls.course.credits if cls and cls.course else (g.credits or 3),
            "midterm": g.midterm_score,
            "assignment": g.assignment_score,
            "final": g.final_score,
            "total": g.total_score,
            "grade": g.letter_grade,
            "grade_point": g.grade_point,
            "status": g.status or "Official"
        })
    return results

@router.get("/children/{student_id}/assignments")
def get_child_assignments(
    student_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    child = validate_parent_child_access(student_id, current_user, db)
    enrollments = db.query(Enrollment).filter(
        Enrollment.student_id == child.id,
        Enrollment.status.in_(["Approved", "Enrolled", "Active", "active"])
    ).all()
    class_ids = [e.class_id for e in enrollments if e.class_id]
    if not class_ids:
        return []
    assignments = db.query(Assignment).filter(
        Assignment.class_id.in_(class_ids),
        Assignment.status == "Published"
    ).all()
    subs = db.query(AssignmentSubmission).filter(AssignmentSubmission.student_id == child.id).all()
    sub_map = {s.assignment_id: s for s in subs}
    out = []
    for a in assignments:
        sub = sub_map.get(a.id)
        cls = a.class_obj
        out.append({
            "id": a.id,
            "title": a.title,
            "course_code": cls.course.code if cls and cls.course else "COURSE",
            "course_name": cls.course.name if cls and cls.course else "Course",
            "due_date": a.due_date.isoformat() if hasattr(a.due_date, "isoformat") else str(a.due_date),
            "total_points": int(a.total_points or 100),
            "status": (sub.status or ("Graded" if sub.score is not None else "Submitted")) if sub else "Pending",
            "score": sub.score if sub else None,
            "feedback": sub.feedback if sub else ""
        })
    return out

# --- Admin Guardian / Multi-Child Linking Management ---
@router.get("/")
def list_all_parents(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(["ROL-01", "ROL-02", "SUPER_ADMIN", "REGISTRAR"]))
):
    parents = db.query(Parent).all()
    return [
        {
            "id": p.id,
            "guardian_id": p.guardian_id,
            "user_id": p.user_id,
            "name": p.primary_contact or p.name,
            "email": p.user.email if p.user else None,
            "phone": p.phone,
            "relation": p.relation,
            "children": [
                {"id": c.id, "student_id": c.student_id, "name": f"{c.first_name} {c.last_name}".strip()}
                for c in (p.students or [])
            ]
        }
        for p in parents
    ]

@router.post("/{parent_id}/children/{student_id}")
def link_child_to_parent(
    parent_id: str,
    student_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(["ROL-01", "ROL-02", "SUPER_ADMIN", "REGISTRAR"]))
):
    parent = db.query(Parent).filter((Parent.id == parent_id) | (Parent.guardian_id == parent_id) | (Parent.user_id == parent_id)).first()
    if not parent:
        raise HTTPException(status_code=404, detail=f"Parent '{parent_id}' not found")
    student = db.query(Student).filter((Student.id == student_id) | (Student.student_id == student_id)).first()
    if not student:
        raise HTTPException(status_code=404, detail=f"Student '{student_id}' not found")
    if student not in parent.students:
        parent.students.append(student)
        db.commit()
    return {
        "status": "success",
        "parent_id": parent.id,
        "student_id": student.id,
        "linked_children_count": len(parent.students)
    }

@router.delete("/{parent_id}/children/{student_id}")
def unlink_child_from_parent(
    parent_id: str,
    student_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(["ROL-01", "ROL-02", "SUPER_ADMIN", "REGISTRAR"]))
):
    parent = db.query(Parent).filter((Parent.id == parent_id) | (Parent.guardian_id == parent_id) | (Parent.user_id == parent_id)).first()
    if not parent:
        raise HTTPException(status_code=404, detail=f"Parent '{parent_id}' not found")
    student = db.query(Student).filter((Student.id == student_id) | (Student.student_id == student_id)).first()
    if student and student in parent.students:
        parent.students.remove(student)
        db.commit()
    return {
        "status": "success",
        "parent_id": parent.id,
        "student_id": student_id,
        "linked_children_count": len(parent.students)
    }

@router.get("/children/{student_id}/invoices")
def get_child_invoices(
    student_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    child = validate_parent_child_access(student_id, current_user, db)
    invoices = payment_repo.get_invoices_by_student(db, child.id)
    return [
        {
            "id": inv.id,
            "invoice_number": inv.invoice_number,
            "title": inv.title,
            "term": getattr(inv, "term", None) or "Semester 2 (2025-2026)",
            "subtotal": float(getattr(inv, "subtotal", None) or inv.total_amount or 0.0),
            "discount_amount": float(getattr(inv, "discount_amount", None) or 0.0),
            "scholarship_amount": float(getattr(inv, "scholarship_amount", None) or getattr(inv, "discount_amount", None) or 0.0),
            "total_amount": float(inv.total_amount or 0.0),
            "paid_amount": float(inv.paid_amount or 0.0),
            "balance": round(max(0.0, float(inv.total_amount or 0.0) - float(inv.paid_amount or 0.0)), 2),
            "due_date": str(inv.due_date),
            "issue_date": str(getattr(inv, "issue_date", "") or ""),
            "status": inv.status
        }
        for inv in invoices
    ]

@router.get("/children/{student_id}/payments")
def get_child_payments(
    student_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    from app.models.payment import Payment
    child = validate_parent_child_access(student_id, current_user, db)
    payments = db.query(Payment).filter(Payment.student_id == child.id).order_by(Payment.paid_at.desc()).all()
    return [
        {
            "id": p.id,
            "receipt_no": f"RCP-{p.transaction_id}" if p.transaction_id else p.id,
            "transaction_id": p.transaction_id or p.id,
            "invoice_id": p.invoice_id,
            "invoice_number": p.invoice.invoice_number if getattr(p, "invoice", None) else p.invoice_id,
            "amount": float(p.amount or 0.0),
            "payment_method": p.payment_method or "ABA KHQR",
            "paid_at": p.paid_at.isoformat() if p.paid_at else "",
            "status": p.status or "Completed"
        }
        for p in payments
    ]

@router.get("/children/{student_id}/attendance")
def get_child_attendance(
    student_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    child = validate_parent_child_access(student_id, current_user, db)
    records = db.query(Attendance).filter(Attendance.student_id == child.id).order_by(Attendance.date.desc()).all()
    total = len(records)
    present = sum(1 for r in records if r.status == "Present")
    late = sum(1 for r in records if r.status == "Late")
    absent = sum(1 for r in records if r.status == "Absent")
    excused = sum(1 for r in records if r.status == "Excused")
    rate = round(((present + (late * 0.8) + (excused * 1.0)) / total) * 100, 1) if total > 0 else 100.0
    return {
        "student_id": child.student_id,
        "total_sessions": total,
        "present": present,
        "late": late,
        "absent": absent,
        "excused": excused,
        "overall_rate": rate,
        "records": [
            {
                "id": r.id,
                "date": str(r.date),
                "course_code": r.class_obj.course.code if (r.class_obj and r.class_obj.course) else "Class Session",
                "course_name": r.class_obj.course.name if (r.class_obj and r.class_obj.course) else "",
                "time_slot": r.time_slot,
                "status": r.status,
                "remarks": r.remarks
            }
            for r in records
        ]
    }

from datetime import datetime, timezone
from sqlalchemy.orm import Session
from app.models.graduation import Graduation
from app.models.student import Student

def seed_graduations(db: Session):
    """Seed graduation candidate records idempotently."""
    student = db.query(Student).first()
    if student:
        grad = db.query(Graduation).filter(Graduation.student_id == student.id).first()
        if not grad:
            grad = Graduation(
                student_id=student.id,
                expected_term="Spring 2026",
                credits_required=130.0,
                credits_completed=130.0,
                credits_satisfied=True,
                gpa_minimum=2.00,
                gpa_actual=float(student.cgpa or 3.92),
                gpa_satisfied=True,
                fee_outstanding=0.0,
                fee_satisfied=True,
                library_unreturned_books=0.0,
                library_fines=0.0,
                library_satisfied=True,
                department_approval=True,
                registrar_approval=True,
                status="Cleared",
                attending_ceremony=True,
                honors="Summa Cum Laude"
            )
            db.add(grad)
    db.flush()

from datetime import date
from sqlalchemy.orm import Session
from app.models.student import Student
from app.models.class_model import ClassModel
from app.models.enrollment import Enrollment

def seed_enrollments(db: Session):
    """Seed enrollments for active students idempotently."""
    students = db.query(Student).all()
    classes = db.query(ClassModel).all()

    for s in students:
        for c in classes:
            enr = db.query(Enrollment).filter(
                Enrollment.student_id == s.id,
                Enrollment.class_id == c.id
            ).first()
            if not enr:
                enr = Enrollment(
                    student_id=s.id,
                    class_id=c.id,
                    semester_id=c.semester_id,
                    status="Enrolled"
                )
                db.add(enr)
    db.flush()

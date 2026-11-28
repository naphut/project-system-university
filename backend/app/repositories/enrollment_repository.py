from typing import Optional, List
from sqlalchemy.orm import Session
from app.models.enrollment import Enrollment

class EnrollmentRepository:
    @staticmethod
    def get_by_id(db: Session, enrollment_id: str) -> Optional[Enrollment]:
        return db.query(Enrollment).filter(Enrollment.id == enrollment_id).first()

    @staticmethod
    def get_by_student(db: Session, student_id: str, status: Optional[str] = None) -> List[Enrollment]:
        query = db.query(Enrollment).filter(Enrollment.student_id == student_id)
        if status:
            query = query.filter(Enrollment.status == status)
        return query.all()

    @staticmethod
    def get_by_class(db: Session, class_id: str) -> List[Enrollment]:
        return db.query(Enrollment).filter(Enrollment.class_id == class_id).all()

    @staticmethod
    def is_enrolled(db: Session, student_id: str, class_id: str) -> bool:
        return db.query(Enrollment).filter(
            Enrollment.student_id == student_id,
            Enrollment.class_id == class_id,
            Enrollment.status != "Dropped"
        ).first() is not None

    @staticmethod
    def create(db: Session, enrollment: Enrollment) -> Enrollment:
        db.add(enrollment)
        db.commit()
        db.refresh(enrollment)
        return enrollment

    @staticmethod
    def update(db: Session, enrollment: Enrollment) -> Enrollment:
        db.commit()
        db.refresh(enrollment)
        return enrollment

enrollment_repo = EnrollmentRepository()

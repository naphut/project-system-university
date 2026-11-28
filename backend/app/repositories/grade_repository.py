from typing import Optional, List
from sqlalchemy.orm import Session
from app.models.grade import Grade
from app.models.enrollment import Enrollment

class GradeRepository:
    @staticmethod
    def get_by_id(db: Session, grade_id: str) -> Optional[Grade]:
        return db.query(Grade).filter(Grade.id == grade_id).first()

    @staticmethod
    def get_by_student(db: Session, student_id: str) -> List[Grade]:
        return db.query(Grade).filter(Grade.student_id == student_id).all()

    @staticmethod
    def get_by_enrollment(db: Session, enrollment_id: str) -> Optional[Grade]:
        return db.query(Grade).filter(Grade.enrollment_id == enrollment_id).first()

    @staticmethod
    def get_by_class(db: Session, class_id: str) -> List[Grade]:
        return db.query(Grade).join(Enrollment).filter(Enrollment.class_id == class_id).all()

    @staticmethod
    def save(db: Session, grade: Grade) -> Grade:
        db.add(grade)
        db.commit()
        db.refresh(grade)
        return grade

    @staticmethod
    def update(db: Session, grade: Grade) -> Grade:
        db.commit()
        db.refresh(grade)
        return grade

grade_repo = GradeRepository()

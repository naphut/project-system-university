from typing import Optional, List
from sqlalchemy.orm import Session
from app.models.student import Student

class StudentRepository:
    @staticmethod
    def get_by_id(db: Session, student_id: str) -> Optional[Student]:
        return db.query(Student).filter(Student.id == student_id).first()

    @staticmethod
    def get_by_user_id(db: Session, user_id: str) -> Optional[Student]:
        return db.query(Student).filter(Student.user_id == user_id).first()

    @staticmethod
    def get_by_student_number(db: Session, student_number: str) -> Optional[Student]:
        return db.query(Student).filter(Student.student_id == student_number).first()

    @staticmethod
    def get_all(db: Session, skip: int = 0, limit: int = 50, program_id: Optional[str] = None, search: Optional[str] = None) -> List[Student]:
        query = db.query(Student)
        if program_id:
            query = query.filter(Student.program_id == program_id)
        if search:
            query = query.filter(
                (Student.first_name.ilike(f"%{search}%")) |
                (Student.last_name.ilike(f"%{search}%")) |
                (Student.student_id.ilike(f"%{search}%"))
            )
        return query.offset(skip).limit(limit).all()

    @staticmethod
    def create(db: Session, student: Student) -> Student:
        db.add(student)
        db.commit()
        db.refresh(student)
        return student

    @staticmethod
    def update(db: Session, student: Student) -> Student:
        db.commit()
        db.refresh(student)
        return student

student_repo = StudentRepository()

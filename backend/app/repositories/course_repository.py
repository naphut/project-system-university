from typing import Optional, List
from sqlalchemy.orm import Session
from app.models.course import Course

class CourseRepository:
    @staticmethod
    def get_by_id(db: Session, course_id: str) -> Optional[Course]:
        return db.query(Course).filter(Course.id == course_id).first()

    @staticmethod
    def get_by_code(db: Session, code: str) -> Optional[Course]:
        return db.query(Course).filter(Course.code == code).first()

    @staticmethod
    def get_all(db: Session, skip: int = 0, limit: int = 50, department_id: Optional[str] = None, search: Optional[str] = None) -> List[Course]:
        query = db.query(Course)
        if department_id:
            query = query.filter(Course.department_id == department_id)
        if search:
            query = query.filter(
                (Course.code.ilike(f"%{search}%")) |
                (Course.name.ilike(f"%{search}%"))
            )
        return query.offset(skip).limit(limit).all()

    @staticmethod
    def create(db: Session, course: Course) -> Course:
        db.add(course)
        db.commit()
        db.refresh(course)
        return course

    @staticmethod
    def update(db: Session, course: Course) -> Course:
        db.commit()
        db.refresh(course)
        return course

    @staticmethod
    def delete(db: Session, course: Course) -> None:
        db.delete(course)
        db.commit()

course_repo = CourseRepository()

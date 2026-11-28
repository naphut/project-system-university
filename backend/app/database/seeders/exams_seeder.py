from datetime import date, timedelta
from sqlalchemy.orm import Session
from app.models.examination import Examination
from app.models.class_model import ClassModel

def seed_exams(db: Session):
    """Seed examinations for active classes idempotently."""
    classes = db.query(ClassModel).all()

    for idx, c in enumerate(classes):
        exam1 = db.query(Examination).filter(
            Examination.class_id == c.id,
            Examination.exam_type == "Midterm"
        ).first()

        c_name = c.course.name if c.course else "Computer Science Core"
        c_code = c.course.code if c.course else "CS101"

        if not exam1:
            exam1 = Examination(
                class_id=c.id,
                title=f"{c_name} Midterm Examination",
                course_code=c_code,
                course_name=c_name,
                exam_type="Midterm",
                exam_date=date(2026, 3, 10) + timedelta(days=idx),
                start_time="09:00",
                end_time="11:00",
                room_name="Auditorium Turing A",
                invigilator="Dr. Alan Turing",
                total_marks=100.0,
                weight_percentage=40,
                status="Scheduled"
            )
            db.add(exam1)

        exam2 = db.query(Examination).filter(
            Examination.class_id == c.id,
            Examination.exam_type == "Final"
        ).first()

        if not exam2:
            exam2 = Examination(
                class_id=c.id,
                title=f"{c_name} Comprehensive Final Examination",
                course_code=c_code,
                course_name=c_name,
                exam_type="Final",
                exam_date=date(2026, 5, 15) + timedelta(days=idx),
                start_time="14:00",
                end_time="17:00",
                room_name="Auditorium Turing A",
                invigilator="Dr. Alan Turing",
                total_marks=100.0,
                weight_percentage=60,
                status="Scheduled"
            )
            db.add(exam2)
    db.flush()

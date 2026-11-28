from sqlalchemy.orm import Session
from app.models.grade import Grade
from app.models.enrollment import Enrollment
from app.models.student import Student
from app.services.grade_service import grade_service
from app.services.gpa_service import gpa_service

def seed_grades(db: Session):
    """Seed grades for active enrollments and recalculate GPA idempotently."""
    enrollments = db.query(Enrollment).all()

    for idx, enr in enumerate(enrollments):
        grd = db.query(Grade).filter(Grade.enrollment_id == enr.id).first()

        mid_score = 92.0 if idx % 2 == 0 else 88.0
        final_score = 95.0 if idx % 2 == 0 else 90.0
        total = grade_service.calculate_total(midterm=mid_score, final=final_score)
        letter, pts = grade_service.calculate_letter_and_points(total)

        c_code = enr.class_obj.course.code if (enr.class_obj and enr.class_obj.course) else "CS101"
        c_name = enr.class_obj.course.name if (enr.class_obj and enr.class_obj.course) else "Computer Science Core"

        if not grd:
            grd = Grade(
                student_id=enr.student_id,
                enrollment_id=enr.id,
                course_code=c_code,
                course_name=c_name,
                semester="Spring 2026",
                credits=3.0,
                midterm_score=mid_score,
                final_score=final_score,
                total_score=total,
                letter_grade=letter,
                grade_point=pts,
                status="Official"
            )
            db.add(grd)
        else:
            grd.midterm_score = mid_score
            grd.final_score = final_score
            grd.total_score = total
            grd.letter_grade = letter
            grd.grade_point = pts
            grd.status = "Official"

    db.flush()

    # Recalculate GPA for all enrolled students
    student_ids = {e.student_id for e in enrollments}
    for sid in student_ids:
        gpa_service.recalculate_student_gpa(db, sid)

    # Preserve Sophia Chen's accredited Year 3 junior cumulative standing
    sophia = db.query(Student).filter((Student.student_id == "STU-2026-00001") | (Student.student_id == "6501002")).first()
    if sophia:
        sophia.cgpa = 3.92
        sophia.credits_earned = 98
        sophia.academic_status = "Dean's Honor List (Good Standing)"
    db.flush()

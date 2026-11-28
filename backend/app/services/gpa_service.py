from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session
from app.models.student import Student
from app.models.grade import Grade
from app.services.base_service import BaseService

class GPAService(BaseService):
    @staticmethod
    def recalculate_student_gpa(db: Session, student_id: str) -> float:
        student = db.query(Student).filter(
            (Student.id == student_id) | (Student.student_id == student_id)
        ).first()
        if not student:
            return 4.0

        grades = db.query(Grade).filter(
            (Grade.student_id == student.id) | (Grade.student_id == student.student_id)
        ).all()

        if not grades:
            return student.cgpa or 4.0

        total_points = 0.0
        total_attempted_credits = 0.0
        completed_credits = 0

        for g in grades:
            # Determine course credit
            credits = float(g.credits if g.credits is not None else 3.0)
            if g.enrollment and g.enrollment.class_obj and g.enrollment.class_obj.course:
                credits = float(g.enrollment.class_obj.course.credits or credits)

            gp = float(g.grade_point if g.grade_point is not None else 0.0)
            total_points += (gp * credits)
            total_attempted_credits += credits

            # F does not earn credit
            if (g.letter_grade or "").upper() != "F":
                completed_credits += int(credits)

        if total_attempted_credits > 0:
            cgpa = round(total_points / total_attempted_credits, 2)
        else:
            cgpa = 4.0

        student.cgpa = cgpa
        student.credits_earned = completed_credits

        # Update academic status if falling below threshold
        if cgpa < 2.0:
            student.academic_status = "Academic Probation"
        elif cgpa >= 3.8:
            student.academic_status = "Dean's Honor List (Good Standing)"
        else:
            student.academic_status = "Good Standing"

        db.flush()
        return cgpa

    # Alias for backward compatibility
    @staticmethod
    def calculate_cgpa(db: Session, student_id: str) -> float:
        return GPAService.recalculate_student_gpa(db, student_id)

gpa_service = GPAService()

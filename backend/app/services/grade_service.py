import uuid
from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session
from app.repositories.grade_repository import grade_repo
from app.models.grade import Grade
from app.models.enrollment import Enrollment
from app.services.gpa_service import gpa_service
from app.services.base_service import BaseService

class GradeService(BaseService):
    @staticmethod
    def calculate_letter_and_points(total_score: float) -> tuple[str, float]:
        score = round(total_score, 1)
        if score >= 96.0:
            return "A+", 4.0
        elif score >= 93.0:
            return "A", 4.0
        elif score >= 90.0:
            return "A-", 3.7
        elif score >= 87.0:
            return "B+", 3.3
        elif score >= 83.0:
            return "B", 3.0
        elif score >= 80.0:
            return "B-", 2.7
        elif score >= 77.0:
            return "C+", 2.3
        elif score >= 73.0:
            return "C", 2.0
        elif score >= 70.0:
            return "C-", 1.7
        elif score >= 60.0:
            return "D", 1.0
        else:
            return "F", 0.0

    @staticmethod
    def calculate_total(
        assignment: float = 0.0,
        quiz: float = 0.0,
        midterm: float = 0.0,
        final: float = 0.0,
        **kwargs
    ) -> float:
        a = float(kwargs.get("asg", assignment) or 0.0)
        q = float(kwargs.get("quiz_score", kwargs.get("q", quiz)) or 0.0)
        m = float(kwargs.get("mid", kwargs.get("midterm_score", midterm)) or 0.0)
        f = float(kwargs.get("fnl", kwargs.get("final_score", final)) or 0.0)
        if a > 0.0 or q > 0.0:
            # 20% Assignment, 10% Quiz, 30% Midterm, 40% Final
            total = (a * 0.20) + (q * 0.10) + (m * 0.30) + (f * 0.40)
        else:
            # Standard 40% Midterm, 60% Final
            total = (m * 0.40) + (f * 0.60)
        return round(total, 1)

    @staticmethod
    def submit_grade(
        db: Session,
        enrollment_id: Optional[str],
        student_id: str,
        midterm: float = 0.0,
        assignment: float = 0.0,
        final: float = 0.0,
        quiz: float = 0.0,
        course_code: Optional[str] = None,
        course_name: Optional[str] = None,
        semester: Optional[str] = None,
        credits: float = 3.0,
        status: str = "Official"
    ) -> Grade:
        total = GradeService.calculate_total(assignment, quiz, midterm, final)
        letter, points = GradeService.calculate_letter_and_points(total)

        grade = None
        if enrollment_id:
            grade = db.query(Grade).filter(
                Grade.student_id == student_id,
                Grade.enrollment_id == enrollment_id
            ).first()

        if not grade:
            grade = Grade(
                id=str(uuid.uuid4()),
                enrollment_id=enrollment_id,
                student_id=student_id,
                assignment_score=assignment,
                quiz_score=quiz,
                midterm_score=midterm,
                final_score=final,
                total_score=total,
                letter_grade=letter,
                grade_point=points,
                course_code=course_code,
                course_name=course_name,
                semester=semester or "Spring 2026",
                credits=credits,
                status=status
            )
            db.add(grade)
        else:
            grade.assignment_score = assignment
            grade.quiz_score = quiz
            grade.midterm_score = midterm
            grade.final_score = final
            grade.total_score = total
            grade.letter_grade = letter
            grade.grade_point = points
            if course_code:
                grade.course_code = course_code
            if course_name:
                grade.course_name = course_name
            if semester:
                grade.semester = semester
            grade.credits = credits
            grade.status = status

        db.flush()

        # Recalculate CGPA and update student record
        gpa_service.recalculate_student_gpa(db, student_id)
        return grade

grade_service = GradeService()

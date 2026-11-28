from typing import Optional, List, Dict, Any
from sqlalchemy.orm import Session
from app.repositories.student_repository import student_repo
from app.models.student import Student
from app.services.base_service import BaseService

class StudentService(BaseService):
    @staticmethod
    def get_profile(db: Session, student_id: str) -> Optional[Dict[str, Any]]:
        student = student_repo.get_by_id(db, student_id)
        if not student:
            student = student_repo.get_by_user_id(db, student_id)
        if not student:
            return None

        program_name = student.program.name if student.program else "B.Sc. Software Engineering"
        department_name = student.program.department.name if student.program and student.program.department else "Department of Computer Science"
        faculty_name = student.program.department.faculty.name if student.program and student.program.department and student.program.department.faculty else "Faculty of Engineering & Computing"
        advisor_name = f"{student.advisor.first_name} {student.advisor.last_name}" if student.advisor else "Dr. Alan Turing"

        return {
            "id": student.id,
            "user_id": student.user_id,
            "student_id": student.student_id,
            "national_id": student.national_id,
            "first_name": student.first_name,
            "last_name": student.last_name,
            "email": student.user.email if student.user else None,
            "phone": student.phone,
            "dob": student.dob,
            "gender": student.gender,
            "blood_group": student.blood_group,
            "avatar": student.avatar,
            "program_id": student.program_id,
            "program_name": program_name,
            "department_name": department_name,
            "faculty_name": faculty_name,
            "advisor_name": advisor_name,
            "admission_date": student.admission_date,
            "expected_graduation": student.expected_graduation,
            "year_level": student.year_level,
            "academic_status": student.academic_status,
            "cgpa": student.cgpa,
            "credits_earned": student.credits_earned,
            "attendance_rate": student.attendance_rate,
            "dormitory_room": student.dormitory_room,
            "created_at": student.created_at
        }

student_service = StudentService()

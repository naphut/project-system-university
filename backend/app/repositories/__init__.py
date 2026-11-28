from app.repositories.user_repository import user_repo, UserRepository
from app.repositories.student_repository import student_repo, StudentRepository
from app.repositories.course_repository import course_repo, CourseRepository
from app.repositories.enrollment_repository import enrollment_repo, EnrollmentRepository
from app.repositories.attendance_repository import attendance_repo, AttendanceRepository
from app.repositories.grade_repository import grade_repo, GradeRepository
from app.repositories.payment_repository import payment_repo, PaymentRepository

__all__ = [
    "user_repo",
    "student_repo",
    "course_repo",
    "enrollment_repo",
    "attendance_repo",
    "grade_repo",
    "payment_repo",
    "UserRepository",
    "StudentRepository",
    "CourseRepository",
    "EnrollmentRepository",
    "AttendanceRepository",
    "GradeRepository",
    "PaymentRepository"
]

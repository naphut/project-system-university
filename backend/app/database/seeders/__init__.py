"""
Database Seeders Package for University Management System.
Exports modular, idempotent sub-seeders that execute within a shared transaction.
"""

from app.database.seeders.roles_seeder import seed_roles
from app.database.seeders.users_seeder import seed_users
from app.database.seeders.academic_seeder import seed_academic
from app.database.seeders.teachers_seeder import seed_teachers
from app.database.seeders.students_seeder import seed_students
from app.database.seeders.classes_seeder import seed_classes
from app.database.seeders.enrollments_seeder import seed_enrollments
from app.database.seeders.attendance_seeder import seed_attendance
from app.database.seeders.exams_seeder import seed_exams
from app.database.seeders.grades_seeder import seed_grades
from app.database.seeders.finance_seeder import seed_finance
from app.database.seeders.library_seeder import seed_library
from app.database.seeders.hr_seeder import seed_hr
from app.database.seeders.communication_seeder import seed_communication
from app.database.seeders.documents_seeder import seed_documents
from app.database.seeders.settings_seeder import seed_settings
from app.database.seeders.admissions_seeder import seed_admissions
from app.database.seeders.graduations_seeder import seed_graduations

__all__ = [
    "seed_roles",
    "seed_users",
    "seed_academic",
    "seed_teachers",
    "seed_students",
    "seed_classes",
    "seed_enrollments",
    "seed_attendance",
    "seed_exams",
    "seed_grades",
    "seed_finance",
    "seed_library",
    "seed_hr",
    "seed_communication",
    "seed_documents",
    "seed_settings",
    "seed_admissions",
    "seed_graduations"
]

from fastapi import FastAPI

from app.routers.auth import router as auth_router
from app.routers.users import router as users_router
from app.routers.students import router as students_router
from app.routers.teachers import router as teachers_router
from app.routers.parents import router as parents_router
from app.routers.university import router as university_router
from app.routers.faculties import router as faculties_router
from app.routers.departments import router as departments_router
from app.routers.programs import router as programs_router
from app.routers.academic import router as academic_router
from app.routers.courses import router as courses_router
from app.routers.classes import router as classes_router
from app.routers.schedules import router as schedules_router
from app.routers.admissions import router as admissions_router
from app.routers.enrollments import router as enrollments_router
from app.routers.attendance import router as attendance_router
from app.routers.assignments import router as assignments_router
from app.routers.exams import router as exams_router
from app.routers.grades import router as grades_router
from app.routers.finance import router as finance_router
from app.routers.scholarship import router as scholarship_router
from app.routers.library import router as library_router
from app.routers.graduation import router as graduation_router
from app.routers.notifications import router as notifications_router
from app.routers.reports import router as reports_router
from app.routers.hr import router as hr_router
from app.routers.communication import router as communication_router
from app.routers.documents import router as documents_router
from app.routers.settings import router as settings_router
from app.routers.materials import router as materials_router
from app.routers.advising import router as advising_router

ALL_ROUTERS = [
    auth_router,
    users_router,
    students_router,
    teachers_router,
    parents_router,
    university_router,
    faculties_router,
    departments_router,
    programs_router,
    academic_router,
    courses_router,
    classes_router,
    schedules_router,
    admissions_router,
    enrollments_router,
    attendance_router,
    assignments_router,
    exams_router,
    grades_router,
    finance_router,
    scholarship_router,
    library_router,
    graduation_router,
    notifications_router,
    reports_router,
    hr_router,
    communication_router,
    documents_router,
    settings_router,
    materials_router,
    advising_router
]

def register_routers(app: FastAPI, prefix: str = "/api/v1") -> None:
    for router in ALL_ROUTERS:
        app.include_router(router, prefix=prefix)

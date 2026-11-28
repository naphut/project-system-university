"""
Test Suite verifying that all models, services, schemas, and repositories
can be imported cleanly from their respective packages without errors or missing exports.
"""

def test_import_all_models():
    import app.models as models
    assert hasattr(models, "Base")
    assert hasattr(models, "User")
    assert hasattr(models, "UserSession")
    assert hasattr(models, "Role")
    assert hasattr(models, "Student")
    assert hasattr(models, "Teacher")
    assert hasattr(models, "Parent")
    assert hasattr(models, "parent_student_association")
    assert hasattr(models, "Course")
    assert hasattr(models, "ClassModel")
    assert hasattr(models, "Enrollment")
    assert hasattr(models, "Attendance")
    assert hasattr(models, "Grade")
    assert hasattr(models, "Invoice")
    assert hasattr(models, "Payment")
    assert hasattr(models, "Admission")
    assert hasattr(models, "Graduation")
    assert hasattr(models, "DocumentTemplate")
    assert hasattr(models, "IssuedCertificate")
    assert hasattr(models, "Employee")
    assert hasattr(models, "Announcement")
    assert hasattr(models, "SystemSetting")
    assert hasattr(models, "IdSequence")

def test_import_all_services():
    import app.services as services
    assert hasattr(services, "auth_service")
    assert hasattr(services, "AuthService")
    assert hasattr(services, "student_service")
    assert hasattr(services, "StudentService")
    assert hasattr(services, "enrollment_service")
    assert hasattr(services, "EnrollmentService")
    assert hasattr(services, "attendance_service")
    assert hasattr(services, "AttendanceService")
    assert hasattr(services, "grade_service")
    assert hasattr(services, "GradeService")
    assert hasattr(services, "gpa_service")
    assert hasattr(services, "GPAService")
    assert hasattr(services, "payment_service")
    assert hasattr(services, "PaymentService")
    assert hasattr(services, "payment_provider")
    assert hasattr(services, "PaymentProvider")
    assert hasattr(services, "MockPaymentProvider")
    assert hasattr(services, "library_service")
    assert hasattr(services, "LibraryService")
    assert hasattr(services, "graduation_service")
    assert hasattr(services, "GraduationService")
    assert hasattr(services, "notification_service")
    assert hasattr(services, "NotificationService")
    assert hasattr(services, "report_service")
    assert hasattr(services, "ReportService")
    assert hasattr(services, "admission_service")
    assert hasattr(services, "AdmissionService")
    assert hasattr(services, "communication_service")
    assert hasattr(services, "CommunicationService")
    assert hasattr(services, "document_service")
    assert hasattr(services, "DocumentService")
    assert hasattr(services, "hr_service")
    assert hasattr(services, "HRService")
    assert hasattr(services, "id_service")
    assert hasattr(services, "IdService")
    assert hasattr(services, "parent_service")
    assert hasattr(services, "ParentService")
    assert hasattr(services, "setting_service")
    assert hasattr(services, "SettingService")
    assert hasattr(services, "user_service")
    assert hasattr(services, "UserService")
    assert hasattr(services, "progression_service")
    assert hasattr(services, "ProgressionService")
    assert hasattr(services, "BaseService")

def test_all_services_inherit_base_service():
    import inspect
    import app.services as services
    from app.services.base_service import BaseService

    for item_name in services.__all__:
        obj = getattr(services, item_name)
        if inspect.isclass(obj) and obj not in [services.PaymentProvider, services.MockPaymentProvider, BaseService]:
            assert issubclass(obj, BaseService), f"{item_name} must inherit from BaseService"

def test_import_repositories():
    from app.repositories.user_repository import user_repo
    from app.repositories.student_repository import student_repo
    from app.repositories.course_repository import course_repo
    from app.repositories.grade_repository import grade_repo
    assert user_repo is not None
    assert student_repo is not None
    assert course_repo is not None
    assert grade_repo is not None

def test_import_schemas():
    import app.schemas as schemas
    assert schemas is not None

def test_star_imports():
    """Verify that from package import * succeeds cleanly for all core packages."""
    # Test star import for models
    d_models = {}
    exec("from app.models import *", d_models)
    assert "User" in d_models
    assert "parent_student_association" in d_models

    # Test star import for services
    d_services = {}
    exec("from app.services import *", d_services)
    assert "auth_service" in d_services
    assert "HRService" in d_services

    # Test star import for repositories
    d_repos = {}
    exec("from app.repositories import *", d_repos)
    assert len(d_repos) > 0

    # Test star import for schemas
    d_schemas = {}
    exec("from app.schemas import *", d_schemas)
    assert len(d_schemas) > 0

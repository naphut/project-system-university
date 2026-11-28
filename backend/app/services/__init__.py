from app.services.auth_service import auth_service, AuthService
from app.services.student_service import student_service, StudentService
from app.services.enrollment_service import enrollment_service, EnrollmentService
from app.services.attendance_service import attendance_service, AttendanceService
from app.services.grade_service import grade_service, GradeService
from app.services.gpa_service import gpa_service, GPAService
from app.services.payment_service import payment_service, PaymentService
from app.services.payment_provider import payment_provider, PaymentProvider, MockPaymentProvider
from app.services.library_service import library_service, LibraryService
from app.services.graduation_service import graduation_service, GraduationService
from app.services.notification_service import notification_service, NotificationService
from app.services.report_service import report_service, ReportService
from app.services.admission_service import admission_service, AdmissionService
from app.services.communication_service import communication_service, CommunicationService
from app.services.document_service import document_service, DocumentService
from app.services.hr_service import hr_service, HRService
from app.services.id_service import id_service, IdService
from app.services.parent_service import parent_service, ParentService
from app.services.setting_service import setting_service, SettingService
from app.services.user_service import user_service, UserService
from app.services.progression_service import progression_service, ProgressionService
from app.services.base_service import BaseService

__all__ = [
    # Singleton instances
    "auth_service",
    "student_service",
    "enrollment_service",
    "attendance_service",
    "grade_service",
    "gpa_service",
    "payment_service",
    "payment_provider",
    "library_service",
    "graduation_service",
    "notification_service",
    "report_service",
    "admission_service",
    "communication_service",
    "document_service",
    "hr_service",
    "id_service",
    "parent_service",
    "setting_service",
    "user_service",
    "progression_service",
    # Service Classes
    "AuthService",
    "StudentService",
    "EnrollmentService",
    "AttendanceService",
    "GradeService",
    "GPAService",
    "PaymentService",
    "PaymentProvider",
    "MockPaymentProvider",
    "LibraryService",
    "GraduationService",
    "NotificationService",
    "ReportService",
    "AdmissionService",
    "CommunicationService",
    "DocumentService",
    "HRService",
    "IdService",
    "ParentService",
    "SettingService",
    "UserService",
    "ProgressionService",
    "BaseService"
]

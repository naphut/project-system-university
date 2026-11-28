from app.schemas.base import BaseSchema
from app.schemas.auth import (
    Token, TokenData, LoginRequest, ForgotPasswordRequest, ResetPasswordRequest, ChangePasswordRequest,
    AdminProfileUpdate, AdminProfileResponse, SessionItem, SessionsResponse
)
from app.schemas.user import (
    UserBase, UserCreate, UserUpdate, UserResponse, UserStatusToggle, UserPasswordReset,
    RoleBase, RoleCreate, RoleUpdate, RoleResponse,
    PermissionMatrixUpdate, PermissionMatrixResponse,
    AuditLogCreate, AuditLogResponse, UserStatsResponse
)
from app.schemas.student import StudentBase, StudentCreate, StudentUpdate, StudentResponse, StudentProfileResponse
from app.schemas.teacher import TeacherBase, TeacherCreate, TeacherUpdate, TeacherResponse
from app.schemas.course import CourseBase, CourseCreate, CourseUpdate, CourseResponse
from app.schemas.enrollment import EnrollmentBase, EnrollmentCreate, DropCourseRequest, EnrollmentResponse
from app.schemas.attendance import (
    AttendanceBase, AttendanceCreate, AttendanceBulkItem, AttendanceBulkCreate, AttendanceUpdate,
    AttendanceResponse, AttendanceStatsResponse
)
from app.schemas.assignment import (
    AssignmentBase, AssignmentCreate, AssignmentUpdate, AssignmentResponse,
    SubmissionCreate, SubmissionGrade, SubmissionResponse
)
from app.schemas.exam import ExamBase, ExamCreate, ExamResponse
from app.schemas.grade import GradeBase, GradeCreate, GradeUpdate, GradeResponse, SemesterGPAResponse
from app.schemas.payment import PaymentBase, PaymentCreate, PaymentResponse
from app.schemas.finance import (
    InvoiceBase, InvoiceCreate, InvoiceUpdate, InvoiceResponse, InvoiceItemCreate, InvoiceItemResponse,
    PaymentRecordCreate, FeeStructureCreate, FeeStructureUpdate, FeeStructureResponse,
    FinanceStatsResponse, BursarReceiptResponse
)
from app.schemas.graduation import GraduationBase, GraduationPetitionCreate, GraduationResponse
from app.schemas.library import (
    BookBase, BookCreate, BookUpdate, BookResponse,
    LoanBase, LoanCreate, LoanUpdate, LoanResponse,
    RenewLoanRequest, CollectFineRequest, LibraryStatsResponse, ShelfCategoryResponse
)
from app.schemas.hr import (
    EmployeeBase, EmployeeCreate, EmployeeUpdate, EmployeeResponse,
    LeaveRequestBase, LeaveRequestCreate, LeaveRequestUpdate, LeaveResponse,
    PayrollBase, PayrollCreate, PayrollUpdate, PayrollResponse,
    AppraisalBase, AppraisalCreate, AppraisalUpdate, AppraisalResponse,
    HRStatsResponse
)
from app.schemas.communication import (
    AnnouncementBase, AnnouncementCreate, AnnouncementUpdate, AnnouncementResponse,
    SystemAlertBase, SystemAlertCreate, SystemAlertUpdate, SystemAlertResponse,
    EmailBroadcastBase, EmailBroadcastCreate, EmailBroadcastResponse,
    UniversityEventBase, UniversityEventCreate, UniversityEventUpdate, UniversityEventResponse,
    CommunicationStatsResponse
)
from app.schemas.document import (
    DocumentTemplateBase, DocumentTemplateCreate, DocumentTemplateUpdate, DocumentTemplateResponse,
    IssuedCertificateBase, IssuedCertificateCreate, IssuedCertificateUpdate, IssuedCertificateResponse,
    StudentDossierBase, StudentDossierCreate, StudentDossierUpdate, StudentDossierResponse,
    DocumentStatsResponse
)
from app.schemas.report import (
    DashboardMetricsResponse, StudentReportResponse, AcademicReportResponse,
    AttendanceReportResponse, GradeReportResponse, FinanceReportResponse,
    EnrollmentReportResponse, TeacherReportResponse, GraduationReportResponse,
    AnalyticalOverviewResponse
)
from app.schemas.setting import (
    GeneralSettingsSchema, BrandingSettingsSchema, AcademicSettingsSchema,
    GradingCutoffItemSchema, NotificationSettingsSchema, SecuritySettingsSchema,
    SystemSettingsOverviewResponse, SystemSettingUpdate, BackupResponse,
    BackupListItem, MaintenanceHealthResponse
)




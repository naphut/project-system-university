from typing import Optional, List, Dict, Any
from datetime import datetime
from pydantic import BaseModel, ConfigDict

class GeneralSettingsSchema(BaseModel):
    universityName: Optional[str] = "Apex Metropolitan University"
    shortCode: Optional[str] = "AMU"
    motto: Optional[str] = "Excellence, Integrity, Innovation"
    establishedYear: Optional[int] = 1984
    accreditationBody: Optional[str] = "Accreditation Board for Higher Education (ABHE)"
    academicCalendarType: Optional[str] = "Semester (Fall / Spring / Summer)"
    primaryLanguage: Optional[str] = "English (US)"
    timezone: Optional[str] = "America/New_York (EST)"
    currency: Optional[str] = "USD ($)"
    fiscalYearStart: Optional[str] = "July 1"

class BrandingSettingsSchema(BaseModel):
    emblemUrl: Optional[str] = "/assets/branding/crest.svg"
    emblemText: Optional[str] = "A"
    primaryColor: Optional[str] = "#2563eb"
    accentColor: Optional[str] = "#1e40af"
    portalTagline: Optional[str] = "Complete Institutional Administration Platform"
    digitalSealVerified: Optional[bool] = True

class AcademicSettingsSchema(BaseModel):
    minimumCreditLoadPerTerm: Optional[int] = 12
    maximumCreditLoadPerTerm: Optional[int] = 18
    passFailThresholdScore: Optional[int] = 60
    attendanceMandatoryThreshold: Optional[int] = 80
    addDropWindowDays: Optional[int] = 14
    incompleteResolutionDays: Optional[int] = 60
    gradeScale: Optional[str] = "4.0 Scale with Plus/Minus"

class GradingCutoffItemSchema(BaseModel):
    grade: str
    min: float
    max: float
    gpa: float

class NotificationSettingsSchema(BaseModel):
    emailNotifications: Optional[bool] = True
    smsAlerts: Optional[bool] = False
    examScheduleAlerts: Optional[bool] = True
    overdueFineReminders: Optional[bool] = True
    admissionDecisionLetters: Optional[bool] = True
    sabbaticalNotices: Optional[bool] = True
    emergencyBroadcastOverride: Optional[bool] = True
    smtpHost: Optional[str] = "smtp.apex.edu"
    smtpPort: Optional[int] = 587

class SecuritySettingsSchema(BaseModel):
    require2FA: Optional[bool] = True
    sessionTimeoutMinutes: Optional[int] = 60
    passwordExpirationDays: Optional[int] = 90
    maxLoginAttempts: Optional[int] = 5
    auditRetentionMonths: Optional[int] = 24
    allowGuestBrowsing: Optional[bool] = False
    forceHTTPS: Optional[bool] = True

class SystemSettingsOverviewResponse(BaseModel):
    general: GeneralSettingsSchema
    branding: BrandingSettingsSchema
    academic: AcademicSettingsSchema
    gradingCutoffs: List[GradingCutoffItemSchema]
    notifications: NotificationSettingsSchema
    security: SecuritySettingsSchema
    systemHealth: Optional[Dict[str, Any]] = None
    lastUpdated: Optional[datetime] = None

class SystemSettingUpdate(BaseModel):
    value: Dict[str, Any]

class BackupResponse(BaseModel):
    filename: str
    filepath: str
    size_bytes: int
    size_formatted: str
    sha256_hash: str
    status: str
    created_at: str

class BackupListItem(BaseModel):
    filename: str
    size_bytes: int
    size_formatted: str
    created_at: str

class MaintenanceHealthResponse(BaseModel):
    status: str
    database_type: str
    database_file: str
    file_size_bytes: int
    file_size_formatted: str
    integrity_check: str
    total_tables: int
    table_counts: Dict[str, int]
    timestamp: str

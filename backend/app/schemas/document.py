from typing import Optional, List
from datetime import datetime
from pydantic import BaseModel, ConfigDict

# ==================== 1. DOCUMENT TEMPLATES ====================
class DocumentTemplateBase(BaseModel):
    title: str
    category: Optional[str] = "Registrar Form"
    format: Optional[str] = "PDF / DOCX"
    file_size: Optional[str] = "240 KB"
    fileSize: Optional[str] = None
    version: Optional[str] = "v2.4"
    description: Optional[str] = None
    file_url: Optional[str] = "/uploads/templates/sample.pdf"
    fileUrl: Optional[str] = None
    is_active: Optional[bool] = True
    isActive: Optional[bool] = None

class DocumentTemplateCreate(DocumentTemplateBase):
    id: Optional[str] = None

class DocumentTemplateUpdate(BaseModel):
    title: Optional[str] = None
    category: Optional[str] = None
    format: Optional[str] = None
    file_size: Optional[str] = None
    fileSize: Optional[str] = None
    version: Optional[str] = None
    description: Optional[str] = None
    file_url: Optional[str] = None
    fileUrl: Optional[str] = None
    is_active: Optional[bool] = None
    isActive: Optional[bool] = None

class DocumentTemplateResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    title: str
    category: str
    format: str
    file_size: str
    fileSize: Optional[str] = None
    version: str
    download_count: int
    downloadCount: Optional[int] = None
    description: Optional[str] = None
    file_url: str
    fileUrl: Optional[str] = None
    is_active: bool
    isActive: Optional[bool] = None
    created_at: Optional[datetime] = None

# ==================== 2. ISSUED CERTIFICATES / DIPLOMAS ====================
class IssuedCertificateBase(BaseModel):
    certificate_number: Optional[str] = None
    certificateNumber: Optional[str] = None
    name: Optional[str] = "Degree Certificate"
    recipient_name: Optional[str] = None
    recipientName: Optional[str] = None
    student_id: Optional[str] = None
    studentId: Optional[str] = None
    student_code: Optional[str] = None
    studentCode: Optional[str] = None
    issue_date: Optional[str] = None
    issueDate: Optional[str] = None
    degree_type: Optional[str] = "Bachelor of Science"
    degreeType: Optional[str] = None
    major: Optional[str] = "Computer Science"
    gpa: Optional[float] = 3.85
    verification_hash: Optional[str] = None
    verificationHash: Optional[str] = None
    is_verified: Optional[bool] = True
    isVerified: Optional[bool] = None
    status: Optional[str] = "Active"
    signed_by: Optional[str] = "Dr. Gregory Vance, Academic Registrar"
    signedBy: Optional[str] = None

class IssuedCertificateCreate(IssuedCertificateBase):
    id: Optional[str] = None

class IssuedCertificateUpdate(BaseModel):
    name: Optional[str] = None
    recipient_name: Optional[str] = None
    recipientName: Optional[str] = None
    issue_date: Optional[str] = None
    issueDate: Optional[str] = None
    degree_type: Optional[str] = None
    degreeType: Optional[str] = None
    major: Optional[str] = None
    gpa: Optional[float] = None
    is_verified: Optional[bool] = None
    isVerified: Optional[bool] = None
    status: Optional[str] = None
    signed_by: Optional[str] = None
    signedBy: Optional[str] = None

class IssuedCertificateResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    certificate_number: str
    certificateNumber: Optional[str] = None
    name: str
    recipient_name: str
    recipientName: Optional[str] = None
    student_id: str
    studentId: Optional[str] = None
    student_code: Optional[str] = None
    studentCode: Optional[str] = None
    issue_date: str
    issueDate: Optional[str] = None
    degree_type: str
    degreeType: Optional[str] = None
    major: str
    gpa: float
    verification_hash: str
    verificationHash: Optional[str] = None
    is_verified: bool
    isVerified: Optional[bool] = None
    status: str
    signed_by: str
    signedBy: Optional[str] = None
    created_at: Optional[datetime] = None

# ==================== 3. STUDENT DOSSIERS ====================
class StudentDossierBase(BaseModel):
    student_id: Optional[str] = None
    studentId: Optional[str] = None
    student_name: Optional[str] = None
    studentName: Optional[str] = None
    student_code: Optional[str] = None
    studentCode: Optional[str] = None
    document_name: Optional[str] = None
    documentName: Optional[str] = None
    document_type: Optional[str] = "Transcript"
    documentType: Optional[str] = None
    file_size: Optional[str] = "1.2 MB"
    fileSize: Optional[str] = None
    file_format: Optional[str] = "PDF"
    fileFormat: Optional[str] = None
    status: Optional[str] = "Verified"
    verified_by: Optional[str] = "Office of Admissions & Records"
    verifiedBy: Optional[str] = None
    uploaded_at: Optional[str] = None
    uploadedAt: Optional[str] = None
    expiry_date: Optional[str] = None
    expiryDate: Optional[str] = None
    notes: Optional[str] = None

class StudentDossierCreate(StudentDossierBase):
    id: Optional[str] = None

class StudentDossierUpdate(BaseModel):
    document_name: Optional[str] = None
    documentName: Optional[str] = None
    document_type: Optional[str] = None
    documentType: Optional[str] = None
    status: Optional[str] = None
    verified_by: Optional[str] = None
    verifiedBy: Optional[str] = None
    expiry_date: Optional[str] = None
    expiryDate: Optional[str] = None
    notes: Optional[str] = None

class StudentDossierResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    student_id: str
    studentId: Optional[str] = None
    student_name: str
    studentName: Optional[str] = None
    student_code: Optional[str] = None
    studentCode: Optional[str] = None
    document_name: str
    documentName: Optional[str] = None
    document_type: str
    documentType: Optional[str] = None
    file_size: str
    fileSize: Optional[str] = None
    file_format: str
    fileFormat: Optional[str] = None
    status: str
    verified_by: Optional[str] = None
    verifiedBy: Optional[str] = None
    uploaded_at: str
    uploadedAt: Optional[str] = None
    expiry_date: Optional[str] = None
    expiryDate: Optional[str] = None
    notes: Optional[str] = None
    created_at: Optional[datetime] = None

# ==================== 4. SUMMARY STATS ====================
class DocumentStatsResponse(BaseModel):
    total_templates: int
    totalTemplates: int
    total_certificates: int
    totalCertificates: int
    verified_certificates: int
    verifiedCertificates: int
    total_dossiers: int
    totalDossiers: int
    verified_dossiers: int
    verifiedDossiers: int
    total_downloads: int
    totalDownloads: int

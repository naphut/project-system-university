import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Integer, Float, Boolean, DateTime, Text
from app.database.base import Base

class DocumentTemplate(Base):
    __tablename__ = "document_templates"

    id = Column(String(36), primary_key=True, default=lambda: f"TMP-{str(uuid.uuid4())[:8]}")
    title = Column(String(255), nullable=False)
    category = Column(String(100), default="Registrar Form", nullable=False)  # Registrar Form, Academic Affairs, Curriculum, Graduation Office, Admissions
    format = Column(String(50), default="PDF / DOCX", nullable=False)  # PDF, DOCX, PDF / DOCX, XLSX
    file_size = Column(String(50), default="240 KB")
    version = Column(String(20), default="v2.4")
    download_count = Column(Integer, default=0)
    description = Column(Text, nullable=True)
    file_url = Column(String(255), default="/uploads/templates/sample.pdf")
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    @property
    def fileSize(self):
        return self.file_size

    @property
    def downloadCount(self):
        return self.download_count

    @property
    def isActive(self):
        return self.is_active

    @property
    def fileUrl(self):
        return self.file_url


class IssuedCertificate(Base):
    __tablename__ = "issued_certificates"

    id = Column(String(36), primary_key=True, default=lambda: f"CRT-{str(uuid.uuid4())[:8]}")
    certificate_number = Column(String(100), unique=True, nullable=False)
    name = Column(String(255), nullable=False)  # Degree or Award Title
    recipient_name = Column(String(150), nullable=False)
    student_id = Column(String(36), nullable=False)
    student_code = Column(String(50), nullable=True)
    issue_date = Column(String(50), default=lambda: datetime.now(timezone.utc).strftime("%Y-%m-%d"))
    degree_type = Column(String(100), default="Bachelor of Science")  # Bachelor of Science, Master of Science, Honor, Diploma, Certificate
    major = Column(String(150), default="Computer Science")
    gpa = Column(Float, default=3.85)
    verification_hash = Column(String(120), nullable=False)
    is_verified = Column(Boolean, default=True)
    status = Column(String(50), default="Active")  # Active, Revoked, Archived
    signed_by = Column(String(150), default="Dr. Gregory Vance, Academic Registrar")
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    @property
    def certificateNumber(self):
        return self.certificate_number

    @property
    def recipientName(self):
        return self.recipient_name

    @property
    def studentId(self):
        return self.student_id

    @property
    def studentCode(self):
        return self.student_code

    @property
    def issueDate(self):
        return self.issue_date

    @property
    def degreeType(self):
        return self.degree_type

    @property
    def verificationHash(self):
        return self.verification_hash

    @property
    def isVerified(self):
        return self.is_verified

    @property
    def signedBy(self):
        return self.signed_by


class StudentDossier(Base):
    __tablename__ = "student_dossiers"

    id = Column(String(36), primary_key=True, default=lambda: f"DOS-{str(uuid.uuid4())[:8]}")
    student_id = Column(String(36), nullable=False)
    student_name = Column(String(150), nullable=False)
    student_code = Column(String(50), nullable=True)
    document_name = Column(String(255), nullable=False)
    document_type = Column(String(100), default="Transcript")  # Transcript, Passport / ID, Visa / Immigration, Medical Clearance, Financial Guarantee
    file_size = Column(String(50), default="1.2 MB")
    file_format = Column(String(20), default="PDF")  # PDF, JPEG, PNG
    status = Column(String(50), default="Verified")  # Verified, Pending Review, Expired, Rejected
    verified_by = Column(String(150), default="Office of Admissions & Records")
    uploaded_at = Column(String(50), default=lambda: datetime.now(timezone.utc).strftime("%Y-%m-%d"))
    expiry_date = Column(String(50), nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    @property
    def studentId(self):
        return self.student_id

    @property
    def studentName(self):
        return self.student_name

    @property
    def studentCode(self):
        return self.student_code

    @property
    def documentName(self):
        return self.document_name

    @property
    def documentType(self):
        return self.document_type

    @property
    def fileSize(self):
        return self.file_size

    @property
    def fileFormat(self):
        return self.file_format

    @property
    def verifiedBy(self):
        return self.verified_by

    @property
    def uploadedAt(self):
        return self.uploaded_at

    @property
    def expiryDate(self):
        return self.expiry_date

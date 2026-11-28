import uuid
from datetime import datetime, timezone, date
from sqlalchemy import Column, String, Date, DateTime, ForeignKey, Float, Integer, Boolean
from sqlalchemy.orm import relationship
from app.database.base import Base

class Admission(Base):
    __tablename__ = "admissions"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    application_number = Column(String(50), unique=True, nullable=False)
    candidate_name = Column(String(100), nullable=False)
    email = Column(String(100), nullable=False)
    phone = Column(String(50), nullable=True)
    program_id = Column(String(36), ForeignKey("programs.id"), nullable=True)
    status = Column(String(50), default="Under Review") # Under Review, Exam Scheduled, Interview Scheduled, Approved, Rejected, Enrolled
    application_date = Column(Date, default=lambda: date.today())
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    # Basic scores & flags
    high_school_gpa = Column(Float, default=3.85, nullable=True)
    sat_score = Column(Integer, default=1400, nullable=True)
    exam_score = Column(Integer, nullable=True)
    interview_score = Column(Integer, nullable=True)
    decision_notes = Column(String(500), nullable=True)
    letter_sent = Column(Boolean, default=False, nullable=True)
    avatar = Column(String(500), nullable=True)
    scholarship = Column(String(100), default="None", nullable=True)
    gender = Column(String(20), default="Female", nullable=True)
    high_school_name = Column(String(150), default="National High School", nullable=True)

    # 1. Personal Information
    first_name = Column(String(50), nullable=True)
    last_name = Column(String(50), nullable=True)
    name_km = Column(String(100), nullable=True)
    name_en = Column(String(100), nullable=True)
    dob = Column(String(20), nullable=True)
    nationality = Column(String(50), default="Cambodian", nullable=True)
    national_id = Column(String(50), nullable=True)
    marital_status = Column(String(20), default="Single", nullable=True)

    # 2. Contact Information
    secondary_phone = Column(String(50), nullable=True)
    address = Column(String(255), nullable=True)
    city_province = Column(String(100), default="Phnom Penh", nullable=True)
    district_khan = Column(String(100), nullable=True)
    commune_sangkat = Column(String(100), nullable=True)

    # 3. Prior Education Background
    prior_school_country = Column(String(100), default="Cambodia", nullable=True)
    graduation_year = Column(Integer, default=2025, nullable=True)
    education_level = Column(String(50), default="High School Diploma", nullable=True)
    national_exam_score = Column(String(50), default="Grade A", nullable=True)
    certificate_type = Column(String(100), default="National Bac II Certificate", nullable=True)
    prior_university = Column(String(150), nullable=True)
    bachelor_degree = Column(String(150), nullable=True)
    bachelor_major = Column(String(150), nullable=True)
    bachelor_gpa = Column(Float, nullable=True)
    bachelor_grad_year = Column(Integer, nullable=True)

    # 4. Intended Academic Program
    degree_level = Column(String(50), default="Bachelor", nullable=True)
    academic_year = Column(String(20), default="2026-2027", nullable=True)
    intake_semester = Column(String(50), default="Spring 2026", nullable=True)
    cohort = Column(String(50), default="Batch 22", nullable=True)
    study_mode = Column(String(50), default="Full-time", nullable=True)

    # 5. Examination & Interview
    exam_date = Column(String(30), nullable=True)
    exam_result = Column(String(30), default="Passed", nullable=True)
    interview_date = Column(String(30), nullable=True)
    interview_result = Column(String(30), default="Recommended", nullable=True)
    interviewer_notes = Column(String(1000), nullable=True)

    # 6. Scholarship & Tuition Fee
    scholarship_type = Column(String(100), default="None", nullable=True)
    scholarship_pct = Column(Float, default=0.0, nullable=True)
    original_tuition = Column(Float, default=1200.0, nullable=True)
    discount_amount = Column(Float, default=0.0, nullable=True)
    net_tuition = Column(Float, default=1200.0, nullable=True)
    scholarship_source = Column(String(150), default="Apex Academic Fund", nullable=True)
    scholarship_status = Column(String(50), default="Approved", nullable=True)

    # 7. Supporting Documents & Verification
    documents_json = Column(String(2000), nullable=True)
    document_status = Column(String(50), default="Verified & Approved", nullable=True)

    # 8. Guardians & Emergency Contact
    parent_name = Column(String(100), nullable=True)
    parent_email = Column(String(100), nullable=True)
    parent_phone = Column(String(50), nullable=True)
    father_name = Column(String(100), nullable=True)
    father_phone = Column(String(50), nullable=True)
    father_occupation = Column(String(100), nullable=True)
    mother_name = Column(String(100), nullable=True)
    mother_phone = Column(String(50), nullable=True)
    mother_occupation = Column(String(100), nullable=True)
    emergency_contact_name = Column(String(100), nullable=True)
    emergency_contact_relation = Column(String(50), nullable=True)
    emergency_contact_phone = Column(String(50), nullable=True)

    # Meta
    admission_officer = Column(String(100), default="Dr. Eleanor Vance (Dean of Admissions)", nullable=True)
    enrolled_student_id = Column(String(50), nullable=True)

    program = relationship("Program", backref="admissions")

    def __init__(self, **kwargs):
        if "application_number" not in kwargs or not kwargs["application_number"]:
            kwargs["application_number"] = f"APP-{uuid.uuid4().hex[:8].upper()}"
        if "candidate_name" not in kwargs or not kwargs["candidate_name"]:
            fname = kwargs.get("first_name", "")
            lname = kwargs.get("last_name", "")
            full = f"{fname} {lname}".strip()
            kwargs["candidate_name"] = full or "Applicant"
        if "parent_name" in kwargs and not kwargs.get("father_name"):
            kwargs["father_name"] = kwargs["parent_name"]
        if "parent_phone" in kwargs and not kwargs.get("father_phone"):
            kwargs["father_phone"] = kwargs["parent_phone"]
        super().__init__(**kwargs)

    @property
    def applicant_name(self) -> str:
        return self.candidate_name

    @property
    def applied_date(self):
        return self.application_date


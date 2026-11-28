from typing import Optional, List, Dict, Any, Union
from datetime import date, datetime
from pydantic import BaseModel, ConfigDict

class GraduationBase(BaseModel):
    gown_size: Optional[str] = "M"
    attending_ceremony: Optional[bool] = True
    expected_term: Optional[str] = "Spring 2026"
    status: Optional[str] = "Pending Requirements"
    honors: Optional[str] = "None"
    degree_awarded: Optional[str] = "Bachelor of Science in Computer Science"
    remarks: Optional[str] = None

class GraduationPetitionCreate(BaseModel):
    gown_size: Optional[str] = "M"
    attending_ceremony: Optional[bool] = True

class GraduationCreate(BaseModel):
    student_id: Optional[str] = None
    studentId: Optional[str] = None
    student_name: Optional[str] = None
    studentName: Optional[str] = None
    program: Optional[str] = None
    degree_awarded: Optional[str] = None
    expected_term: Optional[str] = "Spring 2026"
    expectedTerm: Optional[str] = None
    credits_required: Optional[float] = 130.0
    credits_completed: Optional[float] = 130.0
    gpa_minimum: Optional[float] = 2.00
    gpa_actual: Optional[float] = 3.86
    fee_outstanding: Optional[float] = 0.0
    library_unreturned_books: Optional[float] = 0.0
    library_fines: Optional[float] = 0.0
    gown_size: Optional[str] = "M"
    attending_ceremony: Optional[bool] = True
    honors: Optional[str] = "None"
    status: Optional[str] = "Pending Requirements"
    department_approval: Optional[bool] = True
    registrar_approval: Optional[bool] = False
    remarks: Optional[str] = None

class GraduationUpdate(BaseModel):
    status: Optional[str] = None
    overallStatus: Optional[str] = None
    expected_term: Optional[str] = None
    expectedTerm: Optional[str] = None
    credits_completed: Optional[float] = None
    credits_satisfied: Optional[bool] = None
    gpa_actual: Optional[float] = None
    gpa_satisfied: Optional[bool] = None
    fee_outstanding: Optional[float] = None
    fee_satisfied: Optional[bool] = None
    library_unreturned_books: Optional[float] = None
    library_fines: Optional[float] = None
    library_satisfied: Optional[bool] = None
    department_approval: Optional[bool] = None
    departmentApproval: Optional[bool] = None
    registrar_approval: Optional[bool] = None
    registrarApproval: Optional[bool] = None
    gown_size: Optional[str] = None
    attending_ceremony: Optional[bool] = None
    honors: Optional[str] = None
    remarks: Optional[str] = None

class CreditCheckDetail(BaseModel):
    required: float
    completed: float
    satisfied: bool

class GPACheckDetail(BaseModel):
    minimum: float
    actual: float
    satisfied: bool

class FeeClearanceDetail(BaseModel):
    outstanding: float
    satisfied: bool

class LibraryClearanceDetail(BaseModel):
    unreturnedBooks: int
    fines: float
    satisfied: bool

class GraduationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    student_id: str
    studentId: str
    student_name: str
    studentName: str
    student_code: str
    studentCode: str
    program: str
    expected_term: str
    expectedTerm: str
    submission_date: str
    submissionDate: str
    petition_date: Optional[Union[str, date]] = None
    status: str
    overall_status: str
    overallStatus: str
    creditCheck: CreditCheckDetail
    credit_check: CreditCheckDetail
    gpaCheck: GPACheckDetail
    gpa_check: GPACheckDetail
    feeClearance: FeeClearanceDetail
    fee_clearance: FeeClearanceDetail
    libraryClearance: LibraryClearanceDetail
    library_clearance: LibraryClearanceDetail
    departmentApproval: bool
    department_approval: bool
    registrarApproval: bool
    registrar_approval: bool
    academic_clearance: bool
    gown_size: str
    gownSize: str
    attending_ceremony: bool
    attendingCeremony: bool
    degree_awarded: str
    honors: str
    ceremony_date: Optional[Union[str, date]] = None
    remarks: Optional[str] = ""
    created_at: Optional[datetime] = None

class GraduationStatsResponse(BaseModel):
    total_candidates: int
    totalCandidates: int = 0
    approved_count: int
    approvedCount: int = 0
    approvedForGraduation: int = 0
    pending_count: int
    pendingCount: int = 0
    pendingRequirements: int = 0
    honors_count: int
    honorsCount: int = 0
    latinHonors: int = 0
    approval_rate: str
    approvalRate: str = ""
    clearance_pillar_rates: Dict[str, str]
    clearancePillarRates: Optional[Dict[str, str]] = None


class DiplomaResponse(BaseModel):
    id: str
    student_name: str
    studentName: str
    student_id: str
    studentId: str
    program: str
    degree_awarded: str
    degreeAwarded: str = ""
    honors: str
    conferral_date: str
    conferralDate: str = ""
    chancellor_name: str
    chancellorName: str = ""
    registrar_name: str
    registrarName: str = ""
    verification_code: str
    verificationCode: str = ""
    status: str


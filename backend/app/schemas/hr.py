from typing import Optional, List
from pydantic import BaseModel, ConfigDict

# ==================== EMPLOYEE SCHEMAS ====================

class EmployeeBase(BaseModel):
    employee_code: Optional[str] = None
    name: str
    department: str
    position: str
    type: Optional[str] = "Administrative"
    salary: Optional[float] = 75000.0
    join_date: Optional[str] = None
    status: Optional[str] = "Active"
    email: str
    phone: Optional[str] = None

class EmployeeCreate(BaseModel):
    id: Optional[str] = None
    employee_code: Optional[str] = None
    employeeCode: Optional[str] = None
    name: Optional[str] = None
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    firstName: Optional[str] = None
    lastName: Optional[str] = None
    department: Optional[str] = "University Administration"
    position: Optional[str] = "Staff Officer"
    type: Optional[str] = "Administrative"
    salary: Optional[float] = 75000.0
    join_date: Optional[str] = None
    joinDate: Optional[str] = None
    status: Optional[str] = "Active"
    email: Optional[str] = None
    phone: Optional[str] = None
    avatar: Optional[str] = None

class EmployeeUpdate(BaseModel):
    name: Optional[str] = None
    department: Optional[str] = None
    position: Optional[str] = None
    type: Optional[str] = None
    salary: Optional[float] = None
    join_date: Optional[str] = None
    joinDate: Optional[str] = None
    status: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None

class EmployeeResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    employee_code: str
    employeeCode: str
    name: str
    department: str
    position: str
    type: str
    salary: float
    join_date: str
    joinDate: str
    status: str
    email: str
    phone: Optional[str] = None


# ==================== LEAVE SCHEMAS ====================

class LeaveRequestBase(BaseModel):
    employee_id: Optional[str] = None
    employee_name: str
    department: str
    type: Optional[str] = "Annual Leave"
    start_date: str
    end_date: str
    days: Optional[int] = 1
    reason: Optional[str] = None
    status: Optional[str] = "Pending"

class LeaveRequestCreate(BaseModel):
    id: Optional[str] = None
    employee_id: Optional[str] = None
    employeeId: Optional[str] = None
    employee_name: Optional[str] = None
    employeeName: Optional[str] = None
    department: Optional[str] = None
    type: Optional[str] = "Annual Leave"
    start_date: Optional[str] = None
    startDate: Optional[str] = None
    end_date: Optional[str] = None
    endDate: Optional[str] = None
    days: Optional[int] = 1
    reason: Optional[str] = None

class LeaveRequestUpdate(BaseModel):
    type: Optional[str] = None
    start_date: Optional[str] = None
    startDate: Optional[str] = None
    end_date: Optional[str] = None
    endDate: Optional[str] = None
    days: Optional[int] = None
    reason: Optional[str] = None
    status: Optional[str] = None
    approved_by: Optional[str] = None
    approvedBy: Optional[str] = None

class LeaveResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    employee_id: Optional[str] = None
    employeeId: Optional[str] = None
    employee_name: str
    employeeName: str
    department: str
    type: str
    start_date: str
    startDate: str
    end_date: str
    endDate: str
    days: int
    reason: Optional[str] = None
    status: str
    approved_by: Optional[str] = None
    approvedBy: Optional[str] = None


# ==================== PAYROLL SCHEMAS ====================

class PayrollBase(BaseModel):
    month: str
    total_employees: Optional[int] = 480
    total_disbursed: Optional[float] = 2840000.0
    status: Optional[str] = "Disbursed"
    disbursement_date: Optional[str] = None
    payment_method: Optional[str] = "Direct Deposit ACH / Automated Wire"
    notes: Optional[str] = None

class PayrollCreate(BaseModel):
    id: Optional[str] = None
    month: str
    total_employees: Optional[int] = None
    totalEmployees: Optional[int] = None
    total_disbursed: Optional[float] = None
    totalDisbursed: Optional[float] = None
    status: Optional[str] = "Disbursed"
    disbursement_date: Optional[str] = None
    disbursementDate: Optional[str] = None
    payment_method: Optional[str] = None
    paymentMethod: Optional[str] = None
    notes: Optional[str] = None

class PayrollUpdate(BaseModel):
    month: Optional[str] = None
    total_employees: Optional[int] = None
    totalEmployees: Optional[int] = None
    total_disbursed: Optional[float] = None
    totalDisbursed: Optional[float] = None
    status: Optional[str] = None
    disbursement_date: Optional[str] = None
    disbursementDate: Optional[str] = None
    payment_method: Optional[str] = None
    paymentMethod: Optional[str] = None
    notes: Optional[str] = None

class PayrollResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    month: str
    total_employees: int
    totalEmployees: int
    total_disbursed: float
    totalDisbursed: float
    status: str
    disbursement_date: str
    disbursementDate: str
    payment_method: str
    paymentMethod: str
    notes: Optional[str] = None


# ==================== PERFORMANCE APPRAISAL SCHEMAS ====================

class AppraisalBase(BaseModel):
    employee_id: Optional[str] = None
    employee_name: str
    department: str
    position: str
    period: Optional[str] = "Academic Year 2025-2026"
    rating: Optional[str] = "Exceeds Expectations"
    score: Optional[float] = 4.8
    research_output: Optional[str] = None
    student_evaluation: Optional[float] = 4.8
    notes: Optional[str] = None

class AppraisalCreate(BaseModel):
    id: Optional[str] = None
    employee_id: Optional[str] = None
    employeeId: Optional[str] = None
    employee_name: Optional[str] = None
    employeeName: Optional[str] = None
    department: Optional[str] = None
    position: Optional[str] = None
    period: Optional[str] = "Academic Year 2025-2026"
    rating: Optional[str] = "Exceeds Expectations"
    score: Optional[float] = 4.8
    research_output: Optional[str] = None
    researchOutput: Optional[str] = None
    student_evaluation: Optional[float] = 4.8
    studentEvaluation: Optional[float] = 4.8
    notes: Optional[str] = None

class AppraisalUpdate(BaseModel):
    rating: Optional[str] = None
    score: Optional[float] = None
    research_output: Optional[str] = None
    researchOutput: Optional[str] = None
    student_evaluation: Optional[float] = None
    studentEvaluation: Optional[float] = None
    notes: Optional[str] = None

class AppraisalResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    employee_id: Optional[str] = None
    employeeId: Optional[str] = None
    employee_name: str
    employeeName: str
    department: str
    position: str
    period: str
    rating: str
    score: float
    research_output: Optional[str] = None
    researchOutput: Optional[str] = None
    student_evaluation: float
    studentEvaluation: float
    notes: Optional[str] = None


# ==================== HR STATS SCHEMAS ====================

class HRStatsResponse(BaseModel):
    total_employees: int
    totalEmployees: int
    active_staff: int
    activeStaff: int
    on_leave: int
    onLeave: int
    pending_leaves: int
    pendingLeaves: int
    total_payroll_monthly: float
    totalPayrollMonthly: float
    faculty_count: int
    facultyCount: int
    administrative_count: int
    administrativeCount: int

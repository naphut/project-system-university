import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Float, Integer, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from app.database.base import Base

class Employee(Base):
    __tablename__ = "employees"

    id = Column(String(50), primary_key=True, default=lambda: f"EMP-{uuid.uuid4().hex[:6].upper()}")
    employee_code = Column(String(50), unique=True, nullable=False, index=True)
    name = Column(String(150), nullable=False)
    department = Column(String(150), nullable=False)
    position = Column(String(150), nullable=False)
    type = Column(String(50), default="Administrative") # Executive, Faculty, Administrative, Finance, HR, Support
    salary = Column(Float, default=75000.0)
    join_date = Column(String(50), default=lambda: datetime.now(timezone.utc).strftime("%Y-%m-%d"))
    status = Column(String(50), default="Active") # Active, On Leave, Terminated, Retired
    email = Column(String(150), nullable=False)
    phone = Column(String(50), nullable=True)
    avatar = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    leave_requests = relationship("LeaveRequest", back_populates="employee", cascade="all, delete-orphan")
    appraisals = relationship("PerformanceAppraisal", back_populates="employee", cascade="all, delete-orphan")

    @property
    def employeeCode(self):
        return self.employee_code

    @property
    def joinDate(self):
        return self.join_date


class LeaveRequest(Base):
    __tablename__ = "leave_requests"

    id = Column(String(50), primary_key=True, default=lambda: f"LVE-{uuid.uuid4().hex[:6].upper()}")
    employee_id = Column(String(50), ForeignKey("employees.id", ondelete="CASCADE"), nullable=True)
    employee_name = Column(String(150), nullable=False)
    department = Column(String(150), nullable=False)
    type = Column(String(100), default="Annual Leave") # Sabbatical Research, Annual Leave, Sick Leave, Maternity / Paternity, Unpaid Leave
    start_date = Column(String(50), nullable=False)
    end_date = Column(String(50), nullable=False)
    days = Column(Integer, default=1)
    reason = Column(Text, nullable=True)
    status = Column(String(50), default="Pending") # Pending, Approved, Rejected
    approved_by = Column(String(100), nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    employee = relationship("Employee", back_populates="leave_requests")

    @property
    def employeeId(self):
        return self.employee_id

    @property
    def employeeName(self):
        return self.employee_name

    @property
    def startDate(self):
        return self.start_date

    @property
    def endDate(self):
        return self.end_date

    @property
    def approvedBy(self):
        return self.approved_by


class PayrollRecord(Base):
    __tablename__ = "payrolls"

    id = Column(String(50), primary_key=True, default=lambda: f"PAY-{datetime.now(timezone.utc).strftime('%Y-%m')}-{uuid.uuid4().hex[:4].upper()}")
    month = Column(String(50), nullable=False) # e.g. "February 2026"
    total_employees = Column(Integer, default=480)
    total_disbursed = Column(Float, default=2840000.0)
    status = Column(String(50), default="Disbursed") # Disbursed, Draft, Processing
    disbursement_date = Column(String(50), default=lambda: datetime.now(timezone.utc).strftime("%Y-%m-%d"))
    payment_method = Column(String(100), default="Direct Deposit ACH / Automated Wire")
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    @property
    def totalEmployees(self):
        return self.total_employees

    @property
    def totalDisbursed(self):
        return self.total_disbursed

    @property
    def disbursementDate(self):
        return self.disbursement_date

    @property
    def paymentMethod(self):
        return self.payment_method


class PerformanceAppraisal(Base):
    __tablename__ = "performance_appraisals"

    id = Column(String(50), primary_key=True, default=lambda: f"APP-{uuid.uuid4().hex[:6].upper()}")
    employee_id = Column(String(50), ForeignKey("employees.id", ondelete="CASCADE"), nullable=True)
    employee_name = Column(String(150), nullable=False)
    department = Column(String(150), nullable=False)
    position = Column(String(150), nullable=False)
    period = Column(String(100), default="Academic Year 2025-2026")
    rating = Column(String(100), default="Exceeds Expectations") # Outstanding Leadership, Exceeds Expectations, Meets Expectations, Needs Improvement
    score = Column(Float, default=4.8)
    research_output = Column(String(255), nullable=True)
    student_evaluation = Column(Float, default=4.8)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    employee = relationship("Employee", back_populates="appraisals")

    @property
    def employeeId(self):
        return self.employee_id

    @property
    def employeeName(self):
        return self.employee_name

    @property
    def researchOutput(self):
        return self.research_output

    @property
    def studentEvaluation(self):
        return self.student_evaluation

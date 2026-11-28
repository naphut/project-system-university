import uuid
from datetime import datetime, timezone, date
from sqlalchemy import Column, String, Float, Date, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from app.database.base import Base

class Invoice(Base):
    __tablename__ = "invoices"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    student_id = Column(String(36), ForeignKey("students.id"), nullable=False)
    semester_id = Column(String(36), ForeignKey("semesters.id"), nullable=True)
    academic_year_id = Column(String(36), ForeignKey("academic_years.id"), nullable=True)
    invoice_number = Column(String(100), unique=True, nullable=False, index=True)
    title = Column(String(200), nullable=False)
    fee_type = Column(String(100), default="Tuition Fee")
    subtotal = Column(Float, nullable=False, default=0.0)
    discount_amount = Column(Float, nullable=False, default=0.0)
    scholarship_amount = Column(Float, nullable=False, default=0.0)
    total_amount = Column(Float, nullable=False, default=0.0)
    paid_amount = Column(Float, nullable=False, default=0.0)
    due_date = Column(Date, nullable=False)
    status = Column(String(20), default="Pending") # Paid, Pending, Overdue, Partial, Cancelled
    term = Column(String(50), default="Spring 2026")
    issue_date = Column(Date, default=lambda: date.today())
    payment_method = Column(String(100), default="Direct Bank Wire")
    remarks = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    student = relationship("Student", back_populates="invoices")
    semester = relationship("Semester")
    items = relationship("InvoiceItem", back_populates="invoice", cascade="all, delete-orphan")
    payments = relationship("Payment", back_populates="invoice")

    @property
    def balance(self) -> float:
        tot = float(self.total_amount or 0.0)
        pd = float(self.paid_amount or 0.0)
        return max(0.0, round(tot - pd, 2))

    @property
    def student_name(self) -> str:
        return self.student.name if self.student else "Student"

    @property
    def studentName(self) -> str:
        return self.student_name

    @property
    def student_code(self) -> str:
        return self.student.student_id if self.student else ""

    @property
    def studentCode(self) -> str:
        return self.student_code

    @property
    def studentId(self) -> str:
        return self.student_code or self.student_id

    @property
    def totalAmount(self) -> float:
        return float(self.total_amount or 0.0)

    @property
    def paidAmount(self) -> float:
        return float(self.paid_amount or 0.0)

    @property
    def dueDate(self) -> str:
        return str(self.due_date) if self.due_date else ""

    @property
    def issueDate(self) -> str:
        return str(self.issue_date) if self.issue_date else ""

    @property
    def paymentMethod(self) -> str:
        return self.payment_method or "Direct Bank Wire"

class InvoiceItem(Base):
    __tablename__ = "invoice_items"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    invoice_id = Column(String(36), ForeignKey("invoices.id"), nullable=False)
    fee_id = Column(String(36), ForeignKey("fees.id"), nullable=True)
    description = Column(String(255), nullable=False)
    amount = Column(Float, nullable=False, default=0.0)

    invoice = relationship("Invoice", back_populates="items")
    fee = relationship("Fee", back_populates="invoice_items")

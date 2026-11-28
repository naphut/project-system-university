from typing import Optional, List, Dict, Any, Union
from datetime import date, datetime
from pydantic import BaseModel, ConfigDict

class InvoiceItemBase(BaseModel):
    description: str
    amount: float
    fee_id: Optional[str] = None

class InvoiceItemCreate(InvoiceItemBase):
    pass

class InvoiceItemResponse(InvoiceItemBase):
    model_config = ConfigDict(from_attributes=True)
    id: str

class InvoiceBase(BaseModel):
    title: Optional[str] = "Tuition & Instructional Fees"
    term: Optional[str] = "Spring 2026"
    total_amount: Optional[float] = 0.0
    paid_amount: Optional[float] = 0.0
    payment_method: Optional[str] = "Direct Bank Wire"
    status: Optional[str] = "Pending"
    remarks: Optional[str] = None

class InvoiceCreate(BaseModel):
    student_id: Optional[str] = None
    studentId: Optional[str] = None
    student_name: Optional[str] = None
    studentName: Optional[str] = None
    title: Optional[str] = "Tuition & Instructional Fees"
    term: Optional[str] = "Spring 2026"
    due_date: Optional[Union[str, date]] = None
    dueDate: Optional[Union[str, date]] = None
    total_amount: Optional[float] = None
    totalAmount: Optional[float] = None
    paid_amount: Optional[float] = 0.0
    paidAmount: Optional[float] = 0.0
    payment_method: Optional[str] = "Direct Bank Wire"
    paymentMethod: Optional[str] = "Direct Bank Wire"
    remarks: Optional[str] = None
    items: Optional[List[InvoiceItemCreate]] = None

class InvoiceUpdate(BaseModel):
    term: Optional[str] = None
    due_date: Optional[Union[str, date]] = None
    dueDate: Optional[Union[str, date]] = None
    total_amount: Optional[float] = None
    totalAmount: Optional[float] = None
    paid_amount: Optional[float] = None
    paidAmount: Optional[float] = None
    status: Optional[str] = None
    payment_method: Optional[str] = None
    paymentMethod: Optional[str] = None
    remarks: Optional[str] = None

class InvoiceResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    student_id: str
    studentId: str
    student_name: str
    studentName: str
    student_code: str
    studentCode: str
    program: Optional[str] = ""
    invoice_number: str
    invoiceNumber: str
    title: str
    term: str
    total_amount: float
    totalAmount: float
    paid_amount: float
    paidAmount: float
    balance: float
    due_date: str
    dueDate: str
    issue_date: str
    issueDate: str
    status: str
    payment_method: str
    paymentMethod: str
    remarks: Optional[str] = ""
    items: List[InvoiceItemResponse] = []
    created_at: Optional[str] = None

class PaymentRecordCreate(BaseModel):
    amount: float
    payment_method: Optional[str] = "Direct Bank Wire"
    paymentMethod: Optional[str] = None
    transaction_id: Optional[str] = None
    notes: Optional[str] = None

class PaymentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    student_id: str
    studentId: str
    invoice_id: Optional[str] = None
    invoiceId: Optional[str] = None
    transaction_id: str
    transactionId: str
    payment_method: str
    paymentMethod: str
    amount: float
    currency: str = "USD"
    status: str
    receipt_url: Optional[str] = None
    receiptUrl: Optional[str] = None
    paid_at: str
    paidAt: str
    created_at: Optional[str] = None

class FeeStructureBase(BaseModel):
    program_name: str
    credit_hour_fee: Optional[float] = 450.0
    lab_fee_per_term: Optional[float] = 350.0
    library_fee: Optional[float] = 150.0
    activities_fee: Optional[float] = 120.0
    total_per_term: Optional[float] = 7220.0

class FeeStructureCreate(BaseModel):
    program_name: Optional[str] = None
    programName: Optional[str] = None
    credit_hour_fee: Optional[float] = None
    creditHourFee: Optional[float] = None
    lab_fee_per_term: Optional[float] = None
    labFeePerTerm: Optional[float] = None
    library_fee: Optional[float] = None
    libraryFee: Optional[float] = None
    activities_fee: Optional[float] = None
    activitiesFee: Optional[float] = None
    total_per_term: Optional[float] = None
    totalPerTerm: Optional[float] = None

class FeeStructureUpdate(BaseModel):
    program_name: Optional[str] = None
    programName: Optional[str] = None
    credit_hour_fee: Optional[float] = None
    creditHourFee: Optional[float] = None
    lab_fee_per_term: Optional[float] = None
    labFeePerTerm: Optional[float] = None
    library_fee: Optional[float] = None
    libraryFee: Optional[float] = None
    activities_fee: Optional[float] = None
    activitiesFee: Optional[float] = None
    total_per_term: Optional[float] = None
    totalPerTerm: Optional[float] = None

class FeeStructureResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    program_name: str
    programName: str
    credit_hour_fee: float
    creditHourFee: float
    lab_fee_per_term: float
    labFeePerTerm: float
    library_fee: float
    libraryFee: float
    activities_fee: float
    activitiesFee: float
    total_per_term: float
    totalPerTerm: float

class FinanceStatsResponse(BaseModel):
    total_invoiced: float
    totalInvoiced: float
    total_collected: float
    totalCollected: float
    collectedRevenue: Optional[float] = None
    total_outstanding: float
    totalOutstanding: float
    outstandingBalance: Optional[float] = None
    collection_rate: str
    collectionRate: str
    invoices_count: int
    invoicesCount: int
    paid_count: int

    paidCount: int
    partial_count: int
    partialCount: int
    pending_count: int
    pendingCount: int
    overdue_count: int
    overdueCount: int
    active_scholarships_budget: float
    activeScholarshipsBudget: float

class BursarReceiptResponse(BaseModel):
    receipt_no: str
    receiptNo: str
    invoice_id: str
    invoiceId: str
    student_name: str
    studentName: str
    student_id: str
    studentId: str
    program: str
    term: str
    payment_method: str
    paymentMethod: str
    total_amount: float
    totalAmount: float
    paid_amount: float
    paidAmount: float
    balance: float
    issue_date: str
    issueDate: str
    settled_date: str
    settledDate: str
    bursar_name: str
    bursarName: str
    university_name: str
    universityName: str
    status: str

from typing import Optional, List
from datetime import datetime, date
from pydantic import BaseModel, ConfigDict

class InvoiceItemResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    description: str
    amount: float

class InvoiceResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    student_id: str
    invoice_number: str
    title: str
    total_amount: float
    paid_amount: float
    due_date: date
    status: str
    created_at: datetime
    items: List[InvoiceItemResponse] = []

class PaymentBase(BaseModel):
    student_id: str
    invoice_id: Optional[str] = None
    payment_method: str = "Credit Card"
    amount: float
    currency: str = "USD"

class PaymentCreate(BaseModel):
    invoice_id: Optional[str] = None
    payment_method: str = "Credit Card"
    amount: float
    card_number: Optional[str] = None
    card_holder: Optional[str] = None
    expiry: Optional[str] = None

class PaymentResponse(PaymentBase):
    model_config = ConfigDict(from_attributes=True)

    id: str
    transaction_id: str
    status: str
    receipt_url: Optional[str] = None
    paid_at: datetime
    created_at: datetime

import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Float, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from app.database.base import Base

class Payment(Base):
    __tablename__ = "payments"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    student_id = Column(String(36), ForeignKey("students.id"), nullable=False)
    invoice_id = Column(String(36), ForeignKey("invoices.id"), nullable=True)
    transaction_id = Column(String(100), unique=True, nullable=False, index=True)
    payment_method = Column(String(50), nullable=False, default="Credit Card") # Credit Card, Bank Transfer, PromptPay, PayPal
    amount = Column(Float, nullable=False)
    currency = Column(String(10), default="USD")
    status = Column(String(20), default="Completed") # Completed, Pending, Failed
    receipt_url = Column(String(255), nullable=True)
    paid_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    student = relationship("Student", back_populates="payments")
    invoice = relationship("Invoice", back_populates="payments")

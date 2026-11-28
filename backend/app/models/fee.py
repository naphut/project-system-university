import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Float, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from app.database.base import Base

class Fee(Base):
    __tablename__ = "fees"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String(150), nullable=False)
    code = Column(String(50), unique=True, nullable=False)
    category = Column(String(50), default="Tuition") # Tuition, Laboratory, Dormitory, Technology, Health, Library, Activity
    amount = Column(Float, nullable=False, default=0.0)
    currency = Column(String(10), default="USD")
    description = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    invoice_items = relationship("InvoiceItem", back_populates="fee")

class FeeStructure(Base):
    __tablename__ = "fee_structures"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    program_name = Column(String(150), nullable=False)
    program_id = Column(String(36), ForeignKey("programs.id"), nullable=True)
    credit_hour_fee = Column(Float, default=450.0)
    lab_fee_per_term = Column(Float, default=350.0)
    library_fee = Column(Float, default=150.0)
    activities_fee = Column(Float, default=120.0)
    total_per_term = Column(Float, default=7220.0)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    @property
    def programName(self) -> str:
        return self.program_name

    @property
    def creditHourFee(self) -> float:
        return float(self.credit_hour_fee or 0.0)

    @property
    def labFeePerTerm(self) -> float:
        return float(self.lab_fee_per_term or 0.0)

    @property
    def libraryFee(self) -> float:
        return float(self.library_fee or 0.0)

    @property
    def activitiesFee(self) -> float:
        return float(self.activities_fee or 0.0)

    @property
    def totalPerTerm(self) -> float:
        return float(self.total_per_term or 0.0)


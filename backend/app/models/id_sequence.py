import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Integer, DateTime
from app.database.base import Base

class IdSequence(Base):
    __tablename__ = "id_sequences"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    sequence_key = Column(String(50), unique=True, nullable=False, index=True) # e.g. "STUDENT_2026", "INVOICE_2026"
    last_number = Column(Integer, nullable=False, default=0)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

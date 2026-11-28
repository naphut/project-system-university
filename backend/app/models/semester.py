import uuid
from datetime import datetime, timezone, date
from sqlalchemy import Column, String, Boolean, Date, DateTime, ForeignKey, Integer
from sqlalchemy.orm import relationship
from app.database.base import Base

class Semester(Base):
    __tablename__ = "semesters"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    academic_year_id = Column(String(36), ForeignKey("academic_years.id"), nullable=False)
    name = Column(String(100), nullable=False) # e.g. "Fall Semester 2025"
    term_number = Column(Integer, default=1)
    start_date = Column(Date, nullable=False)
    end_date = Column(Date, nullable=False)
    is_current = Column(Boolean, default=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    academic_year = relationship("AcademicYear", back_populates="semesters")
    classes = relationship("ClassModel", back_populates="semester")
    enrollments = relationship("Enrollment", back_populates="semester")
    invoices = relationship("Invoice", back_populates="semester")

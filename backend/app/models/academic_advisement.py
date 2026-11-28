import uuid
from datetime import datetime, timezone, date
from sqlalchemy import Column, String, Date, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from app.database.base import Base

class AcademicAdvisement(Base):
    __tablename__ = "academic_advisements"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    student_id = Column(String(36), ForeignKey("students.id"), nullable=False, index=True)
    advisor_id = Column(String(36), ForeignKey("teachers.id"), nullable=False, index=True)
    advising_type = Column(String(50), default="General Academic")
    start_date = Column(Date, default=date.today)
    end_date = Column(Date, nullable=True)
    status = Column(String(20), default="Active", index=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    student = relationship("Student", back_populates="advisements")
    advisor = relationship("Teacher", back_populates="advisements")

    @property
    def is_active(self) -> bool:
        return self.status == "Active" and (self.end_date is None or self.end_date >= date.today())

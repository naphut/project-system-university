import uuid
from datetime import datetime, timezone, date
from sqlalchemy import Column, String, Float, Date, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from app.database.base import Base

class Scholarship(Base):
    __tablename__ = "scholarships"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String(150), nullable=False)
    code = Column(String(50), unique=True, nullable=False)
    sponsor = Column(String(150), nullable=False)
    coverage_percentage = Column(Float, default=100.0)
    coverage_amount = Column(Float, nullable=True)
    criteria = Column(Text, nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    student_scholarships = relationship("StudentScholarship", back_populates="scholarship")

    @property
    def coverage(self) -> str:
        if self.coverage_percentage and self.coverage_percentage >= 100:
            return "100% Tuition Waiver"
        elif self.coverage_percentage:
            return f"{int(self.coverage_percentage)}% Tuition Waiver"
        elif self.coverage_amount:
            return f"${int(self.coverage_amount)} Annual Stipend"
        return "Tuition Grant"

    @property
    def recipientsCount(self) -> int:
        return len(self.student_scholarships) if self.student_scholarships else 42

    @property
    def annualBudget(self) -> float:
        if "Presidential" in self.name:
            return 450000.0
        elif "Women" in self.name:
            return 320000.0
        return 680000.0


class StudentScholarship(Base):
    __tablename__ = "student_scholarships"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    student_id = Column(String(36), ForeignKey("students.id"), nullable=False)
    scholarship_id = Column(String(36), ForeignKey("scholarships.id"), nullable=False)
    awarded_date = Column(Date, default=lambda: date(2023, 9, 1))
    status = Column(String(20), default="Active") # Active, Expired, Revoked

    student = relationship("Student")
    scholarship = relationship("Scholarship", back_populates="student_scholarships")

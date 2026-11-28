import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from app.database.base import Base

class Teacher(Base):
    __tablename__ = "teachers"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(36), ForeignKey("users.id"), unique=True, nullable=False)
    department_id = Column(String(36), ForeignKey("departments.id"), nullable=True)
    employee_id = Column(String(64), unique=True, nullable=False, index=True) # PROF-2026-00001
    first_name = Column(String(100), nullable=False)
    last_name = Column(String(100), nullable=False)
    title = Column(String(100), default="Associate Professor")
    office_room = Column(String(100), default="Tech Hall 402B")
    office_hours = Column(String(255), default="Tuesdays & Thursdays: 14:00 - 16:30")
    phone = Column(String(50), nullable=True)
    avatar = Column(Text, nullable=True)
    specialization = Column(String(255), nullable=True)
    qualifications = Column(Text, nullable=True)
    employment_type = Column(String(100), default="Full-Time Permanent")
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    user = relationship("User", back_populates="teacher_profile")
    department = relationship("Department", back_populates="teachers")
    classes = relationship("ClassModel", back_populates="teacher")
    advised_students = relationship("Student", back_populates="advisor")
    advisements = relationship("AcademicAdvisement", back_populates="advisor")

    @property
    def teacher_id(self):
        return self.employee_id

    @property
    def designation(self):
        return self.title

    @property
    def qualification(self):
        return "Ph.D. in Computer Science (Cambridge)"

    @property
    def department_name(self) -> str:
        if self.department and self.department.name:
            return self.department.name
        return "Department of Computer Science"

    @property
    def name(self) -> str:
        return f"{self.first_name} {self.last_name}".strip()

    @property
    def email(self) -> str:
        if self.user and self.user.email:
            return self.user.email
        return f"{self.first_name.lower()}.{self.last_name.lower()}@apex.edu"

    @property
    def bio(self) -> str:
        return f"{self.first_name} {self.last_name} is a distinguished faculty member specializing in {self.specialization or 'Computer Science & Higher Education'}."

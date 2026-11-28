import uuid
from datetime import datetime, timezone, date
from sqlalchemy import Column, String, Float, Integer, Date, DateTime, ForeignKey, Table, Text
from sqlalchemy.orm import relationship
from app.database.base import Base

parent_student_association = Table(
    "parent_students",
    Base.metadata,
    Column("parent_id", String(36), ForeignKey("parents.id"), primary_key=True),
    Column("student_id", String(36), ForeignKey("students.id"), primary_key=True),
)

class Student(Base):
    __tablename__ = "students"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(36), ForeignKey("users.id"), unique=True, nullable=False)
    student_id = Column(String(64), unique=True, nullable=False, index=True) # STU-2026-00001
    national_id = Column(String(64), nullable=True)
    first_name = Column(String(100), nullable=False)
    last_name = Column(String(100), nullable=False)
    dob = Column(Date, nullable=True)
    gender = Column(String(20), default="Female")
    blood_group = Column(String(10), default="O+")
    phone = Column(String(50), nullable=True)
    avatar = Column(Text, nullable=True)
    program_id = Column(String(36), ForeignKey("programs.id"), nullable=True)
    advisor_id = Column(String(36), ForeignKey("teachers.id"), nullable=True)
    admission_date = Column(Date, default=lambda: date(2023, 8, 15))
    expected_graduation = Column(String(20), default="June 2027")
    year_level = Column(String(50), default="Year 3 (Junior)")
    academic_status = Column(String(100), default="Dean's Honor List (Good Standing)")
    cgpa = Column(Float, default=3.92)
    credits_earned = Column(Integer, default=98)
    attendance_rate = Column(Float, default=98.2)
    dormitory_room = Column(String(100), default="Cambridge Residential College, Suite 408")
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    user = relationship("User", back_populates="student_profile")
    program = relationship("Program", back_populates="students")
    advisor = relationship("Teacher", back_populates="advised_students")
    parents = relationship("Parent", secondary=parent_student_association, back_populates="students")
    enrollments = relationship("Enrollment", back_populates="student")
    attendances = relationship("Attendance", back_populates="student")
    grades = relationship("Grade", back_populates="student")
    invoices = relationship("Invoice", back_populates="student")
    payments = relationship("Payment", back_populates="student")
    library_loans = relationship("LibraryLoan", back_populates="student")
    graduation_petition = relationship("Graduation", back_populates="student", uselist=False)
    advisements = relationship("AcademicAdvisement", back_populates="student", cascade="all, delete-orphan")

    @property
    def name(self) -> str:
        return f"{self.first_name} {self.last_name}".strip()


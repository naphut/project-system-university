import uuid
from datetime import datetime, timezone, date
from sqlalchemy import Column, String, Boolean, Date, DateTime, ForeignKey, Float, Integer
from sqlalchemy.orm import relationship
from app.database.base import Base

class Graduation(Base):
    __tablename__ = "graduations"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    student_id = Column(String(36), ForeignKey("students.id"), unique=True, nullable=False)
    petition_date = Column(Date, default=lambda: date.today())
    expected_term = Column(String(50), default="Spring 2026")
    status = Column(String(50), default="Pending Requirements") # Approved for Graduation, Pending Requirements, Under Review, Graduated
    
    # Pillar 1: Academic Credits
    credits_required = Column(Float, default=130.0)
    credits_completed = Column(Float, default=130.0)
    credits_satisfied = Column(Boolean, default=True)

    # Pillar 2: CGPA
    gpa_minimum = Column(Float, default=2.00)
    gpa_actual = Column(Float, default=3.86)
    gpa_satisfied = Column(Boolean, default=True)

    # Pillar 3: Bursar Tuition Clearance
    fee_outstanding = Column(Float, default=0.0)
    fee_satisfied = Column(Boolean, default=True)

    # Pillar 4: Library Clearance
    library_unreturned_books = Column(Float, default=0.0)
    library_fines = Column(Float, default=0.0)
    library_satisfied = Column(Boolean, default=True)

    # Approval Sign-offs
    department_approval = Column(Boolean, default=True)
    registrar_approval = Column(Boolean, default=False)

    academic_clearance = Column(Boolean, default=True)
    library_clearance = Column(Boolean, default=True)
    finance_clearance = Column(Boolean, default=True)

    gown_size = Column(String(10), default="M")
    attending_ceremony = Column(Boolean, default=True)
    degree_awarded = Column(String(150), default="Bachelor of Science in Computer Science")
    honors = Column(String(100), default="Summa Cum Laude")
    ceremony_date = Column(Date, nullable=True)
    remarks = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    student = relationship("Student", back_populates="graduation_petition")

    @property
    def studentName(self) -> str:
        if self.student:
            return f"{self.student.first_name} {self.student.last_name}"
        return "Student Candidate"

    @property
    def studentId(self) -> str:
        if self.student:
            return self.student.student_id
        return "STU-2022-001"

    @property
    def program(self) -> str:
        if self.student and self.student.program:
            return self.student.program.name
        return self.degree_awarded or "B.Sc. in Computer Science"

    @property
    def expectedTerm(self) -> str:
        return self.expected_term or "Spring 2026"

    @property
    def submissionDate(self) -> str:
        return str(self.petition_date) if self.petition_date else "2026-01-15"

    @property
    def creditCheck(self) -> dict:
        return {
            "required": self.credits_required or 130,
            "completed": self.credits_completed or 130,
            "satisfied": bool(self.credits_satisfied)
        }

    @property
    def gpaCheck(self) -> dict:
        return {
            "minimum": self.gpa_minimum or 2.00,
            "actual": self.gpa_actual or 3.86,
            "satisfied": bool(self.gpa_satisfied)
        }

    @property
    def feeClearance(self) -> dict:
        return {
            "outstanding": self.fee_outstanding or 0.0,
            "satisfied": bool(self.fee_satisfied)
        }

    @property
    def libraryClearance(self) -> dict:
        return {
            "unreturnedBooks": int(self.library_unreturned_books or 0),
            "fines": self.library_fines or 0.0,
            "satisfied": bool(self.library_satisfied)
        }

    @property
    def departmentApproval(self) -> bool:
        return bool(self.department_approval)

    @property
    def registrarApproval(self) -> bool:
        return bool(self.registrar_approval)

    @property
    def overallStatus(self) -> str:
        return self.status or "Pending Requirements"

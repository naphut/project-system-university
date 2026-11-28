import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Float, DateTime, ForeignKey, UniqueConstraint, Index
from sqlalchemy.orm import relationship
from app.database.base import Base

class Grade(Base):
    __tablename__ = "grades"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    student_id = Column(String(36), ForeignKey("students.id"), nullable=False, index=True)
    enrollment_id = Column(String(36), ForeignKey("enrollments.id"), nullable=True)
    assignment_score = Column(Float, default=0.0)
    quiz_score = Column(Float, default=0.0)
    midterm_score = Column(Float, default=0.0)
    final_score = Column(Float, default=0.0)
    total_score = Column(Float, default=0.0)
    letter_grade = Column(String(5), default="A") # A+, A, B+, B, C+, C, D, F
    grade_point = Column(Float, default=4.0) # 4.0, 3.5, 3.0, 2.5, 2.0, 1.0, 0.0
    status = Column(String(20), default="Official") # Draft, Submitted, Official
    course_code = Column(String(50), nullable=True)
    course_name = Column(String(150), nullable=True)
    semester = Column(String(50), default="Fall 2025")
    credits = Column(Float, default=3.0)
    remarks = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    __table_args__ = (
        UniqueConstraint("student_id", "enrollment_id", name="uq_student_enrollment_grade"),
    )

    student = relationship("Student", back_populates="grades")
    enrollment = relationship("Enrollment", back_populates="grades")

    @property
    def student_name(self) -> str:
        if self.student:
            return f"{self.student.first_name} {self.student.last_name}"
        return "Student"

    @property
    def student_code(self) -> str:
        if self.student:
            return self.student.student_id
        return ""

    @property
    def gradeLetter(self) -> str:
        return self.letter_grade or "A"

    @property
    def gradePoint(self) -> float:
        return self.grade_point or 4.0

    @property
    def totalScore(self) -> float:
        return self.total_score or 0.0

    @property
    def assignmentScore(self) -> float:
        return self.assignment_score or 0.0

    @property
    def quizScore(self) -> float:
        return self.quiz_score or 0.0

    @property
    def midtermScore(self) -> float:
        return self.midterm_score or 0.0

    @property
    def finalScore(self) -> float:
        return self.final_score or 0.0

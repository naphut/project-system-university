import uuid
from datetime import datetime, timezone, date
from sqlalchemy import Column, String, Date, DateTime, ForeignKey, UniqueConstraint
from sqlalchemy.orm import relationship
from app.database.base import Base

class Attendance(Base):
    __tablename__ = "attendances"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    class_id = Column(String(36), ForeignKey("classes.id"), nullable=False)
    student_id = Column(String(36), ForeignKey("students.id"), nullable=False)
    date = Column(Date, default=lambda: date.today(), nullable=False)
    time_slot = Column(String(50), nullable=True) # "09:00 - 10:30"
    topic = Column(String(255), nullable=True) # Dynamic Programming Knapsack
    status = Column(String(20), default="Present") # Present, Late, Absent, Excused
    remarks = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    __table_args__ = (UniqueConstraint("class_id", "student_id", "date", name="uq_class_student_date"),)

    class_obj = relationship("ClassModel", back_populates="attendances")
    student = relationship("Student", back_populates="attendances")

    @property
    def class_model(self):
        return self.class_obj

import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Integer, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database.base import Base

class Examination(Base):
    __tablename__ = "examinations"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    class_id = Column(String(36), ForeignKey("classes.id"), nullable=True)
    title = Column(String(150), nullable=True)
    course_code = Column(String(50), nullable=True)
    course_name = Column(String(150), nullable=True)
    exam_type = Column(String(50), default="Midterm Exam") # Quiz, Midterm Exam, Final Exam
    exam_date = Column(DateTime, nullable=False)
    start_time = Column(String(20), nullable=True, default="09:00")
    end_time = Column(String(20), nullable=True, default="11:00")
    room_name = Column(String(100), nullable=True, default="Auditorium Turing A")
    invigilator = Column(String(100), nullable=True, default="Dr. Gregory Vance")
    total_points = Column(Integer, default=100)
    weight_percentage = Column(Integer, default=25)
    seat_allocation = Column(String(100), default="Row C, Seat 14")
    instructions = Column(String(255), nullable=True)
    status = Column(String(50), default="Scheduled") # Scheduled, Upcoming, In Progress, Graded, Completed
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    class_obj = relationship("ClassModel", back_populates="examinations")

    @property
    def class_model(self):
        return self.class_obj

    @property
    def total_marks(self):
        return self.total_points

    @total_marks.setter
    def total_marks(self, val):
        self.total_points = int(val) if val is not None else 100

    @property
    def room_id(self):
        return self.class_obj.room_id if self.class_obj else None

    @property
    def room(self):
        return self.class_obj.room if self.class_obj else None

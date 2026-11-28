import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Integer, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database.base import Base

class ClassModel(Base):
    __tablename__ = "classes"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    section_code = Column(String(50), nullable=False) # CS301-SEC01
    course_id = Column(String(36), ForeignKey("courses.id"), nullable=False)
    semester_id = Column(String(36), ForeignKey("semesters.id"), nullable=False)
    teacher_id = Column(String(36), ForeignKey("teachers.id"), nullable=True)
    room_id = Column(String(36), ForeignKey("rooms.id"), nullable=True)
    capacity = Column(Integer, default=30)
    enrolled_count = Column(Integer, default=0)
    status = Column(String(20), default="Open") # Open, Closed, Waitlisted
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    course = relationship("Course", back_populates="classes")
    semester = relationship("Semester", back_populates="classes")
    teacher = relationship("Teacher", back_populates="classes")
    room = relationship("Room", back_populates="classes")
    enrollments = relationship("Enrollment", back_populates="class_obj")
    schedules = relationship("Schedule", back_populates="class_obj")
    attendances = relationship("Attendance", back_populates="class_obj")
    assignments = relationship("Assignment", back_populates="class_obj")
    examinations = relationship("Examination", back_populates="class_obj")

import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Integer, Boolean, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database.base import Base

class Curriculum(Base):
    __tablename__ = "curriculums"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    program_id = Column(String(36), ForeignKey("programs.id"), nullable=False)
    course_id = Column(String(36), ForeignKey("courses.id"), nullable=False)
    year_level = Column(Integer, default=1)
    semester_number = Column(Integer, default=1)
    is_core = Column(Boolean, default=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    program = relationship("Program", back_populates="curricula")
    course = relationship("Course", back_populates="curriculum_links")

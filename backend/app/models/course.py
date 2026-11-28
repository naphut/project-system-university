import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Integer, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database.base import Base

class Course(Base):
    __tablename__ = "courses"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    code = Column(String(50), unique=True, nullable=False, index=True) # CS-301
    name = Column(String(255), nullable=False)
    credits = Column(Integer, default=3)
    department_id = Column(String(36), ForeignKey("departments.id"), nullable=True)
    syllabus = Column(Text, nullable=True)
    prerequisites = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    classes = relationship("ClassModel", back_populates="course")
    curriculum_links = relationship("Curriculum", back_populates="course")

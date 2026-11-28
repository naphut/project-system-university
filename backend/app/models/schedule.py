import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Integer, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database.base import Base

class Schedule(Base):
    __tablename__ = "schedules"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    class_id = Column(String(36), ForeignKey("classes.id"), nullable=False)
    room_id = Column(String(36), ForeignKey("rooms.id"), nullable=True)
    day_of_week = Column(String(20), nullable=False) # Monday, Tuesday, etc.
    start_time = Column(String(10), nullable=False) # "09:00"
    end_time = Column(String(10), nullable=False) # "10:30"
    session_type = Column(String(50), default="Lecture") # Lecture, Lab, Seminar
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    class_obj = relationship("ClassModel", back_populates="schedules")
    room = relationship("Room", back_populates="schedules")

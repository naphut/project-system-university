import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Integer, DateTime
from sqlalchemy.orm import relationship
from app.database.base import Base

class Room(Base):
    __tablename__ = "rooms"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    building = Column(String(100), nullable=False) # Tech Hall, Science Annex
    room_number = Column(String(50), nullable=False)
    name = Column(String(100), nullable=False) # Tech Hall 302, Auditorium 401
    capacity = Column(Integer, default=30)
    room_type = Column(String(50), default="Lecture Hall") # Lab, Lecture Hall, Seminar
    floor = Column(Integer, default=1)
    status = Column(String(50), default="Available")
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    classes = relationship("ClassModel", back_populates="room")
    schedules = relationship("Schedule", back_populates="room")

import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database.base import Base
from app.models.student import parent_student_association

class Parent(Base):
    __tablename__ = "parents"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(36), ForeignKey("users.id"), unique=True, nullable=False)
    guardian_id = Column(String(64), unique=True, nullable=False, index=True) # GUA-2026-00001
    name = Column(String(100), nullable=False) # Robert & Grace Chen
    primary_contact = Column(String(100), default="Robert Chen")
    relation = Column(String(100), default="Father & Mother (Primary Guardians)")
    phone = Column(String(50), default="+1 (555) 882-9901")
    address = Column(String(255), default="742 Evergreen Terrace, Palo Alto, CA 94301")
    occupation = Column(String(100), nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    user = relationship("User", back_populates="parent_profile")
    students = relationship("Student", secondary=parent_student_association, back_populates="parents")

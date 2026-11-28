import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Boolean, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database.base import Base

class UserSession(Base):
    __tablename__ = "user_sessions"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(36), ForeignKey("users.id"), nullable=False, index=True)
    device = Column(String(150), default="Admin Workstation (Primary)")
    os = Column(String(100), default="macOS Sonoma (Darwin 24.0.0)")
    browser = Column(String(100), default="Chrome (Blink Engine)")
    ip = Column(String(64), default="127.0.0.1")
    location = Column(String(150), default="Metropolis Campus • Network Operations Center")
    is_current = Column(Boolean, default=True)
    last_active = Column(String(100), default="Active Now")
    status = Column(String(100), default="Encrypted (TLS 1.3 / AES-256)")
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    user = relationship("User", back_populates="sessions")

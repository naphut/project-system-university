import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from app.database.base import Base

class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(36), ForeignKey("users.id"), nullable=True)
    action = Column(String(100), nullable=False)
    resource = Column(String(100), nullable=False)
    ip_address = Column(String(50), nullable=True)
    user_agent = Column(String(255), nullable=True)
    details = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    user = relationship("User", back_populates="audit_logs")

    @property
    def user_name(self) -> str:
        return self.user.username if self.user else "system"

    @property
    def target(self) -> str:
        return self.resource

    @property
    def ip(self) -> str:
        return self.ip_address or "127.0.0.1"

    @property
    def timestamp(self) -> str:
        return self.created_at.strftime("%Y-%m-%d %H:%M:%S") if self.created_at else ""

import uuid
import json
from datetime import datetime, timezone
from sqlalchemy import Column, String, DateTime, Text
from sqlalchemy.orm import relationship
from app.database.base import Base

class Role(Base):
    __tablename__ = "roles"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String(50), unique=True, nullable=False, index=True) # admin, teacher, student, parent
    description = Column(String(255), nullable=True)
    permissions = Column(Text, nullable=True) # JSON array of permission strings
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    users = relationship("User", back_populates="role")

    @property
    def usersCount(self) -> int:
        return len(self.users) if self.users else 0

    @property
    def permission_list(self) -> list:
        if not self.permissions:
            return []
        try:
            return json.loads(self.permissions)
        except Exception:
            return [p.strip() for p in self.permissions.split(",") if p.strip()]

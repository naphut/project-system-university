import json
from datetime import datetime, timezone
from sqlalchemy import Column, String, DateTime, Text
from app.database.base import Base

class SystemSetting(Base):
    __tablename__ = "system_settings"

    id = Column(String(50), primary_key=True) # e.g. 'general', 'branding', 'academic', 'gradingCutoffs', 'notifications', 'security'
    category = Column(String(50), nullable=False, index=True)
    value = Column(Text, nullable=False) # JSON payload of settings
    description = Column(String(255), nullable=True)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))
    updated_by = Column(String(100), nullable=True, default="admin")

    @property
    def parsed_value(self):
        try:
            return json.loads(self.value)
        except Exception:
            return {}

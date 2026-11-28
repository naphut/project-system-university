import uuid
from typing import Optional
from sqlalchemy.orm import Session
from app.models.audit_log import AuditLog

class BaseService:
    """Base class for enterprise services providing shared utilities and logging."""

    @staticmethod
    def record_audit(
        db: Session,
        user_id: Optional[str],
        action: str,
        resource: str,
        details: str,
        ip_address: str = "127.0.0.1"
    ) -> Optional[str]:
        """Record an immutable security or operational audit event."""
        try:
            log_id = f"AUD-{str(uuid.uuid4())[:8].upper()}"
            log_entry = AuditLog(
                id=log_id,
                user_id=user_id or "SYSTEM",
                action=action,
                resource=resource,
                details=details,
                ip_address=ip_address
            )
            db.add(log_entry)
            db.flush()
            return log_id
        except Exception:
            return None

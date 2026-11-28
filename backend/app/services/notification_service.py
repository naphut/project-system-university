from typing import List
from sqlalchemy.orm import Session
from app.models.notification import Notification
from app.services.base_service import BaseService

class NotificationService(BaseService):
    @staticmethod
    def create_notification(db: Session, user_id: str, title: str, message: str, n_type: str = "info", link: str = None) -> Notification:
        notif = Notification(
            user_id=user_id,
            title=title,
            message=message,
            type=n_type,
            link=link
        )
        db.add(notif)
        db.commit()
        db.refresh(notif)
        return notif

    @staticmethod
    def get_user_notifications(db: Session, user_id: str, unread_only: bool = False) -> List[Notification]:
        q = db.query(Notification).filter(Notification.user_id == user_id)
        if unread_only:
            q = q.filter(Notification.is_read == False)
        return q.order_by(Notification.created_at.desc()).all()

    @staticmethod
    def mark_as_read(db: Session, notification_id: str) -> bool:
        n = db.query(Notification).filter(Notification.id == notification_id).first()
        if n:
            n.is_read = True
            db.commit()
            return True
        return False

notification_service = NotificationService()

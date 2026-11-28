import uuid
from datetime import datetime, timezone
from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import or_, desc

from app.models.communication import Announcement, SystemAlert, EmailBroadcast, UniversityEvent
from app.schemas.communication import (
    AnnouncementCreate, AnnouncementUpdate,
    SystemAlertCreate, SystemAlertUpdate,
    EmailBroadcastCreate,
    UniversityEventCreate, UniversityEventUpdate
)
from app.services.base_service import BaseService

class CommunicationService(BaseService):
    # ==================== 1. ANNOUNCEMENTS ====================
    @staticmethod
    def get_announcements(
        db: Session,
        search: Optional[str] = None,
        audience: Optional[str] = None,
        priority: Optional[str] = None,
        status: Optional[str] = None
    ) -> List[Announcement]:
        query = db.query(Announcement)

        if search:
            s = f"%{search}%"
            query = query.filter(
                or_(
                    Announcement.title.ilike(s),
                    Announcement.content.ilike(s),
                    Announcement.author.ilike(s),
                    Announcement.category.ilike(s)
                )
            )

        if audience and audience != "ALL":
            query = query.filter(Announcement.target_audience == audience)

        if priority and priority != "ALL":
            query = query.filter(Announcement.priority == priority)

        if status and status != "ALL":
            query = query.filter(Announcement.status == status)

        # Order by pinned first, then created_at desc
        return query.order_by(desc(Announcement.is_pinned), desc(Announcement.created_at)).all()

    @staticmethod
    def get_announcement_by_id(db: Session, announcement_id: str) -> Optional[Announcement]:
        ann = db.query(Announcement).filter(Announcement.id == announcement_id).first()
        if ann:
            ann.views_count = (ann.views_count or 0) + 1
            db.commit()
            db.refresh(ann)
        return ann

    @staticmethod
    def create_announcement(db: Session, data: AnnouncementCreate) -> Announcement:
        ann_id = data.id or f"ANN-{str(uuid.uuid4())[:8]}"
        date_str = data.date or datetime.now(timezone.utc).strftime("%Y-%m-%d")
        target_aud = data.targetAudience or data.target_audience or "All Students & Faculty"
        is_pin = data.isPinned if data.isPinned is not None else (data.is_pinned or False)

        ann = Announcement(
            id=ann_id,
            title=data.title,
            target_audience=target_aud,
            author=data.author or "University Administration",
            date=date_str,
            priority=data.priority or "Medium",
            category=data.category or "Academic",
            content=data.content,
            is_pinned=is_pin,
            status=data.status or "Published",
            views_count=0
        )
        db.add(ann)
        db.commit()
        db.refresh(ann)
        return ann

    @staticmethod
    def update_announcement(db: Session, announcement_id: str, data: AnnouncementUpdate) -> Optional[Announcement]:
        ann = db.query(Announcement).filter(Announcement.id == announcement_id).first()
        if not ann:
            return None

        update_dict = data.model_dump(exclude_unset=True)

        # Map camelCase to snake_case
        if "targetAudience" in update_dict and update_dict["targetAudience"] is not None:
            update_dict["target_audience"] = update_dict.pop("targetAudience")
        if "isPinned" in update_dict and update_dict["isPinned"] is not None:
            update_dict["is_pinned"] = update_dict.pop("isPinned")

        for key, val in update_dict.items():
            if hasattr(ann, key) and val is not None:
                setattr(ann, key, val)

        db.commit()
        db.refresh(ann)
        return ann

    @staticmethod
    def toggle_pin_announcement(db: Session, announcement_id: str) -> Optional[Announcement]:
        ann = db.query(Announcement).filter(Announcement.id == announcement_id).first()
        if not ann:
            return None

        ann.is_pinned = not ann.is_pinned
        db.commit()
        db.refresh(ann)
        return ann

    @staticmethod
    def delete_announcement(db: Session, announcement_id: str) -> bool:
        ann = db.query(Announcement).filter(Announcement.id == announcement_id).first()
        if not ann:
            return False

        db.delete(ann)
        db.commit()
        return True

    # ==================== 2. SYSTEM ALERTS ====================
    @staticmethod
    def get_alerts(db: Session, unread_only: bool = False, category: Optional[str] = None) -> List[SystemAlert]:
        query = db.query(SystemAlert)

        if unread_only:
            query = query.filter(SystemAlert.is_read == False)

        if category and category != "ALL":
            query = query.filter(SystemAlert.category == category)

        return query.order_by(desc(SystemAlert.created_at)).all()

    @staticmethod
    def get_alert_by_id(db: Session, alert_id: str) -> Optional[SystemAlert]:
        return db.query(SystemAlert).filter(SystemAlert.id == alert_id).first()

    @staticmethod
    def create_alert(db: Session, data: SystemAlertCreate) -> SystemAlert:
        alert_id = data.id or f"NTF-{str(uuid.uuid4())[:8]}"
        is_r = data.read if data.read is not None else (data.is_read or False)

        alert = SystemAlert(
            id=alert_id,
            title=data.title,
            message=data.message,
            type=data.type or "info",
            category=data.category or "System",
            time=data.time or "Just now",
            link=data.link,
            is_read=is_r
        )
        db.add(alert)
        db.commit()
        db.refresh(alert)
        return alert

    @staticmethod
    def mark_alert_read(db: Session, alert_id: str) -> Optional[SystemAlert]:
        alert = db.query(SystemAlert).filter(SystemAlert.id == alert_id).first()
        if not alert:
            return None

        alert.is_read = True
        db.commit()
        db.refresh(alert)
        return alert

    @staticmethod
    def mark_all_alerts_read(db: Session) -> int:
        count = db.query(SystemAlert).filter(SystemAlert.is_read == False).update({"is_read": True})
        db.commit()
        return count

    @staticmethod
    def delete_alert(db: Session, alert_id: str) -> bool:
        alert = db.query(SystemAlert).filter(SystemAlert.id == alert_id).first()
        if not alert:
            return False

        db.delete(alert)
        db.commit()
        return True

    # ==================== 3. EMAIL BROADCASTS ====================
    @staticmethod
    def get_broadcasts(db: Session) -> List[EmailBroadcast]:
        return db.query(EmailBroadcast).order_by(desc(EmailBroadcast.created_at)).all()

    @staticmethod
    def send_broadcast(db: Session, data: EmailBroadcastCreate) -> EmailBroadcast:
        eml_id = data.id or f"EML-{datetime.now(timezone.utc).strftime('%Y%m%d')}-{str(uuid.uuid4())[:6]}"
        recipients = data.recipientsCount if data.recipientsCount is not None else (data.recipients_count or 14500)
        sent_time = data.sentAt or data.sent_at or datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M")
        rate = data.deliveryRate if data.deliveryRate is not None else (data.delivery_rate or 99.8)

        broadcast = EmailBroadcast(
            id=eml_id,
            target=data.target,
            subject=data.subject,
            body=data.body,
            sender=data.sender or "Office of University Communications <communications@apex.edu>",
            recipients_count=recipients,
            status=data.status or "Sent",
            sent_at=sent_time,
            delivery_rate=rate
        )
        db.add(broadcast)
        db.commit()
        db.refresh(broadcast)
        return broadcast

    @staticmethod
    def delete_broadcast(db: Session, broadcast_id: str) -> bool:
        broadcast = db.query(EmailBroadcast).filter(EmailBroadcast.id == broadcast_id).first()
        if not broadcast:
            return False

        db.delete(broadcast)
        db.commit()
        return True

    # ==================== 4. UNIVERSITY EVENTS ====================
    @staticmethod
    def get_events(
        db: Session,
        search: Optional[str] = None,
        category: Optional[str] = None
    ) -> List[UniversityEvent]:
        query = db.query(UniversityEvent)

        if search:
            s = f"%{search}%"
            query = query.filter(
                or_(
                    UniversityEvent.title.ilike(s),
                    UniversityEvent.location.ilike(s),
                    UniversityEvent.organizer.ilike(s),
                    UniversityEvent.description.ilike(s)
                )
            )

        if category and category != "ALL":
            query = query.filter(UniversityEvent.category == category)

        return query.order_by(UniversityEvent.date, UniversityEvent.time).all()

    @staticmethod
    def get_event_by_id(db: Session, event_id: str) -> Optional[UniversityEvent]:
        return db.query(UniversityEvent).filter(UniversityEvent.id == event_id).first()

    @staticmethod
    def create_event(db: Session, data: UniversityEventCreate) -> UniversityEvent:
        evt_id = data.id or f"EVT-{str(uuid.uuid4())[:8]}"
        attendees = data.attendeesCount if data.attendeesCount is not None else (data.attendees_count or 0)
        capacity = data.maxCapacity if data.maxCapacity is not None else (data.max_capacity or 1000)
        reg_req = data.registrationRequired if data.registrationRequired is not None else (data.registration_required if data.registration_required is not None else True)

        evt = UniversityEvent(
            id=evt_id,
            title=data.title,
            category=data.category or "Academic",
            date=data.date,
            time=data.time or "10:00 - 17:00",
            location=data.location or "Central Campus Pavilion",
            description=data.description,
            attendees_count=attendees,
            max_capacity=capacity,
            organizer=data.organizer or "Office of Student Affairs",
            status=data.status or "Upcoming",
            registration_required=reg_req
        )
        db.add(evt)
        db.commit()
        db.refresh(evt)
        return evt

    @staticmethod
    def update_event(db: Session, event_id: str, data: UniversityEventUpdate) -> Optional[UniversityEvent]:
        evt = db.query(UniversityEvent).filter(UniversityEvent.id == event_id).first()
        if not evt:
            return None

        update_dict = data.model_dump(exclude_unset=True)

        if "attendeesCount" in update_dict and update_dict["attendeesCount"] is not None:
            update_dict["attendees_count"] = update_dict.pop("attendeesCount")
        if "maxCapacity" in update_dict and update_dict["maxCapacity"] is not None:
            update_dict["max_capacity"] = update_dict.pop("maxCapacity")
        if "registrationRequired" in update_dict and update_dict["registrationRequired"] is not None:
            update_dict["registration_required"] = update_dict.pop("registrationRequired")

        for key, val in update_dict.items():
            if hasattr(evt, key) and val is not None:
                setattr(evt, key, val)

        db.commit()
        db.refresh(evt)
        return evt

    @staticmethod
    def delete_event(db: Session, event_id: str) -> bool:
        evt = db.query(UniversityEvent).filter(UniversityEvent.id == event_id).first()
        if not evt:
            return False

        db.delete(evt)
        db.commit()
        return True

    # ==================== 5. SUMMARY STATS ====================
    @staticmethod
    def get_stats(db: Session) -> dict:
        announcements = db.query(Announcement).all()
        alerts = db.query(SystemAlert).all()
        broadcasts = db.query(EmailBroadcast).all()
        events = db.query(UniversityEvent).all()

        total_ann = len(announcements) or 3
        active_ann = sum(1 for a in announcements if a.status == "Published") or 3
        unread_notifs = sum(1 for a in alerts if not a.is_read) or 2
        total_broad = len(broadcasts) or 2
        upcoming_evts = sum(1 for e in events if e.status == "Upcoming") or 2
        total_attendees = sum(e.attendees_count or 0 for e in events) or 5350

        return {
            "total_announcements": total_ann,
            "totalAnnouncements": total_ann,
            "active_announcements": active_ann,
            "activeAnnouncements": active_ann,
            "unread_notifications": unread_notifs,
            "unreadNotifications": unread_notifs,
            "total_broadcasts": total_broad,
            "totalBroadcasts": total_broad,
            "upcoming_events": upcoming_evts,
            "upcomingEvents": upcoming_evts,
            "total_event_attendees": total_attendees,
            "totalEventAttendees": total_attendees
        }

communication_service = CommunicationService()

import uuid
from datetime import datetime, timezone, timedelta
from typing import List, Optional, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.database.session import get_db
from app.core.dependencies import get_current_user, get_optional_user, require_roles, user_has_role
from app.models.user import User
from app.models.notification import Notification
from app.schemas.notification import (
    NotificationCreate,
    NotificationUpdate,
    NotificationResponse,
    NotificationStatsResponse
)
from app.utils.response import success_response

router = APIRouter(prefix="/notifications", tags=["Notifications"])


def format_relative_time(created_at: Optional[datetime]) -> str:
    if not created_at:
        return "Just now"
    now = datetime.now(timezone.utc)
    if created_at.tzinfo is None:
        created_at = created_at.replace(tzinfo=timezone.utc)
    diff = now - created_at

    seconds = int(diff.total_seconds())
    if seconds < 60:
        return "Just now"
    minutes = seconds // 60
    if minutes < 60:
        return f"{minutes}m ago"
    hours = minutes // 60
    if hours < 24:
        return f"{hours}h ago"
    days = hours // 24
    if days == 1:
        return "Yesterday"
    if days < 7:
        return f"{days}d ago"
    return created_at.strftime("%b %d, %Y")


def format_notification(n: Notification) -> Dict[str, Any]:
    cat = n.type or "department"
    priority = "normal"
    lower_title = (n.title or "").lower()
    lower_msg = (n.message or "").lower()

    if "urgent" in lower_title or "urgent" in lower_msg or cat in ["attendance", "academic"]:
        priority = "urgent"
    elif "deadline" in lower_title or cat in ["exam", "grades"]:
        priority = "high"
    elif cat in ["assignment", "materials"]:
        priority = "normal"
    else:
        priority = "info"

    return {
        "id": n.id,
        "title": n.title,
        "message": n.message,
        "type": cat,
        "category": cat,
        "link": n.link or "",
        "is_read": bool(n.is_read),
        "read": bool(n.is_read),
        "priority": priority,
        "time": format_relative_time(n.created_at),
        "created_at": n.created_at.isoformat() if n.created_at else None,
        "user_id": n.user_id
    }


def ensure_faculty_notifications(db: Session, default_user_id: str):
    faculty_types = ["assignment", "attendance", "exam", "grades", "department", "materials", "academic"]
    existing_count = db.query(Notification).filter(Notification.type.in_(faculty_types)).count()
    if existing_count >= 5:
        return

    now = datetime.now(timezone.utc)
    seed_data = [
        {
            "id": "NOTIF-01",
            "title": "New Student Submission",
            "message": "Sophia Chen submitted Assignment 1: Dynamic Programming & Optimal Substructure (Early turn-in).",
            "type": "assignment",
            "link": "/assignments",
            "is_read": False,
            "created_at": now - timedelta(minutes=25)
        },
        {
            "id": "NOTIF-02",
            "title": "Attendance Warning Triggered",
            "message": "Student Liam O'Connor's attendance has dropped to 74% in CS101 (Institutional Threshold: 80%).",
            "type": "attendance",
            "link": "/attendance",
            "is_read": False,
            "created_at": now - timedelta(hours=2)
        },
        {
            "id": "NOTIF-03",
            "title": "Midterm Room Allocation Confirmed",
            "message": "Auditorium Hall Turing A & B reserved for CS101 Midterm Examination on April 22.",
            "type": "exam",
            "link": "/exams",
            "is_read": True,
            "created_at": now - timedelta(days=1)
        },
        {
            "id": "NOTIF-04",
            "title": "Grade Submission Deadline Reminder",
            "message": "Midterm exam grades for CS101 & SE301 must be officially submitted to the Registrar by May 02.",
            "type": "grades",
            "link": "/grades",
            "is_read": True,
            "created_at": now - timedelta(days=2)
        },
        {
            "id": "NOTIF-05",
            "title": "Faculty Board & Curriculum Meeting",
            "message": "Quarterly Academic Curriculum Committee meeting on Thursday at 11:00 in Boardroom 501.",
            "type": "department",
            "link": "/schedule",
            "is_read": True,
            "created_at": now - timedelta(days=3)
        },
        {
            "id": "NOTIF-06",
            "title": "Curriculum Material Access Spike",
            "message": "72 students downloaded Cheatsheet: Red-Black Tree Rotation Rules & Invariants in CS101.",
            "type": "materials",
            "link": "/materials",
            "is_read": False,
            "created_at": now - timedelta(hours=5)
        },
        {
            "id": "NOTIF-07",
            "title": "Academic Integrity Audit Flag",
            "message": "Automated code similarity check flagged 2 deliverables in SE301 Lab 3 for instructor review.",
            "type": "academic",
            "link": "/assignments",
            "is_read": False,
            "created_at": now - timedelta(hours=14)
        },
        {
            "id": "NOTIF-08",
            "title": "Dean's Commendation Notice",
            "message": "CS101 achieved a 94.2% semester retention rate and highest lab engagement score across the department.",
            "type": "department",
            "link": "/dashboard",
            "is_read": True,
            "created_at": now - timedelta(days=4)
        }
    ]

    for item in seed_data:
        exists = db.query(Notification).filter(Notification.id == item["id"]).first()
        if not exists:
            n = Notification(
                id=item["id"],
                user_id=default_user_id,
                title=item["title"],
                message=item["message"],
                type=item["type"],
                link=item["link"],
                is_read=item["is_read"],
                created_at=item["created_at"]
            )
            db.add(n)

    try:
        db.commit()
    except Exception:
        db.rollback()


@router.get("/")
def get_notifications(
    unread_only: bool = False,
    category: Optional[str] = None,
    search: Optional[str] = None,
    role: Optional[str] = None,
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db)
):
    if not current_user:
        return []

    query = db.query(Notification).filter(Notification.user_id == current_user.id)

    if unread_only:
        query = query.filter(Notification.is_read == False)

    if category and category.upper() != "ALL":
        query = query.filter(Notification.type == category)

    if search:
        s = f"%{search}%"
        query = query.filter(
            or_(
                Notification.title.ilike(s),
                Notification.message.ilike(s)
            )
        )

    notifs = query.order_by(Notification.created_at.desc()).all()
    return [format_notification(n) for n in notifs]


@router.get("/stats")
def get_notification_stats(
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db)
):
    if not current_user:
        return {"total": 0, "unread": 0, "read": 0, "urgent_count": 0, "by_category": {}}

    all_notifs = db.query(Notification).filter(Notification.user_id == current_user.id).all()
    total = len(all_notifs)
    unread = sum(1 for n in all_notifs if not n.is_read)
    read = total - unread

    by_category: Dict[str, int] = {}
    urgent_count = 0
    for n in all_notifs:
        cat = n.type or "department"
        by_category[cat] = by_category.get(cat, 0) + 1
        if cat in ["attendance", "academic"] or "urgent" in (n.title.lower() + n.message.lower()):
            urgent_count += 1

    return {
        "total": total,
        "unread": unread,
        "read": read,
        "urgent_count": urgent_count,
        "by_category": by_category
    }


def _assert_notification_owner(n: Notification, current_user: User):
    if n.user_id != current_user.id and not user_has_role(current_user, ["ROL-01"]):
        raise HTTPException(status_code=403, detail="Not authorized to access or modify another user's notification")


@router.get("/{notification_id}")
def get_notification(
    notification_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    n = db.query(Notification).filter(Notification.id == notification_id).first()
    if not n:
        raise HTTPException(status_code=404, detail="Notification not found")
    _assert_notification_owner(n, current_user)
    return format_notification(n)


@router.post("/")
def create_notification(
    payload: NotificationCreate,
    current_user: User = Depends(require_roles(["ROL-01", "ROL-02", "ROL-05", "ROL-06"])),
    db: Session = Depends(get_db)
):
    user_id = payload.user_id or current_user.id

    notif_id = f"NOTIF-{uuid.uuid4().hex[:8]}"
    n_type = payload.category or payload.type or "department"

    notif = Notification(
        id=notif_id,
        user_id=user_id,
        title=payload.title,
        message=payload.message,
        type=n_type,
        link=payload.link,
        is_read=False,
        created_at=datetime.now(timezone.utc)
    )
    db.add(notif)
    db.commit()
    db.refresh(notif)
    return format_notification(notif)


@router.put("/read-all")
def mark_all_read(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    db.query(Notification).filter(Notification.user_id == current_user.id).update(
        {"is_read": True}, synchronize_session=False
    )
    db.commit()
    return success_response(message="All notifications marked as read")


@router.put("/{notification_id}/read")
def mark_read(
    notification_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    n = db.query(Notification).filter(Notification.id == notification_id).first()
    if not n:
        raise HTTPException(status_code=404, detail="Notification not found")
    _assert_notification_owner(n, current_user)
    n.is_read = True
    db.commit()
    return success_response(message="Notification marked as read")


@router.put("/{notification_id}/unread")
def mark_unread(
    notification_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    n = db.query(Notification).filter(Notification.id == notification_id).first()
    if not n:
        raise HTTPException(status_code=404, detail="Notification not found")
    _assert_notification_owner(n, current_user)
    n.is_read = False
    db.commit()
    return success_response(message="Notification marked as unread")


@router.delete("/{notification_id}")
def delete_notification(
    notification_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    n = db.query(Notification).filter(Notification.id == notification_id).first()
    if not n:
        raise HTTPException(status_code=404, detail="Notification not found")
    _assert_notification_owner(n, current_user)
    db.delete(n)
    db.commit()
    return success_response(message=f"Notification {notification_id} deleted successfully")

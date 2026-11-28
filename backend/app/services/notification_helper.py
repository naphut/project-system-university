import uuid
from datetime import datetime, timezone, timedelta
from typing import Optional
from sqlalchemy.orm import Session

from app.models.notification import Notification
from app.models.enrollment import Enrollment
from app.models.student import Student
from app.models.class_model import ClassModel


def _is_duplicate(db: Session, user_id: str, title: str, message: str, window_minutes: int = 2) -> bool:
    cutoff = datetime.now(timezone.utc) - timedelta(minutes=window_minutes)
    existing = db.query(Notification).filter(
        Notification.user_id == user_id,
        Notification.title == title,
        Notification.message == message,
        Notification.created_at >= cutoff
    ).first()
    return existing is not None


def notify_user(
    db: Session,
    user_id: Optional[str],
    title: str,
    message: str,
    notif_type: str = "academic",
    link: str = "",
    dedupe_window_minutes: int = 2
) -> Optional[Notification]:
    """Create a deduplicated notification for a single user (caller commits or flushes)."""
    if not user_id:
        return None
    try:
        if _is_duplicate(db, user_id, title, message, window_minutes=dedupe_window_minutes):
            return None
        notif = Notification(
            id=f"NOTIF-{uuid.uuid4().hex[:8].upper()}",
            user_id=user_id,
            title=title,
            message=message,
            type=notif_type,
            link=link,
            is_read=False,
            created_at=datetime.now(timezone.utc)
        )
        db.add(notif)
        db.flush()
        return notif
    except Exception as e:
        print(f"[NotificationHelper] skipped notification for {user_id}: {e}")
        return None


def notify_student_and_parents(
    db: Session,
    student: Optional[Student],
    title: str,
    message: str,
    notif_type: str = "academic",
    student_link: str = "/dashboard",
    parent_link: Optional[str] = None,
    include_parents: bool = True
) -> int:
    """Notify a student and optionally all their linked guardians."""
    if not student:
        return 0
    count = 0
    if student.user_id:
        if notify_user(db, student.user_id, title, message, notif_type, student_link):
            count += 1
    if include_parents and getattr(student, "parents", None):
        student_name = f"{student.first_name} {student.last_name}".strip()
        p_msg = f"[{student_name}] {message}"
        p_link = parent_link or student_link
        seen_parent_users = set()
        for parent in student.parents:
            p_uid = getattr(parent, "user_id", None)
            if p_uid and p_uid not in seen_parent_users:
                seen_parent_users.add(p_uid)
                if notify_user(db, p_uid, title, p_msg, notif_type, p_link):
                    count += 1
    return count


def notify_class_students(
    db: Session,
    class_id: Optional[str],
    title: str,
    message: str,
    notif_type: str = "assignment",
    link: str = "/assignments",
    include_parents: bool = False
) -> int:
    """Notify all actively enrolled students in a class section."""
    if not class_id:
        return 0
    enrollments = db.query(Enrollment).filter(
        Enrollment.class_id == class_id,
        Enrollment.status.in_(["Enrolled", "Approved", "Active"])
    ).all()
    count = 0
    seen_students = set()
    for enr in enrollments:
        stu = enr.student
        if stu and stu.id not in seen_students:
            seen_students.add(stu.id)
            count += notify_student_and_parents(
                db, stu, title, message, notif_type,
                student_link=link, include_parents=include_parents
            )
    return count


def notify_schedule_change(
    db: Session,
    class_id: Optional[str],
    title: str,
    message: str
) -> int:
    """Notify both assigned instructor and enrolled students when a class schedule changes."""
    if not class_id:
        return 0
    count = 0
    cls = db.query(ClassModel).filter(ClassModel.id == class_id).first()
    if cls and cls.teacher and cls.teacher.user_id:
        if notify_user(db, cls.teacher.user_id, title, message, "academic", "/schedule"):
            count += 1
    count += notify_class_students(db, class_id, title, message, "academic", "/schedule", include_parents=False)
    return count

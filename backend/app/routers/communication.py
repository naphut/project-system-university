from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.core.dependencies import get_current_user, require_roles
from app.models.user import User
from app.services.communication_service import communication_service
from app.schemas.communication import (
    AnnouncementCreate, AnnouncementUpdate, AnnouncementResponse,
    SystemAlertCreate, SystemAlertUpdate, SystemAlertResponse,
    EmailBroadcastCreate, EmailBroadcastResponse,
    UniversityEventCreate, UniversityEventUpdate, UniversityEventResponse,
    CommunicationStatsResponse
)

router = APIRouter(prefix="/communication", tags=["Communication Center"])

COMM_ADMIN_ROLES = ["ROL-01", "ROL-02", "ROL-05"]
COMM_AUTHOR_ROLES = ["ROL-01", "ROL-02", "ROL-05", "ROL-06"]

# ==================== 1. ANNOUNCEMENTS ====================

@router.get("/announcements", response_model=List[AnnouncementResponse])
def get_announcements(
    search: Optional[str] = Query(None, description="Search by title, author, or content"),
    audience: Optional[str] = Query(None, description="Filter by target audience"),
    priority: Optional[str] = Query(None, description="Filter by priority level"),
    status: Optional[str] = Query(None, description="Filter by publication status"),
    db: Session = Depends(get_db)
):
    """Retrieve all campus announcements with optional filters."""
    return communication_service.get_announcements(
        db, search=search, audience=audience, priority=priority, status=status
    )

@router.get("/announcements/{announcement_id}", response_model=AnnouncementResponse)
def get_announcement_by_id(announcement_id: str, db: Session = Depends(get_db)):
    """Fetch single announcement details."""
    ann = communication_service.get_announcement_by_id(db, announcement_id)
    if not ann:
        raise HTTPException(status_code=404, detail="Announcement not found")
    return ann

@router.post("/announcements", response_model=AnnouncementResponse, status_code=status.HTTP_201_CREATED)
def create_announcement(
    data: AnnouncementCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(COMM_AUTHOR_ROLES))
):
    """Publish a new university announcement."""
    return communication_service.create_announcement(db, data)

@router.put("/announcements/{announcement_id}", response_model=AnnouncementResponse)
def update_announcement(
    announcement_id: str,
    data: AnnouncementUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(COMM_AUTHOR_ROLES))
):
    """Update announcement content or metadata."""
    ann = communication_service.update_announcement(db, announcement_id, data)
    if not ann:
        raise HTTPException(status_code=404, detail="Announcement not found")
    return ann

@router.post("/announcements/{announcement_id}/pin", response_model=AnnouncementResponse)
def toggle_pin_announcement(
    announcement_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(COMM_AUTHOR_ROLES))
):
    """Toggle pinned status of an announcement."""
    ann = communication_service.toggle_pin_announcement(db, announcement_id)
    if not ann:
        raise HTTPException(status_code=404, detail="Announcement not found")
    return ann

@router.delete("/announcements/{announcement_id}", status_code=status.HTTP_200_OK)
def delete_announcement(
    announcement_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(COMM_AUTHOR_ROLES))
):
    """Delete an announcement."""
    success = communication_service.delete_announcement(db, announcement_id)
    if not success:
        raise HTTPException(status_code=404, detail="Announcement not found")
    return {"message": "Announcement deleted successfully", "id": announcement_id}


# ==================== 2. SYSTEM ALERTS / NOTIFICATIONS ====================

@router.get("/notifications", response_model=List[SystemAlertResponse])
def get_system_alerts(
    unread_only: bool = Query(False, description="Filter by unread only"),
    category: Optional[str] = Query(None, description="Filter by category"),
    db: Session = Depends(get_db)
):
    """Retrieve system alerts and notifications."""
    return communication_service.get_alerts(db, unread_only=unread_only, category=category)

@router.get("/notifications/{alert_id}", response_model=SystemAlertResponse)
def get_alert_by_id(alert_id: str, db: Session = Depends(get_db)):
    """Fetch single system alert details."""
    alert = communication_service.get_alert_by_id(db, alert_id)
    if not alert:
        raise HTTPException(status_code=404, detail="Notification alert not found")
    return alert

@router.post("/notifications", response_model=SystemAlertResponse, status_code=status.HTTP_201_CREATED)
def create_system_alert(
    data: SystemAlertCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(COMM_ADMIN_ROLES))
):
    """Create a new system alert or notification."""
    return communication_service.create_alert(db, data)

@router.put("/notifications/{alert_id}/read", response_model=SystemAlertResponse)
def mark_alert_read(
    alert_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Mark a system alert as read."""
    alert = communication_service.mark_alert_read(db, alert_id)
    if not alert:
        raise HTTPException(status_code=404, detail="Notification alert not found")
    return alert

@router.put("/notifications/read-all", status_code=status.HTTP_200_OK)
def mark_all_alerts_read(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Mark all system alerts as read."""
    count = communication_service.mark_all_alerts_read(db)
    return {"message": "All notifications marked as read", "updated_count": count}

@router.delete("/notifications/{alert_id}", status_code=status.HTTP_200_OK)
def delete_system_alert(
    alert_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(COMM_ADMIN_ROLES))
):
    """Delete a system alert."""
    success = communication_service.delete_alert(db, alert_id)
    if not success:
        raise HTTPException(status_code=404, detail="Notification alert not found")
    return {"message": "Notification alert deleted successfully", "id": alert_id}


# ==================== 3. EMAIL BROADCASTS ====================

@router.get("/emails", response_model=List[EmailBroadcastResponse])
def get_email_broadcasts(db: Session = Depends(get_db)):
    """Retrieve history of institutional email broadcasts."""
    return communication_service.get_broadcasts(db)

@router.post("/emails/send", response_model=EmailBroadcastResponse, status_code=status.HTTP_201_CREATED)
def send_email_broadcast(
    data: EmailBroadcastCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(COMM_ADMIN_ROLES))
):
    """Dispatch an institutional email broadcast blast."""
    return communication_service.send_broadcast(db, data)

@router.delete("/emails/{broadcast_id}", status_code=status.HTTP_200_OK)
def delete_email_broadcast(
    broadcast_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(COMM_ADMIN_ROLES))
):
    """Delete an email broadcast record."""
    success = communication_service.delete_broadcast(db, broadcast_id)
    if not success:
        raise HTTPException(status_code=404, detail="Email broadcast record not found")
    return {"message": "Email broadcast removed", "id": broadcast_id}


# ==================== 4. UNIVERSITY EVENTS ====================

@router.get("/events", response_model=List[UniversityEventResponse])
def get_university_events(
    search: Optional[str] = Query(None, description="Search by title, location, or organizer"),
    category: Optional[str] = Query(None, description="Filter by event category"),
    db: Session = Depends(get_db)
):
    """Retrieve campus calendar events."""
    return communication_service.get_events(db, search=search, category=category)

@router.get("/events/{event_id}", response_model=UniversityEventResponse)
def get_event_by_id(event_id: str, db: Session = Depends(get_db)):
    """Fetch single event details."""
    evt = communication_service.get_event_by_id(db, event_id)
    if not evt:
        raise HTTPException(status_code=404, detail="University event not found")
    return evt

@router.post("/events", response_model=UniversityEventResponse, status_code=status.HTTP_201_CREATED)
def create_event(
    data: UniversityEventCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(COMM_AUTHOR_ROLES))
):
    """Schedule a new university event."""
    return communication_service.create_event(db, data)

@router.put("/events/{event_id}", response_model=UniversityEventResponse)
def update_event(
    event_id: str,
    data: UniversityEventUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(COMM_AUTHOR_ROLES))
):
    """Update event schedule or details."""
    evt = communication_service.update_event(db, event_id, data)
    if not evt:
        raise HTTPException(status_code=404, detail="University event not found")
    return evt

@router.delete("/events/{event_id}", status_code=status.HTTP_200_OK)
def delete_event(
    event_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(COMM_AUTHOR_ROLES))
):
    """Cancel or remove an event."""
    success = communication_service.delete_event(db, event_id)
    if not success:
        raise HTTPException(status_code=404, detail="University event not found")
    return {"message": "University event removed", "id": event_id}


# ==================== 5. SUMMARY STATS ====================

@router.get("/stats", response_model=CommunicationStatsResponse)
@router.get("/stats/summary", response_model=CommunicationStatsResponse)
def get_communication_stats(db: Session = Depends(get_db)):
    """Get high-level communication center metrics."""
    return communication_service.get_stats(db)

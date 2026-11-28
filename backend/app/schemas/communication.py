from typing import Optional, List
from datetime import datetime
from pydantic import BaseModel, ConfigDict

# ==================== 1. ANNOUNCEMENTS ====================
class AnnouncementBase(BaseModel):
    title: str
    target_audience: Optional[str] = "All Students & Faculty"
    author: Optional[str] = "University Administration"
    date: Optional[str] = None
    priority: Optional[str] = "Medium"
    category: Optional[str] = "Academic"
    content: str
    is_pinned: Optional[bool] = False
    status: Optional[str] = "Published"

    # CamelCase aliases
    targetAudience: Optional[str] = None
    isPinned: Optional[bool] = None

class AnnouncementCreate(AnnouncementBase):
    id: Optional[str] = None

class AnnouncementUpdate(BaseModel):
    title: Optional[str] = None
    target_audience: Optional[str] = None
    targetAudience: Optional[str] = None
    author: Optional[str] = None
    date: Optional[str] = None
    priority: Optional[str] = None
    category: Optional[str] = None
    content: Optional[str] = None
    is_pinned: Optional[bool] = None
    isPinned: Optional[bool] = None
    status: Optional[str] = None

class AnnouncementResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    title: str
    target_audience: str
    targetAudience: Optional[str] = None
    author: str
    date: Optional[str] = None
    priority: str
    category: str
    content: str
    is_pinned: bool
    isPinned: Optional[bool] = None
    status: str
    views_count: int
    viewsCount: Optional[int] = None
    created_at: Optional[datetime] = None

# ==================== 2. SYSTEM ALERTS / NOTIFICATIONS ====================
class SystemAlertBase(BaseModel):
    title: str
    message: str
    type: Optional[str] = "info"
    category: Optional[str] = "System"
    time: Optional[str] = "Just now"
    link: Optional[str] = None
    is_read: Optional[bool] = False
    read: Optional[bool] = None

class SystemAlertCreate(SystemAlertBase):
    id: Optional[str] = None

class SystemAlertUpdate(BaseModel):
    title: Optional[str] = None
    message: Optional[str] = None
    type: Optional[str] = None
    category: Optional[str] = None
    time: Optional[str] = None
    link: Optional[str] = None
    is_read: Optional[bool] = None
    read: Optional[bool] = None

class SystemAlertResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    title: str
    message: str
    type: str
    category: str
    time: Optional[str] = None
    link: Optional[str] = None
    is_read: bool
    isRead: Optional[bool] = None
    read: Optional[bool] = None
    created_at: Optional[datetime] = None

# ==================== 3. EMAIL BROADCASTS ====================
class EmailBroadcastBase(BaseModel):
    target: str
    subject: str
    body: str
    sender: Optional[str] = "Office of University Communications <communications@apex.edu>"
    recipients_count: Optional[int] = 14500
    recipientsCount: Optional[int] = None
    status: Optional[str] = "Sent"
    sent_at: Optional[str] = None
    sentAt: Optional[str] = None
    delivery_rate: Optional[float] = 99.8
    deliveryRate: Optional[float] = None

class EmailBroadcastCreate(EmailBroadcastBase):
    id: Optional[str] = None

class EmailBroadcastResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    target: str
    subject: str
    body: str
    sender: str
    recipients_count: int
    recipientsCount: Optional[int] = None
    status: str
    sent_at: Optional[str] = None
    sentAt: Optional[str] = None
    delivery_rate: float
    deliveryRate: Optional[float] = None
    created_at: Optional[datetime] = None

# ==================== 4. UNIVERSITY EVENTS ====================
class UniversityEventBase(BaseModel):
    title: str
    category: Optional[str] = "Academic"
    date: str
    time: Optional[str] = "10:00 - 17:00"
    location: Optional[str] = "Central Campus Pavilion"
    description: Optional[str] = None
    attendees_count: Optional[int] = 0
    attendeesCount: Optional[int] = None
    max_capacity: Optional[int] = 1000
    maxCapacity: Optional[int] = None
    organizer: Optional[str] = "Office of Student Affairs"
    status: Optional[str] = "Upcoming"
    registration_required: Optional[bool] = True
    registrationRequired: Optional[bool] = None

class UniversityEventCreate(UniversityEventBase):
    id: Optional[str] = None

class UniversityEventUpdate(BaseModel):
    title: Optional[str] = None
    category: Optional[str] = None
    date: Optional[str] = None
    time: Optional[str] = None
    location: Optional[str] = None
    description: Optional[str] = None
    attendees_count: Optional[int] = None
    attendeesCount: Optional[int] = None
    max_capacity: Optional[int] = None
    maxCapacity: Optional[int] = None
    organizer: Optional[str] = None
    status: Optional[str] = None
    registration_required: Optional[bool] = None
    registrationRequired: Optional[bool] = None

class UniversityEventResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    title: str
    category: str
    date: str
    time: str
    location: str
    description: Optional[str] = None
    attendees_count: int
    attendeesCount: Optional[int] = None
    max_capacity: int
    maxCapacity: Optional[int] = None
    organizer: str
    status: str
    registration_required: bool
    registrationRequired: Optional[bool] = None
    created_at: Optional[datetime] = None

# ==================== 5. SUMMARY STATS ====================
class CommunicationStatsResponse(BaseModel):
    total_announcements: int
    totalAnnouncements: int
    active_announcements: int
    activeAnnouncements: int
    unread_notifications: int
    unreadNotifications: int
    total_broadcasts: int
    totalBroadcasts: int
    upcoming_events: int
    upcomingEvents: int
    total_event_attendees: int
    totalEventAttendees: int

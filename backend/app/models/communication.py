import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Integer, Float, Boolean, DateTime, Text
from app.database.base import Base

class Announcement(Base):
    __tablename__ = "announcements"

    id = Column(String(36), primary_key=True, default=lambda: f"ANN-{str(uuid.uuid4())[:8]}")
    title = Column(String(255), nullable=False)
    target_audience = Column(String(100), default="All Students & Faculty", nullable=False)
    author = Column(String(150), default="University Administration", nullable=False)
    date = Column(String(50), default=lambda: datetime.now(timezone.utc).strftime("%Y-%m-%d"))
    priority = Column(String(50), default="Medium")  # High, Medium, Low, Urgent
    category = Column(String(100), default="Academic")  # Academic, Event, Administrative, Research, Emergency
    content = Column(Text, nullable=False)
    is_pinned = Column(Boolean, default=False)
    status = Column(String(50), default="Published")  # Published, Draft, Archived
    views_count = Column(Integer, default=0)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    @property
    def targetAudience(self):
        return self.target_audience

    @property
    def isPinned(self):
        return self.is_pinned

    @property
    def viewsCount(self):
        return self.views_count


class SystemAlert(Base):
    __tablename__ = "communication_alerts"

    id = Column(String(36), primary_key=True, default=lambda: f"NTF-{str(uuid.uuid4())[:8]}")
    title = Column(String(200), nullable=False)
    message = Column(Text, nullable=False)
    type = Column(String(50), default="info")  # info, warning, success, alert, error
    category = Column(String(100), default="System")  # System, Academic, Admissions, Finance, HR
    time = Column(String(100), default="Just now")
    is_read = Column(Boolean, default=False)
    link = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    @property
    def isRead(self):
        return self.is_read

    @property
    def read(self):
        return self.is_read


class EmailBroadcast(Base):
    __tablename__ = "email_broadcasts"

    id = Column(String(36), primary_key=True, default=lambda: f"EML-{str(uuid.uuid4())[:8]}")
    target = Column(String(150), nullable=False)  # All Students, All Faculty, Executive Administration, etc.
    subject = Column(String(255), nullable=False)
    body = Column(Text, nullable=False)
    sender = Column(String(150), default="Office of University Communications <communications@apex.edu>")
    recipients_count = Column(Integer, default=14500)
    status = Column(String(50), default="Sent")  # Sent, Scheduled, Draft, Failed
    sent_at = Column(String(50), default=lambda: datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M"))
    delivery_rate = Column(Float, default=99.8)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    @property
    def recipientsCount(self):
        return self.recipients_count

    @property
    def sentAt(self):
        return self.sent_at

    @property
    def deliveryRate(self):
        return self.delivery_rate


class UniversityEvent(Base):
    __tablename__ = "university_events"

    id = Column(String(36), primary_key=True, default=lambda: f"EVT-{str(uuid.uuid4())[:8]}")
    title = Column(String(255), nullable=False)
    category = Column(String(100), default="Academic")  # Academic, Career, Ceremony, Cultural, Sports
    date = Column(String(50), nullable=False)  # YYYY-MM-DD
    time = Column(String(50), default="10:00 - 17:00")
    location = Column(String(255), default="Central Campus Pavilion")
    description = Column(Text, nullable=True)
    attendees_count = Column(Integer, default=0)
    max_capacity = Column(Integer, default=1000)
    organizer = Column(String(150), default="Office of Student Affairs")
    status = Column(String(50), default="Upcoming")  # Upcoming, Ongoing, Completed, Cancelled
    registration_required = Column(Boolean, default=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    @property
    def attendeesCount(self):
        return self.attendees_count

    @property
    def maxCapacity(self):
        return self.max_capacity

    @property
    def registrationRequired(self):
        return self.registration_required

from datetime import datetime, timezone
from sqlalchemy.orm import Session
from app.models.communication import Announcement, SystemAlert, UniversityEvent

def seed_communication(db: Session):
    """Seed campus announcements, system alerts, and university events idempotently."""
    ann = db.query(Announcement).filter(Announcement.title.ilike("%Spring 2026 Registration%")).first()
    if not ann:
        ann = Announcement(
            title="Spring 2026 Registration Desk & Course Add/Drop Period",
            content="The add/drop period for Spring 2026 will conclude on Friday, February 6 at 17:00. Please contact your academic advisor for approvals.",
            category="Academic",
            target_audience="All Students & Faculty",
            author="Office of the Registrar",
            priority="High",
            status="Published"
        )
        db.add(ann)

    alert = db.query(SystemAlert).filter(SystemAlert.title.ilike("%Scheduled IT Maintenance%")).first()
    if not alert:
        alert = SystemAlert(
            title="Scheduled IT Maintenance: Campus Fiber Ring Upgrade",
            message="Campus network infrastructure maintenance is scheduled for Sunday from 02:00 to 05:00 UTC. Intermittent connectivity may occur.",
            type="warning",
            category="System",
            time="Just now",
            is_read=False
        )
        db.add(alert)

    event = db.query(UniversityEvent).filter(UniversityEvent.title.ilike("%Annual Engineering Symposium%")).first()
    if not event:
        event = UniversityEvent(
            title="Annual Engineering & Artificial Intelligence Symposium 2026",
            description="Keynotes from leading technology innovators, graduate research exhibitions, and software architecture workshops.",
            category="Academic",
            date="2026-04-18",
            time="09:00 - 17:00",
            location="Metropolis Campus • Grand Auditorium",
            organizer="Faculty of Engineering & Computing",
            status="Upcoming"
        )
        db.add(event)
    db.flush()

from datetime import date, timedelta
from sqlalchemy.orm import Session
from app.models.attendance import Attendance
from app.models.enrollment import Enrollment

def seed_attendance(db: Session):
    """Seed attendance records idempotently for all active enrollments."""
    enrollments = db.query(Enrollment).all()

    for enr in enrollments:
        # Generate 14 class sessions from Jan 20, 2026 onwards
        base_d = date(2026, 1, 20)
        for i in range(14):
            sess_date = base_d + timedelta(days=i * 3)
            # Skip weekends
            if sess_date.weekday() >= 5:
                sess_date = sess_date + timedelta(days=2)

            att = db.query(Attendance).filter(
                Attendance.class_id == enr.class_id,
                Attendance.student_id == enr.student_id,
                Attendance.date == sess_date
            ).first()

            if not att:
                status = "Present" if i != 5 else "Late"
                att = Attendance(
                    class_id=enr.class_id,
                    student_id=enr.student_id,
                    date=sess_date,
                    status=status,
                    remarks="Class lecture session"
                )
                db.add(att)
    db.flush()

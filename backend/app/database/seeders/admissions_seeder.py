from datetime import date
from sqlalchemy.orm import Session
from app.models.admission import Admission
from app.models.program import Program

def seed_admissions(db: Session):
    """Seed baseline candidate admission applications idempotently."""
    prog = db.query(Program).first()
    prog_id = prog.id if prog else None

    apps_data = [
        ("APP-2026-00001", "Lucas Vance", "lucas.vance@apex.edu", "+1 (555) 321-7788", 3.96, 1490, "Under Review"),
        ("APP-2026-00002", "Elena Rostova", "elena.rostova@apex.edu", "+1 (555) 321-7789", 3.88, 1450, "Interview Scheduled"),
        ("APP-2026-00003", "Kosal Sok", "kosal.sok@apex.edu", "+1 (555) 321-7790", 3.92, 1480, "Approved"),
        ("APP-2026-00004", "Maya Lin", "maya.lin@apex.edu", "+1 (555) 321-7791", 3.75, 1390, "Under Review")
    ]

    for app_num, cand_name, email, phone, gpa, sat, status in apps_data:
        app = db.query(Admission).filter(Admission.application_number == app_num).first()
        if not app:
            parts = cand_name.split()
            fname = parts[0]
            lname = parts[1] if len(parts) > 1 else ""
            app = Admission(
                application_number=app_num,
                candidate_name=cand_name,
                first_name=fname,
                last_name=lname,
                email=email,
                phone=phone,
                program_id=prog_id,
                high_school_gpa=gpa,
                sat_score=sat,
                status=status,
                application_date=date(2026, 1, 10),
                father_name=f"Guardian {lname}",
                father_phone="+1 (555) 991-0022"
            )
            db.add(app)
    db.flush()

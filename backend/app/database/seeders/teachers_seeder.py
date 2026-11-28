from sqlalchemy.orm import Session
from app.models.teacher import Teacher
from app.models.user import User
from app.models.department import Department

def seed_teachers(db: Session):
    """Seed faculty/teacher profiles idempotently."""
    teacher_user = db.query(User).filter(User.username == "dr.alan").first()
    dept = db.query(Department).filter(Department.code == "CSSE").first()
    dept_id = dept.id if dept else None

    if teacher_user:
        teacher = db.query(Teacher).filter(
            (Teacher.user_id == teacher_user.id) | (Teacher.employee_id == "PROF-2026-00001") | (Teacher.employee_id == "FAC-10492")
        ).first()
        if not teacher:
            teacher = Teacher(
                id="TCH-01",
                user_id=teacher_user.id,
                department_id=dept_id,
                employee_id="PROF-2026-00001",
                first_name="Alan",
                last_name="Turing",
                title="Associate Professor",
                office_room="Tech Hall 402B",
                office_hours="Tuesdays & Thursdays: 14:00 - 16:30",
                phone="+1 (555) 234-5678",
                specialization="Theoretical Computer Science, Cryptography, Machine Intelligence"
            )
            db.add(teacher)
        else:
            teacher.user_id = teacher_user.id
            teacher.department_id = dept_id
            teacher.first_name = "Alan"
            teacher.last_name = "Turing"
            teacher.office_room = "Tech Hall 402B"

    # Seed second faculty member (TCH-03)
    grace_user = db.query(User).filter(User.username == "grace.hopper").first()
    tch3 = db.query(Teacher).filter((Teacher.id == "TCH-03") | (Teacher.employee_id == "PROF-2026-00002")).first()
    if not tch3:
        tch3 = Teacher(
            id="TCH-03",
            user_id=grace_user.id if grace_user else teacher_user.id,
            department_id=dept_id,
            employee_id="PROF-2026-00002",
            first_name="Grace",
            last_name="Hopper",
            title="Professor of Computer Systems",
            office_room="Hopper Hall 101",
            phone="+1 (555) 234-5679",
            specialization="Compilers, Systems Programming, Computer Architecture"
        )
        db.add(tch3)
    db.flush()

from datetime import date
from sqlalchemy.orm import Session
from app.models.student import Student
from app.models.parent import Parent
from app.models.user import User
from app.models.program import Program
from app.models.teacher import Teacher
from app.core.security import get_password_hash

def seed_students(db: Session):
    """Seed student and linked parent profiles idempotently."""
    stu_user = db.query(User).filter(User.username == "sophia.chen").first()
    parent_user = db.query(User).filter(User.username == "robert.chen@family.univ.edu").first()
    prog = db.query(Program).filter(Program.code == "BS-SE").first()
    advisor = db.query(Teacher).first()

    # 1. Seed Sophia Chen (Primary Student)
    if stu_user:
        student = db.query(Student).filter(
            (Student.user_id == stu_user.id) | 
            (Student.id == "94508b46-f4f8-4518-b428-ea42e6384ba8") |
            (Student.student_id == "6501002")
        ).first()

        if not student:
            student = Student(
                id="94508b46-f4f8-4518-b428-ea42e6384ba8",
                user_id=stu_user.id,
                student_id="6501002",
                national_id="6501002",
                first_name="Sophia",
                last_name="Chen",
                dob=date(2004, 3, 15),
                gender="Female",
                blood_group="O+",
                phone="+1 (555) 345-6789",
                avatar="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80",
                program_id=prog.id if prog else None,
                advisor_id=advisor.id if advisor else None,
                admission_date=date(2023, 8, 15),
                expected_graduation="June 2027",
                year_level="Year 3 (Junior)",
                academic_status="Dean's Honor List (Good Standing)",
                cgpa=3.92,
                credits_earned=98,
                attendance_rate=98.2,
                dormitory_room="Cambridge Residential College, Suite 408"
            )
            db.add(student)
            db.flush()
        else:
            student.first_name = "Sophia"
            student.last_name = "Chen"
            student.student_id = "6501002"
            student.national_id = "6501002"
            student.cgpa = 3.92
            student.credits_earned = 98
            student.program_id = prog.id if prog else student.program_id
            db.flush()

        # Link to Robert Chen
        if parent_user:
            parent = db.query(Parent).filter(Parent.user_id == parent_user.id).first()
            if not parent:
                parent = Parent(
                    id="GUA-2026-00001",
                    user_id=parent_user.id,
                    guardian_id="GUA-2026-00001",
                    name="Robert & Grace Chen",
                    primary_contact="Robert Chen",
                    relation="Father & Mother (Primary Guardians)",
                    phone="+1 (555) 882-9901",
                    address="742 Evergreen Terrace, Palo Alto, CA 94301",
                    occupation="Principal Software Architect"
                )
                db.add(parent)
                db.flush()
            
            if student not in parent.students:
                parent.students.append(student)
                db.flush()

    # 2. Seed additional canonical students with valid user accounts
    additional_students = [
        ("STU-2022-001", "alexander.hayes", "STU-2022-001", "Alexander", "Hayes", "Male", 3.86, 110, "Senior"),
        ("STU-2022-002", "sophia.zhang", "STU-2022-002", "Sophia", "Zhang", "Female", 3.95, 108, "Senior"),
        ("STU-2023-015", "marcus.vance.stu", "STU-2023-015", "Marcus", "Vance", "Male", 3.72, 75, "Junior"),
        ("STU-2023-089", "elena.rodriguez", "STU-2023-089", "Elena", "Rodriguez", "Female", 3.90, 80, "Junior"),
        ("STU-2021-004", "devon.kowalski", "STU-2021-004", "Devon", "Kowalski", "Male", 3.65, 125, "Senior")
    ]
    for s_id, u_name, s_num, fn, ln, g, gpa_val, cr_val, yl in additional_students:
        existing = db.query(Student).filter((Student.id == s_id) | (Student.student_id == s_num)).first()
        if not existing:
            u = db.query(User).filter(User.username == u_name).first()
            if not u:
                u = User(
                    username=u_name,
                    email=f"{u_name}@student.univ.edu",
                    full_name=f"{fn} {ln}",
                    role_id="ROL-07",
                    hashed_password=get_password_hash("StudentSecure123!"),
                    is_active=True
                )
                db.add(u)
                db.flush()

            stu = Student(
                id=s_id,
                user_id=u.id,
                student_id=s_num,
                national_id=s_num,
                first_name=fn,
                last_name=ln,
                gender=g,
                cgpa=gpa_val,
                credits_earned=cr_val,
                year_level=yl,
                academic_status="Good Standing",
                program_id=prog.id if prog else None,
                advisor_id=advisor.id if advisor else None
            )
            db.add(stu)
    db.flush()

    # 3. Seed active AcademicAdvisement records idempotently
    from app.models.academic_advisement import AcademicAdvisement
    all_students = db.query(Student).all()
    teachers = db.query(Teacher).all()
    primary_advisor = advisor or (teachers[0] if teachers else None)
    secondary_advisor = teachers[1] if len(teachers) > 1 else primary_advisor

    for idx, s in enumerate(all_students):
        assigned_advisor = primary_advisor if (idx % 2 == 0) else secondary_advisor
        if not assigned_advisor:
            continue

        existing_adv = db.query(AcademicAdvisement).filter(
            AcademicAdvisement.student_id == s.id,
            AcademicAdvisement.status == "Active"
        ).first()

        if not existing_adv:
            adv_record = AcademicAdvisement(
                id=f"ADV-{s.student_id or s.id[:8]}",
                student_id=s.id,
                advisor_id=assigned_advisor.id,
                advising_type="Major Academic Advising" if idx % 2 == 0 else "Honors Mentorship",
                start_date=date(2024, 9, 1),
                status="Active",
                notes=f"Initial academic planning session completed. Student is on track in {s.year_level or 'Undergraduate'} curriculum."
            )
            db.add(adv_record)
            s.advisor_id = assigned_advisor.id
        else:
            s.advisor_id = existing_adv.advisor_id

    db.flush()

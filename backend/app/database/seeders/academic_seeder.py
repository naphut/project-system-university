from datetime import date
from sqlalchemy.orm import Session
from app.models.faculty import Faculty
from app.models.department import Department
from app.models.program import Program
from app.models.academic_year import AcademicYear
from app.models.semester import Semester
from app.models.room import Room
from app.models.course import Course

def seed_academic(db: Session):
    """Seed faculties, departments, programs, calendar, rooms, and courses idempotently."""
    # 1. Faculty
    faculty = db.query(Faculty).filter(Faculty.code == "FEC").first()
    if not faculty:
        faculty = Faculty(
            name="Faculty of Engineering & Computing",
            code="FEC",
            dean_name="Prof. Donald Knuth",
            building="Engineering Complex"
        )
        db.add(faculty)
        db.flush()

    # 2. Department
    dept = db.query(Department).filter(Department.code == "CSSE").first()
    if not dept:
        dept = Department(
            faculty_id=faculty.id,
            name="Department of Computer Science & Software Engineering",
            code="CSSE",
            head_name="Dr. Margaret Hamilton"
        )
        db.add(dept)
        db.flush()

    # 3. Program
    program = db.query(Program).filter(Program.code == "BS-SE").first()
    if not program:
        program = Program(
            department_id=dept.id,
            name="Bachelor of Science in Software Engineering",
            code="BS-SE",
            degree_level="Bachelor of Science",
            total_credits=136,
            duration_years=4
        )
        db.add(program)
        db.flush()

    # 4. Academic Calendar
    ay = db.query(AcademicYear).filter(AcademicYear.name == "2025-2026").first()
    if not ay:
        ay = AcademicYear(
            name="2025-2026",
            is_current=True,
            start_date=date(2025, 8, 15),
            end_date=date(2026, 6, 30)
        )
        db.add(ay)
        db.flush()

    sem = db.query(Semester).filter(Semester.name == "Spring 2026").first()
    if not sem:
        sem = Semester(
            academic_year_id=ay.id,
            name="Spring 2026",
            term_number=2,
            is_current=True,
            start_date=date(2026, 1, 10),
            end_date=date(2026, 5, 25)
        )
        db.add(sem)
        db.flush()

    # 5. Rooms
    rooms_data = [
        ("LAB-302", "Software Engineering Lab 302", "Lab", "Engineering Complex 3", 45),
        ("LH-101", "Auditorium Lecture Hall 101", "Lecture Hall", "Main Science Quad", 120),
        ("SR-405", "Seminar Room 405", "Seminar", "Innovation Center", 35)
    ]
    for r_code, r_name, r_type, bldg, cap in rooms_data:
        r = db.query(Room).filter(Room.room_number == r_code).first()
        if not r:
            r = Room(building=bldg, room_number=r_code, name=r_name, room_type=r_type, capacity=cap)
            db.add(r)
    db.flush()

    # 6. Courses
    courses_data = [
        ("CS101", "Introduction to Computer Science & Python", 3, "Introductory programming, algorithms, and computational principles"),
        ("CS102", "Data Structures & Algorithms", 4, "Arrays, trees, graphs, sorting, searching, and complexity analysis"),
        ("CS201", "Object-Oriented Software Design", 3, "Modern OOP design patterns, UML, and refactoring"),
        ("SE301", "Software Architecture & Design Patterns", 3, "Enterprise software modeling, SOLID principles, and microservices architecture"),
        ("FIN201", "Corporate Financial Accounting", 3, "Income statements, balance sheets, capital investment, and cash flows")
    ]
    for c_code, c_name, cr, desc in courses_data:
        c = db.query(Course).filter(Course.code == c_code).first()
        if not c:
            c = Course(
                department_id=dept.id,
                name=c_name,
                code=c_code,
                credits=cr,
                syllabus=desc
            )
            db.add(c)
    db.flush()

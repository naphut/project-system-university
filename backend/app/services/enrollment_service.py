from typing import List, Dict, Any, Optional
from collections import defaultdict
from sqlalchemy.orm import Session
from app.repositories.enrollment_repository import enrollment_repo
from app.models.enrollment import Enrollment
from app.models.class_model import ClassModel
from app.models.grade import Grade
from app.models.semester import Semester
from app.core.config import settings
from app.services.base_service import BaseService

class EnrollmentService(BaseService):
    @staticmethod
    def enroll_student(db: Session, student_id: str, class_id: str) -> Enrollment:
        if enrollment_repo.is_enrolled(db, student_id, class_id):
            raise ValueError("Student is already enrolled in this class.")

        target_class = db.query(ClassModel).filter(ClassModel.id == class_id).first()
        if not target_class:
            raise ValueError("Target class does not exist.")

        if (target_class.enrolled_count or 0) >= (target_class.capacity or 40):
            raise ValueError("Class is already full.")

        enrollment = Enrollment(
            student_id=student_id,
            class_id=class_id,
            semester_id=target_class.semester_id,
            status="Approved"
        )
        target_class.enrolled_count = (target_class.enrolled_count or 0) + 1
        db.add(enrollment)
        db.commit()
        db.refresh(enrollment)
        return enrollment

    @staticmethod
    def drop_enrollment(db: Session, student_id: str, enrollment_id: str) -> bool:
        enrollment = enrollment_repo.get_by_id(db, enrollment_id)
        if not enrollment or enrollment.student_id != student_id:
            return False

        enrollment.status = "Dropped"
        if enrollment.class_obj and (enrollment.class_obj.enrolled_count or 0) > 0:
            enrollment.class_obj.enrolled_count -= 1
        db.commit()
        return True

    @staticmethod
    def get_student_courses(db: Session, student_id: str) -> List[Dict[str, Any]]:
        all_enrs = enrollment_repo.get_by_student(db, student_id)
        active_enrollments = [e for e in all_enrs if (e.status or "").lower() in ("enrolled", "approved")]

        palette = [
            "from-indigo-500 to-blue-600",
            "from-purple-500 to-indigo-600",
            "from-emerald-500 to-teal-600",
            "from-amber-500 to-orange-600",
            "from-rose-500 to-pink-600",
            "from-cyan-500 to-blue-600"
        ]

        from app.models.attendance import Attendance

        all_grades = db.query(Grade).filter(Grade.student_id == student_id).all()
        published_by_enr = {}
        for g in all_grades:
            if (g.status or "Official").strip().lower() not in {"draft", "unpublished", "pending_draft"}:
                if g.enrollment_id:
                    published_by_enr[g.enrollment_id] = g

        all_att = db.query(Attendance).filter(Attendance.student_id == student_id).all()
        att_by_class = defaultdict(list)
        for a in all_att:
            if a.class_id:
                att_by_class[a.class_id].append(a)

        results = []
        for idx, e in enumerate(active_enrollments):
            cls = e.class_obj
            c = cls.course if cls else None
            t = cls.teacher if cls else None
            rm = cls.room if cls else None

            # Formatted Schedule
            sched = "TBA"
            next_class = "See Weekly Timetable"
            if cls and cls.schedules:
                if len(cls.schedules) > 1:
                    days = " & ".join(s.day_of_week[:3] for s in cls.schedules)
                    s0 = cls.schedules[0]
                    start_str = s0.start_time if isinstance(s0.start_time, str) else s0.start_time.strftime("%H:%M")
                    end_str = s0.end_time if isinstance(s0.end_time, str) else s0.end_time.strftime("%H:%M")
                    sched = f"{days} {start_str} - {end_str}"
                    next_class = f"{s0.day_of_week} at {start_str}"
                else:
                    s0 = cls.schedules[0]
                    start_str = s0.start_time if isinstance(s0.start_time, str) else s0.start_time.strftime("%H:%M")
                    end_str = s0.end_time if isinstance(s0.end_time, str) else s0.end_time.strftime("%H:%M")
                    sched = f"{s0.day_of_week} {start_str} - {end_str}"
                    next_class = f"{s0.day_of_week} at {start_str}"

            # Formatted Syllabus
            syl = c.syllabus if (c and c.syllabus and len(c.syllabus) > 15) else None
            if not syl:
                syl = f"Curriculum specification for {c.name if c else 'Course'} covering core theoretical concepts, laboratory practical implementations, and assessments."

            teacher_email = (t.user.email if (t and t.user and t.user.email) else
                f"{t.first_name.lower()}.{t.last_name.lower()}@beltei.edu.kh" if t else "academic@beltei.edu.kh")
            teacher_name = f"{t.title or 'Prof.'} {t.first_name} {t.last_name}" if t else "Assigned Faculty"
            room_name = f"{rm.name} ({rm.room_number})" if (rm and rm.name and rm.room_number) else (f"Room {rm.room_number}" if (rm and rm.room_number) else "TBA")

            # Real per-class attendance rate
            cls_att = att_by_class.get(cls.id, []) if cls else []
            if cls_att:
                present_w = sum(1.0 if a.status in ("Present", "Excused") else (0.8 if a.status == "Late" else 0.0) for a in cls_att)
                att_rate = round((present_w / len(cls_att)) * 100.0, 1)
            else:
                att_rate = 100.0

            # Real published grade ONLY (never leak Draft midterm/letter grades)
            pub_g = published_by_enr.get(e.id)
            mid_score = float(pub_g.midterm_score) if (pub_g and pub_g.midterm_score is not None) else None
            pub_letter = pub_g.letter_grade if pub_g else None
            pub_total = float(pub_g.total_score) if (pub_g and pub_g.total_score is not None) else None

            results.append({
                "id": e.id,
                "enrollment_id": e.id,
                "class_id": cls.id if cls else None,
                "code": c.code if c else "COURSE",
                "course_code": c.code if c else "COURSE",
                "name": c.name if c else "Curriculum Course",
                "course_name": c.name if c else "Curriculum Course",
                "credits": c.credits if c else 3,
                "section": cls.section_code if cls else "SEC-A",
                "instructor": teacher_name,
                "instructor_email": teacher_email,
                "instructorEmail": teacher_email,
                "instructor_office": t.office_room if t else "Faculty Office",
                "room": room_name,
                "schedule": sched,
                "attendanceRate": att_rate,
                "attendance_rate": att_rate,
                "midtermScore": mid_score,
                "midterm_score": mid_score,
                "publishedGrade": pub_letter,
                "publishedTotal": pub_total,
                "syllabus": syl,
                "nextClass": next_class,
                "next_class": next_class,
                "color": palette[idx % len(palette)],
                "status": e.status or "Enrolled",
                "semester": cls.semester.name if (cls and cls.semester) else "Semester 2 (2025-2026)"
            })
        return results

    @staticmethod
    def get_completed_semesters(db: Session, student_id: str) -> List[Dict[str, Any]]:
        """
        Query the database for all published/official grades for the student,
        strictly excluding Draft/Unpublished records, and dynamically calculate
        semester credits, semester GPA, and cumulative metrics.
        """
        raw_grades = (
            db.query(Grade)
            .filter(Grade.student_id == student_id)
            .order_by(Grade.created_at.asc())
            .all()
        )
        grades = [
            g for g in raw_grades
            if (g.status or "Official").strip().lower() not in {"draft", "unpublished", "pending_draft"}
        ]

        if not grades:
            enrollments = (
                db.query(Enrollment)
                .filter(Enrollment.student_id == student_id)
                .all()
            )
            if not enrollments and settings.ENABLE_DEMO_MODE:
                return EnrollmentService._get_demo_completed_semesters()
            elif not enrollments:
                return []

        # Group grades by semester label
        semester_grades = defaultdict(list)
        for g in grades:
            sem_label = g.semester or "Spring 2026"
            semester_grades[sem_label].append(g)

        results = []
        cumulative_points = 0.0
        cumulative_credits = 0.0
        term_num = 1

        for sem_name, sem_g_list in semester_grades.items():
            courses_list = []
            term_points = 0.0
            term_credits = 0.0

            for g in sem_g_list:
                c_credits = float(g.credits or 3.0)
                g_point = float(g.grade_point if g.grade_point is not None else 4.0)
                term_credits += c_credits
                term_points += (g_point * c_credits)

                courses_list.append({
                    "code": g.course_code or "CRS-100",
                    "name": g.course_name or "Course",
                    "credits": int(c_credits),
                    "grade": g.letter_grade or "A",
                    "points": g_point
                })

            term_gpa = round(term_points / term_credits, 2) if term_credits > 0 else 4.00
            cumulative_credits += term_credits
            cumulative_points += term_points
            cum_gpa = round(cumulative_points / cumulative_credits, 2) if cumulative_credits > 0 else 4.00

            if term_gpa >= 3.9:
                honor_status = "President's Honor Roll"
            elif term_gpa >= 3.5:
                honor_status = "Dean's List"
            elif term_gpa >= 3.0:
                honor_status = "Good Standing"
            else:
                honor_status = "Satisfactory"

            sem_obj = db.query(Semester).filter(Semester.name == sem_name).first()
            sem_id = sem_obj.id if sem_obj else f"SEM-{term_num:03d}"

            results.append({
                "semester_id": sem_id,
                "semester": sem_name,
                "semesterName": sem_name,
                "termNumber": term_num,
                "term_number": term_num,
                "gpa": term_gpa,
                "termGpa": term_gpa,
                "cumulativeGpa": cum_gpa,
                "credits": int(term_credits),
                "termCredits": int(term_credits),
                "cumulativeCredits": int(cumulative_credits),
                "status": honor_status,
                "courses": courses_list
            })
            term_num += 1

        if not results and settings.ENABLE_DEMO_MODE:
            return EnrollmentService._get_demo_completed_semesters()

        return results

    @staticmethod
    def _get_demo_completed_semesters() -> List[Dict[str, Any]]:
        """Fallback academic history for demonstration mode only."""
        return [
            {
                "semester": "Fall Semester 2023",
                "semesterName": "Fall Semester 2023",
                "termNumber": 1,
                "gpa": 3.88,
                "termGpa": 3.88,
                "cumulativeGpa": 3.88,
                "credits": 17,
                "termCredits": 17,
                "cumulativeCredits": 17,
                "status": "Dean's List",
                "courses": [
                    { "code": "CS-101", "name": "Introduction to Computer Science & Python", "credits": 3, "grade": "A", "points": 4.0 },
                    { "code": "MATH-101", "name": "Calculus I: Differential & Integral", "credits": 4, "grade": "A", "points": 4.0 },
                    { "code": "ENG-101", "name": "Academic English & Scientific Writing", "credits": 3, "grade": "A", "points": 4.0 },
                    { "code": "PHY-101", "name": "University Physics: Classical Mechanics", "credits": 4, "grade": "B+", "points": 3.5 },
                    { "code": "GEN-102", "name": "Critical Thinking, Logic & Epistemology", "credits": 3, "grade": "A", "points": 4.0 }
                ]
            },
            {
                "semester": "Spring Semester 2024",
                "semesterName": "Spring Semester 2024",
                "termNumber": 2,
                "gpa": 4.00,
                "termGpa": 4.00,
                "cumulativeGpa": 3.94,
                "credits": 17,
                "termCredits": 17,
                "cumulativeCredits": 34,
                "status": "President's Honor Roll",
                "courses": [
                    { "code": "CS-102", "name": "Object-Oriented Programming with Modern Java", "credits": 3, "grade": "A", "points": 4.0 },
                    { "code": "MATH-102", "name": "Calculus II: Series & Differential Equations", "credits": 4, "grade": "A", "points": 4.0 },
                    { "code": "CS-104", "name": "Discrete Structures & Graph Combinatorics", "credits": 3, "grade": "A", "points": 4.0 },
                    { "code": "PHY-102", "name": "University Physics: Electromagnetism & Optics", "credits": 4, "grade": "A", "points": 4.0 },
                    { "code": "GEN-105", "name": "Global Ethics & Technology Policy", "credits": 3, "grade": "A", "points": 4.0 }
                ]
            },
            {
                "semester": "Fall Semester 2024",
                "semesterName": "Fall Semester 2024",
                "termNumber": 3,
                "gpa": 4.00,
                "termGpa": 4.00,
                "cumulativeGpa": 3.96,
                "credits": 16,
                "termCredits": 16,
                "cumulativeCredits": 50,
                "status": "Dean's List",
                "courses": [
                    { "code": "CS-201", "name": "Data Structures & Algorithm Design", "credits": 4, "grade": "A", "points": 4.0 },
                    { "code": "CS-203", "name": "Computer Systems Architecture & Assembly", "credits": 3, "grade": "A", "points": 4.0 },
                    { "code": "MATH-201", "name": "Multivariable Calculus & Vector Spaces", "credits": 3, "grade": "A", "points": 4.0 },
                    { "code": "STAT-201", "name": "Probability & Statistical Inference for AI", "credits": 3, "grade": "A", "points": 4.0 },
                    { "code": "SWE-201", "name": "Fundamentals of Software Engineering", "credits": 3, "grade": "A", "points": 4.0 }
                ]
            },
            {
                "semester": "Spring Semester 2025",
                "semesterName": "Spring Semester 2025",
                "termNumber": 4,
                "gpa": 3.95,
                "termGpa": 3.95,
                "cumulativeGpa": 3.92,
                "credits": 16,
                "termCredits": 16,
                "cumulativeCredits": 66,
                "status": "Dean's List",
                "courses": [
                    { "code": "CS-202", "name": "Design & Analysis of Algorithms", "credits": 4, "grade": "A", "points": 4.0 },
                    { "code": "CS-205", "name": "Database Systems & Relational Theory", "credits": 3, "grade": "A", "points": 4.0 },
                    { "code": "CS-206", "name": "Operating Systems & Kernel Primitives", "credits": 3, "grade": "A", "points": 4.0 },
                    { "code": "SWE-202", "name": "Agile Development & Modern DevOps", "credits": 3, "grade": "A", "points": 4.0 },
                    { "code": "GEN-201", "name": "Professional Communication & Leadership", "credits": 3, "grade": "A-", "points": 3.7 }
                ]
            },
            {
                "semester": "Fall Semester 2025",
                "semesterName": "Fall Semester 2025",
                "termNumber": 5,
                "gpa": 3.94,
                "termGpa": 3.94,
                "cumulativeGpa": 3.92,
                "credits": 18,
                "termCredits": 18,
                "cumulativeCredits": 84,
                "status": "Dean's List",
                "courses": [
                    { "code": "CS-301", "name": "Computer Networks & Distributed Architectures", "credits": 4, "grade": "A", "points": 4.0 },
                    { "code": "CS-305", "name": "Artificial Intelligence & Autonomous Agents", "credits": 4, "grade": "A", "points": 4.0 },
                    { "code": "SWE-301", "name": "Cloud Computing & Microservices Architecture", "credits": 4, "grade": "A", "points": 4.0 },
                    { "code": "CS-308", "name": "Applied Cryptography & Security Engineering", "credits": 3, "grade": "A-", "points": 3.7 },
                    { "code": "GEN-301", "name": "Technical Project Management & Agile Leadership", "credits": 3, "grade": "A", "points": 4.0 }
                ]
            }
        ]

    @staticmethod
    def enroll_student_in_required_classes(
        db: Session,
        student_id: str,
        program_id: Optional[str] = None,
        year_level: int = 1,
        semester_number: int = 1
    ) -> List[Enrollment]:
        from app.models.curriculum import Curriculum
        from app.models.semester import Semester
        from app.models.course import Course
        import uuid

        active_semester = db.query(Semester).filter(Semester.is_current == True).first()
        if not active_semester:
            active_semester = db.query(Semester).first()
        if not active_semester:
            return []

        target_courses = []
        if program_id:
            curriculums = db.query(Curriculum).filter(
                Curriculum.program_id == program_id,
                Curriculum.year_level == year_level,
                Curriculum.semester_number == semester_number,
                Curriculum.is_core == True
            ).all()
            for cur in curriculums:
                if cur.course:
                    target_courses.append(cur.course)

        if not target_courses:
            target_courses = db.query(Course).filter(Course.code.like("%10%")).limit(4).all()
        if not target_courses:
            target_courses = db.query(Course).limit(3).all()

        enrolled_list = []
        for course in target_courses:
            target_class = db.query(ClassModel).filter(
                ClassModel.course_id == course.id,
                ClassModel.semester_id == active_semester.id
            ).first()

            if not target_class:
                target_class = db.query(ClassModel).filter(ClassModel.course_id == course.id).first()

            if not target_class:
                target_class = ClassModel(
                    id=str(uuid.uuid4()),
                    section_code=f"{course.code.replace(' ', '')}-SEC01",
                    course_id=course.id,
                    semester_id=active_semester.id,
                    capacity=40,
                    enrolled_count=0,
                    status="Open"
                )
                db.add(target_class)
                db.flush()

            existing_enr = db.query(Enrollment).filter(
                Enrollment.student_id == student_id,
                Enrollment.class_id == target_class.id
            ).first()

            if not existing_enr:
                enr = Enrollment(
                    id=str(uuid.uuid4()),
                    student_id=student_id,
                    class_id=target_class.id,
                    semester_id=active_semester.id,
                    status="Enrolled"
                )
                target_class.enrolled_count = (target_class.enrolled_count or 0) + 1
                db.add(enr)
                db.flush()
                enrolled_list.append(enr)

        return enrolled_list

enroll_service = EnrollmentService()
enrollment_service = enroll_service

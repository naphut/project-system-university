import uuid
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.core.dependencies import get_current_user, require_roles, get_optional_user
from app.services.notification_helper import notify_schedule_change
from app.models.user import User
from app.models.student import Student
from app.models.schedule import Schedule
from app.models.enrollment import Enrollment
from app.models.class_model import ClassModel
from app.models.room import Room
from app.models.teacher import Teacher
from app.models.course import Course
from app.models.semester import Semester

router = APIRouter(prefix="/schedules", tags=["Schedules"])

def format_time(t, default="09:00"):
    if not t:
        return default
    if hasattr(t, "strftime"):
        return t.strftime("%H:%M")
    return str(t)

def schedule_to_dict(s: Schedule) -> dict:
    cls = getattr(s, 'class_obj', None)
    course_name = "Introduction to Computer Science"
    course_code = "CS101"
    section = "SEC-A"
    teacher_name = "Dr. Alan Turing"
    teacher_id = None
    room_name = "Auditorium Turing A"
    room_id = s.room_id

    if cls:
        section = cls.section_code or section
        if cls.course:
            course_name = cls.course.name
            course_code = cls.course.code
        if cls.teacher:
            t = cls.teacher
            t_name = f"{t.first_name} {t.last_name}"
            title = t.title or ""
            prefix = ""
            if "Chair" in title or ("Professor" in title and "Full" not in title):
                prefix = "Prof. "
            elif "Dr" in title or "Professor" in title or "Fellow" in title or "Ph.D" in getattr(t, 'qualification', ''):
                prefix = "Dr. "
            if prefix and not t_name.startswith("Dr.") and not t_name.startswith("Prof."):
                teacher_name = f"{prefix}{t_name}"
            else:
                teacher_name = t_name
            teacher_id = t.id
        if cls.room:
            room_name = cls.room.name
            room_id = cls.room.id

    if s.room:
        room_name = s.room.name
        room_id = s.room.id

    st = format_time(s.start_time, "09:00")
    et = format_time(s.end_time, "10:30")
    day = s.day_of_week or "Monday"

    return {
        "id": s.id,
        "class_id": s.class_id,
        "classId": s.class_id,
        "course_name": course_name,
        "courseName": course_name,
        "course_code": course_code,
        "courseCode": course_code,
        "section": section,
        "day": day,
        "day_of_week": day,
        "timeSlot": f"{st} - {et}",
        "start_time": st,
        "end_time": et,
        "teacher": teacher_name,
        "teacher_name": teacher_name,
        "teacher_id": teacher_id,
        "room": room_name,
        "room_name": room_name,
        "room_id": room_id,
        "roomId": room_id,
        "session_type": s.session_type or "Lecture"
    }

@router.get("/")
def get_all_schedules(db: Session = Depends(get_db)):
    schedules = db.query(Schedule).all()
    return [schedule_to_dict(s) for s in schedules]

@router.post("/", status_code=201)
def create_schedule(
    payload: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(["ROL-01", "ROL-02", "SUPER_ADMIN", "REGISTRAR"]))
):
    time_slot = payload.get("timeSlot") or payload.get("time_slot")
    st = payload.get("start_time") or payload.get("startTime")
    et = payload.get("end_time") or payload.get("endTime")
    if time_slot and ("-" in time_slot):
        parts = [p.strip() for p in time_slot.split("-")]
        if len(parts) == 2:
            st, et = parts[0], parts[1]
    if not st:
        st = "09:00"
    if not et:
        et = "10:30"

    day = payload.get("day") or payload.get("day_of_week") or "Monday"

    # Match or find Room
    room_id = payload.get("roomId") or payload.get("room_id")
    room_name = payload.get("room") or payload.get("room_name")
    room = None
    if room_id:
        room = db.query(Room).filter((Room.id == room_id) | (Room.room_number == room_id)).first()
    if not room and room_name:
        room = db.query(Room).filter((Room.name == room_name) | (Room.room_number == room_name)).first()
    if not room:
        room = db.query(Room).first()
    room_id = room.id if room else None

    # Match teacher
    teacher_name = payload.get("teacher") or payload.get("teacher_name")
    teacher = None
    if teacher_name:
        clean = teacher_name.lower().replace("dr.", "").replace("prof.", "").strip()
        for t in db.query(Teacher).all():
            full = f"{t.first_name} {t.last_name}".lower()
            if clean in full or t.last_name.lower() in clean or t.first_name.lower() in clean:
                teacher = t
                break

    # Match or find Class
    class_id = payload.get("classId") or payload.get("class_id")
    cls = None
    if class_id:
        cls = db.query(ClassModel).filter(ClassModel.id == class_id).first()

    course_code = payload.get("courseCode") or payload.get("course_code")
    course = None
    if course_code:
        course = db.query(Course).filter((Course.code == course_code) | (Course.name == course_code)).first()

    if not cls and course:
        query = db.query(ClassModel).filter(ClassModel.course_id == course.id)
        if teacher:
            cls = query.filter(ClassModel.teacher_id == teacher.id).first()
        if not cls:
            cls = query.first()

    if not cls:
        sem = db.query(Semester).first()
        sem_id = sem.id if sem else "SEM-2026-S"
        if not course:
            course = db.query(Course).first()
        cls = ClassModel(
            id=str(uuid.uuid4()),
            section_code=payload.get("section") or "SEC-A",
            course_id=course.id if course else "CRS-101",
            semester_id=sem_id,
            teacher_id=teacher.id if teacher else (db.query(Teacher).first().id if db.query(Teacher).first() else None),
            room_id=room_id,
            capacity=40,
            status="Open"
        )
        db.add(cls)
        db.commit()
        db.refresh(cls)

    new_sched = Schedule(
        id=payload.get("id") or str(uuid.uuid4()),
        class_id=cls.id,
        room_id=room_id,
        day_of_week=day,
        start_time=st,
        end_time=et,
        session_type=payload.get("session_type") or payload.get("sessionType") or "Lecture"
    )
    db.add(new_sched)
    db.commit()
    db.refresh(new_sched)

    notify_schedule_change(
        db, cls.id,
        title="Class Schedule Updated",
        message=f"Schedule added for {course.code if course else cls.id}: {day} {st} - {et}."
    )
    db.commit()

    return schedule_to_dict(new_sched)

@router.put("/{schedule_id}")
def update_schedule(
    schedule_id: str,
    payload: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(["ROL-01", "ROL-02", "SUPER_ADMIN", "REGISTRAR"]))
):
    sched = db.query(Schedule).filter(Schedule.id == schedule_id).first()
    if not sched:
        raise HTTPException(status_code=404, detail=f"Schedule '{schedule_id}' not found")

    time_slot = payload.get("timeSlot") or payload.get("time_slot")
    if time_slot and ("-" in time_slot):
        parts = [p.strip() for p in time_slot.split("-")]
        if len(parts) == 2:
            sched.start_time, sched.end_time = parts[0], parts[1]

    if "day" in payload or "day_of_week" in payload:
        sched.day_of_week = payload.get("day") or payload.get("day_of_week")
    if "start_time" in payload:
        sched.start_time = payload["start_time"]
    if "end_time" in payload:
        sched.end_time = payload["end_time"]

    room_name = payload.get("room")
    if room_name:
        room = db.query(Room).filter((Room.name == room_name) | (Room.id == room_name)).first()
        if room:
            sched.room_id = room.id

    db.commit()
    db.refresh(sched)
    notify_schedule_change(
        db, sched.class_id,
        title="Class Schedule Changed",
        message=f"Class timetable updated to {sched.day_of_week} {format_time(sched.start_time)} - {format_time(sched.end_time)}."
    )
    db.commit()
    return schedule_to_dict(sched)

@router.delete("/{schedule_id}")
def delete_schedule(
    schedule_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(["ROL-01", "ROL-02", "SUPER_ADMIN", "REGISTRAR"]))
):
    sched = db.query(Schedule).filter(Schedule.id == schedule_id).first()
    if not sched:
        return {"status": "success", "message": f"Schedule '{schedule_id}' already deleted or does not exist", "id": schedule_id}

    db.delete(sched)
    db.commit()
    return {"status": "success", "message": "Schedule slot deleted successfully", "id": schedule_id}

@router.get("/conflicts")
def get_schedule_conflicts(db: Session = Depends(get_db)):
    scheds = db.query(Schedule).all()
    conflicts = []
    for i in range(len(scheds)):
        for j in range(i + 1, len(scheds)):
            s1 = scheds[i]
            s2 = scheds[j]
            if s1.day_of_week == s2.day_of_week:
                st1 = format_time(s1.start_time)
                et1 = format_time(s1.end_time)
                st2 = format_time(s2.start_time)
                et2 = format_time(s2.end_time)
                overlap = max(st1, st2) < min(et1, et2)
                if overlap:
                    if s1.room_id and s2.room_id and (s1.room_id == s2.room_id):
                        conflicts.append({
                            "type": "ROOM_DOUBLE_BOOKED",
                            "severity": "High",
                            "day": s1.day_of_week,
                            "time": f"{max(st1, st2)} - {min(et1, et2)}",
                            "room": s1.room.name if s1.room else "Assigned Room",
                            "schedule_id_1": s1.id,
                            "schedule_id_2": s2.id,
                            "details": f"Room collision between {s1.class_obj.course.code if s1.class_obj and s1.class_obj.course else 'Course 1'} and {s2.class_obj.course.code if s2.class_obj and s2.class_obj.course else 'Course 2'}"
                        })
                    t1 = s1.class_obj.teacher_id if s1.class_obj else None
                    t2 = s2.class_obj.teacher_id if s2.class_obj else None
                    if t1 and t2 and (t1 == t2):
                        conflicts.append({
                            "type": "INSTRUCTOR_OVERLAP",
                            "severity": "High",
                            "day": s1.day_of_week,
                            "time": f"{max(st1, st2)} - {min(et1, et2)}",
                            "teacher": f"{s1.class_obj.teacher.first_name} {s1.class_obj.teacher.last_name}" if s1.class_obj and s1.class_obj.teacher else "Instructor",
                            "schedule_id_1": s1.id,
                            "schedule_id_2": s2.id,
                            "details": f"Instructor double-booked for {s1.class_obj.course.code if s1.class_obj and s1.class_obj.course else 'Course 1'} and {s2.class_obj.course.code if s2.class_obj and s2.class_obj.course else 'Course 2'}"
                        })
    return {
        "status": "success",
        "total_conflicts": len(conflicts),
        "conflicts": conflicts
    }

@router.get("/my-schedule")
def get_my_schedule(
    role: Optional[str] = Query(None),
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db)
):
    student_id = None
    teacher = None
    is_teacher = False

    if current_user and current_user.teacher_profile:
        is_teacher = True
        teacher = current_user.teacher_profile
    elif role and role.lower() in ["teacher", "faculty", "instructor"]:
        is_teacher = True
        if current_user and current_user.teacher_profile:
            teacher = current_user.teacher_profile
        else:
            teacher = db.query(Teacher).filter((Teacher.id == "TCH-01") | (Teacher.employee_id == "TCH-01")).first()
            if not teacher:
                teacher = db.query(Teacher).filter(Teacher.first_name.ilike("%Alan%")).first()
            if not teacher:
                teacher = db.query(Teacher).first()
    elif current_user and current_user.student_profile:
        student_id = current_user.student_profile.id

    if is_teacher and teacher:
        classes = db.query(ClassModel).filter(ClassModel.teacher_id == teacher.id).all()
        results = []
        for cls in classes:
            c_code = cls.course.code if cls.course else "CS101"
            c_name = cls.course.name if cls.course else "Computer Science"
            sec = getattr(cls, 'section_code', 'SEC-A')
            room_name = (cls.room.name if cls.room and cls.room.name else f"Room {cls.room.room_number}") if cls.room else "Auditorium Turing A"

            for s in cls.schedules:
                st = format_time(s.start_time, "09:00")
                et = format_time(s.end_time, "10:30")
                day = s.day_of_week or "Monday"
                stype = getattr(s, "session_type", "Lecture") or "Lecture"
                color = "bg-emerald-50/90 border-emerald-200 text-emerald-950" if "CS101" in c_code else "bg-blue-50/90 border-blue-200 text-blue-950"
                if "Lab" in stype or "lab" in stype.lower():
                    color = "bg-teal-50/90 border-teal-200 text-teal-950"

                results.append({
                    "id": s.id,
                    "class_id": cls.id,
                    "classId": cls.id,
                    "course_code": c_code,
                    "courseCode": c_code,
                    "course_name": c_name,
                    "courseName": c_name,
                    "section": sec,
                    "day": day,
                    "dayOfWeek": day,
                    "day_of_week": day,
                    "start_time": st,
                    "startTime": st,
                    "end_time": et,
                    "endTime": et,
                    "room": room_name,
                    "roomName": room_name,
                    "type": stype,
                    "session_type": stype,
                    "color": color,
                    "instructor": f"{teacher.first_name} {teacher.last_name}"
                })

        # Add Teacher's Dedicated Advising & Office Hours
        office_room = getattr(teacher, "office_room", None) or "Turing Hall, Room 418"
        results.append({
            "id": "OFFICE-HR-01",
            "class_id": "OFFICE-ADVISING",
            "classId": "OFFICE-ADVISING",
            "course_code": "FACULTY",
            "courseCode": "FACULTY",
            "course_name": "Faculty Advising & Office Hours",
            "courseName": "Faculty Advising & Office Hours",
            "section": "Advising",
            "day": "Monday",
            "dayOfWeek": "Monday",
            "day_of_week": "Monday",
            "start_time": "10:30",
            "startTime": "10:30",
            "end_time": "12:00",
            "endTime": "12:00",
            "room": office_room,
            "roomName": office_room,
            "type": "Office Hours",
            "session_type": "Office Hours",
            "color": "bg-purple-50/90 border-purple-200 text-purple-950",
            "instructor": f"{teacher.first_name} {teacher.last_name}"
        })
        results.append({
            "id": "OFFICE-HR-02",
            "class_id": "OFFICE-ADVISING",
            "classId": "OFFICE-ADVISING",
            "course_code": "FACULTY",
            "courseCode": "FACULTY",
            "course_name": "Faculty Advising & Office Hours",
            "courseName": "Faculty Advising & Office Hours",
            "section": "Advising",
            "day": "Wednesday",
            "dayOfWeek": "Wednesday",
            "day_of_week": "Wednesday",
            "start_time": "10:30",
            "startTime": "10:30",
            "end_time": "12:00",
            "endTime": "12:00",
            "room": office_room,
            "roomName": office_room,
            "type": "Office Hours",
            "session_type": "Office Hours",
            "color": "bg-purple-50/90 border-purple-200 text-purple-950",
            "instructor": f"{teacher.first_name} {teacher.last_name}"
        })
        return results

    if not student_id:
        student = db.query(Student).filter(
            (Student.student_id == "6501002") | (Student.first_name == "Sophia")
        ).first()
        if not student:
            student = db.query(Student).first()
        if student:
            student_id = student.id

    if not student_id:
        return []

    enrollments = db.query(Enrollment).filter(
        Enrollment.student_id == student_id,
        Enrollment.status.in_(["Approved", "Enrolled"])
    ).all()

    results = []
    days_order = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]

    for e in enrollments:
        cls = getattr(e, 'class_obj', None) or getattr(e, 'class_model', None)
        if not cls:
            continue

        c = cls.course
        t = cls.teacher
        rm = cls.room

        course_code = c.code if c else "CS101"
        course_name = c.name if c else "Curriculum Course"
        credits_val = c.credits if c else 3
        sec = cls.section_code or "SEC-A"

        if "101" in course_code:
            color = "bg-indigo-100 text-indigo-900 border-indigo-300"
        elif "102" in course_code:
            color = "bg-purple-100 text-purple-900 border-purple-300"
        elif "301" in course_code or "SWE" in course_code:
            color = "bg-emerald-100 text-emerald-900 border-emerald-300"
        elif "201" in course_code or "FIN" in course_code:
            color = "bg-amber-100 text-amber-900 border-amber-300"
        elif "405" in course_code or "480" in course_code:
            color = "bg-cyan-100 text-cyan-900 border-cyan-300"
        else:
            color = "bg-blue-100 text-blue-900 border-blue-300"

        teacher_name = (
            f"{t.title or 'Prof.'} {t.first_name} {t.last_name}"
            if t else "Dr. Alan Turing"
        )
        teacher_email = (
            t.user.email if (t and t.user and t.user.email)
            else (f"{t.first_name.lower()}.{t.last_name.lower()}@apex.edu" if t else "alan.turing@apex.edu")
        )
        room_name = (
            cls.room.name if (cls.room and cls.room.name)
            else (f"Room {rm.room_number}" if (rm and rm.room_number) else "Tech Hall 101")
        )

        for s in cls.schedules:
            st = format_time(s.start_time, "09:00")
            et = format_time(s.end_time, "10:30")
            day = s.day_of_week or "Monday"
            day_idx = (days_order.index(day) + 1) if day in days_order else 1
            stype = s.session_type or "Lecture"

            results.append({
                "id": s.id,
                "class_id": cls.id,
                "classId": cls.id,
                "course_code": course_code,
                "courseCode": course_code,
                "course_name": course_name,
                "courseName": course_name,
                "section": sec,
                "credits": credits_val,
                "day": day,
                "dayOfWeek": day,
                "day_of_week": day,
                "dayIndex": day_idx,
                "start_time": st,
                "startTime": st,
                "end_time": et,
                "endTime": et,
                "timeSlot": f"{st} - {et}",
                "room": room_name,
                "room_name": room_name,
                "instructor": teacher_name,
                "instructor_email": teacher_email,
                "instructorEmail": teacher_email,
                "teacher": teacher_name,
                "teacher_name": teacher_name,
                "type": stype,
                "session_type": stype,
                "color": color
            })

    results.sort(key=lambda x: (x.get("dayIndex", 1), x.get("startTime", "00:00")))
    return results


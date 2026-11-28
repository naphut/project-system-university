from sqlalchemy.orm import Session
from app.models.class_model import ClassModel
from app.models.schedule import Schedule
from app.models.course import Course
from app.models.semester import Semester
from app.models.teacher import Teacher
from app.models.room import Room

def seed_classes(db: Session):
    """Seed class sections and schedules idempotently."""
    c1 = db.query(Course).filter(Course.code == "CS101").first()
    c2 = db.query(Course).filter(Course.code == "CS102").first()
    c3 = db.query(Course).filter(Course.code == "CS201").first()
    sem = db.query(Semester).filter(Semester.name == "Spring 2026").first()
    t1 = db.query(Teacher).filter((Teacher.id == "TCH-01") | (Teacher.first_name == "Alan")).first()
    t3 = db.query(Teacher).filter((Teacher.id == "TCH-03") | (Teacher.first_name == "Grace")).first()
    r1 = db.query(Room).filter(Room.room_number == "LH-101").first()
    r2 = db.query(Room).filter(Room.room_number == "LAB-302").first()

    t1_id = t1.id if t1 else None
    t3_id = t3.id if t3 else None
    r1_id = r1.id if r1 else None
    r2_id = r2.id if r2 else None
    sem_id = sem.id if sem else None

    # Class 1: CLS-01 (CS101 SEC-A, Dr. Alan Turing)
    if c1 and sem and t1:
        cls1 = db.query(ClassModel).filter((ClassModel.id == "CLS-01") | ((ClassModel.course_id == c1.id) & (ClassModel.section_code == "SEC-A"))).first()
        if not cls1:
            cls1 = ClassModel(
                id="CLS-01",
                course_id=c1.id,
                semester_id=sem_id,
                teacher_id=t1_id,
                room_id=r1_id,
                section_code="SEC-A",
                capacity=40,
                status="Active"
            )
            db.add(cls1)
            db.flush()

            sched1 = Schedule(
                class_id=cls1.id,
                room_id=r1_id,
                day_of_week="Monday",
                start_time="09:00",
                end_time="11:30"
            )
            sched2 = Schedule(
                class_id=cls1.id,
                room_id=r1_id,
                day_of_week="Wednesday",
                start_time="09:00",
                end_time="11:30"
            )
            db.add_all([sched1, sched2])
            db.flush()

    # Class 2: CLS-03 (CS102 SEC-B, Dr. Alan Turing)
    if c2 and sem and t1:
        cls2 = db.query(ClassModel).filter((ClassModel.id == "CLS-03") | ((ClassModel.course_id == c2.id) & (ClassModel.section_code == "SEC-B"))).first()
        if not cls2:
            cls2 = ClassModel(
                id="CLS-03",
                course_id=c2.id,
                semester_id=sem_id,
                teacher_id=t1_id,
                room_id=r2_id,
                section_code="SEC-B",
                capacity=35,
                status="Active"
            )
            db.add(cls2)
            db.flush()

            sched3 = Schedule(
                class_id=cls2.id,
                room_id=r2_id,
                day_of_week="Tuesday",
                start_time="13:00",
                end_time="15:30"
            )
            db.add(sched3)
            db.flush()

    # Class 3: 323a796c-29ae-41b8-886f-a59f3a2cba28 (CS201 or CS101, assigned to Grace Hopper TCH-03)
    c_target = c3 or c1
    if c_target and sem and t3:
        cls3 = db.query(ClassModel).filter(ClassModel.id == "323a796c-29ae-41b8-886f-a59f3a2cba28").first()
        if not cls3:
            cls3 = ClassModel(
                id="323a796c-29ae-41b8-886f-a59f3a2cba28",
                course_id=c_target.id,
                semester_id=sem_id,
                teacher_id=t3_id,
                room_id=r1_id,
                section_code="SEC-A",
                capacity=30,
                status="Active"
            )
            db.add(cls3)
            db.flush()

    # Class 4: CLS-04 (CS101 SEC-B, Dr. Alan Turing)
    if c1 and sem and t1:
        cls4 = db.query(ClassModel).filter(ClassModel.id == "CLS-04").first()
        if not cls4:
            cls4 = ClassModel(
                id="CLS-04",
                course_id=c1.id,
                semester_id=sem_id,
                teacher_id=t1_id,
                room_id=r2_id,
                section_code="SEC-B",
                capacity=35,
                status="Active"
            )
            db.add(cls4)
            db.flush()

    db.flush()

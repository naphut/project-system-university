from typing import Optional, List
from datetime import date
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.models.attendance import Attendance

class AttendanceRepository:
    @staticmethod
    def get_by_class_and_date(db: Session, class_id: str, attendance_date: date) -> List[Attendance]:
        return db.query(Attendance).filter(
            Attendance.class_id == class_id,
            Attendance.date == attendance_date
        ).all()

    @staticmethod
    def get_by_student(db: Session, student_id: str, class_id: Optional[str] = None) -> List[Attendance]:
        query = db.query(Attendance).filter(Attendance.student_id == student_id)
        if class_id:
            query = query.filter(Attendance.class_id == class_id)
        return query.order_by(Attendance.date.desc()).all()

    @staticmethod
    def record(db: Session, attendance: Attendance) -> Attendance:
        existing = db.query(Attendance).filter(
            Attendance.student_id == attendance.student_id,
            Attendance.class_id == attendance.class_id,
            Attendance.date == attendance.date
        ).first()
        if existing:
            existing.status = attendance.status
            existing.remarks = attendance.remarks
            db.commit()
            db.refresh(existing)
            return existing
        db.add(attendance)
        db.commit()
        db.refresh(attendance)
        return attendance

    @staticmethod
    def get_student_stats(db: Session, student_id: str) -> dict:
        records = db.query(Attendance).filter(Attendance.student_id == student_id).all()
        total = len(records)
        if total == 0:
            return {"total_classes": 0, "present": 0, "late": 0, "absent": 0, "excused": 0, "attendance_percentage": 100.0}
        present = sum(1 for r in records if r.status == "Present")
        late = sum(1 for r in records if r.status == "Late")
        absent = sum(1 for r in records if r.status == "Absent")
        excused = sum(1 for r in records if r.status == "Excused")
        pct = round(((present + (late * 0.8) + (excused * 1.0)) / total) * 100, 1)
        return {
            "total_classes": total,
            "present": present,
            "late": late,
            "absent": absent,
            "excused": excused,
            "attendance_percentage": pct
        }

attendance_repo = AttendanceRepository()

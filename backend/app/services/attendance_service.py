from typing import List, Dict, Any
from datetime import date
from sqlalchemy.orm import Session
from app.repositories.attendance_repository import attendance_repo
from app.models.attendance import Attendance
from app.services.base_service import BaseService

class AttendanceService(BaseService):
    @staticmethod
    def record_attendance(db: Session, class_id: str, attendance_date: date, records: List[Dict[str, Any]]) -> int:
        count = 0
        for rec in records:
            att = Attendance(
                student_id=rec["student_id"],
                class_id=class_id,
                date=attendance_date,
                status=rec.get("status", "Present"),
                remarks=rec.get("remarks")
            )
            attendance_repo.record(db, att)
            count += 1
        return count

    @staticmethod
    def get_student_stats(db: Session, student_id: str) -> Dict[str, Any]:
        return attendance_repo.get_student_stats(db, student_id)

attendance_service = AttendanceService()

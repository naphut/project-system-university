from datetime import date
from typing import Optional
from sqlalchemy.orm import Session
from app.models.graduation import Graduation
from app.services.base_service import BaseService

class GraduationService(BaseService):
    @staticmethod
    def apply_for_graduation(db: Session, student_id: str, gown_size: str = "M", attending: bool = True) -> Graduation:
        existing = db.query(Graduation).filter(Graduation.student_id == student_id).first()
        if existing:
            existing.gown_size = gown_size
            existing.attending_ceremony = attending
            db.commit()
            db.refresh(existing)
            return existing

        petition = Graduation(
            student_id=student_id,
            petition_date=date.today(),
            status="Pending Department Review",
            academic_clearance=True,
            library_clearance=True,
            finance_clearance=True,
            gown_size=gown_size,
            attending_ceremony=attending
        )
        db.add(petition)
        db.commit()
        db.refresh(petition)
        return petition

graduation_service = GraduationService()

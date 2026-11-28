from datetime import datetime, timezone
from sqlalchemy.orm import Session
from app.models.id_sequence import IdSequence
from app.models.student import Student
from app.models.teacher import Teacher
from app.models.invoice import Invoice
from app.models.parent import Parent
from app.models.admission import Admission
from app.models.document import IssuedCertificate
from app.services.base_service import BaseService

class IdService(BaseService):
    @staticmethod
    def get_next_sequence(db: Session, sequence_key: str, initial_seed: int = 0) -> int:
        seq = db.query(IdSequence).filter(IdSequence.sequence_key == sequence_key).with_for_update().first()
        if not seq:
            seq = IdSequence(sequence_key=sequence_key, last_number=initial_seed)
            db.add(seq)
            db.flush()
        seq.last_number += 1
        seq.updated_at = datetime.now(timezone.utc)
        db.flush()
        return seq.last_number

    @classmethod
    def generate_student_id(cls, db: Session, year: int = 2026) -> str:
        seq_key = f"STUDENT_{year}"
        seq = db.query(IdSequence).filter(IdSequence.sequence_key == seq_key).first()
        if not seq:
            count = db.query(Student).count()
            initial_val = max(count, 0)
            seq = IdSequence(sequence_key=seq_key, last_number=initial_val)
            db.add(seq)
            db.flush()

        while True:
            seq.last_number += 1
            seq.updated_at = datetime.now(timezone.utc)
            db.flush()
            candidate = f"STU-{year}-{str(seq.last_number).zfill(5)}"
            if not db.query(Student).filter(Student.student_id == candidate).first():
                return candidate

    @classmethod
    def generate_teacher_id(cls, db: Session, year: int = 2026) -> str:
        seq_key = f"TEACHER_{year}"
        seq = db.query(IdSequence).filter(IdSequence.sequence_key == seq_key).first()
        if not seq:
            count = db.query(Teacher).count()
            initial_val = max(count, 0)
            seq = IdSequence(sequence_key=seq_key, last_number=initial_val)
            db.add(seq)
            db.flush()

        while True:
            seq.last_number += 1
            seq.updated_at = datetime.now(timezone.utc)
            db.flush()
            candidate = f"PROF-{year}-{str(seq.last_number).zfill(5)}"
            if not db.query(Teacher).filter(Teacher.employee_id == candidate).first():
                return candidate

    @classmethod
    def generate_invoice_number(cls, db: Session, year: int = 2026) -> str:
        seq_key = f"INVOICE_{year}"
        seq = db.query(IdSequence).filter(IdSequence.sequence_key == seq_key).first()
        if not seq:
            count = db.query(Invoice).count()
            initial_val = max(count, 0)
            seq = IdSequence(sequence_key=seq_key, last_number=initial_val)
            db.add(seq)
            db.flush()

        while True:
            seq.last_number += 1
            seq.updated_at = datetime.now(timezone.utc)
            db.flush()
            candidate = f"INV-{year}-{str(seq.last_number).zfill(5)}"
            if not db.query(Invoice).filter(Invoice.invoice_number == candidate).first():
                return candidate

    @classmethod
    def generate_certificate_number(cls, db: Session, year: int = 2026) -> str:
        seq_key = f"CERTIFICATE_{year}"
        seq = db.query(IdSequence).filter(IdSequence.sequence_key == seq_key).first()
        if not seq:
            count = db.query(IssuedCertificate).count()
            initial_val = max(count, 0)
            seq = IdSequence(sequence_key=seq_key, last_number=initial_val)
            db.add(seq)
            db.flush()

        while True:
            seq.last_number += 1
            seq.updated_at = datetime.now(timezone.utc)
            db.flush()
            candidate = f"APX-CRT-{year}-{str(seq.last_number).zfill(5)}"
            if not db.query(IssuedCertificate).filter(IssuedCertificate.certificate_number == candidate).first():
                return candidate

    @classmethod
    def generate_application_number(cls, db: Session, year: int = 2026) -> str:
        seq_key = f"APPLICATION_{year}"
        seq = db.query(IdSequence).filter(IdSequence.sequence_key == seq_key).first()
        if not seq:
            count = db.query(Admission).count()
            initial_val = max(count, 0)
            seq = IdSequence(sequence_key=seq_key, last_number=initial_val)
            db.add(seq)
            db.flush()

        while True:
            seq.last_number += 1
            seq.updated_at = datetime.now(timezone.utc)
            db.flush()
            candidate = f"APP-{year}-{str(seq.last_number).zfill(5)}"
            if not db.query(Admission).filter(Admission.application_number == candidate).first():
                return candidate

    @classmethod
    def generate_guardian_id(cls, db: Session, year: int = 2026) -> str:
        seq_key = f"GUARDIAN_{year}"
        seq = db.query(IdSequence).filter(IdSequence.sequence_key == seq_key).first()
        if not seq:
            count = db.query(Parent).count()
            initial_val = max(count, 0)
            seq = IdSequence(sequence_key=seq_key, last_number=initial_val)
            db.add(seq)
            db.flush()

        while True:
            seq.last_number += 1
            seq.updated_at = datetime.now(timezone.utc)
            db.flush()
            candidate = f"GUA-{year}-{str(seq.last_number).zfill(5)}"
            if not db.query(Parent).filter(Parent.guardian_id == candidate).first():
                return candidate

id_service = IdService()

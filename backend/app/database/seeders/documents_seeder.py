from datetime import datetime, timezone
from sqlalchemy.orm import Session
from app.models.document import DocumentTemplate, IssuedCertificate
from app.models.student import Student

def seed_documents(db: Session):
    """Seed document templates and issued certificates idempotently."""
    tmpl = db.query(DocumentTemplate).filter(DocumentTemplate.title == "Official Academic Transcript").first()
    if not tmpl:
        tmpl = DocumentTemplate(
            title="Official Academic Transcript",
            category="Registrar Form",
            format="PDF / DOCX",
            description="Accredited degree transcript containing cumulative GPAs and course credits",
            version="v2.4",
            file_url="/uploads/templates/official_transcript_template.pdf",
            is_active=True
        )
        db.add(tmpl)

    student = db.query(Student).first()
    if student:
        cert = db.query(IssuedCertificate).filter(IssuedCertificate.student_id == student.id).first()
        if not cert:
            cert = IssuedCertificate(
                certificate_number="APX-CRT-2026-00001",
                name="Bachelor of Science in Software Engineering",
                recipient_name=f"{student.first_name} {student.last_name}",
                student_id=student.id,
                student_code=student.student_id,
                major="Software Engineering",
                gpa=float(student.cgpa or 3.92),
                verification_hash="a1b2c3d4e5f67890abcdef1234567890abcdef12",
                is_verified=True,
                status="Active",
                signed_by="Dr. Gregory Vance, Academic Registrar"
            )
            db.add(cert)
    db.flush()

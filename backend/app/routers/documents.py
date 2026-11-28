from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.core.dependencies import get_current_user, require_roles, user_has_role
from app.models.user import User
from app.models.document import DocumentTemplate, IssuedCertificate, StudentDossier
from app.schemas.document import (
    DocumentTemplateCreate, DocumentTemplateUpdate, DocumentTemplateResponse,
    IssuedCertificateCreate, IssuedCertificateUpdate, IssuedCertificateResponse,
    StudentDossierCreate, StudentDossierUpdate, StudentDossierResponse,
    DocumentStatsResponse
)
from app.services.document_service import document_service

router = APIRouter(prefix="/documents", tags=["Document Center"])

DOC_ADMIN_ROLES = ["ROL-01", "ROL-02"]

def success_response(data=None, message="Operation successful"):
    return {
        "success": True,
        "message": message,
        "data": data
    }

def format_template(t: DocumentTemplate) -> dict:
    return {
        "id": t.id,
        "title": t.title,
        "category": t.category,
        "format": t.format,
        "file_size": t.file_size,
        "fileSize": t.file_size,
        "version": t.version,
        "download_count": t.download_count or 0,
        "downloadCount": t.download_count or 0,
        "description": t.description,
        "file_url": t.file_url,
        "fileUrl": t.file_url,
        "is_active": t.is_active,
        "isActive": t.is_active,
        "created_at": t.created_at
    }

def format_certificate(c: IssuedCertificate) -> dict:
    return {
        "id": c.id,
        "certificate_number": c.certificate_number,
        "certificateNumber": c.certificate_number,
        "name": c.name,
        "recipient_name": c.recipient_name,
        "recipientName": c.recipient_name,
        "student_id": c.student_id,
        "studentId": c.student_id,
        "student_code": c.student_code,
        "studentCode": c.student_code,
        "issue_date": c.issue_date,
        "issueDate": c.issue_date,
        "degree_type": c.degree_type,
        "degreeType": c.degree_type,
        "major": c.major,
        "gpa": float(c.gpa or 0.0),
        "verification_hash": c.verification_hash,
        "verificationHash": c.verification_hash,
        "is_verified": c.is_verified,
        "isVerified": c.is_verified,
        "status": c.status or "Active",
        "signed_by": c.signed_by,
        "signedBy": c.signed_by,
        "created_at": c.created_at
    }

def format_dossier(d: StudentDossier) -> dict:
    return {
        "id": d.id,
        "student_id": d.student_id,
        "studentId": d.student_id,
        "student_name": d.student_name,
        "studentName": d.student_name,
        "student_code": d.student_code,
        "studentCode": d.student_code,
        "document_name": d.document_name,
        "documentName": d.document_name,
        "document_type": d.document_type,
        "documentType": d.document_type,
        "file_size": d.file_size,
        "fileSize": d.file_size,
        "file_format": d.file_format,
        "fileFormat": d.file_format,
        "status": d.status,
        "verified_by": d.verified_by,
        "verifiedBy": d.verified_by,
        "uploaded_at": d.uploaded_at,
        "uploadedAt": d.uploaded_at,
        "expiry_date": d.expiry_date,
        "expiryDate": d.expiry_date,
        "notes": d.notes,
        "created_at": d.created_at
    }

# ==================== 1. DOCUMENT TEMPLATES ====================

@router.get("/templates", response_model=List[DocumentTemplateResponse])
@router.get("/templates/", response_model=List[DocumentTemplateResponse])
def get_templates(
    search: Optional[str] = None,
    category: Optional[str] = None,
    active_only: bool = False,
    db: Session = Depends(get_db)
):
    templates = document_service.get_templates(db, search=search, category=category, active_only=active_only)
    return [format_template(t) for t in templates]

@router.get("/templates/{id}", response_model=DocumentTemplateResponse)
def get_template_by_id(id: str, db: Session = Depends(get_db)):
    t = document_service.get_template_by_id(db, id)
    if not t:
        raise HTTPException(status_code=404, detail=f"Document template {id} not found")
    return format_template(t)

@router.post("/templates", response_model=DocumentTemplateResponse, status_code=status.HTTP_201_CREATED)
@router.post("/templates/", response_model=DocumentTemplateResponse, status_code=status.HTTP_201_CREATED)
def create_template(
    payload: DocumentTemplateCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(DOC_ADMIN_ROLES))
):
    t = document_service.create_template(db, payload)
    return format_template(t)

@router.put("/templates/{id}", response_model=DocumentTemplateResponse)
def update_template(
    id: str,
    payload: DocumentTemplateUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(DOC_ADMIN_ROLES))
):
    t = document_service.update_template(db, id, payload)
    if not t:
        raise HTTPException(status_code=404, detail=f"Document template {id} not found")
    return format_template(t)

@router.post("/templates/{id}/download", response_model=DocumentTemplateResponse)
def download_template(
    id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    t = document_service.increment_download(db, id)
    if not t:
        raise HTTPException(status_code=404, detail=f"Document template {id} not found")
    return format_template(t)

@router.delete("/templates/{id}")
def delete_template(
    id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(DOC_ADMIN_ROLES))
):
    success = document_service.delete_template(db, id)
    if not success:
        raise HTTPException(status_code=404, detail=f"Document template {id} not found")
    return {"success": True, "message": f"Document template {id} deleted successfully"}

# ==================== 2. ISSUED CERTIFICATES / DIPLOMAS ====================

@router.get("/certificates", response_model=List[IssuedCertificateResponse])
@router.get("/certificates/", response_model=List[IssuedCertificateResponse])
def get_certificates(
    search: Optional[str] = None,
    degree_type: Optional[str] = None,
    verified_only: bool = False,
    db: Session = Depends(get_db)
):
    certificates = document_service.get_certificates(
        db, search=search, degree_type=degree_type, verified_only=verified_only
    )
    return [format_certificate(c) for c in certificates]

@router.get("/certificates/{id}", response_model=IssuedCertificateResponse)
def get_certificate_by_id(id: str, db: Session = Depends(get_db)):
    c = document_service.get_certificate_by_id(db, id)
    if not c:
        raise HTTPException(status_code=404, detail=f"Certificate {id} not found")
    return format_certificate(c)

@router.post("/certificates", response_model=IssuedCertificateResponse, status_code=status.HTTP_201_CREATED)
@router.post("/certificates/", response_model=IssuedCertificateResponse, status_code=status.HTTP_201_CREATED)
def issue_certificate(
    payload: IssuedCertificateCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(DOC_ADMIN_ROLES))
):
    c = document_service.issue_certificate(db, payload)
    return format_certificate(c)

@router.put("/certificates/{id}/verify")
def verify_certificate(
    id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(DOC_ADMIN_ROLES))
):
    cert = document_service.verify_certificate(db, id)
    if not cert:
        raise HTTPException(status_code=404, detail=f"Certificate {id} not found")
    cert.is_verified = True
    db.commit()
    db.refresh(cert)
    return success_response(data=format_certificate(cert), message=f"Certificate {cert.certificate_number} cryptographically verified.")

@router.delete("/certificates/{id}")
def delete_certificate(
    id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(DOC_ADMIN_ROLES))
):
    success = document_service.delete_certificate(db, id)
    if not success:
        raise HTTPException(status_code=404, detail=f"Certificate {id} not found")
    return {"success": True, "message": f"Certificate {id} deleted successfully"}

# ==================== 3. STUDENT DOSSIER ARCHIVES ====================

@router.get("/dossiers", response_model=List[StudentDossierResponse])
@router.get("/dossiers/", response_model=List[StudentDossierResponse])
def get_dossiers(
    search: Optional[str] = None,
    student_id: Optional[str] = None,
    doc_type: Optional[str] = None,
    status: Optional[str] = None,
    db: Session = Depends(get_db)
):
    dossiers = document_service.get_dossiers(
        db, search=search, student_id=student_id, doc_type=doc_type, status=status
    )
    return [format_dossier(d) for d in dossiers]

@router.get("/dossiers/{id}", response_model=StudentDossierResponse)
def get_dossier_by_id(id: str, db: Session = Depends(get_db)):
    d = document_service.get_dossier_by_id(db, id)
    if not d:
        raise HTTPException(status_code=404, detail=f"Dossier {id} not found")
    return format_dossier(d)

@router.post("/dossiers", response_model=StudentDossierResponse, status_code=status.HTTP_201_CREATED)
@router.post("/dossiers/", response_model=StudentDossierResponse, status_code=status.HTTP_201_CREATED)
def upload_dossier(
    payload: StudentDossierCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(["ROL-01", "ROL-02", "ROL-07"]))
):
    if not user_has_role(current_user, DOC_ADMIN_ROLES):
        if not current_user.student_profile:
            raise HTTPException(status_code=403, detail="Not authorized to upload student dossiers")
        req_sid = getattr(payload, "student_id", None) or getattr(payload, "studentId", None)
        if req_sid and req_sid not in (current_user.student_profile.id, current_user.student_profile.student_id):
            raise HTTPException(status_code=403, detail="Students can only upload dossiers for themselves")
    d = document_service.upload_dossier(db, payload)
    return format_dossier(d)

@router.put("/dossiers/{id}/status")
def update_dossier_status(
    id: str,
    payload: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(DOC_ADMIN_ROLES))
):
    new_status = payload.get("status")
    if not new_status:
        raise HTTPException(status_code=400, detail="Missing 'status' in payload")
    update_data = StudentDossierUpdate(
        status=new_status,
        verifiedBy=payload.get("verifiedBy", "Office of Admissions & Records"),
        notes=payload.get("notes")
    )
    d = document_service.update_dossier(db, id, update_data)
    if not d:
        raise HTTPException(status_code=404, detail=f"Dossier {id} not found")
    return success_response(data=format_dossier(d), message=f"Dossier {id} status updated to {new_status}")

@router.delete("/dossiers/{id}")
def delete_dossier(
    id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(DOC_ADMIN_ROLES))
):
    success = document_service.delete_dossier(db, id)
    if not success:
        raise HTTPException(status_code=404, detail=f"Dossier {id} not found")
    return {"success": True, "message": f"Dossier {id} deleted successfully"}

# ==================== 4. SUMMARY STATS ====================

@router.get("/stats", response_model=DocumentStatsResponse)
@router.get("/stats/summary", response_model=DocumentStatsResponse)
def get_document_stats(db: Session = Depends(get_db)):
    stats = document_service.get_stats(db)
    return DocumentStatsResponse(**stats)

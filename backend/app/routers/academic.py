from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.core.dependencies import require_roles
from app.models.user import User
from app.models.academic_year import AcademicYear
from app.models.semester import Semester
from app.models.curriculum import Curriculum

router = APIRouter(prefix="/academic", tags=["Academic Structure"])
ADMIN_ACAD_ROLES = ["ROL-01", "ROL-02", "SUPER_ADMIN", "REGISTRAR"]

@router.get("/years")
def get_academic_years(db: Session = Depends(get_db)):
    years = db.query(AcademicYear).all()
    return [
        {
            "id": y.id,
            "name": y.name,
            "year": y.name,
            "is_current": y.is_current,
            "isCurrent": y.is_current,
            "start_date": str(y.start_date),
            "startDate": str(y.start_date),
            "end_date": str(y.end_date),
            "endDate": str(y.end_date),
            "status": "Active" if y.is_current else "Planning"
        }
        for y in years
    ]

@router.post("/years")
def create_academic_year(
    payload: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(ADMIN_ACAD_ROLES))
):
    import uuid
    from datetime import date, datetime
    name = payload.get("name") or payload.get("year") or f"{datetime.now().year}-{datetime.now().year + 1}"
    start_str = payload.get("startDate") or payload.get("start_date") or f"{datetime.now().year}-09-01"
    end_str = payload.get("endDate") or payload.get("end_date") or f"{datetime.now().year + 1}-06-30"

    start_d = date.fromisoformat(start_str) if isinstance(start_str, str) else start_str
    end_d = date.fromisoformat(end_str) if isinstance(end_str, str) else end_str

    existing = db.query(AcademicYear).filter(AcademicYear.name == name).first()
    if existing:
        existing.start_date = start_d
        existing.end_date = end_d
        if "isCurrent" in payload or "is_current" in payload:
            existing.is_current = bool(payload.get("isCurrent", payload.get("is_current")))
        db.commit()
        db.refresh(existing)
        return {
            "id": existing.id,
            "name": existing.name,
            "year": existing.name,
            "startDate": str(existing.start_date),
            "endDate": str(existing.end_date),
            "is_current": existing.is_current,
            "isCurrent": existing.is_current,
            "status": "Active" if existing.is_current else "Planning"
        }

    year = AcademicYear(
        id=payload.get("id") or str(uuid.uuid4()),
        name=name,
        start_date=start_d,
        end_date=end_d,
        is_current=bool(payload.get("isCurrent", False))
    )
    db.add(year)
    db.commit()
    db.refresh(year)
    return {
        "id": year.id,
        "name": year.name,
        "year": year.name,
        "startDate": str(year.start_date),
        "endDate": str(year.end_date),
        "is_current": year.is_current,
        "isCurrent": year.is_current,
        "status": "Active" if year.is_current else "Planning"
    }

@router.get("/semesters")
def get_semesters(db: Session = Depends(get_db)):
    semesters = db.query(Semester).all()
    return [
        {
            "id": s.id,
            "academic_year_id": s.academic_year_id,
            "name": s.name,
            "code": s.name,
            "term_number": s.term_number,
            "is_current": s.is_current,
            "isCurrent": s.is_current,
            "start_date": str(s.start_date),
            "startDate": str(s.start_date),
            "end_date": str(s.end_date),
            "endDate": str(s.end_date),
            "status": "Active" if s.is_current else "Upcoming"
        }
        for s in semesters
    ]

@router.post("/semesters")
def create_semester(
    payload: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(ADMIN_ACAD_ROLES))
):
    import uuid
    from datetime import date
    ay_id = payload.get("academic_year_id") or payload.get("academicYearId")
    if not ay_id:
        first_ay = db.query(AcademicYear).first()
        ay_id = first_ay.id if first_ay else None

    name = payload.get("name") or "Fall Semester 2026"
    start_str = payload.get("startDate") or payload.get("start_date") or "2026-09-01"
    end_str = payload.get("endDate") or payload.get("end_date") or "2027-01-20"
    start_d = date.fromisoformat(start_str) if isinstance(start_str, str) else start_str
    end_d = date.fromisoformat(end_str) if isinstance(end_str, str) else end_str

    existing = db.query(Semester).filter((Semester.name == name) & (Semester.academic_year_id == ay_id)).first()
    if existing:
        existing.start_date = start_d
        existing.end_date = end_d
        if "isCurrent" in payload or "is_current" in payload:
            existing.is_current = bool(payload.get("isCurrent", payload.get("is_current")))
        db.commit()
        db.refresh(existing)
        return {
            "id": existing.id,
            "academic_year_id": existing.academic_year_id,
            "name": existing.name,
            "code": payload.get("code") or existing.name,
            "startDate": str(existing.start_date),
            "endDate": str(existing.end_date),
            "is_current": existing.is_current,
            "isCurrent": existing.is_current,
            "status": "Active" if existing.is_current else "Upcoming"
        }

    sem = Semester(
        id=payload.get("id") or str(uuid.uuid4()),
        academic_year_id=ay_id,
        name=name,
        term_number=int(payload.get("term_number") or 1),
        start_date=start_d,
        end_date=end_d,
        is_current=bool(payload.get("isCurrent", False))
    )
    db.add(sem)
    db.commit()
    db.refresh(sem)
    return {
        "id": sem.id,
        "academic_year_id": sem.academic_year_id,
        "name": sem.name,
        "code": payload.get("code") or sem.name,
        "startDate": str(sem.start_date),
        "endDate": str(sem.end_date),
        "is_current": sem.is_current,
        "isCurrent": sem.is_current,
        "status": "Active" if sem.is_current else "Upcoming"
    }

@router.get("/curriculums")
def get_curriculums(program_id: str = None, db: Session = Depends(get_db)):
    q = db.query(Curriculum)
    if program_id:
        q = q.filter(Curriculum.program_id == program_id)
    currs = q.all()
    return [
        {
            "id": c.id,
            "program_id": c.program_id,
            "course_id": c.course_id,
            "course_code": c.course.code if c.course else None,
            "course_name": c.course.name if c.course else None,
            "credits": c.course.credits if c.course else 3,
            "year_level": c.year_level,
            "semester_number": c.semester_number,
            "is_core": c.is_core
        }
        for c in currs
    ]

@router.put("/years/{year_id}")
def update_academic_year(
    year_id: str,
    payload: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(ADMIN_ACAD_ROLES))
):
    from datetime import date
    y = db.query(AcademicYear).filter(AcademicYear.id == year_id).first()
    if not y:
        raise HTTPException(status_code=404, detail="Academic year not found")
    if "name" in payload or "year" in payload:
        y.name = payload.get("name") or payload.get("year")
    if "startDate" in payload or "start_date" in payload:
        s_str = payload.get("startDate") or payload.get("start_date")
        y.start_date = date.fromisoformat(s_str) if isinstance(s_str, str) else s_str
    if "endDate" in payload or "end_date" in payload:
        e_str = payload.get("endDate") or payload.get("end_date")
        y.end_date = date.fromisoformat(e_str) if isinstance(e_str, str) else e_str
    if "isCurrent" in payload or "is_current" in payload:
        is_curr = bool(payload.get("isCurrent", payload.get("is_current")))
        if is_curr:
            for other in db.query(AcademicYear).filter(AcademicYear.id != year_id).all():
                other.is_current = False
        y.is_current = is_curr
    db.commit()
    db.refresh(y)
    return {
        "id": y.id,
        "name": y.name,
        "year": y.name,
        "startDate": str(y.start_date),
        "endDate": str(y.end_date),
        "is_current": y.is_current,
        "isCurrent": y.is_current,
        "status": "Active" if y.is_current else "Planning"
    }

@router.put("/semesters/{semester_id}")
def update_semester(
    semester_id: str,
    payload: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(ADMIN_ACAD_ROLES))
):
    from datetime import date
    s = db.query(Semester).filter(Semester.id == semester_id).first()
    if not s:
        raise HTTPException(status_code=404, detail="Semester not found")
    if "name" in payload:
        s.name = payload["name"]
    if "startDate" in payload or "start_date" in payload:
        s_str = payload.get("startDate") or payload.get("start_date")
        s.start_date = date.fromisoformat(s_str) if isinstance(s_str, str) else s_str
    if "endDate" in payload or "end_date" in payload:
        e_str = payload.get("endDate") or payload.get("end_date")
        s.end_date = date.fromisoformat(e_str) if isinstance(e_str, str) else e_str
    if "isCurrent" in payload or "is_current" in payload:
        is_curr = bool(payload.get("isCurrent", payload.get("is_current")))
        if is_curr:
            for other in db.query(Semester).filter(Semester.id != semester_id).all():
                other.is_current = False
        s.is_current = is_curr
    db.commit()
    db.refresh(s)
    return {
        "id": s.id,
        "academic_year_id": s.academic_year_id,
        "name": s.name,
        "code": payload.get("code") or s.name,
        "startDate": str(s.start_date),
        "endDate": str(s.end_date),
        "is_current": s.is_current,
        "isCurrent": s.is_current,
        "status": "Active" if s.is_current else "Upcoming"
    }

@router.delete("/years/{year_id}")
def delete_academic_year(
    year_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(ADMIN_ACAD_ROLES))
):
    from app.models.class_model import ClassModel
    y = db.query(AcademicYear).filter(
        (AcademicYear.id == year_id) | 
        (AcademicYear.name == year_id) |
        (AcademicYear.id.ilike(year_id))
    ).first()
    if not y:
        return {"status": "success", "message": "Academic year already deleted or not found"}
    for sem in y.semesters:
        db.query(ClassModel).filter(ClassModel.semester_id == sem.id).delete()
        db.delete(sem)
    db.delete(y)
    db.commit()
    return {"status": "success", "message": "Academic year deleted"}

@router.delete("/semesters/{semester_id}")
def delete_semester(
    semester_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(ADMIN_ACAD_ROLES))
):
    from app.models.class_model import ClassModel
    s = db.query(Semester).filter(
        (Semester.id == semester_id) | 
        (Semester.name == semester_id) |
        (Semester.id.ilike(semester_id))
    ).first()
    if not s:
        return {"status": "success", "message": "Semester already deleted or not found"}
    db.query(ClassModel).filter(ClassModel.semester_id == s.id).delete()
    db.delete(s)
    db.commit()
    return {"status": "success", "message": "Semester deleted"}

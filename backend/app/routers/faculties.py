from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.core.dependencies import get_current_user, require_role
from app.models.faculty import Faculty
from app.models.user import User

router = APIRouter(prefix="/faculties", tags=["Faculties"])
ADMIN_FACULTY_ROLES = ["ROL-01", "ROL-02"]

@router.get("/")
def get_faculties(db: Session = Depends(get_db)):
    faculties = db.query(Faculty).all()
    return [
        {
            "id": f.id,
            "name": f.name,
            "code": f.code,
            "dean_name": f.dean_name,
            "dean": f.dean_name,
            "building": f.building,
            "departments_count": len(f.departments) if f.departments else 0
        }
        for f in faculties
    ]

@router.get("/{faculty_id}")
def get_faculty(faculty_id: str, db: Session = Depends(get_db)):
    f = db.query(Faculty).filter(Faculty.id == faculty_id).first()
    if not f:
        raise HTTPException(status_code=404, detail="Faculty not found")
    return {
        "id": f.id,
        "name": f.name,
        "code": f.code,
        "dean_name": f.dean_name,
        "dean": f.dean_name,
        "building": f.building,
        "departments": [{"id": d.id, "name": d.name, "code": d.code} for d in (f.departments or [])]
    }

@router.post("/")
def create_faculty(
    payload: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(ADMIN_FACULTY_ROLES))
):
    import uuid
    code = payload.get("code") or f"FAC-{uuid.uuid4().hex[:4].upper()}"
    name = payload.get("name")
    if not name:
        raise HTTPException(status_code=400, detail="Faculty name is required")
    existing = db.query(Faculty).filter(Faculty.code == code).first()
    if existing:
        code = f"{code}-{uuid.uuid4().hex[:3].upper()}"
    fac = Faculty(
        id=payload.get("id") or str(uuid.uuid4()),
        code=code,
        name=name,
        dean_name=payload.get("dean") or payload.get("dean_name") or "Dean of Faculty",
        building=payload.get("building") or "Central Academic Complex"
    )
    db.add(fac)
    db.commit()
    db.refresh(fac)
    return {
        "id": fac.id,
        "name": fac.name,
        "code": fac.code,
        "dean_name": fac.dean_name,
        "dean": fac.dean_name,
        "building": fac.building,
        "departments_count": 0,
        "programsCount": 1,
        "studentCount": 0
    }

@router.put("/{faculty_id}")
def update_faculty(
    faculty_id: str,
    payload: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(ADMIN_FACULTY_ROLES))
):
    fac = db.query(Faculty).filter((Faculty.id == faculty_id) | (Faculty.code == faculty_id)).first()
    if not fac:
        raise HTTPException(status_code=404, detail="Faculty not found")
    if "name" in payload:
        fac.name = payload["name"]
    if "code" in payload:
        fac.code = payload["code"]
    if "dean_name" in payload or "dean" in payload:
        fac.dean_name = payload.get("dean_name") or payload.get("dean")
    if "building" in payload:
        fac.building = payload["building"]
    db.commit()
    db.refresh(fac)
    return {
        "id": fac.id,
        "name": fac.name,
        "code": fac.code,
        "dean_name": fac.dean_name,
        "dean": fac.dean_name,
        "building": fac.building,
        "departments_count": len(fac.departments) if fac.departments else 0
    }

@router.delete("/{faculty_id}")
def delete_faculty(
    faculty_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(ADMIN_FACULTY_ROLES))
):
    from app.models.department import Department
    from app.models.program import Program
    from app.models.teacher import Teacher
    from app.models.course import Course
    from app.models.student import Student
    from app.models.curriculum import Curriculum

    fac = db.query(Faculty).filter((Faculty.id == faculty_id) | (Faculty.code == faculty_id)).first()
    if not fac:
        return {"status": "success", "message": f"Faculty '{faculty_id}' already deleted or does not exist", "id": faculty_id}

    # Safe cascade cleanup of child records
    depts = db.query(Department).filter(Department.faculty_id == fac.id).all()
    for d in depts:
        db.query(Teacher).filter(Teacher.department_id == d.id).update({Teacher.department_id: None})
        db.query(Course).filter(Course.department_id == d.id).update({Course.department_id: None})
        progs = db.query(Program).filter(Program.department_id == d.id).all()
        for p in progs:
            db.query(Student).filter(Student.program_id == p.id).update({Student.program_id: None})
            db.query(Curriculum).filter(Curriculum.program_id == p.id).delete()
            db.delete(p)
        db.delete(d)

    db.delete(fac)
    db.commit()
    return {"status": "success", "message": f"Faculty '{fac.name}' deleted successfully", "id": faculty_id}


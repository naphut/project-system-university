from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.core.dependencies import require_role
from app.models.department import Department
from app.models.faculty import Faculty
from app.models.user import User

router = APIRouter(prefix="/departments", tags=["Departments"])
ADMIN_DEPT_ROLES = ["ROL-01", "ROL-02"]

def _resolve_faculty_id(payload: dict, db: Session) -> Optional[str]:
    faculty_id = payload.get("faculty_id") or payload.get("facultyId")
    if faculty_id:
        fac = db.query(Faculty).filter((Faculty.id == faculty_id) | (Faculty.code == faculty_id)).first()
        if fac:
            return fac.id
    faculty_name = payload.get("faculty") or payload.get("faculty_name")
    if faculty_name:
        fac = db.query(Faculty).filter((Faculty.name == faculty_name) | (Faculty.code == faculty_name)).first()
        if fac:
            return fac.id
    return None

@router.get("/")
def get_departments(faculty_id: Optional[str] = None, db: Session = Depends(get_db)):
    q = db.query(Department)
    if faculty_id:
        q = q.filter(Department.faculty_id == faculty_id)
    deps = q.all()
    return [
        {
            "id": d.id,
            "faculty_id": d.faculty_id,
            "faculty_name": d.faculty.name if d.faculty else None,
            "name": d.name,
            "code": d.code,
            "head_name": d.head_name,
            "head": d.head_name,
            "programs_count": len(d.programs),
            "teachers_count": len(d.teachers)
        }
        for d in deps
    ]

@router.get("/{department_id}")
def get_department(department_id: str, db: Session = Depends(get_db)):
    d = db.query(Department).filter(Department.id == department_id).first()
    if not d:
        raise HTTPException(status_code=404, detail="Department not found")
    return {
        "id": d.id,
        "faculty_id": d.faculty_id,
        "faculty_name": d.faculty.name if d.faculty else None,
        "name": d.name,
        "code": d.code,
        "head_name": d.head_name,
        "head": d.head_name,
        "programs": [{"id": p.id, "name": p.name, "code": p.code, "degree_level": p.degree_level} for p in d.programs]
    }

@router.post("/")
def create_department(
    payload: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(ADMIN_DEPT_ROLES))
):
    import uuid
    faculty_id = _resolve_faculty_id(payload, db)
    if not faculty_id:
        fac = db.query(Faculty).first()
        if fac:
            faculty_id = fac.id
        else:
            new_f = Faculty(id=str(uuid.uuid4()), code="FEC", name="Faculty of Engineering & Computing")
            db.add(new_f)
            db.commit()
            faculty_id = new_f.id

    code = payload.get("code") or f"DEP-{uuid.uuid4().hex[:4].upper()}"
    existing = db.query(Department).filter(Department.code == code).first()
    if existing:
        code = f"{code}-{uuid.uuid4().hex[:3].upper()}"
    dept = Department(
        id=payload.get("id") or str(uuid.uuid4()),
        faculty_id=faculty_id,
        code=code,
        name=payload.get("name") or "New Department",
        head_name=payload.get("head") or payload.get("head_name") or "Department Head"
    )
    db.add(dept)
    db.commit()
    db.refresh(dept)
    return {
        "id": dept.id,
        "faculty_id": dept.faculty_id,
        "faculty_name": dept.faculty.name if dept.faculty else None,
        "name": dept.name,
        "code": dept.code,
        "head": dept.head_name,
        "head_name": dept.head_name,
        "email": payload.get("email") or f"{dept.code.lower()}@beltei.edu.kh",
        "coursesCount": 0,
        "facultyMembers": 5,
        "programs_count": 0,
        "teachers_count": 0
    }

@router.put("/{department_id}")
def update_department(
    department_id: str,
    payload: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(ADMIN_DEPT_ROLES))
):
    dept = db.query(Department).filter((Department.id == department_id) | (Department.code == department_id)).first()
    if not dept:
        raise HTTPException(status_code=404, detail="Department not found")
    if "name" in payload:
        dept.name = payload["name"]
    if "code" in payload:
        dept.code = payload["code"]
    if "head_name" in payload or "head" in payload:
        dept.head_name = payload.get("head_name") or payload.get("head")
    resolved_fac_id = _resolve_faculty_id(payload, db)
    if resolved_fac_id:
        dept.faculty_id = resolved_fac_id
    db.commit()
    db.refresh(dept)
    return {
        "id": dept.id,
        "faculty_id": dept.faculty_id,
        "faculty_name": dept.faculty.name if dept.faculty else None,
        "name": dept.name,
        "code": dept.code,
        "head": dept.head_name,
        "head_name": dept.head_name,
        "programs_count": len(dept.programs) if dept.programs else 0,
        "teachers_count": len(dept.teachers) if dept.teachers else 0
    }

@router.delete("/{department_id}")
def delete_department(
    department_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(ADMIN_DEPT_ROLES))
):
    from app.models.program import Program
    from app.models.teacher import Teacher
    from app.models.course import Course
    from app.models.student import Student
    from app.models.curriculum import Curriculum

    dept = db.query(Department).filter((Department.id == department_id) | (Department.code == department_id)).first()
    if not dept:
        return {"status": "success", "message": f"Department '{department_id}' already deleted or does not exist", "id": department_id}

    db.query(Teacher).filter(Teacher.department_id == dept.id).update({Teacher.department_id: None})
    db.query(Course).filter(Course.department_id == dept.id).update({Course.department_id: None})
    progs = db.query(Program).filter(Program.department_id == dept.id).all()
    for p in progs:
        db.query(Student).filter(Student.program_id == p.id).update({Student.program_id: None})
        db.query(Curriculum).filter(Curriculum.program_id == p.id).delete()
        db.delete(p)

    db.delete(dept)
    db.commit()
    return {"status": "success", "message": f"Department '{dept.name}' deleted successfully", "id": department_id}


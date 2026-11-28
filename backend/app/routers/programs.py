from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.core.dependencies import require_role
from app.models.program import Program
from app.models.department import Department
from app.models.user import User

router = APIRouter(prefix="/programs", tags=["Programs"])
ADMIN_PROG_ROLES = ["ROL-01", "ROL-02"]

def _resolve_department_id(payload: dict, db: Session) -> Optional[str]:
    dept_id = payload.get("department_id") or payload.get("departmentId")
    if dept_id:
        dept = db.query(Department).filter((Department.id == dept_id) | (Department.code == dept_id)).first()
        if dept:
            return dept.id
    dept_name = payload.get("department") or payload.get("department_name")
    if dept_name:
        dept = db.query(Department).filter((Department.name == dept_name) | (Department.code == dept_name)).first()
        if dept:
            return dept.id
    return None

@router.get("/")
def get_programs(department_id: Optional[str] = None, db: Session = Depends(get_db)):
    q = db.query(Program)
    if department_id:
        q = q.filter(Program.department_id == department_id)
    progs = q.all()
    return [
        {
            "id": p.id,
            "department_id": p.department_id,
            "department_name": p.department.name if p.department else None,
            "name": p.name,
            "code": p.code,
            "degree_level": p.degree_level,
            "total_credits": p.total_credits,
            "duration_years": p.duration_years
        }
        for p in progs
    ]

@router.post("/")
def create_program(
    payload: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(ADMIN_PROG_ROLES))
):
    import uuid
    department_id = _resolve_department_id(payload, db)
    if not department_id:
        first_dept = db.query(Department).first()
        if first_dept:
            department_id = first_dept.id
        else:
            raise HTTPException(status_code=400, detail="No department available for program")

    code = payload.get("code") or f"PRG-{uuid.uuid4().hex[:4].upper()}"
    existing = db.query(Program).filter(Program.code == code).first()
    if existing:
        code = f"{code}-{uuid.uuid4().hex[:3].upper()}"
    prg = Program(
        id=payload.get("id") or str(uuid.uuid4()),
        department_id=department_id,
        code=code,
        name=payload.get("name") or "New Academic Program",
        degree_level=payload.get("degree_level") or payload.get("degreeLevel") or "Bachelor of Science",
        duration_years=int(payload.get("duration_years") or payload.get("durationYears") or 4),
        total_credits=int(payload.get("total_credits") or payload.get("totalCredits") or 136)
    )
    db.add(prg)
    db.commit()
    db.refresh(prg)
    return {
        "id": prg.id,
        "department_id": prg.department_id,
        "department_name": prg.department.name if prg.department else None,
        "name": prg.name,
        "code": prg.code,
        "degreeLevel": prg.degree_level,
        "degree_level": prg.degree_level,
        "totalCredits": prg.total_credits,
        "total_credits": prg.total_credits,
        "durationYears": prg.duration_years,
        "duration_years": prg.duration_years,
        "status": "Active"
    }

@router.put("/{program_id}")
def update_program(
    program_id: str,
    payload: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(ADMIN_PROG_ROLES))
):
    prg = db.query(Program).filter((Program.id == program_id) | (Program.code == program_id)).first()
    if not prg:
        raise HTTPException(status_code=404, detail="Program not found")
    if "name" in payload:
        prg.name = payload["name"]
    if "code" in payload:
        prg.code = payload["code"]
    if "degree_level" in payload or "degreeLevel" in payload:
        prg.degree_level = payload.get("degree_level") or payload.get("degreeLevel")
    if "total_credits" in payload or "totalCredits" in payload:
        prg.total_credits = int(payload.get("total_credits") or payload.get("totalCredits"))
    if "duration_years" in payload or "durationYears" in payload:
        prg.duration_years = int(payload.get("duration_years") or payload.get("durationYears"))
    resolved_dept_id = _resolve_department_id(payload, db)
    if resolved_dept_id:
        prg.department_id = resolved_dept_id
    db.commit()
    db.refresh(prg)
    return {
        "id": prg.id,
        "department_id": prg.department_id,
        "department_name": prg.department.name if prg.department else None,
        "name": prg.name,
        "code": prg.code,
        "degreeLevel": prg.degree_level,
        "degree_level": prg.degree_level,
        "totalCredits": prg.total_credits,
        "total_credits": prg.total_credits,
        "durationYears": prg.duration_years,
        "duration_years": prg.duration_years,
        "status": "Active"
    }

@router.delete("/{program_id}")
def delete_program(
    program_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(ADMIN_PROG_ROLES))
):
    from app.models.student import Student
    from app.models.curriculum import Curriculum

    prg = db.query(Program).filter((Program.id == program_id) | (Program.code == program_id)).first()
    if not prg:
        return {"status": "success", "message": f"Program '{program_id}' already deleted or does not exist", "id": program_id}

    db.query(Student).filter(Student.program_id == prg.id).update({Student.program_id: None})
    db.query(Curriculum).filter(Curriculum.program_id == prg.id).delete()
    db.delete(prg)
    db.commit()
    return {"status": "success", "message": f"Program '{prg.name}' deleted successfully", "id": program_id}


from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.core.dependencies import get_current_user, require_roles
from app.models.user import User
from app.models.course import Course
from app.schemas.course import CourseResponse, CourseCreate, CourseUpdate
from app.utils.response import success_response

router = APIRouter(prefix="/courses", tags=["Courses"])

@router.get("/")
def get_courses(
    skip: int = 0,
    limit: int = 50,
    department_id: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db)
):
    q = db.query(Course)
    if department_id:
        q = q.filter(Course.department_id == department_id)
    if search:
        q = q.filter((Course.name.ilike(f"%{search}%")) | (Course.code.ilike(f"%{search}%")))
    courses = q.offset(skip).limit(limit).all()
    results = []
    for c in courses:
        code = c.code or ""
        cat = "Technical Elective" if ("40" in code or "ELEC" in (c.prerequisites or "")) else ("Capstone" if ("49" in code or "CAP" in code) else "Major Core")
        level = "Graduate (M.Sc./Ph.D.)" if "50" in code else ("Undergraduate (Year 4)" if "40" in code else ("Undergraduate (Year 3)" if "30" in code else ("Undergraduate (Year 2)" if "20" in code else "Undergraduate (Year 1)")))
        lab_hrs = 2 if (c.credits or 3) >= 4 else 0
        total_hrs = 3 + lab_hrs
        syl = c.syllabus if c.syllabus and len(c.syllabus) > 15 else f"Accredited curriculum and syllabus specification for {c.name} covering core theoretical principles, laboratory implementations, and practical system design."

        results.append({
            "id": c.id,
            "code": c.code,
            "name": c.name,
            "title": c.name,
            "credits": c.credits or 3,
            "department_id": c.department_id,
            "department": "Department of Computer Science & Engineering",
            "syllabus": syl,
            "prerequisites": c.prerequisites or "None",
            "prerequisite": c.prerequisites or "None",
            "category": cat,
            "level": level,
            "term": "Spring Semester 2026",
            "lectureHours": 3,
            "labHours": lab_hrs,
            "weeklyHours": total_hrs,
            "weekly_hours": total_hrs,
            "status": "Active",
            "created_at": str(c.created_at) if c.created_at else None
        })
    return results

@router.get("/{course_id}")
def get_course(course_id: str, db: Session = Depends(get_db)):
    c = db.query(Course).filter((Course.id == course_id) | (Course.code == course_id)).first()
    if not c:
        raise HTTPException(status_code=404, detail="Course not found")
    return {
        "id": c.id,
        "code": c.code,
        "name": c.name,
        "title": c.name,
        "credits": c.credits,
        "department_id": c.department_id,
        "department": "Computer Science & Engineering",
        "syllabus": c.syllabus,
        "prerequisites": c.prerequisites or "None",
        "prerequisite": c.prerequisites or "None",
        "lectureHours": 3,
        "labHours": 0,
        "category": "CORE",
        "status": "Active",
        "created_at": str(c.created_at) if c.created_at else None
    }

@router.post("/")
def create_course(
    payload: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(["ROL-01", "ROL-02", "SUPER_ADMIN", "REGISTRAR"]))
):
    import uuid
    from app.models.department import Department
    dept_id = payload.get("department_id")
    if not dept_id:
        dept = db.query(Department).first()
        dept_id = dept.id if dept else None

    code = payload.get("code") or f"CRS-{uuid.uuid4().hex[:4].upper()}"
    name = payload.get("name") or payload.get("title") or "New Course"
    credits = int(payload.get("credits") or 3)
    prereqs = payload.get("prerequisites") or payload.get("prerequisite") or "None"

    existing = db.query(Course).filter(Course.code == code).first()
    if existing:
        existing.name = name
        existing.credits = credits
        if dept_id:
            existing.department_id = dept_id
        existing.prerequisites = prereqs
        if payload.get("syllabus"):
            existing.syllabus = payload.get("syllabus")
        db.commit()
        db.refresh(existing)
        c = existing
    else:
        c = Course(
            id=payload.get("id") or str(uuid.uuid4()),
            code=code,
            name=name,
            credits=credits,
            department_id=dept_id,
            prerequisites=prereqs,
            syllabus=payload.get("syllabus") or f"Comprehensive syllabus for {name}"
        )
        db.add(c)
        db.commit()
        db.refresh(c)
    return {
        "id": c.id,
        "code": c.code,
        "name": c.name,
        "title": c.name,
        "credits": c.credits,
        "department_id": c.department_id,
        "department": "Computer Science & Engineering",
        "prerequisites": c.prerequisites,
        "prerequisite": c.prerequisites,
        "category": payload.get("category") or "CORE",
        "lectureHours": int(payload.get("lectureHours") or 3),
        "labHours": int(payload.get("labHours") or 0),
        "status": "Active",
        "created_at": str(c.created_at)
    }

@router.put("/{course_id}")
@router.put("/{course_id}/syllabus")
def update_course(
    course_id: str,
    payload: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(["ROL-01", "ROL-02", "ROL-06", "SUPER_ADMIN", "REGISTRAR", "TEACHER"]))
):
    c = db.query(Course).filter((Course.id == course_id) | (Course.code == course_id)).first()
    if not c:
        raise HTTPException(status_code=404, detail="Course not found")
    if "code" in payload:
        c.code = payload["code"]
    if "name" in payload or "title" in payload:
        c.name = payload.get("title") or payload.get("name")
    if "credits" in payload:
        c.credits = int(payload["credits"])
    if "prerequisite" in payload or "prerequisites" in payload:
        c.prerequisites = payload.get("prerequisite") or payload.get("prerequisites")
    if "syllabus" in payload:
        c.syllabus = payload["syllabus"]
    if "department_id" in payload:
        c.department_id = payload["department_id"]
    db.commit()
    db.refresh(c)
    return {
        "id": c.id,
        "code": c.code,
        "name": c.name,
        "title": c.name,
        "credits": c.credits,
        "department_id": c.department_id,
        "department": "Computer Science & Engineering",
        "syllabus": c.syllabus,
        "prerequisites": c.prerequisites,
        "prerequisite": c.prerequisites,
        "category": payload.get("category") or "CORE",
        "lectureHours": int(payload.get("lectureHours") or 3),
        "labHours": int(payload.get("labHours") or 0),
        "status": "Active",
        "created_at": str(c.created_at)
    }

@router.delete("/{course_id}")
def delete_course(
    course_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(["ROL-01", "ROL-02", "SUPER_ADMIN", "REGISTRAR"]))
):
    from app.models.class_model import ClassModel
    c = db.query(Course).filter(
        (Course.id == course_id) | 
        (Course.code == course_id) | 
        (Course.code.ilike(f"%{course_id}%")) |
        (Course.id.ilike(course_id))
    ).first()
    if not c:
        return {"status": "success", "message": f"Course {course_id} already deleted or not found"}
    db.query(ClassModel).filter(ClassModel.course_id == c.id).delete()
    db.delete(c)
    db.commit()
    return {"status": "success", "message": f"Course {course_id} deleted"}

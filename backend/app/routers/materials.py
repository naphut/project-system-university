import uuid
from typing import List, Optional
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.core.dependencies import get_current_user, require_roles
from app.models.user import User
from app.models.material import LearningMaterial
from app.models.course import Course
from app.models.class_model import ClassModel
from app.schemas.material import MaterialResponse, MaterialCreate, MaterialUpdate

router = APIRouter(prefix="/materials", tags=["Curriculum Learning Materials"])

DEFAULT_SEED_MATERIALS = [
    {
        "id": "MAT-01",
        "course_code": "CS101",
        "course_name": "Introduction to Computer Science & Python",
        "title": "Lecture 01: Asymptotic Notation, Recurrences, & Master Theorem",
        "category": "Notes",
        "type": "PDF",
        "file_size": "4.2 MB",
        "uploaded_date": "2026-03-02",
        "downloads": 48,
        "views": 112,
        "description": "Comprehensive lecture slides covering Big-O, Omega, Theta, recursion tree proofs, and the Master Theorem.",
        "file_url": "/uploads/materials/lecture01_asymptotic.pdf",
        "uploaded_by": "Dr. Gregory Vance"
    },
    {
        "id": "MAT-02",
        "course_code": "CS101",
        "course_name": "Introduction to Computer Science & Python",
        "title": "Lecture 04: Dynamic Programming & Optimal Substructure Properties",
        "category": "Notes",
        "type": "PPTX",
        "file_size": "8.7 MB",
        "uploaded_date": "2026-03-16",
        "downloads": 45,
        "views": 98,
        "description": "Slide deck with animated examples of Memoization vs. Tabulation and DAG topological ordering.",
        "file_url": "/uploads/materials/lecture04_dp.pptx",
        "uploaded_by": "Dr. Gregory Vance"
    },
    {
        "id": "MAT-03",
        "course_code": "CS101",
        "course_name": "Introduction to Computer Science & Python",
        "title": "Recorded Lecture: Network Flow & Edmonds-Karp Implementation",
        "category": "Videos",
        "type": "MP4",
        "duration": "1h 14m",
        "uploaded_date": "2026-03-24",
        "downloads": 18,
        "views": 152,
        "description": "High-definition recorded classroom session breaking down residual graphs, augmenting paths, and max-flow min-cut theorem.",
        "file_url": "/uploads/materials/stream_network_flow.mp4",
        "uploaded_by": "Dr. Gregory Vance"
    },
    {
        "id": "MAT-04",
        "course_code": "SE301",
        "course_name": "Software Engineering & Architecture",
        "title": "Lecture 02: Informed Heuristic Search & Microservices Patterns",
        "category": "Notes",
        "type": "PDF",
        "file_size": "5.1 MB",
        "uploaded_date": "2026-03-08",
        "downloads": 56,
        "views": 84,
        "description": "Admissibility, consistency, monotonicity, and optimal architectural path guarantees.",
        "file_url": "/uploads/materials/se301_heuristics.pdf",
        "uploaded_by": "Dr. Gregory Vance"
    },
    {
        "id": "MAT-05",
        "course_code": "SE301",
        "course_name": "Software Engineering & Architecture",
        "title": "Lab Walkthrough: Neural Network Forward & Backward Pass in NumPy",
        "category": "Videos",
        "type": "MP4",
        "duration": "58m",
        "uploaded_date": "2026-03-28",
        "downloads": 24,
        "views": 161,
        "description": "Step-by-step vectorization and gradient derivation without using autograd frameworks.",
        "file_url": "/uploads/materials/numpy_backprop.mp4",
        "uploaded_by": "Dr. Gregory Vance"
    },
    {
        "id": "MAT-06",
        "course_code": "SE301",
        "course_name": "Software Engineering & Architecture",
        "title": "Starter Code & Benchmark Datasets for Enterprise Sprint",
        "category": "Files",
        "type": "ZIP",
        "file_size": "18.4 MB",
        "uploaded_date": "2026-04-01",
        "downloads": 54,
        "views": 75,
        "description": "Contains board representation, test cases, and grid maps for pathfinding and microservice benchmarking.",
        "file_url": "/uploads/materials/sprint_starter.zip",
        "uploaded_by": "Dr. Gregory Vance"
    },
    {
        "id": "MAT-07",
        "course_code": "CS101",
        "course_name": "Introduction to Computer Science & Python",
        "title": "Cheatsheet: Red-Black Tree Rotation Rules & Invariants",
        "category": "Files",
        "type": "PDF",
        "file_size": "1.8 MB",
        "uploaded_date": "2026-04-04",
        "downloads": 72,
        "views": 139,
        "description": "Quick reference guide for single and double tree rotations, color flipping, and rebalancing lemmas.",
        "file_url": "/uploads/materials/rbt_cheatsheet.pdf",
        "uploaded_by": "Dr. Gregory Vance"
    }
]

def format_material(m: LearningMaterial) -> dict:
    f_size = m.file_size or "3.5 MB"
    return {
        "id": m.id,
        "title": m.title,
        "course_id": m.course_id or m.course_code,
        "courseId": m.course_id or m.course_code,
        "course_code": m.course_code,
        "courseCode": m.course_code,
        "course_name": m.course_name,
        "courseName": m.course_name,
        "category": m.category,
        "type": m.type,
        "file_size": f_size,
        "fileSize": f_size,
        "size": f_size,
        "duration": m.duration,
        "uploaded_date": m.uploaded_date,
        "uploadedDate": m.uploaded_date,
        "downloads": m.downloads or 0,
        "views": m.views or 0,
        "description": m.description or "",
        "file_url": m.file_url or "/uploads/materials/sample.pdf",
        "fileUrl": m.file_url or "/uploads/materials/sample.pdf",
        "url": m.file_url or "#",
        "is_published": m.is_published,
        "isPublished": m.is_published,
        "uploaded_by": m.uploaded_by or "Dr. Gregory Vance",
        "created_at": m.created_at
    }

def auto_seed_materials_if_empty(db: Session):
    """Materials are seeded cleanly via master_seeder; never resurrect deleted materials on GET."""
    return

@router.get("", response_model=List[MaterialResponse])
@router.get("/", response_model=List[MaterialResponse])
def get_materials(
    search: Optional[str] = None,
    category: Optional[str] = None,
    course_code: Optional[str] = None,
    db: Session = Depends(get_db)
):
    auto_seed_materials_if_empty(db)
    q = db.query(LearningMaterial)

    if category and category != "ALL":
        q = q.filter(LearningMaterial.category == category)
    if course_code and course_code != "ALL":
        q = q.filter((LearningMaterial.course_code == course_code) | (LearningMaterial.course_code.ilike(f"%{course_code}%")))

    materials = q.order_by(LearningMaterial.created_at.desc()).all()
    results = [format_material(m) for m in materials]

    if search:
        s = search.lower()
        results = [
            r for r in results
            if s in r["title"].lower()
            or s in r["course_code"].lower()
            or s in (r["description"] or "").lower()
            or s in r["category"].lower()
        ]
    return results

@router.get("/{id}", response_model=MaterialResponse)
def get_material_by_id(id: str, db: Session = Depends(get_db)):
    mat = db.query(LearningMaterial).filter(LearningMaterial.id == id).first()
    if not mat:
        raise HTTPException(status_code=404, detail=f"Material with ID {id} not found.")
    return format_material(mat)

@router.post("", response_model=MaterialResponse, status_code=status.HTTP_201_CREATED)
@router.post("/", response_model=MaterialResponse, status_code=status.HTTP_201_CREATED)
def create_material(
    payload: MaterialCreate,
    current_user: User = Depends(require_roles("ROL-01", "ROL-02", "ROL-06")),
    db: Session = Depends(get_db)
):
    data = payload.model_dump(exclude_unset=False)

    title = data.get("title")
    if not title:
        raise HTTPException(status_code=400, detail="Title is required.")

    course_code = data.get("course_code") or data.get("courseCode") or "CS101"
    course_name = data.get("course_name") or data.get("courseName") or "Computer Science"
    course_id = data.get("course_id") or data.get("courseId")

    # Resolve course name if missing
    if not course_name or course_name == "Computer Science":
        crs = db.query(Course).filter((Course.code == course_code) | (Course.code == course_code.replace("-", ""))).first()
        if crs:
            course_name = crs.name
            course_id = crs.id

    category = data.get("category") or "Notes"
    mat_type = data.get("type") or ("MP4" if category == "Videos" else "PDF")
    file_size = data.get("file_size") or data.get("fileSize") or data.get("size") or "3.5 MB"
    duration = data.get("duration") or ("45m" if category == "Videos" else None)
    uploaded_date = data.get("uploaded_date") or data.get("uploadedDate") or datetime.now(timezone.utc).strftime("%Y-%m-%d")
    description = data.get("description") or "Curriculum instructional material."
    file_url = data.get("file_url") or data.get("fileUrl") or data.get("url") or "/uploads/materials/sample.pdf"
    uploaded_by = data.get("uploaded_by") or "Dr. Gregory Vance"

    mat_id = f"MAT-{str(uuid.uuid4())[:8]}"

    mat = LearningMaterial(
        id=mat_id,
        course_id=course_id,
        course_code=course_code,
        course_name=course_name,
        title=title,
        category=category,
        type=mat_type,
        file_size=file_size,
        duration=duration,
        uploaded_date=uploaded_date,
        downloads=0,
        views=0,
        description=description,
        file_url=file_url,
        is_published=True,
        uploaded_by=uploaded_by,
        created_at=datetime.now(timezone.utc)
    )
    db.add(mat)
    db.commit()
    db.refresh(mat)
    return format_material(mat)

@router.put("/{id}", response_model=MaterialResponse)
def update_material(
    id: str,
    payload: MaterialUpdate,
    current_user: User = Depends(require_roles("ROL-01", "ROL-02", "ROL-06")),
    db: Session = Depends(get_db)
):
    mat = db.query(LearningMaterial).filter(LearningMaterial.id == id).first()
    if not mat:
        raise HTTPException(status_code=404, detail=f"Material with ID {id} not found.")

    data = payload.model_dump(exclude_unset=True)
    if "title" in data and data["title"] is not None:
        mat.title = data["title"]
    if "course_code" in data and data["course_code"] is not None:
        mat.course_code = data["course_code"]
    if "course_name" in data and data["course_name"] is not None:
        mat.course_name = data["course_name"]
    if "category" in data and data["category"] is not None:
        mat.category = data["category"]
    if "type" in data and data["type"] is not None:
        mat.type = data["type"]
    if "file_size" in data and data["file_size"] is not None:
        mat.file_size = data["file_size"]
    if "duration" in data and data["duration"] is not None:
        mat.duration = data["duration"]
    if "description" in data and data["description"] is not None:
        mat.description = data["description"]
    if "file_url" in data and data["file_url"] is not None:
        mat.file_url = data["file_url"]
    if "is_published" in data and data["is_published"] is not None:
        mat.is_published = data["is_published"]

    db.commit()
    db.refresh(mat)
    return format_material(mat)

@router.delete("/{id}")
def delete_material(
    id: str,
    current_user: User = Depends(require_roles("ROL-01", "ROL-02", "ROL-06")),
    db: Session = Depends(get_db)
):
    mat = db.query(LearningMaterial).filter(LearningMaterial.id == id).first()
    if not mat:
        raise HTTPException(status_code=404, detail=f"Material with ID {id} not found.")

    db.delete(mat)
    db.commit()
    return {"success": True, "message": f"Learning material {id} removed successfully."}

@router.patch("/{id}/increment-download")
def increment_download(
    id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    mat = db.query(LearningMaterial).filter(LearningMaterial.id == id).first()
    if not mat:
        raise HTTPException(status_code=404, detail=f"Material with ID {id} not found.")

    mat.downloads = (mat.downloads or 0) + 1
    db.commit()
    return {"success": True, "downloads": mat.downloads}

@router.patch("/{id}/increment-view")
def increment_view(
    id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    mat = db.query(LearningMaterial).filter(LearningMaterial.id == id).first()
    if not mat:
        raise HTTPException(status_code=404, detail=f"Material with ID {id} not found.")

    mat.views = (mat.views or 0) + 1
    db.commit()
    return {"success": True, "views": mat.views}

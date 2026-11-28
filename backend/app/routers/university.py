import os
import json
import uuid
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.core.dependencies import require_roles, log_administrative_override
from app.models.user import User
from app.models.faculty import Faculty
from app.models.department import Department
from app.models.program import Program
from app.models.student import Student
from app.models.teacher import Teacher
from app.models.course import Course
from app.models.room import Room
from app.models.class_model import ClassModel
from app.models.schedule import Schedule
from app.services.setting_service import setting_service

router = APIRouter(prefix="/university", tags=["University Info"])

ADMIN_UNI_ROLES = ["ROL-01", "ROL-02"]
ALLOWED_LOGO_EXTENSIONS = {"png", "jpg", "jpeg", "svg", "webp", "gif", "avif"}
MAX_LOGO_SIZE_BYTES = 5 * 1024 * 1024

DATA_FILE = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "university_store.json")

DEFAULT_UNIVERSITY_PROFILE = {
    "name": "BELTEI International University",
    "code": "BIU",
    "motto": "Quality, Efficiency, Excellence, Morality, Virtue",
    "establishedYear": 2012,
    "address": "No. 21, Street 360, Sangkat Boeung Keng Kang 3, Khan Boeung Keng Kang, Phnom Penh, Cambodia",
    "email": "info@beltei.edu.kh",
    "phone": "+855 23 999 992",
    "website": "https://www.beltei.edu.kh",
    "accreditation": "Accreditation Committee of Cambodia (ACC) & MoEYS",
    "chancellor": "H.E. Dr. Ly Chheng",
    "viceChancellor": "Dr. Ly Navuth",
    "totalArea": "28,500 sqm (2 Urban Campuses)",
    "term": "Semester 2 (2025-2026)",
    "logo": "/beltei_logo.png",
    "type": "Private International University",
    "campusCount": 2
}

DEFAULT_CAMPUSES = [
    {
        "id": "CMP-01",
        "code": "BIU-TS",
        "name": "Campus 1 (Tuol Sleng Main Campus)",
        "location": "No. 21, Street 360, BKK3, Phnom Penh",
        "type": "Main Campus",
        "buildings": 3,
        "studentCount": 12,
        "status": "Active"
    },
    {
        "id": "CMP-02",
        "code": "BIU-CC",
        "name": "Campus 2 (Chaom Chau Bridge Campus)",
        "location": "National Road No. 3, Chaom Chau, Phnom Penh",
        "type": "Branch Campus",
        "buildings": 1,
        "studentCount": 4,
        "status": "Active"
    }
]

DEFAULT_BUILDINGS = [
    {
        "id": "BLD-01",
        "code": "TS-MAIN",
        "name": "Tuol Sleng Academic Tower",
        "campusId": "CMP-01",
        "floors": 9,
        "totalRooms": 36,
        "status": "Active"
    },
    {
        "id": "BLD-02",
        "code": "TS-IT",
        "name": "Information Technology & Innovation Wing",
        "campusId": "CMP-01",
        "floors": 6,
        "totalRooms": 24,
        "status": "Active"
    },
    {
        "id": "BLD-03",
        "code": "CC-BUS",
        "name": "Chaom Chau Business & Law Hall",
        "campusId": "CMP-02",
        "floors": 7,
        "totalRooms": 28,
        "status": "Active"
    },
    {
        "id": "BLD-04",
        "code": "TS-LIB",
        "name": "Central Library & Digital Resource Center",
        "campusId": "CMP-01",
        "floors": 4,
        "totalRooms": 12,
        "status": "Active"
    }
]

_STORE_MTIME = 0.0

def load_store():
    global _STORE_MTIME
    if os.path.exists(DATA_FILE):
        try:
            _STORE_MTIME = os.path.getmtime(DATA_FILE)
            with open(DATA_FILE, "r") as f:
                data = json.load(f)
                return {
                    "profile": {**DEFAULT_UNIVERSITY_PROFILE, **data.get("profile", {})},
                    "campuses": data.get("campuses", DEFAULT_CAMPUSES),
                    "buildings": data.get("buildings", DEFAULT_BUILDINGS)
                }
        except Exception as e:
            print(f"Error loading {DATA_FILE}: {e}")
    return {
        "profile": DEFAULT_UNIVERSITY_PROFILE.copy(),
        "campuses": [c.copy() for c in DEFAULT_CAMPUSES],
        "buildings": [b.copy() for b in DEFAULT_BUILDINGS]
    }

store_data = load_store()
UNIVERSITY_PROFILE = store_data["profile"]
CAMPUSES_STORE = store_data["campuses"]
BUILDINGS_STORE = store_data["buildings"]

def _refresh_store_if_changed():
    """Reload university_store.json automatically when updated on disk."""
    global _STORE_MTIME
    if not os.path.exists(DATA_FILE):
        return
    try:
        mtime = os.path.getmtime(DATA_FILE)
        if mtime != _STORE_MTIME:
            fresh = load_store()
            UNIVERSITY_PROFILE.clear()
            UNIVERSITY_PROFILE.update(fresh["profile"])
            CAMPUSES_STORE[:] = fresh["campuses"]
            BUILDINGS_STORE[:] = fresh["buildings"]
    except Exception:
        pass

def save_store():
    global _STORE_MTIME
    try:
        with open(DATA_FILE, "w") as f:
            json.dump({
                "profile": UNIVERSITY_PROFILE,
                "campuses": CAMPUSES_STORE,
                "buildings": BUILDINGS_STORE
            }, f, indent=2)
        if os.path.exists(DATA_FILE):
            _STORE_MTIME = os.path.getmtime(DATA_FILE)
    except Exception as e:
        print(f"Error saving {DATA_FILE}: {e}")

# Save initial store if file doesn't exist
if not os.path.exists(DATA_FILE):
    save_store()

def _sync_branding_logo(db: Session, logo_url: str, user_name: str = "admin"):
    """Keep System Settings branding.emblemUrl synchronized with University Profile logo."""
    try:
        current_branding = setting_service.get_setting(db, "branding") or {}
        if not isinstance(current_branding, dict):
            current_branding = {}
        updated_branding = {**current_branding, "emblemUrl": logo_url}
        setting_service.update_setting(db, "branding", updated_branding, user_name=user_name)
    except Exception as e:
        print(f"Note: failed to sync branding emblemUrl: {e}")

def _sync_general_settings(db: Session, profile: dict, user_name: str = "admin"):
    """Keep System Settings general (universityName, shortCode, motto, etc.) synchronized with University Profile."""
    try:
        current_general = setting_service.get_setting(db, "general") or {}
        if not isinstance(current_general, dict):
            current_general = {}
        updates = {}
        if profile.get("name"):
            updates["universityName"] = profile["name"]
        if profile.get("code"):
            updates["shortCode"] = profile["code"]
        if profile.get("motto"):
            updates["motto"] = profile["motto"]
        if profile.get("establishedYear") is not None:
            updates["establishedYear"] = profile["establishedYear"]
        if profile.get("accreditation"):
            updates["accreditationBody"] = profile["accreditation"]
        if updates:
            setting_service.update_setting(db, "general", {**current_general, **updates}, user_name=user_name)
    except Exception as e:
        print(f"Note: failed to sync general settings: {e}")

# --- 1. University Profile ---
@router.get("/info")
def get_university_info():
    _refresh_store_if_changed()
    return {
        **UNIVERSITY_PROFILE,
        "campuses": CAMPUSES_STORE
    }

@router.put("/info")
def update_university_info(
    payload: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(ADMIN_UNI_ROLES))
):
    for key, val in payload.items():
        if key == "campuses":
            continue
        if val is not None:
            UNIVERSITY_PROFILE[key] = val
    save_store()
    if payload.get("logo"):
        _sync_branding_logo(db, payload["logo"], user_name=current_user.username)
    if any(k in payload for k in ("name", "code", "motto", "establishedYear", "accreditation")):
        _sync_general_settings(db, UNIVERSITY_PROFILE, user_name=current_user.username)
    log_administrative_override(
        db, current_user, "UPDATE_UNIVERSITY_PROFILE", "university_info",
        f"Updated institutional profile ({UNIVERSITY_PROFILE.get('name')})"
    )
    db.commit()
    return {
        "status": "success",
        "message": "University master details updated successfully",
        "data": UNIVERSITY_PROFILE
    }

@router.post("/upload-logo")
async def upload_university_logo(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(ADMIN_UNI_ROLES))
):
    filename = file.filename or "logo.png"
    ext = filename.rsplit(".", 1)[-1].lower() if "." in filename else "png"
    if ext not in ALLOWED_LOGO_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported image format '.{ext}'. Allowed: {', '.join(sorted(ALLOWED_LOGO_EXTENSIONS))}"
        )

    contents = await file.read()
    if len(contents) > MAX_LOGO_SIZE_BYTES:
        raise HTTPException(status_code=400, detail="Logo image must be 5 MB or smaller")

    dest_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "uploads", "branding")
    os.makedirs(dest_dir, exist_ok=True)
    file_name = f"university_logo_{uuid.uuid4().hex[:10]}.{ext}"
    file_path = os.path.join(dest_dir, file_name)

    with open(file_path, "wb") as f:
        f.write(contents)

    logo_url = f"http://localhost:8000/uploads/branding/{file_name}"
    UNIVERSITY_PROFILE["logo"] = logo_url
    save_store()
    _sync_branding_logo(db, logo_url, user_name=current_user.username)
    log_administrative_override(
        db, current_user, "UPLOAD_UNIVERSITY_LOGO", "university_branding",
        f"Uploaded new university logo: {file_name}"
    )
    db.commit()
    return {"status": "success", "logo_url": logo_url, "url": logo_url}

# --- 2. Campuses ---
@router.get("/campuses")
def get_campuses():
    _refresh_store_if_changed()
    return CAMPUSES_STORE

@router.post("/campuses")
def create_campus(
    payload: dict,
    current_user: User = Depends(require_roles(ADMIN_UNI_ROLES))
):
    cid = payload.get("id") or f"CMP-0{len(CAMPUSES_STORE) + 1}"
    existing_ids = {c.get("id") for c in CAMPUSES_STORE}
    if cid in existing_ids:
        cid = f"CMP-{uuid.uuid4().hex[:4].upper()}"

    new_camp = {
        "id": cid,
        "code": payload.get("code") or f"CAMP-{uuid.uuid4().hex[:4].upper()}",
        "name": payload.get("name") or "New Campus",
        "location": payload.get("location") or "Academic Zone",
        "type": payload.get("type") or "Satellite Campus",
        "buildings": int(payload.get("buildings") or 1),
        "studentCount": int(payload.get("studentCount") or 0),
        "status": payload.get("status") or "Active"
    }
    CAMPUSES_STORE.append(new_camp)
    save_store()
    return new_camp

@router.put("/campuses/{campus_id}")
def update_campus(
    campus_id: str,
    payload: dict,
    current_user: User = Depends(require_roles(ADMIN_UNI_ROLES))
):
    target = None
    for c in CAMPUSES_STORE:
        if str(c.get("id")) == str(campus_id) or str(c.get("code")).lower() == str(campus_id).lower():
            target = c
            break

    if not target:
        raise HTTPException(status_code=404, detail=f"Campus '{campus_id}' not found")

    for k, v in payload.items():
        if k in ["name", "code", "location", "type", "status"]:
            target[k] = v
        elif k in ["buildings", "studentCount"] and v is not None:
            target[k] = int(v)

    save_store()
    return target

@router.delete("/campuses/{campus_id}")
def delete_campus(
    campus_id: str,
    current_user: User = Depends(require_roles(ADMIN_UNI_ROLES))
):
    global CAMPUSES_STORE
    idx_to_remove = None
    for idx, c in enumerate(CAMPUSES_STORE):
        if str(c.get("id")) == str(campus_id) or str(c.get("code")).lower() == str(campus_id).lower():
            idx_to_remove = idx
            break

    if idx_to_remove is not None:
        deleted = CAMPUSES_STORE.pop(idx_to_remove)
        save_store()
        return {"status": "success", "message": f"Campus '{deleted.get('name')}' deleted successfully", "id": campus_id}

    return {"status": "success", "message": f"Campus '{campus_id}' already deleted or does not exist", "id": campus_id}

# --- 3. Buildings ---
@router.get("/buildings")
def get_buildings():
    _refresh_store_if_changed()
    return BUILDINGS_STORE

@router.post("/buildings")
def create_building(
    payload: dict,
    current_user: User = Depends(require_roles(ADMIN_UNI_ROLES))
):
    bid = payload.get("id") or f"BLD-0{len(BUILDINGS_STORE) + 1}"
    existing_ids = {b.get("id") for b in BUILDINGS_STORE}
    if bid in existing_ids:
        bid = f"BLD-{uuid.uuid4().hex[:4].upper()}"

    floors = int(payload.get("floors") or 4)
    new_bld = {
        "id": bid,
        "code": payload.get("code") or f"BLD-{uuid.uuid4().hex[:4].upper()}",
        "name": payload.get("name") or "New Academic Building",
        "campusId": payload.get("campusId") or "CMP-01",
        "floors": floors,
        "totalRooms": int(payload.get("totalRooms") or (floors * 6)),
        "status": payload.get("status") or "Active"
    }
    BUILDINGS_STORE.append(new_bld)
    save_store()
    return new_bld

@router.put("/buildings/{building_id}")
def update_building(
    building_id: str,
    payload: dict,
    current_user: User = Depends(require_roles(ADMIN_UNI_ROLES))
):
    target = None
    for b in BUILDINGS_STORE:
        if str(b.get("id")) == str(building_id) or str(b.get("code")).lower() == str(building_id).lower():
            target = b
            break

    if not target:
        raise HTTPException(status_code=404, detail=f"Building '{building_id}' not found")

    for k, v in payload.items():
        if k in ["name", "code", "campusId", "status"]:
            target[k] = v
        elif k in ["floors", "totalRooms"] and v is not None:
            target[k] = int(v)

    save_store()
    return target

@router.delete("/buildings/{building_id}")
def delete_building(
    building_id: str,
    current_user: User = Depends(require_roles(ADMIN_UNI_ROLES))
):
    global BUILDINGS_STORE
    idx_to_remove = None
    for idx, b in enumerate(BUILDINGS_STORE):
        if str(b.get("id")) == str(building_id) or str(b.get("code")).lower() == str(building_id).lower():
            idx_to_remove = idx
            break

    if idx_to_remove is not None:
        deleted = BUILDINGS_STORE.pop(idx_to_remove)
        save_store()
        return {"status": "success", "message": f"Building '{deleted.get('name')}' deleted successfully", "id": building_id}

    return {"status": "success", "message": f"Building '{building_id}' already deleted or does not exist", "id": building_id}

# --- 4. Rooms ---
@router.get("/rooms")
def get_rooms(db: Session = Depends(get_db)):
    rooms = db.query(Room).all()
    return [
        {
            "id": r.id,
            "code": r.room_number,
            "name": r.name,
            "building": r.building,
            "room_number": r.room_number,
            "type": r.room_type,
            "capacity": r.capacity,
            "status": getattr(r, "status", None) or "Available",
            "floor": getattr(r, "floor", None) if getattr(r, "floor", None) is not None else 1,
            "equipment": ["Smart Board", "Projector"]
        }
        for r in rooms
    ]

@router.post("/rooms")
def create_room(
    payload: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(ADMIN_UNI_ROLES))
):
    room_code = payload.get("room_number") or payload.get("code") or payload.get("id") or f"RM-{uuid.uuid4().hex[:3].upper()}"
    new_room = Room(
        id=payload.get("id") or str(uuid.uuid4()),
        building=payload.get("building") or "Tuol Sleng Academic Tower",
        room_number=room_code,
        name=payload.get("name") or "New Lecture Hall",
        capacity=int(payload.get("capacity") or 35),
        room_type=payload.get("type") or payload.get("room_type") or "Lecture Hall",
        floor=int(payload.get("floor") or 1),
        status=payload.get("status") or "Available"
    )
    db.add(new_room)
    db.commit()
    db.refresh(new_room)
    return {
        "id": new_room.id,
        "code": new_room.room_number,
        "name": new_room.name,
        "building": new_room.building,
        "room_number": new_room.room_number,
        "type": new_room.room_type,
        "capacity": new_room.capacity,
        "status": new_room.status or "Available",
        "floor": new_room.floor if new_room.floor is not None else 1,
        "equipment": payload.get("equipment") or ["Smart Board", "Projector"]
    }

@router.put("/rooms/{room_id}")
def update_room(
    room_id: str,
    payload: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(ADMIN_UNI_ROLES))
):
    room = db.query(Room).filter((Room.id == room_id) | (Room.room_number == room_id) | (Room.name == room_id)).first()
    if not room:
        raise HTTPException(status_code=404, detail=f"Room '{room_id}' not found")

    if "name" in payload:
        room.name = payload["name"]
    if "building" in payload:
        room.building = payload["building"]
    if "room_number" in payload or "code" in payload:
        room.room_number = payload.get("room_number") or payload.get("code")
    if "type" in payload or "room_type" in payload:
        room.room_type = payload.get("type") or payload.get("room_type")
    if "capacity" in payload and payload["capacity"] is not None:
        room.capacity = int(payload["capacity"])
    if "floor" in payload and payload["floor"] is not None:
        room.floor = int(payload["floor"])
    if "status" in payload and payload["status"]:
        room.status = payload["status"]

    db.commit()
    db.refresh(room)
    return {
        "id": room.id,
        "code": room.room_number,
        "name": room.name,
        "building": room.building,
        "room_number": room.room_number,
        "type": room.room_type,
        "capacity": room.capacity,
        "status": room.status or "Available",
        "floor": room.floor if room.floor is not None else 1,
        "equipment": payload.get("equipment") or ["Smart Board", "Projector"]
    }

@router.delete("/rooms/{room_id}")
def delete_room(
    room_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(ADMIN_UNI_ROLES))
):
    room = db.query(Room).filter((Room.id == room_id) | (Room.room_number == room_id) | (Room.name == room_id)).first()
    if not room:
        return {"status": "success", "message": f"Room '{room_id}' already deleted or does not exist", "id": room_id}

    # Safely detach foreign key references from ClassModel and Schedule
    db.query(ClassModel).filter(ClassModel.room_id == room.id).update({ClassModel.room_id: None})
    db.query(Schedule).filter(Schedule.room_id == room.id).update({Schedule.room_id: None})
    db.commit()

    db.delete(room)
    db.commit()
    return {"status": "success", "message": f"Room '{room.name}' deleted successfully", "id": room_id}

# --- 5. Statistics ---
@router.get("/statistics")
def get_university_stats(db: Session = Depends(get_db)):
    return {
        "faculties_count": db.query(Faculty).count(),
        "departments_count": db.query(Department).count(),
        "programs_count": db.query(Program).count(),
        "courses_count": db.query(Course).count(),
        "students_count": db.query(Student).count(),
        "teachers_count": db.query(Teacher).count()
    }

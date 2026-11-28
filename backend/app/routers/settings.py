from typing import Optional, List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status, Body
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.core.dependencies import require_roles
from app.models.user import User
from app.schemas.setting import (
    SystemSettingsOverviewResponse, BackupResponse,
    BackupListItem, MaintenanceHealthResponse
)
from app.services.setting_service import setting_service

router = APIRouter(prefix="/settings", tags=["System Settings & Governance"])

def _merge_university_profile_into_general(general: Any) -> Any:
    if not isinstance(general, dict):
        return general
    try:
        from app.routers.university import UNIVERSITY_PROFILE
        merged = dict(general)
        if UNIVERSITY_PROFILE.get("name"):
            merged["universityName"] = UNIVERSITY_PROFILE["name"]
        if UNIVERSITY_PROFILE.get("code"):
            merged["shortCode"] = UNIVERSITY_PROFILE["code"]
        if UNIVERSITY_PROFILE.get("motto"):
            merged["motto"] = UNIVERSITY_PROFILE["motto"]
        if UNIVERSITY_PROFILE.get("establishedYear") is not None:
            merged["establishedYear"] = UNIVERSITY_PROFILE["establishedYear"]
        if UNIVERSITY_PROFILE.get("accreditation"):
            merged["accreditationBody"] = UNIVERSITY_PROFILE["accreditation"]
        return merged
    except Exception:
        return general

def _sync_university_profile_from_settings(category: str, val: Any):
    if not isinstance(val, dict):
        return
    try:
        from app.routers.university import UNIVERSITY_PROFILE, save_store
        changed = False
        if category == "branding" and val.get("emblemUrl"):
            UNIVERSITY_PROFILE["logo"] = val["emblemUrl"]
            changed = True
        elif category == "general":
            field_map = {
                "universityName": "name",
                "shortCode": "code",
                "motto": "motto",
                "establishedYear": "establishedYear",
                "accreditationBody": "accreditation",
            }
            for src_key, dst_key in field_map.items():
                if val.get(src_key) not in (None, ""):
                    UNIVERSITY_PROFILE[dst_key] = val[src_key]
                    changed = True
        if changed:
            save_store()
    except Exception:
        pass

@router.get("/", response_model=SystemSettingsOverviewResponse)
@router.get("/overview", response_model=SystemSettingsOverviewResponse)
def get_settings_overview(db: Session = Depends(get_db)):
    all_settings = setting_service.get_all_settings(db)
    health = setting_service.get_system_health(db)
    return {
        "general": _merge_university_profile_into_general(all_settings.get("general", {})),
        "branding": all_settings.get("branding", {}),
        "academic": all_settings.get("academic", {}),
        "gradingCutoffs": all_settings.get("gradingCutoffs", []),
        "notifications": all_settings.get("notifications", {}),
        "security": all_settings.get("security", {}),
        "systemHealth": health
    }

@router.get("/maintenance/health", response_model=MaintenanceHealthResponse)
def get_maintenance_health(db: Session = Depends(get_db)):
    return setting_service.get_system_health(db)

@router.post("/maintenance/vacuum")
def run_vacuum_maintenance(
    db: Session = Depends(get_db),
    operator: User = Depends(require_roles(["ROL-01", "SUPER_ADMIN"]))
):
    return setting_service.run_database_maintenance(db, user_name=operator.username)

@router.post("/backup", response_model=BackupResponse)
def trigger_backup(
    db: Session = Depends(get_db),
    operator: User = Depends(require_roles(["ROL-01", "SUPER_ADMIN"]))
):
    return setting_service.create_database_backup(db, user_name=operator.username)

@router.get("/backups", response_model=List[BackupListItem])
def list_backups():
    return setting_service.list_backups()

@router.get("/{category}")
def get_setting_by_category(category: str, db: Session = Depends(get_db)):
    val = setting_service.get_setting(db, category)
    if category == "general":
        val = _merge_university_profile_into_general(val)
    return {"category": category, "value": val}

@router.put("/{category}")
def update_setting_by_category(
    category: str,
    payload: Any = Body(...),
    db: Session = Depends(get_db),
    operator: User = Depends(require_roles(["ROL-01", "ROL-02", "SUPER_ADMIN", "REGISTRAR"]))
):
    user_name = operator.username
    # If wrapped in { "value": ... }, extract
    val_to_save = payload.get("value", payload) if isinstance(payload, dict) and "value" in payload and len(payload) == 1 else payload
    updated = setting_service.update_setting(db, category, val_to_save, user_name=user_name)
    _sync_university_profile_from_settings(category, val_to_save)
    return {"success": True, "category": category, "value": updated}

@router.post("/reset/{category}")
def reset_setting_by_category(
    category: str,
    db: Session = Depends(get_db),
    operator: User = Depends(require_roles(["ROL-01", "SUPER_ADMIN"]))
):
    user_name = operator.username
    try:
        reset_val = setting_service.reset_setting(db, category, user_name=user_name)
        _sync_university_profile_from_settings(category, reset_val)
        return {"success": True, "category": category, "value": reset_val, "message": f"Category '{category}' reset to institutional defaults."}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

from typing import List, Optional, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.core.dependencies import get_current_user, require_roles, get_optional_user
from app.models.user import User
from app.models.role import Role
from app.models.audit_log import AuditLog
from app.schemas.user import (
    UserCreate, UserUpdate, UserResponse, UserStatusToggle, UserPasswordReset,
    RoleCreate, RoleUpdate, RoleResponse,
    PermissionMatrixUpdate, PermissionMatrixResponse,
    AuditLogCreate, AuditLogResponse, UserStatsResponse
)
from app.services.user_service import user_service

router = APIRouter(prefix="/users", tags=["Users & Permissions"])

ADMIN_USER_ROLES = ["ROL-01", "ROL-02", "ROL-05", "SUPER_ADMIN", "REGISTRAR", "HR", "ADMIN"]

def format_user(u: User) -> dict:
    role_name = u.role.name if u.role else None
    if not role_name:
        if getattr(u, "student_profile", None) or (u.username and u.username.startswith("stu")):
            role_name = "Student"
        elif getattr(u, "teacher_profile", None) or (u.username and any(u.username.startswith(p) for p in ["prof", "teach", "fac"])):
            role_name = "Faculty / Teacher"
        elif getattr(u, "parent_profile", None) or (u.username and u.username.startswith("parent")):
            role_name = "Parent / Guardian"
        elif u.username == "admin":
            role_name = "Super Administrator"
        else:
            role_name = "General User"

    avatar = getattr(u, "avatar", None)
    if getattr(u, "student_profile", None) and getattr(u.student_profile, "avatar", None):
        if not avatar or "photo-1535713875002" in avatar:
            avatar = u.student_profile.avatar
    if getattr(u, "teacher_profile", None) and getattr(u.teacher_profile, "avatar", None):
        if not avatar or "photo-1535713875002" in avatar:
            avatar = u.teacher_profile.avatar
    if not avatar:
        if "TEACHER" in role_name.upper() or "FACULTY" in role_name.upper():
            avatar = "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80"
        elif "STUDENT" in role_name.upper():
            avatar = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"
        elif "ADMIN" in role_name.upper():
            avatar = "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80"
        else:
            avatar = "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80"

    name = u.full_name
    if not name:
        if getattr(u, "student_profile", None) and u.student_profile.first_name:
            name = f"{u.student_profile.first_name} {u.student_profile.last_name}".strip()
        elif getattr(u, "teacher_profile", None) and u.teacher_profile.first_name:
            name = f"{u.teacher_profile.first_name} {u.teacher_profile.last_name}".strip()
        else:
            name = u.username

    dept = u.department
    if not dept:
        if getattr(u, "student_profile", None) and getattr(u.student_profile, "program", None):
            dept = u.student_profile.program.name
        elif getattr(u, "teacher_profile", None):
            tp = u.teacher_profile
            dept = (tp.department.name if getattr(tp, "department", None) else getattr(tp, "department_name", None))
    if not dept:
        dept = "General Administration"

    phone = u.phone
    if not phone:
        if getattr(u, "student_profile", None) and u.student_profile.phone:
            phone = u.student_profile.phone
        elif getattr(u, "teacher_profile", None) and u.teacher_profile.phone:
            phone = u.teacher_profile.phone
        else:
            phone = ""

    return {
        "id": u.id,
        "username": u.username,
        "email": u.email,
        "name": name,
        "full_name": name,
        "avatar": avatar,
        "avatar_url": avatar,
        "department": dept,
        "phone": phone,
        "role_id": u.role_id,
        "role": role_name,
        "role_name": role_name,
        "is_active": u.is_active,
        "isActive": u.is_active,
        "status": "Active" if u.is_active else "Suspended",
        "last_login": u.last_login or "Never",
        "lastLogin": u.last_login or "Never",
        "created_at": u.created_at,
        "updated_at": u.updated_at
    }

def format_role(r: Role) -> dict:
    return {
        "id": r.id,
        "name": r.name,
        "description": r.description or "",
        "permissions": r.permission_list,
        "permission_list": r.permission_list,
        "usersCount": r.usersCount,
        "created_at": r.created_at
    }

def format_audit(a: AuditLog) -> dict:
    return {
        "id": a.id,
        "user_id": a.user_id,
        "user": a.user_name,
        "user_name": a.user_name,
        "action": a.action,
        "resource": a.resource,
        "target": a.resource,
        "details": a.details or "",
        "ip_address": a.ip,
        "ip": a.ip,
        "timestamp": a.timestamp,
        "created_at": a.created_at
    }

# ==================== Summary Stats ====================
@router.get("/stats", response_model=UserStatsResponse)
def get_user_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(ADMIN_USER_ROLES))
):
    return user_service.get_stats(db)

# ==================== Security Roles ====================
@router.get("/roles", response_model=List[RoleResponse])
def get_roles(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(ADMIN_USER_ROLES))
):
    roles = user_service.get_roles(db)
    return [format_role(r) for r in roles]

@router.get("/roles/{role_id}", response_model=RoleResponse)
def get_role(
    role_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(ADMIN_USER_ROLES))
):
    role = user_service.get_role_by_id(db, role_id)
    if not role:
        raise HTTPException(status_code=404, detail="Role not found")
    return format_role(role)

@router.post("/roles", response_model=RoleResponse, status_code=status.HTTP_201_CREATED)
def create_role(
    payload: RoleCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(ADMIN_USER_ROLES))
):
    try:
        new_role = user_service.create_role(db, payload, operator_user_id=current_user.id)
        return format_role(new_role)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.put("/roles/{role_id}", response_model=RoleResponse)
def update_role(
    role_id: str,
    payload: RoleUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(ADMIN_USER_ROLES))
):
    updated = user_service.update_role(db, role_id, payload, operator_user_id=current_user.id)
    if not updated:
        raise HTTPException(status_code=404, detail="Role not found")
    return format_role(updated)

@router.delete("/roles/{role_id}")
def delete_role(
    role_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(ADMIN_USER_ROLES))
):
    try:
        ok = user_service.delete_role(db, role_id, operator_user_id=current_user.id)
        if not ok:
            raise HTTPException(status_code=404, detail="Role not found")
        return {"success": True, "message": "Role deleted successfully"}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

# ==================== Permissions Matrix ====================
@router.get("/permissions/matrix", response_model=PermissionMatrixResponse)
def get_permission_matrix(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(ADMIN_USER_ROLES))
):
    return user_service.get_permission_matrix(db)

@router.put("/permissions/matrix", response_model=PermissionMatrixResponse)
def update_permission_matrix(
    payload: PermissionMatrixUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(ADMIN_USER_ROLES))
):
    return user_service.update_permission_matrix(db, payload.matrix, operator_user_id=current_user.id)

# ==================== Security Audit Trail ====================
@router.get("/audit-logs", response_model=List[AuditLogResponse])
def get_audit_logs(
    action: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=200),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(ADMIN_USER_ROLES))
):
    logs = user_service.get_audit_logs(db, action=action, search=search, skip=skip, limit=limit)
    return [format_audit(l) for l in logs]

@router.post("/audit-logs", response_model=AuditLogResponse, status_code=status.HTTP_201_CREATED)
def create_audit_log(
    payload: AuditLogCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if not payload.user_id:
        payload.user_id = current_user.id
    log = user_service.create_audit_log(db, payload)
    return format_audit(log)

# ==================== User Accounts ====================
@router.get("/", response_model=List[UserResponse])
def get_users(
    role: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=200),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(ADMIN_USER_ROLES))
):
    users = user_service.get_users(db, role=role, status=status, search=search, skip=skip, limit=limit)
    return [format_user(u) for u in users]

@router.get("/{user_id}", response_model=UserResponse)
def get_user(
    user_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(ADMIN_USER_ROLES))
):
    user = user_service.get_user_by_id(db, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return format_user(user)

@router.post("/", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def create_user(
    payload: UserCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(ADMIN_USER_ROLES))
):
    try:
        new_user = user_service.create_user(db, payload, operator_user_id=current_user.id)
        return format_user(new_user)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.put("/{user_id}", response_model=UserResponse)
def update_user(
    user_id: str,
    payload: UserUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(ADMIN_USER_ROLES))
):
    updated = user_service.update_user(db, user_id, payload, operator_user_id=current_user.id)
    if not updated:
        raise HTTPException(status_code=404, detail="User not found")
    return format_user(updated)

@router.put("/{user_id}/status", response_model=UserResponse)
def toggle_user_status(
    user_id: str,
    payload: Optional[UserStatusToggle] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(ADMIN_USER_ROLES))
):
    is_active_val = None
    if payload:
        if payload.is_active is not None:
            is_active_val = payload.is_active
        elif payload.status is not None:
            is_active_val = (payload.status.lower() == "active")

    updated = user_service.toggle_user_status(db, user_id, is_active=is_active_val, operator_user_id=current_user.id)
    if not updated:
        raise HTTPException(status_code=404, detail="User not found")
    return format_user(updated)

@router.put("/{user_id}/reset-password", response_model=UserResponse)
def reset_user_password(
    user_id: str,
    payload: UserPasswordReset,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(ADMIN_USER_ROLES))
):
    updated = user_service.reset_password(db, user_id, payload.new_password, operator_user_id=current_user.id)
    if not updated:
        raise HTTPException(status_code=404, detail="User not found")
    return format_user(updated)

@router.delete("/{user_id}")
def delete_user(
    user_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(ADMIN_USER_ROLES))
):
    try:
        ok = user_service.delete_user(db, user_id, operator_user_id=current_user.id)
        if not ok:
            raise HTTPException(status_code=404, detail="User not found")
        return {"success": True, "message": "User deleted successfully"}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

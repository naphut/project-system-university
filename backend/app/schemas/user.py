from typing import Optional, List, Dict, Any, Union
from datetime import datetime
from pydantic import BaseModel, EmailStr, ConfigDict, Field

# ==================== User Schemas ====================
class UserBase(BaseModel):
    username: str
    email: EmailStr
    role_id: Optional[str] = None
    role: Optional[str] = None # Accepts role name e.g. "Super Administrator", "Academic Registrar"
    full_name: Optional[str] = None
    name: Optional[str] = None
    department: Optional[str] = None
    phone: Optional[str] = None
    avatar: Optional[str] = None
    avatar_url: Optional[str] = None
    is_active: Optional[bool] = True

class UserCreate(UserBase):
    password: Optional[str] = "Admin123!"

class UserUpdate(BaseModel):
    username: Optional[str] = None
    email: Optional[EmailStr] = None
    full_name: Optional[str] = None
    name: Optional[str] = None
    department: Optional[str] = None
    phone: Optional[str] = None
    avatar: Optional[str] = None
    avatar_url: Optional[str] = None
    role_id: Optional[str] = None
    role: Optional[str] = None
    is_active: Optional[bool] = None
    status: Optional[str] = None
    password: Optional[str] = None

class UserStatusToggle(BaseModel):
    is_active: Optional[bool] = None
    status: Optional[str] = None

class UserPasswordReset(BaseModel):
    new_password: str = Field(..., min_length=4)

class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    username: str
    email: str
    full_name: Optional[str] = None
    name: Optional[str] = None
    department: Optional[str] = None
    phone: Optional[str] = None
    role_id: Optional[str] = None
    role: Optional[str] = None
    role_name: Optional[str] = None
    is_active: bool = True
    isActive: Optional[bool] = True
    status: Optional[str] = "Active"
    last_login: Optional[str] = None
    lastLogin: Optional[str] = "Never"
    avatar: Optional[str] = None
    avatar_url: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

# ==================== Role Schemas ====================
class RoleBase(BaseModel):
    name: str
    description: Optional[str] = None
    permissions: Optional[List[str]] = []

class RoleCreate(RoleBase):
    id: Optional[str] = None

class RoleUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    permissions: Optional[List[str]] = None

class RoleResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    description: Optional[str] = None
    permissions: Optional[List[str]] = []
    permission_list: Optional[List[str]] = []
    usersCount: Optional[int] = 0
    created_at: Optional[datetime] = None

# ==================== Permission Matrix Schemas ====================
class PermissionMatrixUpdate(BaseModel):
    matrix: Optional[Union[Dict[str, Dict[str, bool]], Dict[str, List[str]], Any]] = None

class PermissionMatrixResponse(BaseModel):
    modules: List[str]
    roles: List[str]
    matrix: Dict[str, Dict[str, bool]]

# ==================== Audit Log Schemas ====================
class AuditLogCreate(BaseModel):
    action: str
    resource: Optional[str] = None
    target: Optional[str] = None
    details: Optional[str] = None
    ip_address: Optional[str] = "127.0.0.1"
    user_id: Optional[str] = None
    user: Optional[str] = None

class AuditLogResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    user_id: Optional[str] = None
    user: Optional[str] = "system"
    user_name: Optional[str] = "system"
    action: str
    resource: Optional[str] = None
    target: Optional[str] = None
    details: Optional[str] = None
    ip_address: Optional[str] = "127.0.0.1"
    ip: Optional[str] = "127.0.0.1"
    timestamp: Optional[str] = None
    created_at: Optional[datetime] = None

# ==================== Stats Schema ====================
class UserStatsResponse(BaseModel):
    totalUsers: int
    activeUsers: int
    inactiveUsers: int
    totalRoles: int
    totalAuditLogs: int
    adminUsersCount: int
    registrarCount: int
    facultyCount: int
    studentCount: int

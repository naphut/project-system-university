from typing import Optional
from pydantic import BaseModel, EmailStr

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str
    username: str
    user_id: str
    profile_id: Optional[str] = None
    display_name: Optional[str] = None
    requires_2fa: Optional[bool] = False
    two_factor_verified: Optional[bool] = True
    security_level: Optional[str] = "Level 5 Supreme"
    audit_ref: Optional[str] = None

class TokenData(BaseModel):
    user_id: Optional[str] = None
    username: Optional[str] = None
    role: Optional[str] = None

class LoginRequest(BaseModel):
    username: str
    password: str
    two_factor_code: Optional[str] = None
    client_fingerprint: Optional[str] = None
    security_check_passed: Optional[bool] = True

class ForgotPasswordRequest(BaseModel):
    email: EmailStr

class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str

class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str

class AdminProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    department: Optional[str] = None
    title: Optional[str] = None
    avatar: Optional[str] = None
    two_factor_enabled: Optional[bool] = None
    twoFactorEnabled: Optional[bool] = None
    bio: Optional[str] = None
    office: Optional[str] = None

class AdminProfileResponse(BaseModel):
    id: str
    username: str
    email: str
    full_name: Optional[str] = None
    name: Optional[str] = None
    display_name: Optional[str] = None
    department: Optional[str] = None
    phone: Optional[str] = None
    title: Optional[str] = None
    avatar: Optional[str] = None
    two_factor_enabled: bool = True
    role_id: Optional[str] = None
    role: str
    role_name: str
    permissions: list = []
    last_login: Optional[str] = None
    is_active: bool = True
    clearance_level: str = "Level 5 (Unrestricted SuperAdmin)"
    created_at: Optional[str] = None

class SessionItem(BaseModel):
    id: str
    device: str
    os: str
    browser: str
    ip: str
    location: str
    is_current: bool
    last_active: str
    status: str

class SessionsResponse(BaseModel):
    sessions: list[SessionItem]
    total_active: int
    last_audit_events: list = []


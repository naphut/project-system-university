from typing import Optional, List, Dict, Any
from datetime import datetime
from pydantic import BaseModel, ConfigDict

class NotificationBase(BaseModel):
    title: str
    message: str
    type: Optional[str] = "info"
    category: Optional[str] = "department"
    link: Optional[str] = None
    priority: Optional[str] = "normal"
    is_read: Optional[bool] = False

class NotificationCreate(BaseModel):
    title: str
    message: str
    type: Optional[str] = "info"
    category: Optional[str] = None
    link: Optional[str] = None
    priority: Optional[str] = "normal"
    user_id: Optional[str] = None

class NotificationUpdate(BaseModel):
    title: Optional[str] = None
    message: Optional[str] = None
    type: Optional[str] = None
    category: Optional[str] = None
    link: Optional[str] = None
    priority: Optional[str] = None
    is_read: Optional[bool] = None

class NotificationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    title: str
    message: str
    type: str
    category: str
    link: Optional[str] = None
    is_read: bool
    read: bool
    priority: Optional[str] = "normal"
    time: Optional[str] = "Just now"
    created_at: Optional[datetime] = None
    user_id: Optional[str] = None

class NotificationStatsResponse(BaseModel):
    total: int
    unread: int
    read: int
    urgent_count: int
    by_category: Dict[str, int]

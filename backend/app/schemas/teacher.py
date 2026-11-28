from typing import Optional
from datetime import datetime
from pydantic import BaseModel, ConfigDict

class TeacherBase(BaseModel):
    teacher_id: str
    first_name: str
    last_name: str
    designation: Optional[str] = "Associate Professor"
    department_id: Optional[str] = None
    phone: Optional[str] = None
    office_room: Optional[str] = "Building 3, Room 402"
    qualification: Optional[str] = "Ph.D. in Computer Science"
    specialization: Optional[str] = "Distributed Systems & Cloud Computing"
    avatar: Optional[str] = None

class TeacherCreate(TeacherBase):
    user_id: str

class TeacherUpdate(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    phone: Optional[str] = None
    designation: Optional[str] = None
    office_room: Optional[str] = None
    specialization: Optional[str] = None
    avatar: Optional[str] = None

class TeacherResponse(TeacherBase):
    model_config = ConfigDict(from_attributes=True)

    id: str
    user_id: str
    created_at: datetime

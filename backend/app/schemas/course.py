from typing import Optional
from datetime import datetime
from pydantic import BaseModel, ConfigDict

class CourseBase(BaseModel):
    code: str
    name: str
    credits: int = 3
    department_id: Optional[str] = None
    syllabus: Optional[str] = None
    prerequisites: Optional[str] = None

class CourseCreate(CourseBase):
    pass

class CourseUpdate(BaseModel):
    name: Optional[str] = None
    credits: Optional[int] = None
    department_id: Optional[str] = None
    syllabus: Optional[str] = None
    prerequisites: Optional[str] = None

class CourseResponse(CourseBase):
    model_config = ConfigDict(from_attributes=True)

    id: str
    created_at: datetime

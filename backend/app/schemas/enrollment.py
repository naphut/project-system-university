from typing import Optional
from datetime import datetime
from pydantic import BaseModel, ConfigDict

class EnrollmentBase(BaseModel):
    student_id: str
    class_id: str
    status: Optional[str] = "Enrolled"

class EnrollmentCreate(BaseModel):
    class_id: str

class DropCourseRequest(BaseModel):
    reason: Optional[str] = "Schedule Conflict"

class EnrollmentResponse(EnrollmentBase):
    model_config = ConfigDict(from_attributes=True)

    id: str
    enrollment_date: datetime
    course_code: Optional[str] = None
    course_name: Optional[str] = None
    credits: Optional[int] = 3
    section: Optional[str] = None
    instructor_name: Optional[str] = None
    room_name: Optional[str] = None

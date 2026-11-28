from typing import Optional, List
from datetime import date, datetime
from pydantic import BaseModel, ConfigDict

class StudentBase(BaseModel):
    student_id: str
    first_name: str
    last_name: str
    national_id: Optional[str] = None
    dob: Optional[date] = None
    gender: Optional[str] = "Female"
    blood_group: Optional[str] = "O+"
    phone: Optional[str] = None
    avatar: Optional[str] = None
    program_id: Optional[str] = None
    advisor_id: Optional[str] = None
    admission_date: Optional[date] = None
    expected_graduation: Optional[str] = "June 2027"
    year_level: Optional[str] = "Year 3 (Junior)"
    academic_status: Optional[str] = "Good Standing"
    cgpa: Optional[float] = 3.92
    credits_earned: Optional[int] = 98
    attendance_rate: Optional[float] = 98.2
    dormitory_room: Optional[str] = None

class StudentCreate(StudentBase):
    user_id: str

class StudentUpdate(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    phone: Optional[str] = None
    avatar: Optional[str] = None
    dormitory_room: Optional[str] = None
    advisor_id: Optional[str] = None
    program_id: Optional[str] = None
    year_level: Optional[str] = None
    academic_status: Optional[str] = None

class StudentResponse(StudentBase):
    model_config = ConfigDict(from_attributes=True)

    id: str
    user_id: str
    created_at: datetime

class StudentProfileResponse(StudentResponse):
    email: Optional[str] = None
    program_name: Optional[str] = None
    department_name: Optional[str] = None
    faculty_name: Optional[str] = None
    advisor_name: Optional[str] = None

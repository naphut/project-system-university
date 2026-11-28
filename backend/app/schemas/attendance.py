from typing import Optional, List
from datetime import date, datetime
from app.schemas.base import BaseSchema

class AttendanceBase(BaseSchema):
    student_id: str
    class_id: str
    date: date
    status: str = "Present" # Present, Late, Absent, Excused
    remarks: Optional[str] = None

class AttendanceCreate(AttendanceBase):
    pass

class AttendanceBulkItem(BaseSchema):
    student_id: str
    status: str # Present, Late, Absent, Excused
    remarks: Optional[str] = None

class AttendanceBulkCreate(BaseSchema):
    class_id: str
    date: date
    records: List[AttendanceBulkItem]

class AttendanceUpdate(BaseSchema):
    status: Optional[str] = None
    remarks: Optional[str] = None

class AttendanceResponse(AttendanceBase):
    id: str
    created_at: datetime
    student_name: Optional[str] = None
    course_code: Optional[str] = None

class AttendanceStatsResponse(BaseSchema):
    total_classes: int
    present: int
    late: int
    absent: int
    excused: int
    attendance_percentage: float

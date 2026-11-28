from typing import Optional, List, Any
from datetime import datetime
from app.schemas.base import BaseSchema

class ExamBase(BaseSchema):
    title: Optional[str] = None
    course_code: Optional[str] = None
    course_name: Optional[str] = None
    exam_type: Optional[str] = None
    type: Optional[str] = None
    exam_date: Optional[Any] = None
    date: Optional[str] = None
    start_time: Optional[str] = None
    end_time: Optional[str] = None
    room_name: Optional[str] = None
    room: Optional[str] = None
    invigilator: Optional[str] = None
    total_marks: Optional[float] = None
    total_points: Optional[int] = None
    max_marks: Optional[int] = None
    weight_percentage: Optional[int] = None
    seat_allocation: Optional[str] = None
    instructions: Optional[str] = None
    status: Optional[str] = None
    class_id: Optional[str] = None

class ExamCreate(ExamBase):
    pass

class ExamUpdate(BaseSchema):
    title: Optional[str] = None
    course_code: Optional[str] = None
    course_name: Optional[str] = None
    exam_type: Optional[str] = None
    type: Optional[str] = None
    exam_date: Optional[Any] = None
    date: Optional[str] = None
    start_time: Optional[str] = None
    end_time: Optional[str] = None
    room_name: Optional[str] = None
    room: Optional[str] = None
    invigilator: Optional[str] = None
    total_marks: Optional[float] = None
    total_points: Optional[int] = None
    max_marks: Optional[int] = None
    weight_percentage: Optional[int] = None
    seat_allocation: Optional[str] = None
    instructions: Optional[str] = None
    status: Optional[str] = None
    class_id: Optional[str] = None

class ExamScoreEntry(BaseSchema):
    student_id: str
    student_name: Optional[str] = None
    score: float
    total: Optional[float] = 100.0
    remarks: Optional[str] = None
    feedback: Optional[str] = None

class ExamScoreBulk(BaseSchema):
    exam_id: Optional[str] = None
    scores: List[ExamScoreEntry]

class ExamResponse(BaseSchema):
    id: str
    title: str
    course_code: str
    course_name: Optional[str] = None
    exam_type: str
    type: Optional[str] = None
    exam_date: str
    date: Optional[str] = None
    start_time: str
    end_time: str
    room_name: str
    room: Optional[str] = None
    invigilator: str
    total_points: int
    total_marks: float
    max_marks: Optional[int] = None
    weight_percentage: int
    seat_allocation: Optional[str] = None
    instructions: Optional[str] = None
    status: str
    class_id: Optional[str] = None
    created_at: Optional[datetime] = None

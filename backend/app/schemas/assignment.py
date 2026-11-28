from typing import Optional, List, Union
from datetime import datetime
from app.schemas.base import BaseSchema

class AssignmentBase(BaseSchema):
    class_id: str = "CLS-01"
    title: str
    description: Optional[str] = None
    total_marks: float = 100.0
    due_date: Optional[datetime] = None
    is_published: bool = True

class AssignmentCreate(BaseSchema):
    title: str
    class_id: Optional[str] = None
    course_id: Optional[str] = None
    description: Optional[str] = None
    total_marks: Optional[float] = None
    total_points: Optional[float] = None
    due_date: Optional[Union[datetime, str]] = None
    is_published: Optional[bool] = None
    published: Optional[bool] = None
    allow_late: Optional[bool] = None
    allow_late_submission: Optional[bool] = None
    late_penalty: Optional[int] = None
    late_penalty_percent: Optional[int] = None

    @property
    def allowLateSubmission(self) -> Optional[bool]:
        return self.allow_late_submission if self.allow_late_submission is not None else self.allow_late

    @property
    def latePenaltyPercent(self) -> Optional[int]:
        return self.late_penalty_percent if self.late_penalty_percent is not None else self.late_penalty

    @property
    def totalPoints(self) -> Optional[float]:
        return self.total_points if self.total_points is not None else self.total_marks

class AssignmentUpdate(BaseSchema):
    title: Optional[str] = None
    description: Optional[str] = None
    total_marks: Optional[float] = None
    total_points: Optional[float] = None
    due_date: Optional[Union[datetime, str]] = None
    is_published: Optional[bool] = None
    published: Optional[bool] = None
    allow_late: Optional[bool] = None
    allow_late_submission: Optional[bool] = None
    late_penalty: Optional[int] = None
    late_penalty_percent: Optional[int] = None

class AssignmentResponse(AssignmentBase):
    id: str
    file_attachment: Optional[str] = None
    created_at: datetime
    submission_count: Optional[int] = 0
    graded_count: Optional[int] = 0
    pending_count: Optional[int] = 0
    course_code: Optional[str] = None
    course_name: Optional[str] = None
    allow_late: Optional[bool] = True
    late_penalty: Optional[int] = 10

class SubmissionCreate(BaseSchema):
    file_url: Optional[str] = None
    notes: Optional[str] = None

class SubmissionGrade(BaseSchema):
    obtained_marks: Optional[float] = None
    score: Optional[float] = None
    feedback: Optional[str] = None
    status: Optional[str] = "Graded"

class SubmissionResponse(BaseSchema):
    id: str
    assignment_id: str
    student_id: str
    submission_date: datetime
    file_url: Optional[str] = None
    file_name: Optional[str] = None
    file_size: Optional[str] = None
    obtained_marks: Optional[float] = None
    score: Optional[float] = None
    feedback: Optional[str] = None
    status: str
    student_name: Optional[str] = None
    student_avatar: Optional[str] = None
    matriculation_id: Optional[str] = None


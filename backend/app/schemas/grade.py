from typing import Optional, List, Dict, Union
from datetime import datetime
from app.schemas.base import BaseSchema

class GradeBase(BaseSchema):
    student_id: Optional[str] = None
    enrollment_id: Optional[str] = None
    course_code: Optional[str] = None
    course_name: Optional[str] = None
    assignment_score: Optional[float] = 0.0
    quiz_score: Optional[float] = 0.0
    midterm_score: Optional[float] = 0.0
    final_score: Optional[float] = 0.0
    total_score: Optional[float] = 0.0
    letter_grade: Optional[str] = "A"
    grade_point: Optional[float] = 4.0
    status: Optional[str] = "Official"
    semester: Optional[str] = "Fall 2025"
    credits: Optional[float] = 3.0
    remarks: Optional[str] = None

class GradeCreate(BaseSchema):
    student_id: Optional[str] = None
    student_name: Optional[str] = None
    enrollment_id: Optional[str] = None
    class_id: Optional[str] = None
    course_code: Optional[str] = None
    course_name: Optional[str] = None
    assignment_score: Optional[float] = None
    quiz_score: Optional[float] = None
    midterm_score: Optional[float] = None
    final_score: Optional[float] = None
    total_score: Optional[float] = None
    letter_grade: Optional[str] = None
    grade_letter: Optional[str] = None
    grade_point: Optional[float] = None
    semester: Optional[str] = "Fall 2025"
    status: Optional[str] = "Official"
    credits: Optional[float] = 3.0
    remarks: Optional[str] = None

class GradeUpdate(BaseSchema):
    assignment_score: Optional[float] = None
    quiz_score: Optional[float] = None
    midterm_score: Optional[float] = None
    final_score: Optional[float] = None
    letter_grade: Optional[str] = None
    grade_letter: Optional[str] = None
    grade_point: Optional[float] = None
    status: Optional[str] = None
    semester: Optional[str] = None
    remarks: Optional[str] = None

class GradeResponse(BaseSchema):
    id: str
    student_id: str
    student_name: str
    student_code: Optional[str] = ""
    enrollment_id: Optional[str] = None
    class_id: Optional[str] = None
    course_code: str
    course_name: str
    assignment_score: float
    quiz_score: float
    midterm_score: float
    final_score: float
    total_score: float
    letter_grade: str
    grade_letter: Optional[str] = None
    grade_point: float
    semester: str
    status: str
    credits: float
    remarks: Optional[str] = ""
    created_at: Optional[Union[datetime, str]] = None
    total: Optional[float] = None
    grade: Optional[str] = None

class GradeBulkSubmitRequest(BaseSchema):
    class_id: str
    signature: str
    remarks: Optional[str] = None

class GradeUpdateItem(BaseSchema):
    id: Optional[str] = None
    student_id: Optional[str] = None
    assignment_score: Optional[float] = None
    quiz_score: Optional[float] = None
    midterm_score: Optional[float] = None
    final_score: Optional[float] = None
    remarks: Optional[str] = None

class GradeBulkUpdateRequest(BaseSchema):
    class_id: Optional[str] = None
    grades: List[GradeUpdateItem]

class TranscriptCourseItem(BaseSchema):
    course_code: str
    course_name: str
    credits: float
    assignment_score: float
    quiz_score: float
    midterm_score: float
    final_score: float
    total_score: float
    letter_grade: str
    grade_letter: Optional[str] = None
    grade_point: float
    semester: str
    status: str

class StudentTranscriptResponse(BaseSchema):
    student_id: str
    student_code: str
    student_name: str
    program_name: str
    year_level: str
    academic_status: str
    conferral_status: str
    admission_date: Optional[str] = ""
    transcript_number: str
    total_credits_attempted: float
    total_credits_earned: float
    earned_credits: float
    cgpa: float
    cumulative_gpa: float
    academic_standing: str
    courses: List[TranscriptCourseItem]

class GradeStatsResponse(BaseSchema):
    total_grades: int
    average_gpa: float
    pass_rate: float
    pass_percentage: str
    honors_count: int
    honors_percentage: str
    grade_distribution: Dict[str, int]

class SemesterGPAResponse(BaseSchema):
    semester_name: str
    gpa: float
    total_credits: int
    grades: List[GradeResponse]

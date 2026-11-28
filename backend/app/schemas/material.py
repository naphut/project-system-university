from typing import Optional
from datetime import datetime
from pydantic import BaseModel, ConfigDict

class MaterialBase(BaseModel):
    title: str
    course_id: Optional[str] = None
    course_code: Optional[str] = "CS101"
    course_name: Optional[str] = "Computer Science"
    category: Optional[str] = "Notes"
    type: Optional[str] = "PDF"
    file_size: Optional[str] = "3.5 MB"
    duration: Optional[str] = None
    uploaded_date: Optional[str] = None
    downloads: Optional[int] = 0
    views: Optional[int] = 0
    description: Optional[str] = None
    file_url: Optional[str] = "/uploads/materials/sample.pdf"
    is_published: Optional[bool] = True
    uploaded_by: Optional[str] = "Dr. Gregory Vance"

class MaterialCreate(BaseModel):
    title: str
    course_id: Optional[str] = None
    courseId: Optional[str] = None
    course_code: Optional[str] = None
    courseCode: Optional[str] = None
    course_name: Optional[str] = None
    courseName: Optional[str] = None
    category: Optional[str] = "Notes"
    type: Optional[str] = "PDF"
    size: Optional[str] = None
    file_size: Optional[str] = None
    fileSize: Optional[str] = None
    duration: Optional[str] = None
    uploaded_date: Optional[str] = None
    uploadedDate: Optional[str] = None
    description: Optional[str] = None
    url: Optional[str] = None
    file_url: Optional[str] = None
    fileUrl: Optional[str] = None
    is_published: Optional[bool] = True
    uploaded_by: Optional[str] = "Dr. Gregory Vance"

class MaterialUpdate(BaseModel):
    title: Optional[str] = None
    course_id: Optional[str] = None
    course_code: Optional[str] = None
    course_name: Optional[str] = None
    category: Optional[str] = None
    type: Optional[str] = None
    file_size: Optional[str] = None
    duration: Optional[str] = None
    description: Optional[str] = None
    file_url: Optional[str] = None
    is_published: Optional[bool] = None

class MaterialResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    title: str
    course_id: Optional[str] = None
    courseId: Optional[str] = None
    course_code: str
    courseCode: str
    course_name: str
    courseName: str
    category: str
    type: str
    file_size: Optional[str] = None
    fileSize: Optional[str] = None
    size: Optional[str] = None
    duration: Optional[str] = None
    uploaded_date: Optional[str] = None
    uploadedDate: Optional[str] = None
    downloads: int
    views: int
    description: Optional[str] = ""
    file_url: Optional[str] = "/uploads/materials/sample.pdf"
    fileUrl: Optional[str] = "/uploads/materials/sample.pdf"
    url: Optional[str] = "#"
    is_published: bool
    isPublished: bool
    uploaded_by: Optional[str] = "Dr. Gregory Vance"
    created_at: Optional[datetime] = None

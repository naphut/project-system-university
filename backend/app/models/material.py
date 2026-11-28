import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Integer, Boolean, DateTime, Text
from app.database.base import Base

class LearningMaterial(Base):
    __tablename__ = "learning_materials"

    id = Column(String(36), primary_key=True, default=lambda: f"MAT-{str(uuid.uuid4())[:8]}")
    title = Column(String(255), nullable=False)
    course_id = Column(String(36), nullable=True)
    course_code = Column(String(50), default="CS101")
    course_name = Column(String(150), default="Computer Science")
    category = Column(String(50), default="Notes")  # Notes, Videos, Files, Datasets, Syllabi
    type = Column(String(20), default="PDF")  # PDF, PPTX, MP4, ZIP, IPYNB, DOCX
    file_size = Column(String(50), default="3.5 MB")
    duration = Column(String(50), nullable=True)  # e.g. "45m", "1h 14m"
    uploaded_date = Column(String(50), default=lambda: datetime.now(timezone.utc).strftime("%Y-%m-%d"))
    downloads = Column(Integer, default=0)
    views = Column(Integer, default=0)
    description = Column(Text, nullable=True)
    file_url = Column(String(255), default="/uploads/materials/sample.pdf")
    is_published = Column(Boolean, default=True)
    uploaded_by = Column(String(150), default="Dr. Gregory Vance")
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    @property
    def courseId(self):
        return self.course_id or self.course_code

    @property
    def courseCode(self):
        return self.course_code

    @property
    def courseName(self):
        return self.course_name

    @property
    def fileSize(self):
        return self.file_size

    @property
    def uploadedDate(self):
        return self.uploaded_date

    @property
    def isPublished(self):
        return self.is_published

    @property
    def fileUrl(self):
        return self.file_url

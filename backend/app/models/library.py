import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Float, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database.base import Base

class LibraryLoan(Base):
    __tablename__ = "library_loans"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    book_id = Column(String(36), ForeignKey("books.id"), nullable=False)
    student_id = Column(String(36), ForeignKey("students.id"), nullable=False)
    borrow_date = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    due_date = Column(DateTime, nullable=False)
    return_date = Column(DateTime, nullable=True)
    fine_amount = Column(Float, default=0.0)
    status = Column(String(20), default="Borrowed") # Borrowed, Returned, Overdue

    book = relationship("Book", back_populates="loans")
    student = relationship("Student", back_populates="library_loans")

    @property
    def book_title(self) -> str:
        return self.book.title if self.book else "Book Title"

    @property
    def bookTitle(self) -> str:
        return self.book_title

    @property
    def student_name(self) -> str:
        return self.student.name if self.student else "Student"

    @property
    def studentName(self) -> str:
        return self.student_name

    @property
    def borrower_name(self) -> str:
        return self.student_name

    @property
    def borrowerName(self) -> str:
        return self.student_name

    @property
    def student_code(self) -> str:
        return self.student.student_id if self.student else (self.student_id or "")

    @property
    def studentCode(self) -> str:
        return self.student_code

    @property
    def borrower_id(self) -> str:
        return self.student_code or self.student_id

    @property
    def borrowerId(self) -> str:
        return self.borrower_id

    @property
    def studentId(self) -> str:
        return self.student_code or self.student_id

    @property
    def bookId(self) -> str:
        return self.book_id

    @property
    def borrowDate(self) -> str:
        return self.borrow_date.strftime("%Y-%m-%d") if self.borrow_date else ""

    @property
    def dueDate(self) -> str:
        return self.due_date.strftime("%Y-%m-%d") if self.due_date else ""

    @property
    def returnDate(self) -> str:
        return self.return_date.strftime("%Y-%m-%d") if self.return_date else None

    @property
    def fineAmount(self) -> float:
        return float(self.fine_amount or 0.0)


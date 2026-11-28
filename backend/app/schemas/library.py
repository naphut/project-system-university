from typing import Optional, List
from datetime import datetime, date
from pydantic import BaseModel, ConfigDict

class BookBase(BaseModel):
    isbn: str
    title: str
    author: str
    publisher: Optional[str] = None
    edition: Optional[str] = "1st Edition"
    category: Optional[str] = "Computer Science"
    total_copies: Optional[int] = 5
    available_copies: Optional[int] = 5
    shelf_location: Optional[str] = "Floor 3, Shelf CS-102"
    cover_image: Optional[str] = None

class BookCreate(BaseModel):
    id: Optional[str] = None
    isbn: str
    title: str
    author: str
    publisher: Optional[str] = None
    edition: Optional[str] = "1st Edition"
    category: Optional[str] = "Computer Science"
    total_copies: Optional[int] = None
    totalCopies: Optional[int] = None
    available_copies: Optional[int] = None
    availableCopies: Optional[int] = None
    shelf_location: Optional[str] = None
    shelfLocation: Optional[str] = None
    rackLocation: Optional[str] = None
    rack_location: Optional[str] = None
    cover_image: Optional[str] = None

class BookUpdate(BaseModel):
    isbn: Optional[str] = None
    title: Optional[str] = None
    author: Optional[str] = None
    publisher: Optional[str] = None
    edition: Optional[str] = None
    category: Optional[str] = None
    total_copies: Optional[int] = None
    totalCopies: Optional[int] = None
    available_copies: Optional[int] = None
    availableCopies: Optional[int] = None
    shelf_location: Optional[str] = None
    shelfLocation: Optional[str] = None
    rackLocation: Optional[str] = None
    rack_location: Optional[str] = None
    cover_image: Optional[str] = None
    status: Optional[str] = None

class BookResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    isbn: str
    title: str
    author: str
    publisher: Optional[str] = None
    edition: Optional[str] = None
    category: Optional[str] = None
    total_copies: int
    totalCopies: int
    available_copies: int
    availableCopies: int
    shelf_location: Optional[str] = None
    shelfLocation: Optional[str] = None
    rackLocation: Optional[str] = None
    rack_location: Optional[str] = None
    cover_image: Optional[str] = None
    status: str

class LoanBase(BaseModel):
    book_id: str
    student_id: str
    days: Optional[int] = 14

class LoanCreate(BaseModel):
    book_id: Optional[str] = None
    bookId: Optional[str] = None
    student_id: Optional[str] = None
    studentId: Optional[str] = None
    borrower_id: Optional[str] = None
    borrowerId: Optional[str] = None
    days: Optional[int] = 14
    due_date: Optional[str] = None
    dueDate: Optional[str] = None

class LoanUpdate(BaseModel):
    due_date: Optional[str] = None
    dueDate: Optional[str] = None
    return_date: Optional[str] = None
    returnDate: Optional[str] = None
    fine_amount: Optional[float] = None
    fineAmount: Optional[float] = None
    status: Optional[str] = None

class LoanResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    book_id: str
    bookId: str
    book_title: str
    bookTitle: str
    student_id: str
    studentId: str
    borrower_id: str
    borrowerId: str
    student_name: str
    studentName: str
    borrower_name: str
    borrowerName: str
    student_code: str
    studentCode: str
    borrow_date: str
    borrowDate: str
    due_date: str
    dueDate: str
    return_date: Optional[str] = None
    returnDate: Optional[str] = None
    fine_amount: float
    fineAmount: float
    status: str

class RenewLoanRequest(BaseModel):
    days: Optional[int] = 14
    due_date: Optional[str] = None
    dueDate: Optional[str] = None

class CollectFineRequest(BaseModel):
    amount: Optional[float] = None
    waive: Optional[bool] = False
    payment_method: Optional[str] = "Cash / Bursar Counter"
    paymentMethod: Optional[str] = None
    notes: Optional[str] = None

class LibraryStatsResponse(BaseModel):
    total_books: int
    totalBooks: int
    total_titles: int
    totalTitles: int
    available_copies: int
    availableCopies: int
    active_loans: int
    activeLoans: int
    overdue_loans: int
    overdueLoans: int
    total_fines: float
    totalFines: float
    circulation_rate: str
    circulationRate: str

class ShelfCategoryResponse(BaseModel):
    category: str
    code: str
    racks: str
    titles_count: int
    titlesCount: int
    total_volumes: int
    totalVolumes: int
    description: str

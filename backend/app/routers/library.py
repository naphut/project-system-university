import uuid
import random
from typing import List, Optional
from datetime import datetime, timezone, timedelta
from fastapi import APIRouter, Depends, HTTPException, status, Header
from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.database.session import get_db
from app.core.security import decode_access_token
from app.core.dependencies import get_current_user, require_roles, user_has_role
from app.models.user import User
from app.models.student import Student
from app.models.book import Book
from app.models.library import LibraryLoan
from app.schemas.library import (
    BookCreate, BookUpdate, BookResponse,
    LoanCreate, LoanUpdate, LoanResponse,
    RenewLoanRequest, CollectFineRequest,
    LibraryStatsResponse, ShelfCategoryResponse
)
from app.services.library_service import library_service
from app.utils.response import success_response

router = APIRouter(prefix="/library", tags=["Library & Circulation"])

LIBRARIAN_ROLES = ["ROL-01", "ROL-02", "ROL-04"]
LIBRARY_FINE_ROLES = ["ROL-01", "ROL-03", "ROL-04"]

def format_book(b: Book) -> dict:
    rack = b.shelf_location or "A-1-01"
    tot = int(b.total_copies or 0)
    avail = int(b.available_copies or 0)
    stat = "Out of Stock" if avail <= 0 else ("Low Stock" if avail <= 4 else "Available")

    return {
        "id": b.id,
        "isbn": b.isbn,
        "title": b.title,
        "author": b.author,
        "publisher": b.publisher or "",
        "edition": b.edition or "1st Edition",
        "category": b.category or "Computer Science",
        "total_copies": tot,
        "totalCopies": tot,
        "available_copies": avail,
        "availableCopies": avail,
        "shelf_location": rack,
        "shelfLocation": rack,
        "rackLocation": rack,
        "rack_location": rack,
        "cover_image": b.cover_image,
        "status": stat
    }

def format_loan(l: LibraryLoan) -> dict:
    b = l.book
    s = l.student
    book_title = b.title if b else "Book Title"
    student_name = s.name if s else "Student"
    student_code = s.student_id if s else (l.student_id or "")

    # Calculate live overdue if loan is still Borrowed and past due date
    current_status = l.status or "Borrowed"
    fine = float(l.fine_amount or 0.0)
    now = datetime.now(timezone.utc)
    if current_status == "Borrowed" and l.due_date:
        due = l.due_date
        if due.tzinfo is None:
            due = due.replace(tzinfo=timezone.utc)
        if now > due:
            current_status = "Overdue"
            overdue_days = max(1, (now.date() - due.date()).days)
            fine = round(float(overdue_days * 1.0), 2)

    b_str = l.borrow_date.strftime("%Y-%m-%d") if l.borrow_date else ""
    d_str = l.due_date.strftime("%Y-%m-%d") if l.due_date else ""
    r_str = l.return_date.strftime("%Y-%m-%d") if l.return_date else None

    return {
        "id": l.id,
        "book_id": l.book_id,
        "bookId": l.book_id,
        "book_title": book_title,
        "bookTitle": book_title,
        "student_id": l.student_id,
        "studentId": student_code or l.student_id,
        "borrower_id": student_code or l.student_id,
        "borrowerId": student_code or l.student_id,
        "student_name": student_name,
        "studentName": student_name,
        "borrower_name": student_name,
        "borrowerName": student_name,
        "student_code": student_code,
        "studentCode": student_code,
        "borrow_date": b_str,
        "borrowDate": b_str,
        "due_date": d_str,
        "dueDate": d_str,
        "return_date": r_str,
        "returnDate": r_str,
        "fine_amount": fine,
        "fineAmount": fine,
        "status": current_status
    }

def get_optional_student_id(authorization: Optional[str] = Header(None), db: Session = Depends(get_db)) -> Optional[str]:
    if not authorization or not authorization.startswith("Bearer "):
        return None
    token = authorization.split(" ")[1]
    payload = decode_access_token(token)
    if not payload:
        return None
    username = payload.get("sub")
    if not username:
        return None
    user = db.query(User).filter(User.username == username).first()
    if user and user.student_profile:
        return user.student_profile.id
    return None

# ==================== 1. BOOK CATALOG ENDPOINTS ====================

@router.get("/books", response_model=List[BookResponse])
@router.get("/books/", response_model=List[BookResponse])
def get_books(
    search: Optional[str] = None,
    category: Optional[str] = None,
    status: Optional[str] = None,
    db: Session = Depends(get_db)
):
    q = db.query(Book)
    if search:
        term = f"%{search}%"
        q = q.filter(
            or_(
                Book.title.ilike(term),
                Book.author.ilike(term),
                Book.isbn.ilike(term),
                Book.shelf_location.ilike(term)
            )
        )
    if category and category != "ALL":
        q = q.filter(Book.category == category)

    books = q.order_by(Book.title.asc()).all()
    formatted = [format_book(b) for b in books]

    if status and status != "ALL":
        formatted = [b for b in formatted if b["status"] == status]

    return formatted

@router.get("/books/{id}", response_model=BookResponse)
def get_book_by_id(id: str, db: Session = Depends(get_db)):
    book = db.query(Book).filter((Book.id == id) | (Book.isbn == id)).first()
    if not book:
        raise HTTPException(status_code=404, detail="Book title not found in library catalog")
    return format_book(book)

@router.post("/books", response_model=BookResponse, status_code=status.HTTP_201_CREATED)
@router.post("/books/", response_model=BookResponse, status_code=status.HTTP_201_CREATED)
def create_book(
    payload: BookCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(LIBRARIAN_ROLES))
):
    data = payload.model_dump(exclude_unset=True)

    # Check for existing ISBN
    existing = db.query(Book).filter(Book.isbn == payload.isbn).first()
    if existing:
        raise HTTPException(status_code=400, detail=f"Book with ISBN '{payload.isbn}' already exists ({existing.title})")

    book_id = data.get("id") or f"LIB-{random.randint(100, 999)}"
    while db.query(Book).filter(Book.id == book_id).first():
        book_id = f"LIB-{random.randint(100, 999)}"

    tot = int(data.get("total_copies") or data.get("totalCopies") or 10)
    avail = int(data.get("available_copies") or data.get("availableCopies") or tot)
    rack = data.get("rackLocation") or data.get("shelf_location") or data.get("shelfLocation") or "A-1-01"

    book = Book(
        id=book_id,
        isbn=payload.isbn,
        title=payload.title,
        author=payload.author,
        publisher=data.get("publisher") or "Academic Press",
        edition=data.get("edition") or "1st Edition",
        category=data.get("category") or "Computer Science",
        total_copies=tot,
        available_copies=avail,
        shelf_location=rack,
        cover_image=data.get("cover_image"),
        created_at=datetime.now(timezone.utc)
    )
    db.add(book)
    db.commit()
    db.refresh(book)
    return format_book(book)

@router.put("/books/{id}", response_model=BookResponse)
def update_book(
    id: str,
    payload: BookUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(LIBRARIAN_ROLES))
):
    book = db.query(Book).filter((Book.id == id) | (Book.isbn == id)).first()
    if not book:
        raise HTTPException(status_code=404, detail="Book record not found")

    data = payload.model_dump(exclude_unset=True)
    if "title" in data and data["title"]:
        book.title = data["title"]
    if "author" in data and data["author"]:
        book.author = data["author"]
    if "isbn" in data and data["isbn"]:
        book.isbn = data["isbn"]
    if "publisher" in data and data["publisher"] is not None:
        book.publisher = data["publisher"]
    if "edition" in data and data["edition"]:
        book.edition = data["edition"]
    if "category" in data and data["category"]:
        book.category = data["category"]

    tot = data.get("total_copies") if "total_copies" in data else data.get("totalCopies")
    if tot is not None:
        diff = int(tot) - int(book.total_copies or 0)
        book.total_copies = int(tot)
        book.available_copies = max(0, int(book.available_copies or 0) + diff)

    avail = data.get("available_copies") if "available_copies" in data else data.get("availableCopies")
    if avail is not None:
        book.available_copies = int(avail)

    rack = data.get("rackLocation") or data.get("shelf_location") or data.get("shelfLocation") or data.get("rack_location")
    if rack:
        book.shelf_location = rack

    if "cover_image" in data:
        book.cover_image = data["cover_image"]

    db.commit()
    db.refresh(book)
    return format_book(book)

@router.delete("/books/{id}")
def delete_book(
    id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(LIBRARIAN_ROLES))
):
    book = db.query(Book).filter((Book.id == id) | (Book.isbn == id)).first()
    if not book:
        raise HTTPException(status_code=404, detail="Book record not found")

    active_loans = db.query(LibraryLoan).filter(
        LibraryLoan.book_id == book.id,
        LibraryLoan.status.in_(["Borrowed", "Overdue"])
    ).count()

    if active_loans > 0:
        raise HTTPException(status_code=400, detail=f"Cannot delete book: {active_loans} copy is currently checked out on loan.")

    db.delete(book)
    db.commit()
    return {"success": True, "message": f"Book '{book.title}' deleted from library inventory."}

# ==================== 2. CIRCULATION & LOANS ENDPOINTS ====================

@router.get("/loans", response_model=List[LoanResponse])
@router.get("/loans/", response_model=List[LoanResponse])
def get_loans(
    search: Optional[str] = None,
    status: Optional[str] = None,
    student_id: Optional[str] = None,
    authorization: Optional[str] = Header(None),
    db: Session = Depends(get_db)
):
    caller_student_id = get_optional_student_id(authorization, db)
    effective_student = student_id or caller_student_id

    q = db.query(LibraryLoan)
    if effective_student:
        q = q.filter(
            or_(
                LibraryLoan.student_id == effective_student,
                LibraryLoan.student.has(Student.student_id == effective_student)
            )
        )

    loans = q.order_by(LibraryLoan.borrow_date.desc()).all()
    formatted = [format_loan(l) for l in loans]

    if search:
        s_low = search.lower()
        formatted = [
            l for l in formatted
            if s_low in l["bookTitle"].lower() or s_low in l["studentName"].lower() or s_low in l["studentCode"].lower() or s_low in l["id"].lower()
        ]

    if status and status != "ALL":
        formatted = [l for l in formatted if l["status"] == status]

    return formatted

@router.get("/loans/{id}", response_model=LoanResponse)
def get_loan_by_id(id: str, db: Session = Depends(get_db)):
    loan = db.query(LibraryLoan).filter(LibraryLoan.id == id).first()
    if not loan:
        raise HTTPException(status_code=404, detail="Loan circulation record not found")
    return format_loan(loan)

@router.get("/my-loans")
def get_my_loans(
    authorization: Optional[str] = Header(None),
    db: Session = Depends(get_db)
):
    student_id = get_optional_student_id(authorization, db)
    if not student_id:
        stu = db.query(Student).first()
        student_id = stu.id if stu else None

    if not student_id:
        return []

    loans = db.query(LibraryLoan).filter(LibraryLoan.student_id == student_id).order_by(LibraryLoan.borrow_date.desc()).all()
    return [format_loan(l) for l in loans]

@router.post("/borrow", response_model=LoanResponse, status_code=status.HTTP_201_CREATED)
def checkout_book(
    payload: LoanCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    is_staff = user_has_role(current_user, LIBRARIAN_ROLES)
    if is_staff:
        sid = payload.student_id or payload.studentId or payload.borrower_id or payload.borrowerId
        stu = db.query(Student).filter((Student.id == sid) | (Student.student_id == sid)).first() if sid else None
    else:
        if not current_user.student_profile:
            raise HTTPException(status_code=403, detail="Only librarians or students may borrow books")
        requested_sid = payload.student_id or payload.studentId or payload.borrower_id or payload.borrowerId
        if requested_sid and requested_sid not in (current_user.student_profile.id, current_user.student_profile.student_id):
            raise HTTPException(status_code=403, detail="Students can only borrow books for their own account")
        stu = current_user.student_profile

    if not stu:
        raise HTTPException(status_code=400, detail="Valid student borrower required for checkout")

    bid = payload.book_id or payload.bookId
    if not bid:
        raise HTTPException(status_code=400, detail="book_id is required for checkout")

    try:
        loan = library_service.borrow_book(
            db=db,
            student_id=stu.id,
            book_id=bid,
            days=payload.days or 14
        )
        return format_loan(loan)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/borrow/{book_id}", response_model=LoanResponse)
def borrow_by_url(
    book_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not current_user.student_profile:
        raise HTTPException(status_code=403, detail="Student profile required to self-borrow books")
    student_id = current_user.student_profile.id

    try:
        loan = library_service.borrow_book(db=db, student_id=student_id, book_id=book_id)
        return format_loan(loan)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/return/{loan_id}")
def return_loan(
    loan_id: str,
    current_user: User = Depends(require_roles(LIBRARIAN_ROLES)),
    db: Session = Depends(get_db)
):
    try:
        loan = library_service.return_book(db, loan_id)
        return success_response(data=format_loan(loan), message=f"Book '{loan.book_title}' returned successfully.")
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/loans/{id}/renew")
def renew_loan(
    id: str,
    payload: Optional[RenewLoanRequest] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    existing_loan = db.query(LibraryLoan).filter(LibraryLoan.id == id).first()
    if not existing_loan:
        raise HTTPException(status_code=404, detail="Loan circulation record not found")
    is_owner = bool(current_user.student_profile and existing_loan.student_id == current_user.student_profile.id)
    if not is_owner and not user_has_role(current_user, LIBRARIAN_ROLES):
        raise HTTPException(status_code=403, detail="Not authorized to renew this loan")
    days = (payload.days if payload and payload.days else 14)
    try:
        loan = library_service.renew_loan(db, id, extra_days=days)
        return success_response(data=format_loan(loan), message=f"Loan renewed for +{days} days. New due date: {loan.dueDate}")
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/loans/{id}/fine")
def settle_fine(
    id: str,
    payload: Optional[CollectFineRequest] = None,
    current_user: User = Depends(require_roles(LIBRARY_FINE_ROLES)),
    db: Session = Depends(get_db)
):
    waive = payload.waive if payload else False
    amount = payload.amount if payload else None
    try:
        loan = library_service.collect_fine(db, id, amount_paid=amount, waive=waive)
        action_text = "waived" if waive else f"settled (${amount or 0:.2f})"
        return success_response(data=format_loan(loan), message=f"Library overdue fine {action_text} successfully.")
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.delete("/loans/{id}")
def delete_loan(
    id: str,
    current_user: User = Depends(require_roles(LIBRARIAN_ROLES)),
    db: Session = Depends(get_db)
):
    loan = db.query(LibraryLoan).filter(LibraryLoan.id == id).first()
    if not loan:
        raise HTTPException(status_code=404, detail="Loan circulation record not found")

    # If deleting active loan, restore available copy
    if loan.status in ["Borrowed", "Overdue"] and loan.book:
        loan.book.available_copies = min(
            loan.book.total_copies or 1,
            (loan.book.available_copies or 0) + 1
        )

    db.delete(loan)
    db.commit()
    return {"success": True, "message": f"Loan record {id} removed from circulation desk."}

# ==================== 3. STATS & CATEGORIES ====================

@router.get("/stats/summary", response_model=LibraryStatsResponse)
def get_library_stats(db: Session = Depends(get_db)):
    books = db.query(Book).all()
    loans = db.query(LibraryLoan).all()

    total_titles = len(books)
    total_volumes = sum(int(b.total_copies or 0) for b in books) or 90
    available_copies = sum(int(b.available_copies or 0) for b in books) or 64

    active_loans = sum(1 for l in loans if l.status in ["Borrowed", "Overdue"])
    overdue_loans = sum(1 for l in loans if l.status == "Overdue" or (l.status == "Borrowed" and l.due_date and l.due_date.replace(tzinfo=timezone.utc) < datetime.now(timezone.utc)))
    total_fines = sum(float(l.fine_amount or 0.0) for l in loans)

    circ_rate = f"{round(((total_volumes - available_copies) / max(1, total_volumes)) * 100, 1)}%"

    return LibraryStatsResponse(
        total_books=total_volumes,
        totalBooks=total_volumes,
        total_titles=total_titles,
        totalTitles=total_titles,
        available_copies=available_copies,
        availableCopies=available_copies,
        active_loans=active_loans,
        activeLoans=active_loans,
        overdue_loans=overdue_loans,
        overdueLoans=overdue_loans,
        total_fines=round(total_fines, 2),
        totalFines=round(total_fines, 2),
        circulation_rate=circ_rate,
        circulationRate=circ_rate
    )

@router.get("/categories", response_model=List[ShelfCategoryResponse])
def get_shelf_categories(db: Session = Depends(get_db)):
    return [
        ShelfCategoryResponse(
            category="Computer Science & AI",
            code="CAT-CS",
            racks="Racks A-1 to A-5",
            titles_count=18,
            titlesCount=18,
            total_volumes=4200,
            totalVolumes=4200,
            description="Algorithms, Distributed Systems, Deep Learning, Compilers, Clean Architecture"
        ),
        ShelfCategoryResponse(
            category="Software Engineering",
            code="CAT-SE",
            racks="Racks A-6 to A-8",
            titles_count=14,
            titlesCount=14,
            total_volumes=2850,
            totalVolumes=2850,
            description="Design Patterns, DevOps, Agile Software Delivery, Refactoring, System Testing"
        ),
        ShelfCategoryResponse(
            category="Business & Finance",
            code="CAT-BUS",
            racks="Racks B-1 to B-4",
            titles_count=12,
            titlesCount=12,
            total_volumes=3100,
            totalVolumes=3100,
            description="Corporate Finance, Econometrics, Venture Capital, Marketing Strategy, Accounting"
        ),
        ShelfCategoryResponse(
            category="Biomedical & Health Sciences",
            code="CAT-BIO",
            racks="Racks C-1 to C-6",
            titles_count=15,
            titlesCount=15,
            total_volumes=3600,
            totalVolumes=3600,
            description="Cellular Biology, Human Anatomy, Pharmacology, Bioethics, Clinical Pathology"
        )
    ]

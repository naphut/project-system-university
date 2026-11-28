from datetime import datetime, timezone, timedelta
from sqlalchemy.orm import Session
from app.models.book import Book
from app.models.library import LibraryLoan
from app.models.student import Student

def seed_library(db: Session):
    """Seed library catalog books and active loans idempotently."""
    books_data = [
        ("LIB-001", "978-0134685991", "Effective Java (3rd Edition)", "Joshua Bloch", "Addison-Wesley Professional", "Computer Science", 15, 9, "A-4-12"),
        ("LIB-002", "978-0262033848", "Introduction to Algorithms (CLRS)", "Cormen, Leiserson, Rivest, Stein", "MIT Press", "Computer Science", 25, 4, "A-2-05"),
        ("LIB-003", "978-1119574378", "Corporate Finance: Theory & Practice", "Aswath Damodaran", "John Wiley & Sons", "Business & Finance", 12, 8, "B-1-18"),
        ("LIB-004", "978-0262035613", "Deep Learning (Adaptive Computation and ML)", "Ian Goodfellow, Yoshua Bengio, Aaron Courville", "MIT Press", "Artificial Intelligence", 18, 5, "C-3-09")
    ]

    for bid, isbn, title, author, pub, cat, total, avail, shelf in books_data:
        b = db.query(Book).filter((Book.id == bid) | (Book.isbn == isbn)).first()
        if not b:
            b = Book(
                id=bid,
                isbn=isbn,
                title=title,
                author=author,
                publisher=pub,
                category=cat,
                total_copies=total,
                available_copies=avail,
                shelf_location=shelf
            )
            db.add(b)
    db.flush()

    # Loan for first student
    student = db.query(Student).first()
    book = db.query(Book).first()
    if student and book:
        loan = db.query(LibraryLoan).filter(
            LibraryLoan.student_id == student.id,
            LibraryLoan.book_id == book.id
        ).first()
        if not loan:
            loan = LibraryLoan(
                student_id=student.id,
                book_id=book.id,
                borrow_date=datetime.now(timezone.utc) - timedelta(days=5),
                due_date=datetime.now(timezone.utc) + timedelta(days=9),
                status="Borrowed"
            )
            db.add(loan)
    db.flush()

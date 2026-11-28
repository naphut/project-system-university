from datetime import datetime, timezone, timedelta
from typing import List, Optional
import random
from sqlalchemy.orm import Session
from app.models.book import Book
from app.models.library import LibraryLoan
from app.services.base_service import BaseService

class LibraryService(BaseService):
    @staticmethod
    def borrow_book(
        db: Session,
        student_id: str,
        book_id: str,
        days: int = 14,
        loan_id: Optional[str] = None
    ) -> LibraryLoan:
        book = db.query(Book).filter((Book.id == book_id) | (Book.isbn == book_id)).first()
        if not book:
            raise ValueError(f"Book with ID/ISBN '{book_id}' not found")
        if (book.available_copies or 0) <= 0:
            raise ValueError(f"No available copies for book '{book.title}'")

        book.available_copies = max(0, (book.available_copies or 1) - 1)
        now = datetime.now(timezone.utc)
        due = now + timedelta(days=days)

        lid = loan_id or f"BOR-{random.randint(100, 999)}"
        while db.query(LibraryLoan).filter(LibraryLoan.id == lid).first():
            lid = f"BOR-{random.randint(100, 999)}"

        loan = LibraryLoan(
            id=lid,
            book_id=book.id,
            student_id=student_id,
            borrow_date=now,
            due_date=due,
            status="Borrowed",
            fine_amount=0.0
        )
        db.add(loan)
        db.commit()
        db.refresh(loan)
        return loan

    @staticmethod
    def return_book(db: Session, loan_id: str) -> LibraryLoan:
        loan = db.query(LibraryLoan).filter(LibraryLoan.id == loan_id).first()
        if not loan:
            raise ValueError("Loan record not found")

        now = datetime.now(timezone.utc)
        loan.return_date = now

        # Calculate overdue fine if returned past due_date ($1.00 / day)
        if loan.due_date:
            due = loan.due_date
            if due.tzinfo is None:
                due = due.replace(tzinfo=timezone.utc)
            if now > due:
                overdue_days = max(1, (now.date() - due.date()).days)
                loan.fine_amount = round(float(overdue_days * 1.0), 2)

        loan.status = "Returned"
        if loan.book:
            loan.book.available_copies = min(
                loan.book.total_copies or 1,
                (loan.book.available_copies or 0) + 1
            )
        db.commit()
        db.refresh(loan)
        return loan

    @staticmethod
    def renew_loan(db: Session, loan_id: str, extra_days: int = 14) -> LibraryLoan:
        loan = db.query(LibraryLoan).filter(LibraryLoan.id == loan_id).first()
        if not loan:
            raise ValueError("Loan record not found")

        current_due = loan.due_date or datetime.now(timezone.utc)
        if current_due.tzinfo is None:
            current_due = current_due.replace(tzinfo=timezone.utc)

        new_due = current_due + timedelta(days=extra_days)
        loan.due_date = new_due
        loan.status = "Borrowed"
        db.commit()
        db.refresh(loan)
        return loan

    @staticmethod
    def collect_fine(db: Session, loan_id: str, amount_paid: Optional[float] = None, waive: bool = False) -> LibraryLoan:
        loan = db.query(LibraryLoan).filter(LibraryLoan.id == loan_id).first()
        if not loan:
            raise ValueError("Loan record not found")

        if waive:
            loan.fine_amount = 0.0
        elif amount_paid is not None:
            loan.fine_amount = max(0.0, (loan.fine_amount or 0.0) - float(amount_paid))
        else:
            loan.fine_amount = 0.0

        db.commit()
        db.refresh(loan)
        return loan

library_service = LibraryService()

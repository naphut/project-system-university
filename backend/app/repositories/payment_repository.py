from typing import Optional, List
from sqlalchemy.orm import Session
from app.models.payment import Payment
from app.models.invoice import Invoice

class PaymentRepository:
    @staticmethod
    def get_invoices_by_student(db: Session, student_id: str) -> List[Invoice]:
        return db.query(Invoice).filter(Invoice.student_id == student_id).order_by(Invoice.due_date.desc()).all()

    @staticmethod
    def get_invoice_by_id(db: Session, invoice_id: str) -> Optional[Invoice]:
        return db.query(Invoice).filter(Invoice.id == invoice_id).first()

    @staticmethod
    def get_payments_by_student(db: Session, student_id: str) -> List[Payment]:
        return db.query(Payment).filter(Payment.student_id == student_id).order_by(Payment.paid_at.desc()).all()

    @staticmethod
    def create_payment(db: Session, payment: Payment) -> Payment:
        db.add(payment)
        db.commit()
        db.refresh(payment)
        return payment

    @staticmethod
    def update_invoice(db: Session, invoice: Invoice) -> Invoice:
        db.commit()
        db.refresh(invoice)
        return invoice

payment_repo = PaymentRepository()

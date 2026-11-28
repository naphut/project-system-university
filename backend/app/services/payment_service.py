import uuid
from typing import List, Dict, Any, Optional
from datetime import datetime, timezone
from sqlalchemy.orm import Session
from app.repositories.payment_repository import payment_repo
from app.models.payment import Payment
from app.models.invoice import Invoice
from app.services.payment_provider import PaymentProvider, MockPaymentProvider
from app.services.base_service import BaseService

class PaymentService(BaseService):
    default_provider: PaymentProvider = MockPaymentProvider()

    def __init__(self, provider: Optional[PaymentProvider] = None):
        self.provider = provider or self.default_provider

    @staticmethod
    def process_payment(
        db: Session,
        student_id: str,
        amount: float,
        payment_method: str = "Credit Card",
        invoice_id: Optional[str] = None,
        reference_note: Optional[str] = None,
        provider: Optional[PaymentProvider] = None
    ) -> Payment:
        if amount <= 0:
            raise ValueError("Payment amount must be greater than zero.")

        invoice = None
        if invoice_id:
            invoice = db.query(Invoice).filter(Invoice.id == invoice_id).first()
            if not invoice:
                raise ValueError(f"Invoice '{invoice_id}' does not exist.")

            remaining_balance = round(float(invoice.total_amount) - float(invoice.paid_amount or 0.0), 2)
            if round(amount, 2) > remaining_balance:
                raise ValueError(
                    f"Payment amount (${amount:.2f}) exceeds outstanding invoice balance (${remaining_balance:.2f})."
                )

        # Execute charge through provider
        active_provider = provider or MockPaymentProvider()
        charge_result = active_provider.process_charge(
            amount=amount,
            currency="USD",
            description=f"Tuition payment for student {student_id}",
            metadata={"student_id": student_id, "invoice_id": invoice_id}
        )

        if not charge_result.success:
            raise ValueError(f"Payment processing failed: {charge_result.message}")

        tx_id = charge_result.transaction_id or f"TXN-{uuid.uuid4().hex[:10].upper()}"

        payment = Payment(
            id=str(uuid.uuid4()),
            student_id=student_id,
            invoice_id=invoice_id,
            transaction_id=tx_id,
            payment_method=payment_method,
            amount=amount,
            currency="USD",
            status="Completed",
            receipt_url=f"/receipts/{tx_id}.pdf",
            paid_at=datetime.now(timezone.utc)
        )
        db.add(payment)

        if invoice:
            invoice.paid_amount = round(float(invoice.paid_amount or 0.0) + amount, 2)
            if invoice.paid_amount >= invoice.total_amount:
                invoice.status = "Paid"
            else:
                invoice.status = "Partial"
            db.flush()

        db.flush()
        return payment

payment_service = PaymentService()

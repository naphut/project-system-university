import uuid
import random
from typing import List, Optional, Dict, Any
from datetime import date, datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, Header, status
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.core.security import decode_access_token
from app.core.dependencies import get_current_user, require_roles, validate_student_access, validate_parent_child_access, get_optional_user
from app.models.user import User
from app.models.student import Student
from app.models.invoice import Invoice, InvoiceItem
from app.models.payment import Payment
from app.models.fee import Fee, FeeStructure
from app.models.scholarship import Scholarship
from app.models.notification import Notification
from app.models.graduation import Graduation
from app.schemas.finance import (
    InvoiceResponse,
    InvoiceCreate,
    InvoiceUpdate,
    InvoiceItemResponse,
    PaymentRecordCreate,
    PaymentResponse,
    FeeStructureResponse,
    FeeStructureCreate,
    FeeStructureUpdate,
    FinanceStatsResponse,
    BursarReceiptResponse
)
from app.schemas.payment import PaymentCreate
from app.services.payment_service import payment_service
from app.utils.response import success_response

router = APIRouter(prefix="/finance", tags=["Finance & Tuition"])

def format_invoice(inv: Invoice) -> dict:
    stu = inv.student
    student_name = stu.name if stu else "Student"
    student_code = stu.student_id if stu else (inv.student_id or "")
    program_name = getattr(stu, "major", None) or (stu.program.name if stu and stu.program else "B.Sc. in Computer Science")

    tot = float(inv.total_amount or 0.0)
    pd = float(inv.paid_amount or 0.0)
    bal = max(0.0, round(tot - pd, 2))

    due_str = str(inv.due_date) if inv.due_date else "2026-02-15"
    issue_str = str(inv.issue_date) if inv.issue_date else "2026-01-10"

    items_data = [
        {
            "id": it.id,
            "description": it.description,
            "amount": float(it.amount or 0.0),
            "fee_id": it.fee_id
        }
        for it in (inv.items or [])
    ]

    return {
        "id": inv.id,
        "student_id": inv.student_id,
        "studentId": student_code or inv.student_id,
        "student_name": student_name,
        "studentName": student_name,
        "student_code": student_code,
        "studentCode": student_code,
        "program": program_name,
        "invoice_number": inv.invoice_number,
        "invoiceNumber": inv.invoice_number,
        "title": inv.title or "Tuition & Instructional Fees",
        "term": inv.term or "Spring 2026",
        "total_amount": tot,
        "totalAmount": tot,
        "paid_amount": pd,
        "paidAmount": pd,
        "balance": bal,
        "due_date": due_str,
        "dueDate": due_str,
        "issue_date": issue_str,
        "issueDate": issue_str,
        "status": inv.status or "Pending",
        "payment_method": inv.payment_method or "Direct Bank Wire",
        "paymentMethod": inv.payment_method or "Direct Bank Wire",
        "remarks": inv.remarks or "",
        "items": items_data,
        "created_at": inv.created_at.isoformat() if inv.created_at else None
    }

def format_payment(p: Payment) -> dict:
    paid_str = p.paid_at.strftime("%Y-%m-%d %H:%M") if p.paid_at else "2026-02-15 10:00"
    return {
        "id": p.id,
        "student_id": p.student_id,
        "studentId": p.student.student_id if p.student else p.student_id,
        "invoice_id": p.invoice_id,
        "invoiceId": p.invoice_id,
        "transaction_id": p.transaction_id,
        "transactionId": p.transaction_id,
        "payment_method": p.payment_method,
        "paymentMethod": p.payment_method,
        "amount": float(p.amount or 0.0),
        "currency": p.currency or "USD",
        "status": p.status or "Completed",
        "receipt_url": p.receipt_url,
        "receiptUrl": p.receipt_url,
        "paid_at": paid_str,
        "paidAt": paid_str,
        "created_at": p.created_at.isoformat() if p.created_at else None
    }

def format_fee_structure(fs: FeeStructure) -> dict:
    return {
        "id": fs.id,
        "program_name": fs.program_name,
        "programName": fs.program_name,
        "credit_hour_fee": float(fs.credit_hour_fee or 0.0),
        "creditHourFee": float(fs.credit_hour_fee or 0.0),
        "lab_fee_per_term": float(fs.lab_fee_per_term or 0.0),
        "labFeePerTerm": float(fs.lab_fee_per_term or 0.0),
        "library_fee": float(fs.library_fee or 0.0),
        "libraryFee": float(fs.library_fee or 0.0),
        "activities_fee": float(fs.activities_fee or 0.0),
        "activitiesFee": float(fs.activities_fee or 0.0),
        "total_per_term": float(fs.total_per_term or 0.0),
        "totalPerTerm": float(fs.total_per_term or 0.0)
    }

def resolve_student_for_user(
    current_user: User,
    student_id: Optional[str] = None,
    db: Session = None
) -> Student:
    user_role = (current_user.role.name if current_user.role else "").lower()
    user_role_id = (current_user.role_id or "").upper()

    if user_role_id == "ROL-07" or "student" in user_role:
        if not current_user.student_profile:
            raise HTTPException(status_code=404, detail="Student profile not found for account")
        if student_id and student_id != current_user.student_profile.id and student_id != current_user.student_profile.student_id:
            raise HTTPException(status_code=403, detail="Forbidden: You can only view your own financial records")
        return current_user.student_profile

    if user_role_id == "ROL-08" or "parent" in user_role or "guardian" in user_role:
        if not current_user.parent_profile:
            raise HTTPException(status_code=404, detail="Parent profile not found")
        if student_id:
            return validate_parent_child_access(student_id, current_user, db)
        elif current_user.parent_profile.students:
            return current_user.parent_profile.students[0]
        else:
            raise HTTPException(status_code=404, detail="No linked children found for guardian")

    if student_id:
        stu = db.query(Student).filter((Student.id == student_id) | (Student.student_id == student_id)).first()
        if stu:
            return stu

    raise HTTPException(status_code=400, detail="Student identifier is required")

# Student-Specific Endpoints for Student & Parent Portals
@router.get("/my-invoices", response_model=List[InvoiceResponse])
def get_my_invoices(
    student_id: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    student = resolve_student_for_user(current_user=current_user, student_id=student_id, db=db)
    invoices = db.query(Invoice).filter(Invoice.student_id == student.id).order_by(Invoice.created_at.desc()).all()
    return [format_invoice(inv) for inv in invoices]

@router.get("/my-payments", response_model=List[PaymentResponse])
def get_my_payments(
    student_id: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    student = resolve_student_for_user(current_user=current_user, student_id=student_id, db=db)
    payments = db.query(Payment).filter(Payment.student_id == student.id).order_by(Payment.paid_at.desc()).all()
    return [format_payment(p) for p in payments]

@router.get("/my-summary")
def get_my_finance_summary(
    student_id: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    student = resolve_student_for_user(current_user=current_user, student_id=student_id, db=db)
    invoices = db.query(Invoice).filter(Invoice.student_id == student.id).order_by(Invoice.created_at.desc()).all()
    payments = db.query(Payment).filter(Payment.student_id == student.id).order_by(Payment.paid_at.desc()).all()

    formatted_inv = [format_invoice(inv) for inv in invoices]
    formatted_pay = [format_payment(p) for p in payments]

    total_invoiced = sum(i["totalAmount"] for i in formatted_inv)
    total_paid = sum(p["amount"] for p in formatted_pay)
    current_balance = sum(i["balance"] for i in formatted_inv)
    gross_subtotal = sum(float(getattr(inv, "subtotal", None) or inv.total_amount or 0.0) for inv in invoices)
    scholarship_waiver = sum(float(getattr(inv, "scholarship_amount", None) or getattr(inv, "discount_amount", None) or 0.0) for inv in invoices)

    # Program fee structure (match student's program first)
    fs = None
    if student.program_id:
        fs = db.query(FeeStructure).filter(FeeStructure.program_id == student.program_id).first()
    if not fs:
        fs = db.query(FeeStructure).first()
    formatted_fs = format_fee_structure(fs) if fs else None

    # Scholarship (only attach when student actually has scholarship coverage > 0)
    sch = db.query(Scholarship).first() if scholarship_waiver > 0 else None
    formatted_sch = (
        {
            "id": sch.id,
            "name": sch.name,
            "code": sch.code,
            "sponsor": sch.sponsor,
            "coverage_percentage": sch.coverage_percentage,
            "criteria": sch.criteria,
            "status": "Active & Renewable",
            "annual_benefit": round(scholarship_waiver * 2, 2),
            "term_benefit": round(scholarship_waiver, 2)
        }
        if sch
        else None
    )

    lab_fees_val = float(getattr(fs, "lab_fees", 0.0) or 0.0) if fs else 0.0

    return {
        "student_id": student.id,
        "student_code": student.student_id,
        "student_name": f"{student.first_name} {student.last_name}",
        "current_balance": round(current_balance, 2),
        "currentBalance": round(current_balance, 2),
        "total_invoiced": round(total_invoiced, 2),
        "totalInvoiced": round(total_invoiced, 2),
        "total_paid": round(total_paid, 2),
        "totalPaid": round(total_paid, 2),
        "term_tuition_total": round(gross_subtotal if gross_subtotal > 0 else total_invoiced, 2),
        "termTuitionTotal": round(gross_subtotal if gross_subtotal > 0 else total_invoiced, 2),
        "scholarship_waiver": round(scholarship_waiver, 2),
        "scholarshipWaiver": round(scholarship_waiver, 2),
        "lab_fees": round(lab_fees_val, 2),
        "labFees": round(lab_fees_val, 2),
        "net_amount_due": round(current_balance, 2),
        "netAmountDue": round(current_balance, 2),
        "net_amount_paid": round(total_paid, 2),
        "netAmountPaid": round(total_paid, 2),
        "bursar_clearance_status": "Cleared (Zero Holds)" if current_balance <= 0 else f"Payment Due (${current_balance:,.2f})",
        "bursarClearanceStatus": "Cleared (Zero Holds)" if current_balance <= 0 else f"Payment Due (${current_balance:,.2f})",
        "invoices": formatted_inv,
        "payments": formatted_pay,
        "fee_structure": formatted_fs,
        "feeStructure": formatted_fs,
        "scholarship": formatted_sch
    }

# 1. List Invoices
@router.get("/invoices", response_model=List[InvoiceResponse])
@router.get("/invoices/", response_model=List[InvoiceResponse])
def get_invoices(
    search: Optional[str] = None,
    status: Optional[str] = None,
    term: Optional[str] = None,
    student_id: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    role_id = (current_user.role_id or "").upper()
    role_name = (current_user.role.name if current_user.role else "").lower()

    q = db.query(Invoice)

    if role_id == "ROL-07" or "student" in role_name:
        if not current_user.student_profile:
            return []
        q = q.filter(Invoice.student_id == current_user.student_profile.id)
    elif role_id == "ROL-08" or "parent" in role_name or "guardian" in role_name:
        if not current_user.parent_profile:
            return []
        child_ids = [s.id for s in current_user.parent_profile.students]
        if student_id:
            validate_parent_child_access(student_id, current_user, db)
            q = q.filter((Invoice.student_id == student_id) | (Invoice.student.has(Student.student_id == student_id)))
        else:
            q = q.filter(Invoice.student_id.in_(child_ids))
    else:
        if student_id:
            q = q.filter((Invoice.student_id == student_id) | (Invoice.student.has(Student.student_id == student_id)))

    if status and status != "All":
        q = q.filter(Invoice.status.ilike(f"%{status}%"))
    if term and term != "All":
        q = q.filter(Invoice.term == term)

    invoices = q.order_by(Invoice.created_at.desc()).all()
    results = [format_invoice(inv) for inv in invoices]

    if search:
        s = search.lower()
        results = [
            r for r in results
            if s in r["studentName"].lower()
            or s in r["studentCode"].lower()
            or s in r["invoiceNumber"].lower()
            or s in r["id"].lower()
            or s in r["term"].lower()
            or s in r["program"].lower()
            or s in r["status"].lower()
        ]
    return results

# 2. Stats Summary
@router.get("/stats/summary", response_model=FinanceStatsResponse)
def get_finance_stats(
    current_user: User = Depends(require_roles("ROL-01", "ROL-02", "ROL-05")),
    db: Session = Depends(get_db)
):
    invoices = db.query(Invoice).all()
    total_invoiced = sum(float(i.total_amount or 0.0) for i in invoices)
    total_collected = sum(float(i.paid_amount or 0.0) for i in invoices)
    total_outstanding = sum(i.balance for i in invoices)

    invoices_count = len(invoices)
    paid_count = sum(1 for i in invoices if (i.status or "").lower() == "paid" or i.balance <= 0)
    partial_count = sum(1 for i in invoices if (i.status or "").lower() == "partial")
    pending_count = sum(1 for i in invoices if (i.status or "").lower() == "pending")
    overdue_count = sum(1 for i in invoices if (i.status or "").lower() == "overdue")

    rate = f"{round((total_collected / total_invoiced) * 100, 1)}%" if total_invoiced > 0 else "0.0%"

    scholarships = db.query(Scholarship).filter(Scholarship.is_active == True).all()
    active_budget = sum(s.annualBudget for s in scholarships) or 1450000.0

    return {
        "total_invoiced": total_invoiced,
        "totalInvoiced": total_invoiced,
        "total_collected": total_collected,
        "totalCollected": total_collected,
        "collectedRevenue": total_collected,
        "total_outstanding": total_outstanding,
        "totalOutstanding": total_outstanding,
        "outstandingBalance": total_outstanding,
        "collection_rate": rate,
        "collectionRate": rate,

        "invoices_count": invoices_count,
        "invoicesCount": invoices_count,
        "paid_count": paid_count,
        "paidCount": paid_count,
        "partial_count": partial_count,
        "partialCount": partial_count,
        "pending_count": pending_count,
        "pendingCount": pending_count,
        "overdue_count": overdue_count,
        "overdueCount": overdue_count,
        "active_scholarships_budget": active_budget,
        "activeScholarshipsBudget": active_budget
    }

# 3. Get Single Invoice
@router.get("/invoices/{id}", response_model=InvoiceResponse)
def get_invoice_by_id(
    id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    inv = db.query(Invoice).filter((Invoice.id == id) | (Invoice.invoice_number == id)).first()
    if not inv:
        raise HTTPException(status_code=404, detail="Tuition invoice record not found")

    role_id = (current_user.role_id or "").upper()
    role_name = (current_user.role.name if current_user.role else "").lower()

    if role_id == "ROL-07" or "student" in role_name:
        if not current_user.student_profile or inv.student_id != current_user.student_profile.id:
            raise HTTPException(status_code=403, detail="Forbidden: You cannot view another student's invoice")
    elif role_id == "ROL-08" or "parent" in role_name or "guardian" in role_name:
        validate_parent_child_access(inv.student_id, current_user, db)

    return format_invoice(inv)

# 4. Create Invoice
@router.post("/invoices", response_model=InvoiceResponse, status_code=status.HTTP_201_CREATED)
@router.post("/invoices/", response_model=InvoiceResponse, status_code=status.HTTP_201_CREATED)
def create_invoice(
    payload: InvoiceCreate,
    current_user: User = Depends(require_roles("ROL-01", "ROL-02", "ROL-05")),
    db: Session = Depends(get_db)
):
    data = payload.model_dump(exclude_unset=True)
    sid = data.get("student_id") or data.get("studentId")

    stu = None
    if sid:
        stu = db.query(Student).filter((Student.id == sid) | (Student.student_id == sid)).first()
    if not stu and data.get("studentName"):
        stu = db.query(Student).filter(Student.name.ilike(f"%{data['studentName']}%")).first()
    if not stu:
        stu = db.query(Student).first()
    if not stu:
        raise HTTPException(status_code=400, detail="No enrolled student found to attach invoice to")

    inv_num = f"INV-2026-{random.randint(1000, 9999)}"
    while db.query(Invoice).filter(Invoice.invoice_number == inv_num).first():
        inv_num = f"INV-2026-{random.randint(1000, 9999)}"

    total_amt = float(data.get("total_amount") or data.get("totalAmount") or 7220.0)
    paid_amt = float(data.get("paid_amount") or data.get("paidAmount") or 0.0)

    due_val = data.get("due_date") or data.get("dueDate")
    if isinstance(due_val, str):
        try:
            parsed_due = datetime.strptime(due_val, "%Y-%m-%d").date()
        except Exception:
            parsed_due = date.today()
    elif isinstance(due_val, date):
        parsed_due = due_val
    else:
        parsed_due = date.today()

    new_status = "Paid" if paid_amt >= total_amt and total_amt > 0 else ("Partial" if paid_amt > 0 else "Pending")

    inv = Invoice(
        student_id=stu.id,
        invoice_number=inv_num,
        title=data.get("title") or f"{data.get('term', 'Spring 2026')} Tuition & Instructional Fees",
        term=data.get("term") or "Spring 2026",
        total_amount=total_amt,
        paid_amount=paid_amt,
        due_date=parsed_due,
        issue_date=date.today(),
        status=new_status,
        payment_method=data.get("payment_method") or data.get("paymentMethod") or "Direct Bank Wire",
        remarks=data.get("remarks") or "",
        created_at=datetime.now(timezone.utc)
    )
    db.add(inv)
    db.commit()
    db.refresh(inv)

    # Attach line items
    if payload.items and len(payload.items) > 0:
        for it in payload.items:
            item_rec = InvoiceItem(
                invoice_id=inv.id,
                description=it.description,
                amount=float(it.amount or 0.0),
                fee_id=it.fee_id
            )
            db.add(item_rec)
        db.commit()
        db.refresh(inv)
    else:
        default_item = InvoiceItem(
            invoice_id=inv.id,
            description=f"Instructional Tuition & Lab Credits ({inv.term})",
            amount=total_amt
        )
        db.add(default_item)
        db.commit()
        db.refresh(inv)

    return format_invoice(inv)

# 5. Update Invoice
@router.put("/invoices/{id}")
def update_invoice(
    id: str,
    payload: InvoiceUpdate,
    current_user: User = Depends(require_roles("ROL-01", "ROL-02", "ROL-05")),
    db: Session = Depends(get_db)
):
    inv = db.query(Invoice).filter((Invoice.id == id) | (Invoice.invoice_number == id)).first()
    if not inv:
        raise HTTPException(status_code=404, detail="Tuition invoice record not found")

    data = payload.model_dump(exclude_unset=True)

    if "term" in data and data["term"]:
        inv.term = data["term"]

    if "total_amount" in data and data["total_amount"] is not None:
        inv.total_amount = float(data["total_amount"])
    elif "totalAmount" in data and data["totalAmount"] is not None:
        inv.total_amount = float(data["totalAmount"])

    if "paid_amount" in data and data["paid_amount"] is not None:
        inv.paid_amount = float(data["paid_amount"])
    elif "paidAmount" in data and data["paidAmount"] is not None:
        inv.paid_amount = float(data["paidAmount"])

    due_val = data.get("due_date") or data.get("dueDate")
    if due_val:
        if isinstance(due_val, str):
            try:
                inv.due_date = datetime.strptime(due_val, "%Y-%m-%d").date()
            except Exception:
                pass
        elif isinstance(due_val, date):
            inv.due_date = due_val

    if "payment_method" in data and data["payment_method"]:
        inv.payment_method = data["payment_method"]
    elif "paymentMethod" in data and data["paymentMethod"]:
        inv.payment_method = data["paymentMethod"]

    if "remarks" in data and data["remarks"] is not None:
        inv.remarks = data["remarks"]

    if "status" in data and data["status"]:
        inv.status = data["status"]
    else:
        if inv.paid_amount >= inv.total_amount and inv.total_amount > 0:
            inv.status = "Paid"
        elif inv.paid_amount > 0:
            inv.status = "Partial"

    db.commit()
    db.refresh(inv)
    return success_response(data=format_invoice(inv), message="Invoice updated successfully")

# 6. Delete Invoice
@router.delete("/invoices/{id}")
def delete_invoice(
    id: str,
    current_user: User = Depends(require_roles("ROL-01", "ROL-02", "ROL-05")),
    db: Session = Depends(get_db)
):
    inv = db.query(Invoice).filter((Invoice.id == id) | (Invoice.invoice_number == id)).first()
    if not inv:
        raise HTTPException(status_code=404, detail="Tuition invoice record not found")

    db.delete(inv)
    db.commit()
    return {"success": True, "message": f"Invoice {id} deleted successfully."}

# 7. Record Payment on Specific Invoice
@router.post("/invoices/{id}/pay")
def pay_specific_invoice(
    id: str,
    payload: PaymentRecordCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    inv = db.query(Invoice).filter((Invoice.id == id) | (Invoice.invoice_number == id)).first()
    if not inv:
        raise HTTPException(status_code=404, detail="Tuition invoice record not found")

    role_id = (current_user.role_id or "").upper()
    role_name = (current_user.role.name if current_user.role else "").lower()

    if role_id == "ROL-07" or "student" in role_name:
        if not current_user.student_profile or inv.student_id != current_user.student_profile.id:
            raise HTTPException(status_code=403, detail="Forbidden: You cannot pay another student's invoice")
    elif role_id == "ROL-08" or "parent" in role_name or "guardian" in role_name:
        validate_parent_child_access(inv.student_id, current_user, db)
    elif role_id not in ("ROL-01", "ROL-02", "ROL-03", "ROL-04", "ROL-05"):
        raise HTTPException(status_code=403, detail="Forbidden: Unauthorized to record payments")

    amt = float(payload.amount or 0.0)
    method = payload.paymentMethod or payload.payment_method or "Direct Bank Wire"

    try:
        payment = payment_service.process_payment(
            db=db,
            student_id=inv.student_id,
            amount=amt,
            payment_method=method,
            invoice_id=inv.id
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    # Automatic Graduation Financial Clearance update if student has zero unpaid invoices
    if inv.status == "Paid":
        unpaid = db.query(Invoice).filter(
            Invoice.student_id == inv.student_id,
            Invoice.status != "Paid",
            Invoice.id != inv.id
        ).first()
        if not unpaid:
            grad = db.query(Graduation).filter(Graduation.student_id == inv.student_id).first()
            if grad:
                grad.finance_clearance = True

    db.commit()
    db.refresh(inv)
    db.refresh(payment)

    return success_response(
        data={
            "invoice": format_invoice(inv),
            "payment": format_payment(payment)
        },
        message=f"Payment of ${amt:,.2f} posted successfully."
    )

# 8. Universal /pay endpoint (Backwards compatible with student & parent portals)
@router.post("/pay", response_model=PaymentResponse)
def process_payment(
    payload: PaymentCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    role_id = (current_user.role_id or "").upper()
    role_name = (current_user.role.name if current_user.role else "").lower()

    target_student_id = None
    inv = None
    if payload.invoice_id:
        inv = db.query(Invoice).filter((Invoice.id == payload.invoice_id) | (Invoice.invoice_number == payload.invoice_id)).first()
        if not inv:
            raise HTTPException(status_code=404, detail="Invoice not found")
        target_student_id = inv.student_id

    if role_id == "ROL-07" or "student" in role_name:
        if not current_user.student_profile:
            raise HTTPException(status_code=404, detail="Student profile not found")
        if target_student_id and target_student_id != current_user.student_profile.id:
            raise HTTPException(status_code=403, detail="Forbidden: You cannot pay for another student")
        target_student_id = current_user.student_profile.id
    elif role_id == "ROL-08" or "parent" in role_name or "guardian" in role_name:
        if not current_user.parent_profile:
            raise HTTPException(status_code=404, detail="Parent profile not found")
        if target_student_id:
            validate_parent_child_access(target_student_id, current_user, db)
        elif payload.student_id:
            stu = validate_parent_child_access(payload.student_id, current_user, db)
            target_student_id = stu.id
        elif current_user.parent_profile.students:
            target_student_id = current_user.parent_profile.students[0].id
        else:
            raise HTTPException(status_code=400, detail="No student associated with payment")
    else:
        # Admin or finance officer
        if not target_student_id:
            target_student_id = payload.student_id

    if not target_student_id:
        raise HTTPException(status_code=400, detail="Student identifier is required for payment")

    try:
        payment = payment_service.process_payment(
            db=db,
            student_id=target_student_id,
            amount=payload.amount,
            payment_method=payload.payment_method,
            invoice_id=inv.id if inv else payload.invoice_id
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    db.commit()
    db.refresh(payment)
    return format_payment(payment)

# 9. List Payments
@router.get("/payments", response_model=List[PaymentResponse])
def get_payment_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    role_id = (current_user.role_id or "").upper()
    role_name = (current_user.role.name if current_user.role else "").lower()

    q = db.query(Payment)
    if role_id == "ROL-07" or "student" in role_name:
        if not current_user.student_profile:
            return []
        q = q.filter(Payment.student_id == current_user.student_profile.id)
    elif role_id == "ROL-08" or "parent" in role_name or "guardian" in role_name:
        if not current_user.parent_profile:
            return []
        child_ids = [s.id for s in current_user.parent_profile.students]
        q = q.filter(Payment.student_id.in_(child_ids))

    payments = q.order_by(Payment.paid_at.desc()).all()
    return [format_payment(p) for p in payments]

# 10. Official Bursar Receipt
@router.get("/receipt/{id}", response_model=BursarReceiptResponse)
def get_bursar_receipt(
    id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    inv = db.query(Invoice).filter((Invoice.id == id) | (Invoice.invoice_number == id)).first()
    if not inv:
        raise HTTPException(status_code=404, detail="Invoice record not found for receipt")

    role_id = (current_user.role_id or "").upper()
    role_name = (current_user.role.name if current_user.role else "").lower()

    if role_id == "ROL-07" or "student" in role_name:
        if not current_user.student_profile or inv.student_id != current_user.student_profile.id:
            raise HTTPException(status_code=403, detail="Forbidden: You cannot view another student's receipt")
    elif role_id == "ROL-08" or "parent" in role_name or "guardian" in role_name:
        validate_parent_child_access(inv.student_id, current_user, db)

    formatted = format_invoice(inv)
    receipt_no = f"RCP-{inv.invoice_number}"
    settled_date = datetime.now().strftime("%B %d, %Y")

    return BursarReceiptResponse(
        receipt_no=receipt_no,
        receiptNo=receipt_no,
        invoice_id=inv.id,
        invoiceId=inv.id,
        student_name=formatted["studentName"],
        studentName=formatted["studentName"],
        student_id=formatted["studentCode"] or formatted["studentId"],
        studentId=formatted["studentCode"] or formatted["studentId"],
        program=formatted["program"],
        term=formatted["term"],
        payment_method=formatted["paymentMethod"],
        paymentMethod=formatted["paymentMethod"],
        total_amount=formatted["totalAmount"],
        totalAmount=formatted["totalAmount"],
        paid_amount=formatted["paidAmount"],
        paidAmount=formatted["paidAmount"],
        balance=formatted["balance"],
        issue_date=formatted["issueDate"],
        issueDate=formatted["issueDate"],
        settled_date=settled_date,
        settledDate=settled_date,
        bursar_name="David Vance-Cooper",
        bursarName="David Vance-Cooper",
        university_name="Apex Global University",
        universityName="Apex Global University",
        status=formatted["status"]
    )

# 11. Send Payment Reminder
@router.post("/invoices/{id}/remind")
def send_payment_reminder(
    id: str,
    current_user: User = Depends(require_roles("ROL-01", "ROL-02", "ROL-05")),
    db: Session = Depends(get_db)
):
    inv = db.query(Invoice).filter((Invoice.id == id) | (Invoice.invoice_number == id)).first()
    if not inv:
        raise HTTPException(status_code=404, detail="Invoice record not found")

    stu = inv.student
    if stu and stu.user_id:
        notif = Notification(
            user_id=stu.user_id,
            title="Bursar Tuition Payment Reminder",
            message=f"Reminder: Invoice {inv.invoice_number} for {inv.term} has an outstanding balance of ${inv.balance:,.2f} due on {inv.due_date}.",
            type="finance",
            created_at=datetime.now(timezone.utc)
        )
        db.add(notif)
        db.commit()

    return success_response(
        data={"invoiceId": inv.id, "balance": inv.balance},
        message=f"Payment reminder notification dispatched to {inv.student_name}."
    )

# 12. Fee Structures Endpoints
@router.get("/fee-structures", response_model=List[FeeStructureResponse])
def get_fee_structures(db: Session = Depends(get_db)):
    structures = db.query(FeeStructure).all()
    return [format_fee_structure(fs) for fs in structures]

@router.post("/fee-structures", response_model=FeeStructureResponse, status_code=status.HTTP_201_CREATED)
def create_fee_structure(
    payload: FeeStructureCreate,
    current_user: User = Depends(require_roles("ROL-01", "ROL-02", "ROL-05")),
    db: Session = Depends(get_db)
):
    data = payload.model_dump(exclude_unset=True)
    p_name = data.get("program_name") or data.get("programName") or "Degree Program"
    cr_fee = float(data.get("credit_hour_fee") or data.get("creditHourFee") or 450.0)
    lab_fee = float(data.get("lab_fee_per_term") or data.get("labFeePerTerm") or 350.0)
    lib_fee = float(data.get("library_fee") or data.get("libraryFee") or 150.0)
    act_fee = float(data.get("activities_fee") or data.get("activitiesFee") or 120.0)
    tot = float(data.get("total_per_term") or data.get("totalPerTerm") or (cr_fee * 15 + lab_fee + lib_fee + act_fee))

    fs = FeeStructure(
        id=f"FEE-{random.randint(10, 99)}",
        program_name=p_name,
        credit_hour_fee=cr_fee,
        lab_fee_per_term=lab_fee,
        library_fee=lib_fee,
        activities_fee=act_fee,
        total_per_term=tot,
        created_at=datetime.now(timezone.utc)
    )
    db.add(fs)
    db.commit()
    db.refresh(fs)
    return format_fee_structure(fs)

@router.put("/fee-structures/{id}", response_model=FeeStructureResponse)
def update_fee_structure(
    id: str,
    payload: FeeStructureUpdate,
    current_user: User = Depends(require_roles("ROL-01", "ROL-02", "ROL-05")),
    db: Session = Depends(get_db)
):
    fs = db.query(FeeStructure).filter(FeeStructure.id == id).first()
    if not fs:
        raise HTTPException(status_code=404, detail="Fee structure schedule not found")

    data = payload.model_dump(exclude_unset=True)
    if "program_name" in data and data["program_name"]:
        fs.program_name = data["program_name"]
    elif "programName" in data and data["programName"]:
        fs.program_name = data["programName"]

    if "credit_hour_fee" in data and data["credit_hour_fee"] is not None:
        fs.credit_hour_fee = float(data["credit_hour_fee"])
    elif "creditHourFee" in data and data["creditHourFee"] is not None:
        fs.credit_hour_fee = float(data["creditHourFee"])

    if "lab_fee_per_term" in data and data["lab_fee_per_term"] is not None:
        fs.lab_fee_per_term = float(data["lab_fee_per_term"])
    elif "labFeePerTerm" in data and data["labFeePerTerm"] is not None:
        fs.lab_fee_per_term = float(data["labFeePerTerm"])

    if "library_fee" in data and data["library_fee"] is not None:
        fs.library_fee = float(data["library_fee"])
    elif "libraryFee" in data and data["libraryFee"] is not None:
        fs.library_fee = float(data["libraryFee"])

    if "activities_fee" in data and data["activities_fee"] is not None:
        fs.activities_fee = float(data["activities_fee"])
    elif "activitiesFee" in data and data["activitiesFee"] is not None:
        fs.activities_fee = float(data["activitiesFee"])

    if "total_per_term" in data and data["total_per_term"] is not None:
        fs.total_per_term = float(data["total_per_term"])
    elif "totalPerTerm" in data and data["totalPerTerm"] is not None:
        fs.total_per_term = float(data["totalPerTerm"])

    db.commit()
    db.refresh(fs)
    return format_fee_structure(fs)

@router.delete("/fee-structures/{id}")
def delete_fee_structure(
    id: str,
    current_user: User = Depends(require_roles("ROL-01", "ROL-02", "ROL-05")),
    db: Session = Depends(get_db)
):
    fs = db.query(FeeStructure).filter(FeeStructure.id == id).first()
    if not fs:
        raise HTTPException(status_code=404, detail="Fee structure schedule not found")

    db.delete(fs)
    db.commit()
    return {"success": True, "message": f"Fee structure {id} deleted successfully."}

# 13. Scholarships listing under Finance
@router.get("/scholarships")
def get_finance_scholarships(db: Session = Depends(get_db)):
    scholarships = db.query(Scholarship).filter(Scholarship.is_active == True).all()
    return [
        {
            "id": s.id,
            "name": s.name,
            "code": s.code,
            "sponsor": s.sponsor,
            "coverage_percentage": s.coverage_percentage,
            "coverage_amount": s.coverage_amount,
            "coverage": s.coverage,
            "criteria": s.criteria,
            "recipientsCount": s.recipientsCount,
            "recipients_count": s.recipientsCount,
            "annualBudget": s.annualBudget,
            "annual_budget": s.annualBudget
        }
        for s in scholarships
    ]


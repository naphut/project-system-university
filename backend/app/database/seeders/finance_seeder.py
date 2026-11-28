from datetime import date, timedelta
from sqlalchemy.orm import Session
from app.models.fee import FeeStructure
from app.models.student import Student
from app.models.invoice import Invoice, InvoiceItem
from app.models.payment import Payment
from app.models.scholarship import Scholarship, StudentScholarship

def seed_finance(db: Session):
    """Seed fee structures, scholarships, invoices, and payments idempotently."""
    # 1. Fee Structures
    structures_data = [
        ("FEE-01", "B.Sc. in Computer Science", 450.0, 350.0, 150.0, 120.0, 7220.0),
        ("FEE-02", "B.Sc. in Software Engineering", 460.0, 380.0, 150.0, 120.0, 7450.0),
        ("FEE-03", "Bachelor of Business Administration", 410.0, 150.0, 150.0, 120.0, 6570.0),
        ("FEE-04", "M.Sc. in Artificial Intelligence", 650.0, 500.0, 200.0, 150.0, 8650.0)
    ]
    for fid, pname, chf, lf, libf, actf, tot in structures_data:
        fs = db.query(FeeStructure).filter(FeeStructure.id == fid).first()
        if not fs:
            fs = FeeStructure(
                id=fid,
                program_name=pname,
                credit_hour_fee=chf,
                lab_fee_per_term=lf,
                library_fee=libf,
                activities_fee=actf,
                total_per_term=tot
            )
            db.add(fs)
    db.flush()

    # 2. Scholarships
    sch = db.query(Scholarship).filter(Scholarship.code == "PRES-HONOR-100").first()
    if not sch:
        sch = Scholarship(
            name="Presidential Academic Excellence Scholarship",
            code="PRES-HONOR-100",
            sponsor="Apex Academic Trust",
            coverage_percentage=100.0,
            criteria="CGPA >= 3.90",
            is_active=True
        )
        db.add(sch)
        db.flush()

    # 3. Invoices & Payments for active students
    students = db.query(Student).all()
    for idx, s in enumerate(students):
        inv_num = f"INV-2026-{str(idx + 1).zfill(5)}"
        inv = db.query(Invoice).filter(
            (Invoice.student_id == s.id) | (Invoice.invoice_number == inv_num)
        ).first()

        if not inv:
            inv = Invoice(
                student_id=s.id,
                invoice_number=inv_num,
                title="Spring 2026 Academic Tuition & Lab Assessment",
                fee_type="Tuition & Academic Fees",
                subtotal=7450.0,
                discount_amount=1500.0,
                scholarship_amount=1500.0,
                total_amount=5950.0,
                paid_amount=5950.0,
                due_date=date(2026, 2, 28),
                status="Paid",
                term="Spring 2026",
                issue_date=date(2026, 1, 15),
                payment_method="Direct Bank Wire",
                remarks="Full semester tuition cleared"
            )
            db.add(inv)
            db.flush()

            # Add invoice item
            item = InvoiceItem(
                invoice_id=inv.id,
                description="Software Engineering Core Instruction & Laboratory Access",
                amount=5950.0
            )
            db.add(item)

            # Add payment record
            pay = Payment(
                student_id=s.id,
                invoice_id=inv.id,
                transaction_id=f"TXN-2026-{str(idx + 1).zfill(5)}",
                payment_method="Direct Bank Wire",
                amount=5950.0,
                status="Completed"
            )
            db.add(pay)
    db.flush()

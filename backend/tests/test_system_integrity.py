import pytest
import uuid
from unittest.mock import patch
from fastapi import status
from sqlalchemy.exc import IntegrityError
from app.core.security import create_access_token
from app.models.user import User
from app.models.student import Student
from app.models.parent import Parent
from app.models.admission import Admission
from app.models.enrollment import Enrollment
from app.models.grade import Grade
from app.models.invoice import Invoice
from app.models.class_model import ClassModel
from app.services.admission_service import admission_service
from app.services.grade_service import grade_service
from app.services.gpa_service import gpa_service
from app.services.payment_service import payment_service


# ==============================================================================
# TEST 1: Student calling Admin endpoint -> 403 Forbidden
# ==============================================================================
def test_1_student_calling_admin_endpoint_forbidden(client, student_token):
    headers = {"Authorization": f"Bearer {student_token}"}

    # 1. Accessing users list
    res = client.get("/api/v1/users", headers=headers)
    assert res.status_code == status.HTTP_403_FORBIDDEN

    # 2. Accessing finance stats summary
    res = client.get("/api/v1/finance/stats/summary", headers=headers)
    assert res.status_code == status.HTTP_403_FORBIDDEN

    # 3. Creating invoice
    res = client.post("/api/v1/finance/invoices", json={
        "student_id": "BIU2026001",
        "total_amount": 850.0,
        "term": "Semester 2 (2025-2026)"
    }, headers=headers)
    assert res.status_code == status.HTTP_403_FORBIDDEN

    # 4. Enrolling applicant via admissions admin endpoint
    res = client.post("/api/v1/admissions/ADM-2026-001/enroll", json={}, headers=headers)
    assert res.status_code == status.HTTP_403_FORBIDDEN

    # 5. Accessing admin enrollments list
    res = client.get("/api/v1/enrollments/", headers=headers)
    assert res.status_code == status.HTTP_403_FORBIDDEN


# ==============================================================================
# TEST 2: Student querying another student's profile/grades -> 403 Forbidden
# ==============================================================================
def test_2_student_querying_another_student_forbidden(client, student_token, db_session):
    headers = {"Authorization": f"Bearer {student_token}"}

    # Vireak Sok (BIU2026001) should be allowed to view own data
    res_self = client.get("/api/v1/students/BIU2026001", headers=headers)
    assert res_self.status_code == status.HTTP_200_OK

    res_transcript_self = client.get("/api/v1/grades/my-transcript", headers=headers)
    assert res_transcript_self.status_code == status.HTTP_200_OK

    # Querying another student (BIU2026009) -> 403
    res_other_profile = client.get("/api/v1/students/BIU2026009", headers=headers)
    assert res_other_profile.status_code == status.HTTP_403_FORBIDDEN

    res_other_transcript = client.get("/api/v1/grades/transcript/BIU2026009", headers=headers)
    assert res_other_transcript.status_code == status.HTTP_403_FORBIDDEN

    res_other_finance = client.get("/api/v1/finance/my-invoices?student_id=BIU2026009", headers=headers)
    assert res_other_finance.status_code == status.HTTP_403_FORBIDDEN


# ==============================================================================
# TEST 3: Parent querying unrelated student's data -> 403 Forbidden
# ==============================================================================
def test_3_parent_querying_unrelated_student_forbidden(client, parent_token):
    headers = {"Authorization": f"Bearer {parent_token}"}

    # Mr. Bunna Sok (PAR-01) is linked to Vireak Sok (BIU2026001) and Nita Sok (BIU2026006)
    res_child_grades = client.get("/api/v1/parents/children/BIU2026001/grades", headers=headers)
    assert res_child_grades.status_code == status.HTTP_200_OK

    res_child_courses = client.get("/api/v1/parents/children/BIU2026006/courses", headers=headers)
    assert res_child_courses.status_code == status.HTTP_200_OK

    # Querying unrelated student Panha Meas (BIU2026009) -> 403 Forbidden
    res_unrelated_grades = client.get("/api/v1/parents/children/BIU2026009/grades", headers=headers)
    assert res_unrelated_grades.status_code == status.HTTP_403_FORBIDDEN

    res_unrelated_transcript = client.get("/api/v1/grades/transcript/BIU2026009", headers=headers)
    assert res_unrelated_transcript.status_code == status.HTTP_403_FORBIDDEN

    res_unrelated_invoices = client.get("/api/v1/parents/children/BIU2026009/invoices", headers=headers)
    assert res_unrelated_invoices.status_code == status.HTTP_403_FORBIDDEN


# ==============================================================================
# TEST 4: Teacher modifying another teacher's class attendance/grades -> 403
# ==============================================================================
def test_4_teacher_modifying_other_teacher_class_forbidden(client, teacher_token):
    headers = {"Authorization": f"Bearer {teacher_token}"}
    # Prof. Ret Naphut (TCH-01) teaches CLS-01. CLS-07 is assigned to TCH-03 (Dr. Dara Kim).
    other_class_id = "CLS-07"

    res_att = client.post("/api/v1/attendance/", json={
        "class_id": other_class_id,
        "student_id": "BIU2026001",
        "status": "Present"
    }, headers=headers)
    assert res_att.status_code == status.HTTP_403_FORBIDDEN

    res_bulk = client.post("/api/v1/attendance/bulk", json={
        "class_id": other_class_id,
        "records": [{"student_id": "BIU2026001", "status": "Present"}]
    }, headers=headers)
    assert res_bulk.status_code == status.HTTP_403_FORBIDDEN

    res_grades = client.post("/api/v1/grades/submit-to-registrar", json={
        "class_id": other_class_id,
        "signature": "Prof. Ret Naphut"
    }, headers=headers)
    assert res_grades.status_code == status.HTTP_403_FORBIDDEN


# ==============================================================================
# TEST 5: Duplicate enrollment -> 409 / constraint rejection
# ==============================================================================
def test_5_duplicate_enrollment_rejected(client, student_token, db_session):
    headers = {"Authorization": f"Bearer {student_token}"}

    # Vireak Sok is already enrolled in CLS-01
    res_dup = client.post("/api/v1/enrollments/register", json={
        "class_id": "CLS-01"
    }, headers=headers)
    assert res_dup.status_code == status.HTTP_409_CONFLICT

    vireak = db_session.query(Student).filter(Student.student_id == "BIU2026001").first()
    existing_enr = db_session.query(Enrollment).filter(
        Enrollment.student_id == vireak.id,
        Enrollment.class_id == "CLS-01"
    ).first()
    assert existing_enr is not None

    dup_enr = Enrollment(
        id=f"ENR-DUP-{uuid.uuid4().hex[:6]}",
        student_id=vireak.id,
        class_id="CLS-01",
        status="Enrolled"
    )
    db_session.add(dup_enr)
    with pytest.raises(IntegrityError):
        db_session.commit()
    db_session.rollback()


# ==============================================================================
# TEST 6: Duplicate parent account reuse during admission
# ==============================================================================
def test_6_duplicate_parent_account_reuse(db_session):
    shared_parent_email = f"shared.parent.{uuid.uuid4().hex[:6]}@family.univ.edu"

    adm1 = Admission(
        id=f"ADM-TEST-1-{uuid.uuid4().hex[:6]}",
        first_name="SiblingOne",
        last_name="TestFamily",
        email=f"sibling1.{uuid.uuid4().hex[:6]}@test.edu",
        parent_name="Parent Guardian",
        parent_email=shared_parent_email,
        parent_phone="+1-555-0199",
        status="Approved"
    )
    adm2 = Admission(
        id=f"ADM-TEST-2-{uuid.uuid4().hex[:6]}",
        first_name="SiblingTwo",
        last_name="TestFamily",
        email=f"sibling2.{uuid.uuid4().hex[:6]}@test.edu",
        parent_name="Parent Guardian",
        parent_email=shared_parent_email,
        parent_phone="+1-555-0199",
        status="Approved"
    )
    db_session.add_all([adm1, adm2])
    db_session.commit()

    # Enroll applicant 1
    res1 = admission_service.enroll_applicant_as_student(db_session, adm1.id)
    student1_id = res1["student_id"]
    parent1_id = res1["parent_user_id"]
    assert parent1_id is not None
    assert student1_id.startswith("STU-2026-")

    # Enroll applicant 2 with same parent email
    res2 = admission_service.enroll_applicant_as_student(db_session, adm2.id)
    student2_id = res2["student_id"]
    parent2_id = res2["parent_user_id"]
    assert parent2_id is not None
    assert student2_id.startswith("STU-2026-")
    assert student1_id != student2_id

    # VERIFICATION: Exactly the same parent User was reused
    assert parent1_id == parent2_id

    # Verify both students linked to the single parent profile
    parent_profile = db_session.query(Parent).filter(Parent.user_id == parent1_id).first()
    linked_ids = [s.student_id for s in parent_profile.students]
    assert student1_id in linked_ids
    assert student2_id in linked_ids


# ==============================================================================
# TEST 7: Admission enrollment rollback on failure
# ==============================================================================
def test_7_admission_enrollment_rollback_on_failure(db_session):
    test_email = f"rollback.applicant.{uuid.uuid4().hex[:6]}@test.edu"
    adm = Admission(
        id=f"ADM-ROLLBACK-{uuid.uuid4().hex[:6]}",
        first_name="Rollback",
        last_name="Candidate",
        email=test_email,
        parent_name="Rollback Parent",
        parent_email=f"parent.{uuid.uuid4().hex[:6]}@test.edu",
        status="Approved"
    )
    db_session.add(adm)
    db_session.commit()

    # Simulate an unexpected failure midway (e.g. inside enroll_student_in_required_classes)
    with patch("app.services.enrollment_service.enrollment_service.enroll_student_in_required_classes", side_effect=RuntimeError("Simulated infrastructure crash")):
        with pytest.raises(RuntimeError):
            admission_service.enroll_applicant_as_student(db_session, adm.id)

    # Verify database was NOT corrupted and transaction rolled back cleanly
    orphaned_user = db_session.query(User).filter(User.email == test_email).first()
    assert orphaned_user is None

    orphaned_student = db_session.query(Student).filter(Student.first_name == "Rollback", Student.last_name == "Candidate").first()
    assert orphaned_student is None

    # Admission record remains safe and not marked enrolled
    reloaded_adm = db_session.query(Admission).filter(Admission.id == adm.id).first()
    assert reloaded_adm.status == "Approved"
    assert reloaded_adm.enrolled_student_id is None


# ==============================================================================
# TEST 8: Full lifecycle verification (Admission -> Enroll -> Invoice -> Grade -> CGPA)
# ==============================================================================
def test_8_full_lifecycle_integrity(db_session, client, admin_token):
    # 1. Create admission application
    applicant_email = f"lifecycle.{uuid.uuid4().hex[:6]}@apex.edu"
    parent_email = f"lifecycle.parent.{uuid.uuid4().hex[:6]}@apex.edu"

    adm = Admission(
        id=f"ADM-LIFE-{uuid.uuid4().hex[:6]}",
        first_name="Arthur",
        last_name="Pendleton",
        email=applicant_email,
        parent_name="Eleanor Pendleton",
        parent_email=parent_email,
        status="Approved"
    )
    db_session.add(adm)
    db_session.commit()

    # 2. Matriculate student via admission service
    mat_result = admission_service.enroll_applicant_as_student(db_session, adm.id)
    student_code = mat_result["student_id"]
    invoice_number = mat_result["invoice_number"]

    assert student_code.startswith("STU-2026-")
    assert invoice_number.startswith("INV-2026-")

    student = db_session.query(Student).filter(Student.student_id == student_code).first()
    assert student is not None
    assert len(student.enrollments) > 0

    # 3. Verify Invoice & test payment prevents overpayment
    inv = db_session.query(Invoice).filter(Invoice.invoice_number == invoice_number).first()
    assert inv is not None
    assert inv.balance > 0

    # Attempting to overpay invoice -> ValueError
    excess_amt = float(inv.balance) + 500.0
    with pytest.raises(ValueError, match="exceeds outstanding invoice balance"):
        payment_service.process_payment(
            db=db_session,
            student_id=student.id,
            amount=excess_amt,
            invoice_id=inv.id
        )

    # Valid partial payment
    partial_amt = 1000.0
    pay1 = payment_service.process_payment(
        db=db_session,
        student_id=student.id,
        amount=partial_amt,
        invoice_id=inv.id
    )
    db_session.commit()
    db_session.refresh(inv)
    assert inv.status == "Partial"
    assert round(inv.paid_amount, 2) == 1000.0

    # Settle balance
    remaining = float(inv.total_amount) - float(inv.paid_amount)
    pay2 = payment_service.process_payment(
        db=db_session,
        student_id=student.id,
        amount=remaining,
        invoice_id=inv.id
    )
    db_session.commit()
    db_session.refresh(inv)
    assert inv.status == "Paid"
    assert inv.balance == 0.0

    # 4. Record Grade with Midterm=90, Final=95
    # Formula: Total = 40% Midterm (36) + 60% Final (57) = 93.0
    # Letter: A, Grade Point: 4.0
    target_enr = student.enrollments[0]
    total_score = grade_service.calculate_total(asg=0, quiz=0, mid=90.0, fnl=95.0)
    assert total_score == 93.0
    letter, points = grade_service.calculate_letter_and_points(total_score)
    assert letter == "A"
    assert points == 4.0

    grade = Grade(
        id=f"GRD-LIFE-{uuid.uuid4().hex[:6]}",
        student_id=student.id,
        enrollment_id=target_enr.id,
        midterm_score=90.0,
        final_score=95.0,
        total_score=total_score,
        letter_grade=letter,
        grade_point=points,
        credits=3.0,
        status="Official"
    )
    db_session.add(grade)
    db_session.commit()

    # Recalculate GPA
    gpa_service.recalculate_student_gpa(db_session, student.id)
    db_session.refresh(student)

    assert float(student.cgpa) == 4.0
    assert float(student.credits_earned) in [3.0, 4.0]
    assert "Honor" in student.academic_status

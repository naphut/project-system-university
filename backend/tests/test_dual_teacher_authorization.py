import pytest
from fastapi import status
from app.models.user import User
from app.models.student import Student
from app.models.teacher import Teacher
from app.models.class_model import ClassModel
from app.models.enrollment import Enrollment
from app.models.academic_advisement import AcademicAdvisement
from app.models.audit_log import AuditLog
from app.core.security import create_access_token

@pytest.fixture
def other_teacher_token(db_session):
    user = db_session.query(User).filter(User.username == "dara.kim").first()
    assert user is not None
    return create_access_token(subject=user.id, role="TEACHER")


# ==============================================================================
# SCOPE A: Course Teacher / Instructor Operations
# ==============================================================================

def test_1_course_teacher_can_view_own_class_students(client, teacher_token):
    headers = {"Authorization": f"Bearer {teacher_token}"}
    # Prof. Ret Naphut (TCH-01) teaches CLS-01 (SE101)
    res = client.get("/api/v1/classes/CLS-01/students", headers=headers)
    assert res.status_code == status.HTTP_200_OK
    data = res.json()
    assert isinstance(data, list)
    student_ids = [s.get("studentId") or s.get("student_id") for s in data]
    assert "BIU2026001" in student_ids


def test_2_course_teacher_cannot_view_other_teacher_class_students(client, teacher_token):
    headers = {"Authorization": f"Bearer {teacher_token}"}
    # CLS-07 (CY201) is taught by Dr. Dara Kim (TCH-03)
    other_class = "CLS-07"
    res = client.get(f"/api/v1/classes/{other_class}/students", headers=headers)
    assert res.status_code == status.HTTP_403_FORBIDDEN


def test_3_course_teacher_can_record_attendance_in_own_class(client, teacher_token):
    headers = {"Authorization": f"Bearer {teacher_token}"}
    res = client.post("/api/v1/attendance/", json={
        "class_id": "CLS-01",
        "student_id": "BIU2026001",
        "status": "Present",
        "topic": "Lecture 1: Foundations"
    }, headers=headers)
    assert res.status_code in [status.HTTP_200_OK, status.HTTP_201_CREATED]

    res_bulk = client.post("/api/v1/attendance/bulk", json={
        "class_id": "CLS-01",
        "records": {"BIU2026001": "Present"},
        "topic": "Lecture 1: Roll Call"
    }, headers=headers)
    assert res_bulk.status_code == status.HTTP_200_OK


def test_4_course_teacher_cannot_record_attendance_in_other_class(client, teacher_token):
    headers = {"Authorization": f"Bearer {teacher_token}"}
    other_class = "CLS-07"

    res = client.post("/api/v1/attendance/", json={
        "class_id": other_class,
        "student_id": "BIU2026001",
        "status": "Present"
    }, headers=headers)
    assert res.status_code == status.HTTP_403_FORBIDDEN

    res_bulk = client.post("/api/v1/attendance/bulk", json={
        "class_id": other_class,
        "records": {"BIU2026001": "Present"}
    }, headers=headers)
    assert res_bulk.status_code == status.HTTP_403_FORBIDDEN


def test_5_course_teacher_cannot_record_attendance_for_unenrolled_student(client, teacher_token, db_session):
    headers = {"Authorization": f"Bearer {teacher_token}"}
    import uuid
    u = User(
        id=f"usr-unenr-{uuid.uuid4().hex[:6]}",
        username=f"unenrolled.{uuid.uuid4().hex[:6]}",
        email=f"unenrolled.{uuid.uuid4().hex[:6]}@student.beltei.edu.kh",
        full_name="Unenrolled Student",
        role_id="ROL-07",
        hashed_password="test_password_hash_123",
        is_active=True
    )
    db_session.add(u)
    db_session.flush()

    unenrolled_stu = Student(
        id=f"stu-unenr-{uuid.uuid4().hex[:6]}",
        user_id=u.id,
        student_id=f"STU-UNENR-{uuid.uuid4().hex[:4].upper()}",
        national_id=f"NAT-UNENR-{uuid.uuid4().hex[:4].upper()}",
        first_name="Unenrolled",
        last_name="Student"
    )
    db_session.add(unenrolled_stu)
    db_session.flush()

    res = client.post("/api/v1/attendance/", json={
        "class_id": "CLS-01",
        "student_id": unenrolled_stu.student_id,
        "status": "Present"
    }, headers=headers)
    assert res.status_code == status.HTTP_403_FORBIDDEN


def test_6_course_teacher_cannot_view_full_transcript_of_unadvised_student(client, other_teacher_token):
    headers = {"Authorization": f"Bearer {other_teacher_token}"}
    # Dr. Dara Kim (TCH-03) does NOT advise Vireak Sok (BIU2026001)
    res = client.get("/api/v1/grades/transcript/BIU2026001", headers=headers)
    assert res.status_code == status.HTTP_403_FORBIDDEN


# ==============================================================================
# SCOPE B: Academic Advisor Operations
# ==============================================================================

def test_7_academic_advisor_can_view_assigned_advisees(client, teacher_token):
    headers = {"Authorization": f"Bearer {teacher_token}"}
    # Prof. Ret Naphut (TCH-01) advises Vireak Sok (BIU2026001)
    res = client.get("/api/v1/advising/advisees", headers=headers)
    assert res.status_code == status.HTTP_200_OK
    advisees = res.json()
    assert isinstance(advisees, list)
    student_ids = [a.get("studentId") or a.get("student_id") for a in advisees]
    assert "BIU2026001" in student_ids


def test_8_academic_advisor_can_view_advisee_full_transcript(client, teacher_token):
    headers = {"Authorization": f"Bearer {teacher_token}"}
    res = client.get("/api/v1/advising/advisees/BIU2026001/transcript", headers=headers)
    assert res.status_code == status.HTTP_200_OK
    data = res.json()
    assert "cumulativeGpa" in data or "cumulative_gpa" in data
    assert "courses" in data

    res_grade = client.get("/api/v1/grades/transcript/BIU2026001", headers=headers)
    assert res_grade.status_code == status.HTTP_200_OK


def test_9_academic_advisor_cannot_view_unassigned_advisee(client, teacher_token, db_session):
    headers = {"Authorization": f"Bearer {teacher_token}"}
    # Panha Meas (BIU2026009) is advised by Dr. Dara Kim (TCH-03)
    res = client.get("/api/v1/advising/advisees/BIU2026009", headers=headers)
    assert res.status_code == status.HTTP_403_FORBIDDEN

    res_transcript = client.get("/api/v1/advising/advisees/BIU2026009/transcript", headers=headers)
    assert res_transcript.status_code == status.HTTP_403_FORBIDDEN


def test_10_academic_advisor_can_manage_counseling_notes(client, teacher_token):
    headers = {"Authorization": f"Bearer {teacher_token}"}
    res = client.post("/api/v1/advising/advisees/BIU2026001/notes", json={
        "note": "Discussed Semester 1 (2026-2027) software capstone selection.",
        "advising_type": "Academic Progress"
    }, headers=headers)
    assert res.status_code == status.HTTP_200_OK

    res_get = client.get("/api/v1/advising/advisees/BIU2026001/notes", headers=headers)
    assert res_get.status_code == status.HTTP_200_OK
    notes = res_get.json()
    assert len(notes) > 0


def test_11_academic_advisor_cannot_take_attendance_in_uninstructed_class(client, teacher_token):
    headers = {"Authorization": f"Bearer {teacher_token}"}
    other_class = "CLS-07"
    res = client.post("/api/v1/attendance/", json={
        "class_id": other_class,
        "student_id": "BIU2026001",
        "status": "Present"
    }, headers=headers)
    assert res.status_code == status.HTTP_403_FORBIDDEN


def test_12_academic_advisor_cannot_submit_grades_in_uninstructed_class(client, teacher_token):
    headers = {"Authorization": f"Bearer {teacher_token}"}
    other_class = "CLS-07"
    res = client.post("/api/v1/grades/submit-to-registrar", json={
        "class_id": other_class,
        "signature": "Prof. Ret Naphut"
    }, headers=headers)
    assert res.status_code == status.HTTP_403_FORBIDDEN


# ==============================================================================
# SCOPE C: Audited Admin Governance
# ==============================================================================

def test_13_admin_override_generates_audit_log(client, admin_token, db_session):
    headers = {"Authorization": f"Bearer {admin_token}"}
    res = client.get("/api/v1/advising/advisees/BIU2026001", headers=headers)
    assert res.status_code == status.HTTP_200_OK

    log = db_session.query(AuditLog).filter(
        AuditLog.resource == "student:STU-01"
    ).order_by(AuditLog.created_at.desc()).first()
    assert log is not None
    assert "ADMIN_OVERRIDE" in log.action


def test_14_admin_can_reassign_advisor_with_audit_trail(client, admin_token, db_session):
    headers = {"Authorization": f"Bearer {admin_token}"}
    res = client.post("/api/v1/advising/assign", json={
        "student_id": "BIU2026001",
        "advisor_id": "TCH-03",
        "advising_type": "Honors Advising"
    }, headers=headers)
    assert res.status_code == status.HTTP_200_OK

    log = db_session.query(AuditLog).filter(
        AuditLog.action == "ADMIN_ASSIGN_ADVISOR"
    ).order_by(AuditLog.created_at.desc()).first()
    assert log is not None
    assert "TCH-03" in log.resource or "advisor" in log.resource

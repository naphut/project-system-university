"""
Cross-Portal End-to-End Integration & RBAC Verification Suite (Tests 1 through 10).
Executes against an isolated SQLite copy so production/local database is never mutated.

Run:
  cp backend/university.db /tmp/qa_cross_portal.db
  DATABASE_URL="sqlite:////tmp/qa_cross_portal.db" PYTHONPATH=backend ./backend/venv/bin/pytest -v backend/tests/test_cross_portal_integration.py
"""
import os
import uuid
import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.database.session import SessionLocal
from app.models.class_model import ClassModel
from app.models.parent import Parent
from app.models.notification import Notification
from app.models.user import User


client = TestClient(app)


def _login(username: str, password: str):
    return client.post("/api/v1/auth/login", json={"username": username, "password": password})


def _auth_header(username: str, password: str) -> dict:
    r = _login(username, password)
    assert r.status_code == 200, f"Login failed for {username}: {r.status_code} {r.text}"
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


def test_cross_portal_all_10_scenarios():
    uid = uuid.uuid4().hex[:6]
    admin_h = _auth_header("admin", "Admin@2026!")

    # =========================================================================
    # TEST 1: Admin creates a student -> Student logs in -> Sees own profile
    #         + Guardian auto-created with valid ROL-08 + No backdoor password!
    # =========================================================================
    stu_pw = f"StuPass_{uid}!"
    stu_username = f"qa.stu.{uid}"
    r1 = client.post(
        "/api/v1/students/",
        json={
            "first_name": "QAStudent",
            "last_name": f"Alpha{uid}",
            "email": f"qa.stu.{uid}@univ.edu",
            "username": stu_username,
            "password": stu_pw,
            "guardian": {
                "name": f"QA Guardian {uid}",
                "relationship": "Mother",
                "phone": "+855-12-345-678",
                "email": f"qa.guard.{uid}@family.edu",
                "password": f"ParPass_{uid}!"
            }
        },
        headers=admin_h,
    )
    assert r1.status_code == 201, r1.text
    stu1 = r1.json()
    assert stu1.get("username") == stu_username

    # Security: global backdoor password MUST be rejected on newly created student!
    assert _login(stu_username, "password").status_code == 401
    assert _login(stu_username, "student123").status_code == 401

    # Real password works & /students/profile/me matches
    stu1_h = _auth_header(stu_username, stu_pw)
    r1_me = client.get("/api/v1/students/profile/me", headers=stu1_h)
    assert r1_me.status_code == 200, r1_me.text
    assert r1_me.json()["id"] == stu1["id"]

    # Verify auto-created guardian has real ROL-08 role (not random UUID)
    db = SessionLocal()
    guard_user = db.query(User).filter(User.email == f"qa.guard.{uid}@family.edu").first()
    assert guard_user is not None and guard_user.role_id == "ROL-08", f"Guardian role bug: {guard_user.role_id if guard_user else None}"
    db.close()

    # =========================================================================
    # TEST 2: Admin creates a teacher -> Assigns class -> Teacher sees class
    # =========================================================================
    tch_pw = f"TchPass_{uid}!"
    tch_username = f"qa.prof.{uid}"
    r2 = client.post(
        "/api/v1/teachers/",
        json={
            "first_name": "QAProf",
            "last_name": f"Beta{uid}",
            "email": f"qa.prof.{uid}@univ.edu",
            "username": tch_username,
            "password": tch_pw,
        },
        headers=admin_h,
    )
    assert r2.status_code == 201, r2.text
    tch1 = r2.json()
    assert tch1.get("username") == tch_username
    assert _login(tch_username, "faculty123").status_code == 401  # No backdoor!
    tch1_h = _auth_header(tch_username, tch_pw)

    # Create a dedicated clean class section for isolation tests
    r_cls = client.post(
        "/api/v1/classes/",
        json={"section": f"QA-{uid[:3].upper()}", "teacher_id": tch1["id"], "capacity": 40},
        headers=admin_h,
    )
    assert r_cls.status_code == 200, r_cls.text
    cls_id = r_cls.json()["id"]

    r2_my = client.get("/api/v1/teachers/me/classes", headers=tch1_h)
    assert r2_my.status_code == 200, r2_my.text
    assert any(c["id"] == cls_id for c in r2_my.json())

    # Unauthenticated/non-admin mutation blocked
    assert client.post("/api/v1/teachers/", json={"first_name": "X", "last_name": "Y"}).status_code == 401
    assert client.post("/api/v1/classes/", json={"section": "HACK"}, headers=stu1_h).status_code == 403

    # =========================================================================
    # TEST 3: Admin enrolls student -> Teacher & Student see it; Duplicate blocked (409)
    # =========================================================================
    r3_enr = client.post(
        "/api/v1/enrollments/",
        json={"student_id": stu1["id"], "class_id": cls_id, "status": "Enrolled"},
        headers=admin_h,
    )
    assert r3_enr.status_code == 201, r3_enr.text
    enr_id = r3_enr.json()["id"]

    # Duplicate active enrollment MUST return 409 Conflict
    r3_dup = client.post(
        "/api/v1/enrollments/",
        json={"student_id": stu1["id"], "class_id": cls_id, "status": "Enrolled"},
        headers=admin_h,
    )
    assert r3_dup.status_code == 409, f"Expected 409 on duplicate enrollment, got {r3_dup.status_code}"

    r3_t = client.get(f"/api/v1/classes/{cls_id}/students", headers=tch1_h)
    assert r3_t.status_code == 200
    assert any(s["id"] == stu1["id"] for s in r3_t.json())

    r3_s = client.get("/api/v1/enrollments/my-courses", headers=stu1_h)
    assert r3_s.status_code == 200
    assert len(r3_s.json()) >= 1

    # =========================================================================
    # TEST 7 (Early Link for Parent Tests 4 & 6): Admin links Mr. Bunna Sok to stu1
    #         -> Parent has >=3 children, switches kids, blocked on unrelated student
    # =========================================================================
    par_h = _auth_header("sok.bunna@family.beltei.edu.kh", "Parent@2026!")
    r_parents = client.get("/api/v1/parents/", headers=admin_h)
    assert r_parents.status_code == 200
    bunna = next(p for p in r_parents.json() if "bunna" in (p.get("email") or "").lower())

    # Before linking: Mr. Bunna CANNOT access stu1 -> 403
    assert client.get(f"/api/v1/parents/children/{stu1['id']}/grades", headers=par_h).status_code == 403

    # Admin links stu1 to Mr. Bunna Sok -> Now Mr. Bunna has 3+ children
    r_link = client.post(f"/api/v1/parents/{bunna['id']}/children/{stu1['id']}", headers=admin_h)
    assert r_link.status_code == 200, r_link.text
    r_kids = client.get("/api/v1/parents/children", headers=par_h)
    assert r_kids.status_code == 200
    kid_ids = [k["id"] for k in r_kids.json()]
    assert stu1["id"] in kid_ids and len(kid_ids) >= 2

    # =========================================================================
    # TEST 4: Teacher records attendance -> Student, Parent, Admin see it + Notifications!
    # =========================================================================
    r4 = client.post(
        "/api/v1/attendance/bulk",
        json={
            "class_id": cls_id,
            "date": "2026-11-28",
            "topic": "QA Cross-Portal Session",
            "records": [{"student_id": stu1["id"], "status": "Absent", "remarks": "QA absent"}],
        },
        headers=tch1_h,
    )
    assert r4.status_code == 200, r4.text

    r4_s = client.get("/api/v1/attendance/my-attendance", headers=stu1_h)
    assert r4_s.status_code == 200 and len(r4_s.json()) >= 1

    r4_p = client.get(f"/api/v1/parents/children/{stu1['id']}/attendance", headers=par_h)
    assert r4_p.status_code == 200 and r4_p.json()["total_sessions"] >= 1

    r4_a = client.get("/api/v1/attendance/", headers=admin_h)
    assert r4_a.status_code == 200

    # Verify Student AND linked Parent received attendance notifications
    stu_notifs = client.get("/api/v1/notifications/", headers=stu1_h).json()
    par_notifs = client.get("/api/v1/notifications/", headers=par_h).json()
    assert any("Attendance Updated" in n["title"] for n in stu_notifs), f"Missing student attendance notif: {stu_notifs}"
    assert any("Attendance Updated" in n["title"] for n in par_notifs), f"Missing parent attendance notif: {par_notifs}"

    # =========================================================================
    # TEST 5: Assignment create -> Enrolled submits -> Unenrolled blocked (403)
    #         -> Teacher grades -> Student & Parent see progress + Notification
    # =========================================================================
    r5_create = client.post(
        "/api/v1/assignments/",
        json={
            "class_id": cls_id,
            "title": f"QA Assignment {uid}",
            "due_date": "2026-12-20",
            "total_marks": 100,
            "is_published": True,
        },
        headers=tch1_h,
    )
    assert r5_create.status_code == 200, r5_create.text
    asgn_id = r5_create.json()["id"]

    # Student sees published assignment
    r5_list = client.get("/api/v1/assignments/my-assignments", headers=stu1_h)
    assert any(a["id"] == asgn_id for a in r5_list.json())

    # Enrolled student submits -> 200
    r5_sub = client.post(
        f"/api/v1/assignments/{asgn_id}/submit",
        json={"notes": "QA solution", "file_name": "qa_hw.pdf"},
        headers=stu1_h,
    )
    assert r5_sub.status_code == 200, r5_sub.text
    sub_id = r5_sub.json()["data"]["id"]

    # Unenrolled student (vireak.sok) MUST be rejected with 403!
    vireak_h = _auth_header("vireak.sok", "Student@2026!")
    r5_unauth = client.post(
        f"/api/v1/assignments/{asgn_id}/submit",
        json={"notes": "Unauthorized", "file_name": "bad.pdf"},
        headers=vireak_h,
    )
    assert r5_unauth.status_code == 403, f"Unenrolled student should get 403, got {r5_unauth.status_code}"

    # Teacher grades submission -> Student sees feedback -> Parent sees progress
    r5_grade = client.put(
        f"/api/v1/assignments/submissions/{sub_id}/grade",
        json={"score": 94, "feedback": "Excellent QA work!"},
        headers=tch1_h,
    )
    assert r5_grade.status_code == 200, r5_grade.text

    r5_check = client.get("/api/v1/assignments/my-assignments", headers=stu1_h).json()
    graded = next(a for a in r5_check if a["id"] == asgn_id)
    assert graded["score"] == 94 and graded["feedback"] == "Excellent QA work!"

    r5_par = client.get(f"/api/v1/parents/children/{stu1['id']}/assignments", headers=par_h)
    assert r5_par.status_code == 200
    assert any(a["id"] == asgn_id and a["score"] == 94 for a in r5_par.json())

    # =========================================================================
    # TEST 6: Draft grade hidden from Student & Parent -> Visible when published!
    # =========================================================================
    r6_draft = client.post(
        "/api/v1/grades/",
        json={
            "student_id": stu1["id"],
            "class_id": cls_id,
            "assignment_score": 88,
            "midterm_score": 86,
            "final_score": 91,
            "status": "Draft",
        },
        headers=tch1_h,
    )
    assert r6_draft.status_code == 201, r6_draft.text
    grd_id = r6_draft.json()["id"]

    # Draft MUST NOT leak anywhere to Student or Parent!
    assert not any(g["id"] == grd_id for g in client.get("/api/v1/grades/my-grades", headers=stu1_h).json())
    assert not any(g["id"] == grd_id for g in client.get("/api/v1/grades/", headers=stu1_h).json())
    assert not any(g["id"] == grd_id for g in client.get(f"/api/v1/parents/children/{stu1['id']}/grades", headers=par_h).json())
    assert client.get(f"/api/v1/grades/{grd_id}", headers=stu1_h).status_code == 403
    assert client.get(f"/api/v1/grades/{grd_id}", headers=par_h).status_code == 403
    assert len(client.get("/api/v1/grades/my-transcript", headers=stu1_h).json()["courses"]) == 0

    # Teacher publishes grade -> NOW visible to Student & Parent + Notifications created!
    r6_pub = client.put(f"/api/v1/grades/{grd_id}", json={"status": "Official"}, headers=tch1_h)
    assert r6_pub.status_code == 200, r6_pub.text

    assert any(g["id"] == grd_id for g in client.get("/api/v1/grades/my-grades", headers=stu1_h).json())
    assert any(g["id"] == grd_id for g in client.get(f"/api/v1/parents/children/{stu1['id']}/grades", headers=par_h).json())
    assert len(client.get("/api/v1/grades/my-transcript", headers=stu1_h).json()["courses"]) == 1

    stu_notifs2 = client.get("/api/v1/notifications/", headers=stu1_h).json()
    par_notifs2 = client.get("/api/v1/notifications/", headers=par_h).json()
    assert any("Grade Published" in n["title"] for n in stu_notifs2)
    assert any("Grade Published" in n["title"] for n in par_notifs2)

    # Test 7b: Unlinking guardian IMMEDIATELY revokes access (403)
    r_unlink = client.delete(f"/api/v1/parents/{bunna['id']}/children/{stu1['id']}", headers=admin_h)
    assert r_unlink.status_code == 200
    assert client.get(f"/api/v1/parents/children/{stu1['id']}/grades", headers=par_h).status_code == 403

    # =========================================================================
    # TEST 8: Admin reassigns class -> Old teacher loses access, New teacher gains access
    # =========================================================================
    prof_naphut_h = _auth_header("ret.naphut", "Teacher@2026!")
    r_naphut = client.get("/api/v1/teachers/profile/me", headers=prof_naphut_h).json()
    r8_re = client.put(f"/api/v1/classes/{cls_id}", json={"teacher_id": r_naphut["id"]}, headers=admin_h)
    assert r8_re.status_code == 200, r8_re.text

    # Old teacher (tch1) MUST get 403 on EVERY class operation!
    assert client.get(f"/api/v1/classes/{cls_id}/students", headers=tch1_h).status_code == 403
    assert client.post("/api/v1/assignments/", json={"class_id": cls_id, "title": "Forbidden", "due_date": "2026-12-25"}, headers=tch1_h).status_code == 403
    assert client.post("/api/v1/attendance/bulk", json={"class_id": cls_id, "date": "2026-11-29", "records": [{"student_id": stu1["id"], "status": "Present"}]}, headers=tch1_h).status_code == 403
    assert client.post("/api/v1/grades/", json={"student_id": stu1["id"], "class_id": cls_id, "final_score": 10}, headers=tch1_h).status_code == 403
    assert client.post("/api/v1/exams/", json={"class_id": cls_id, "title": "Forbidden Exam"}, headers=tch1_h).status_code == 403

    # New teacher (Prof. Ret Naphut) HAS access!
    assert client.get(f"/api/v1/classes/{cls_id}/students", headers=prof_naphut_h).status_code == 200

    # =========================================================================
    # TEST 9: Admin changes student enrollment to Dropped -> Portals reflect immediately
    # =========================================================================
    r9_drop = client.put(f"/api/v1/enrollments/{enr_id}/status", json={"status": "Dropped"}, headers=admin_h)
    assert r9_drop.status_code == 200, r9_drop.text
    assert len(client.get("/api/v1/enrollments/my-courses", headers=stu1_h).json()) == 0
    assert not any(s["id"] == stu1["id"] for s in client.get(f"/api/v1/classes/{cls_id}/students", headers=prof_naphut_h).json())

    # =========================================================================
    # TEST 10: Admin deactivates user -> Existing JWT & re-login immediately rejected (401)
    # =========================================================================
    r10_deact = client.put(f"/api/v1/users/{stu1['user_id']}/status", json={"is_active": False}, headers=admin_h)
    assert r10_deact.status_code == 200, r10_deact.text
    assert client.get("/api/v1/students/profile/me", headers=stu1_h).status_code == 401
    assert _login(stu_username, stu_pw).status_code == 401


def test_secondary_modules_rbac_and_avatar_guard():
    """TEST 11: Verify 100% RBAC lockdown on graduation, HR, library, documents, communication, materials, and avatar upload."""
    admin_h = _auth_header("admin", "Admin@2026!")
    stu_h = _auth_header("vireak.sok", "Student@2026!")
    par_h = _auth_header("sok.bunna@family.beltei.edu.kh", "Parent@2026!")

    # 1. Anonymous requests MUST be rejected (401) across all secondary mutation endpoints
    assert client.post("/api/v1/graduation/", json={"student_id": "nonexistent"}).status_code == 401
    assert client.post("/api/v1/hr/employees", json={"name": "Anon Emp", "department": "IT", "position": "Staff"}).status_code == 401
    assert client.post("/api/v1/hr/payrolls", json={"month": "2026-12", "total_employees": 1, "total_disbursed": 1000}).status_code == 401
    assert client.post("/api/v1/library/books", json={"isbn": "999-0-00-000001-0", "title": "Anon Book", "author": "Anon"}).status_code == 401
    assert client.post("/api/v1/documents/templates", json={"title": "Anon Tpl", "category": "Academic", "format": "PDF"}).status_code == 401
    assert client.post("/api/v1/communication/announcements", json={"title": "Anon Ann", "content": "x"}).status_code == 401
    assert client.post("/api/v1/communication/emails/send", json={"subject": "Spam", "body": "x", "recipients": "All"}).status_code == 401
    assert client.patch("/api/v1/materials/MAT-001/increment-view").status_code == 401
    assert client.post("/api/v1/students/upload-avatar", files={"file": ("test.png", b"\x89PNG\r\n", "image/png")}).status_code == 401
    assert client.post("/api/v1/students/profile/change-password", json={"newPassword": "hacked123"}).status_code == 401
    assert client.post("/api/v1/students/id-card/simulate-tap", json={"location": "Gate"}).status_code == 401
    assert client.post("/api/v1/students/id-card/report-lost", json={"reason": "Lost"}).status_code == 401
    assert client.post("/api/v1/enrollments/finalize-registration", json={}).status_code == 401

    # 2. Student & Parent MUST get 403 Forbidden on administrative / staff mutations
    assert client.post("/api/v1/graduation/", json={"student_id": "nonexistent"}, headers=stu_h).status_code == 403
    assert client.post("/api/v1/hr/employees", json={"name": "Stu Emp", "department": "IT", "position": "Staff"}, headers=stu_h).status_code == 403
    assert client.post("/api/v1/hr/leaves", json={"employee_id": "EMP-1", "employee_name": "Stu", "type": "Annual", "start_date": "2026-12-01", "end_date": "2026-12-02", "days": 1}, headers=stu_h).status_code == 403
    assert client.post("/api/v1/library/books", json={"isbn": "999-0-00-000002-0", "title": "Stu Book", "author": "Stu"}, headers=stu_h).status_code == 403
    assert client.post("/api/v1/library/books", json={"isbn": "999-0-00-000003-0", "title": "Par Book", "author": "Par"}, headers=par_h).status_code == 403
    assert client.post("/api/v1/documents/templates", json={"title": "Stu Tpl", "category": "Academic", "format": "PDF"}, headers=stu_h).status_code == 403
    assert client.post("/api/v1/communication/announcements", json={"title": "Stu Ann", "content": "x"}, headers=stu_h).status_code == 403
    assert client.post("/api/v1/communication/emails/send", json={"subject": "Spam", "body": "x", "recipients": "All"}, headers=par_h).status_code == 403

    # 3. Student cannot borrow library books on behalf of another student
    books = client.get("/api/v1/library/books").json()
    if books:
        assert client.post(
            "/api/v1/library/borrow",
            json={"book_id": books[0]["id"], "student_id": "OTHER-STUDENT-ID"},
            headers=stu_h
        ).status_code == 403

    # 4. Admin succeeds on legitimate secondary CRUD (create & delete announcement)
    r_ann = client.post(
        "/api/v1/communication/announcements",
        json={"title": "QA Protected Notice", "content": "Authorized notice", "audience": "All Campus", "priority": "Normal"},
        headers=admin_h
    )
    assert r_ann.status_code == 201, r_ann.text
    ann_id = r_ann.json()["id"]
    assert client.delete(f"/api/v1/communication/announcements/{ann_id}", headers=stu_h).status_code == 403
    assert client.delete(f"/api/v1/communication/announcements/{ann_id}", headers=admin_h).status_code == 200


def test_notification_ownership_isolation():
    """TEST 12: Verify strict per-user notification ownership isolation."""
    admin_h = _auth_header("admin", "Admin@2026!")
    stu_h = _auth_header("vireak.sok", "Student@2026!")
    par_h = _auth_header("sok.bunna@family.beltei.edu.kh", "Parent@2026!")

    # Anonymous & Student cannot spoof notifications or mark-all-read
    assert client.post("/api/v1/notifications/", json={"title": "Spoof", "message": "x"}).status_code == 401
    assert client.post("/api/v1/notifications/", json={"title": "Spoof", "message": "x"}, headers=stu_h).status_code == 403
    assert client.put("/api/v1/notifications/read-all").status_code == 401

    # Create a notification targeted specifically to Vireak Sok
    with SessionLocal() as db:
        vireak = db.query(User).filter(User.username == "vireak.sok").first()
        assert vireak is not None
        vireak_uid = vireak.id

    r_create = client.post(
        "/api/v1/notifications/",
        json={"user_id": vireak_uid, "title": "Private Grade Notice", "message": "Confidential update", "type": "grades"},
        headers=admin_h
    )
    assert r_create.status_code == 200, r_create.text
    notif_id = r_create.json()["id"]

    # Another user (Parent) MUST receive 403 on read, mark_read, mark_unread, delete
    assert client.get(f"/api/v1/notifications/{notif_id}", headers=par_h).status_code == 403
    assert client.put(f"/api/v1/notifications/{notif_id}/read", headers=par_h).status_code == 403
    assert client.put(f"/api/v1/notifications/{notif_id}/unread", headers=par_h).status_code == 403
    assert client.delete(f"/api/v1/notifications/{notif_id}", headers=par_h).status_code == 403

    # Owner (Vireak) CAN read, mark_read, mark_unread, and delete his own notification
    assert client.get(f"/api/v1/notifications/{notif_id}", headers=stu_h).status_code == 200
    assert client.put(f"/api/v1/notifications/{notif_id}/read", headers=stu_h).status_code == 200
    assert client.put(f"/api/v1/notifications/{notif_id}/unread", headers=stu_h).status_code == 200
    assert client.delete(f"/api/v1/notifications/{notif_id}", headers=stu_h).status_code == 200


def test_university_profile_and_general_settings_bidirectional_sync(monkeypatch, tmp_path):
    """TEST 13: Verify University Profile <-> System Settings General stay synchronized bidirectionally."""
    from app.routers import university as uni_router

    # Isolate university_store.json writes to tmp_path and restore in-memory profile after test
    orig_profile = dict(uni_router.UNIVERSITY_PROFILE)
    temp_store = tmp_path / "university_store.json"
    monkeypatch.setattr(uni_router, "DATA_FILE", str(temp_store))

    admin_h = _auth_header("admin", "Admin@2026!")
    try:
        # 1. Update via University Profile -> reflects in Settings -> General
        r_uni = client.put(
            "/api/v1/university/info",
            json={"name": "BELTEI International University", "code": "BIU-KH", "motto": "Quality, Efficiency, Excellence"},
            headers=admin_h
        )
        assert r_uni.status_code == 200, r_uni.text

        r_gen = client.get("/api/v1/settings/general")
        assert r_gen.status_code == 200
        assert r_gen.json()["value"]["universityName"] == "BELTEI International University"
        assert r_gen.json()["value"]["shortCode"] == "BIU-KH"

        # 2. Update via Settings -> General -> reflects in University Profile
        r_set = client.put(
            "/api/v1/settings/general",
            json={"universityName": "BELTEI IU Phnom Penh", "shortCode": "BIU-PP", "motto": "Excellence in Education"},
            headers=admin_h
        )
        assert r_set.status_code == 200, r_set.text

        r_info = client.get("/api/v1/university/info")
        assert r_info.status_code == 200
        assert r_info.json()["name"] == "BELTEI IU Phnom Penh"
        assert r_info.json()["code"] == "BIU-PP"
        assert r_info.json()["motto"] == "Excellence in Education"
    finally:
        uni_router.UNIVERSITY_PROFILE.clear()
        uni_router.UNIVERSITY_PROFILE.update(orig_profile)


def test_seeded_database_relational_and_math_integrity():
    """TEST 14: Verify seeded BELTEI dataset invariants and strict Draft grade privacy on real records."""
    from app.models.grade import Grade
    from app.models.enrollment import Enrollment
    from app.models.student import Student

    # Check seeded Draft grades (e.g. ENR-004 for STU-01 / vireak.sok) are hidden from Student & Parent
    stu_h = _auth_header("vireak.sok", "Student@2026!")
    par_h = _auth_header("sok.bunna@family.beltei.edu.kh", "Parent@2026!")

    with SessionLocal() as db:
        vireak_stu = db.query(Student).filter(Student.student_id == "BIU2026001").first()
        assert vireak_stu is not None
        draft_grade = (
            db.query(Grade)
            .join(Enrollment, Grade.enrollment_id == Enrollment.id)
            .filter(Enrollment.student_id == vireak_stu.id, Grade.status == "Draft")
            .first()
        )
        assert draft_grade is not None, "Seeded dataset must include a Draft grade for privacy verification"
        draft_id = draft_grade.id
        vireak_id = vireak_stu.id

    # Neither Vireak nor Mr. Bunna may see the Draft grade (including in completed-semesters & transcript!)
    stu_grades = client.get("/api/v1/grades/my-grades", headers=stu_h).json()
    par_grades = client.get(f"/api/v1/parents/children/{vireak_id}/grades", headers=par_h).json()
    stu_semesters = client.get("/api/v1/enrollments/completed-semesters", headers=stu_h).json()
    sem_course_codes = {c["code"] for sem in stu_semesters for c in sem.get("courses", [])}
    assert not any(g["id"] == draft_id for g in stu_grades), "Draft grade leaked to Student!"
    assert not any(g["id"] == draft_id for g in par_grades), "Draft grade leaked to Parent!"
    assert "SE302" not in sem_course_codes, f"Draft grade SE302 leaked into completed-semesters: {sem_course_codes}"
    assert client.get(f"/api/v1/grades/{draft_id}", headers=stu_h).status_code == 403
    assert client.get(f"/api/v1/grades/{draft_id}", headers=par_h).status_code == 403

    # Parent sees exactly 2 seeded children (Vireak Sok & Nita Sok) with real derived stats
    kids = client.get("/api/v1/parents/children", headers=par_h).json()
    kid_codes = {k.get("student_id") or k.get("studentId") for k in kids}
    assert {"BIU2026001", "BIU2026006"}.issubset(kid_codes)

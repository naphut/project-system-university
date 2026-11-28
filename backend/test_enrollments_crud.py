import pytest
import urllib.request
import json
import time

BASE_URL = "http://localhost:8000/api/v1/enrollments"
AUTH_TOKEN = None

def get_token():
    global AUTH_TOKEN
    if not AUTH_TOKEN:
        try:
            req = urllib.request.Request(
                "http://localhost:8000/api/v1/auth/login",
                data=json.dumps({"username": "admin", "password": "AdminSecure123!"}).encode("utf-8"),
                headers={"Content-Type": "application/json"}
            )
            with urllib.request.urlopen(req) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                AUTH_TOKEN = data.get("access_token")
        except Exception as e:
            print("Login error:", e)
    return AUTH_TOKEN

def make_req(url, method="GET", data=None):
    req = urllib.request.Request(url, method=method)
    req.add_header('Content-Type', 'application/json')
    token = get_token()
    if token:
        req.add_header('Authorization', f'Bearer {token}')
    if data is not None:
        body = json.dumps(data).encode('utf-8')
        req.data = body
    try:
        with urllib.request.urlopen(req) as resp:
            return resp.status, json.loads(resp.read().decode('utf-8'))
    except urllib.error.HTTPError as e:
        raw = e.read().decode('utf-8')
        try:
            return e.code, json.loads(raw)
        except Exception:
            return e.code, {"error": raw}

@pytest.mark.integration
def test_enrollments_crud():
    print("1. Testing GET /api/v1/enrollments/ ...")
    status, enrs = make_req(f"{BASE_URL}/")
    assert status == 200, f"Expected 200, got {status}: {enrs}"
    assert isinstance(enrs, list), f"Expected list, got {type(enrs)}"
    assert len(enrs) >= 5, f"Expected at least 5 enrollments, got {len(enrs)}"
    print(f"   Success: {len(enrs)} enrollments retrieved.")

    unique_num = int(time.time())
    print("2. Testing POST /api/v1/enrollments/ ...")
    new_enr_data = {
        "studentId": "STU-2022-002",
        "studentName": "Sophia Zhang",
        "courseCode": "SE301",
        "section": "SEC-A",
        "semester": "Spring 2026",
        "status": "Approved"
    }
    status, created = make_req(f"{BASE_URL}/", method="POST", data=new_enr_data)
    assert status in (200, 201), f"Expected 200 or 201, got {status}: {created}"
    assert created.get("id"), "Created enrollment missing ID"
    enr_id = created["id"]
    print(f"   Success: Created enrollment ID={enr_id}, Student={created.get('studentName')}, Course={created.get('courseCode')}")

    print(f"3. Testing GET /api/v1/enrollments/{enr_id} ...")
    status, fetched = make_req(f"{BASE_URL}/{enr_id}")
    assert status == 200, f"Expected 200, got {status}: {fetched}"
    assert fetched.get("id") == enr_id
    print(f"   Success: Fetched single enrollment: {fetched.get('courseName')} ({fetched.get('status')})")

    print(f"4. Testing PUT /api/v1/enrollments/{enr_id}/status (Drop Course) ...")
    status, updated = make_req(f"{BASE_URL}/{enr_id}/status", method="PUT", data={"status": "Dropped"})
    assert status == 200, f"Expected 200, got {status}: {updated}"
    assert updated.get("status") == "Dropped", f"Expected Dropped, got {updated.get('status')}"
    print(f"   Success: Enrollment status updated to '{updated.get('status')}'")

    print(f"5. Testing PUT /api/v1/enrollments/{enr_id}/status (Re-instate to Approved) ...")
    status, approved = make_req(f"{BASE_URL}/{enr_id}/status", method="PUT", data={"status": "Approved"})
    assert status == 200, f"Expected 200, got {status}: {approved}"
    assert approved.get("status") == "Approved", f"Expected Approved, got {approved.get('status')}"
    print(f"   Success: Enrollment status updated to '{approved.get('status')}'")

    print("6. Testing GET /api/v1/enrollments/available-classes (Student Portal compatibility) ...")
    status, classes = make_req(f"{BASE_URL}/available-classes")
    assert status == 200, f"Expected 200, got {status}: {classes}"
    assert isinstance(classes, list) and len(classes) > 0
    print(f"   Success: {len(classes)} available classes returned with seat counts.")

    print(f"7. Testing DELETE /api/v1/enrollments/{enr_id} ...")
    status, deleted = make_req(f"{BASE_URL}/{enr_id}", method="DELETE")
    assert status == 200, f"Expected 200, got {status}: {deleted}"
    print("   Success: Enrollment deleted.")

    print("8. Verifying enrollment is no longer returned in GET /api/v1/enrollments/ ...")
    status, enrs_after = make_req(f"{BASE_URL}/")
    assert status == 200
    ids = [e["id"] for e in enrs_after]
    assert enr_id not in ids, f"Deleted enrollment {enr_id} still present in database!"
    print(f"   Success: Enrollment {enr_id} confirmed removed from database.")

    print("\nALL COURSE ENROLLMENT CRUD & PORTAL COMPATIBILITY TESTS PASSED SUCCESSFULLY!")

if __name__ == "__main__":
    test_enrollments_crud()

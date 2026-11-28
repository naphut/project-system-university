import pytest
import urllib.request
import json
import time

BASE_URL = "http://localhost:8000/api/v1/admissions"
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
def test_admissions_crud():
    print("1. Testing GET /api/v1/admissions/ ...")
    status, apps = make_req(f"{BASE_URL}/")
    assert status == 200, f"Expected 200, got {status}: {apps}"
    assert isinstance(apps, list), f"Expected list, got {type(apps)}"
    assert len(apps) >= 4, f"Expected at least 4 baseline applications, got {len(apps)}"
    print(f"   Success: {len(apps)} applications retrieved.")

    unique_id = int(time.time())
    print("2. Testing POST /api/v1/admissions/ ...")
    new_app_data = {
        "applicantName": f"Lucas Vance {unique_id}",
        "email": f"lucas.vance.{unique_id}@apex.edu",
        "phone": "+1 (555) 321-7788",
        "programId": "PRG-01",
        "programName": "B.Sc. in Computer Science",
        "highSchoolGPA": 3.96,
        "satScore": 1490,
        "examScore": 92,
        "interviewScore": 95,
        "decisionNotes": "Distinguished candidate in mathematics and algorithms.",
        "status": "Under Review"
    }
    status, created = make_req(f"{BASE_URL}/", method="POST", data=new_app_data)
    assert status in (200, 201), f"Expected 200 or 201, got {status}: {created}"
    assert created.get("id"), "Created applicant missing ID"
    app_id = created["id"]
    app_number = created["applicationNumber"]
    print(f"   Success: Created applicant ID={app_id}, No={app_number}, Name={created.get('applicantName')}")

    print(f"3. Testing GET /api/v1/admissions/{app_id} ...")
    status, fetched = make_req(f"{BASE_URL}/{app_id}")
    assert status == 200, f"Expected 200, got {status}: {fetched}"
    assert fetched.get("applicationNumber") == app_number
    print(f"   Success: Retrieved single applicant {fetched.get('applicantName')}")

    print(f"4. Testing PUT /api/v1/admissions/{app_id}/status (Approve) ...")
    status_update = {
        "status": "Approved",
        "notes": "Officially recommended for fast-track enrollment with scholarship."
    }
    status, updated = make_req(f"{BASE_URL}/{app_id}/status", method="PUT", data=status_update)
    assert status == 200, f"Expected 200, got {status}: {updated}"
    assert updated.get("status") == "Approved", f"Expected Approved, got {updated.get('status')}"
    print(f"   Success: Status updated to '{updated.get('status')}', Notes: '{updated.get('decisionNotes')}'")

    print(f"5. Testing POST /api/v1/admissions/{app_id}/enroll (Convert to Student) ...")
    status, enrolled = make_req(f"{BASE_URL}/{app_id}/enroll", method="POST")
    assert status == 200, f"Expected 200, got {status}: {enrolled}"
    assert enrolled.get("status") == "success"
    assert enrolled.get("studentId"), "Enrolled student ID missing"
    print(f"   Success: Enrolled applicant into active student record: {enrolled.get('studentId')}")

    print(f"6. Testing DELETE /api/v1/admissions/{app_id} ...")
    status, deleted = make_req(f"{BASE_URL}/{app_id}", method="DELETE")
    assert status == 200, f"Expected 200, got {status}: {deleted}"
    print(f"   Success: Application deleted.")

    print("7. Verifying deleted application is gone from GET /api/v1/admissions/ ...")
    status, apps_after = make_req(f"{BASE_URL}/")
    assert status == 200
    ids = [a["id"] for a in apps_after]
    assert app_id not in ids, f"Deleted application {app_id} still present in database!"
    print(f"   Success: Application {app_id} confirmed removed from active pipeline.")

    print("\nALL ADMISSIONS CRUD & ENROLLMENT TESTS PASSED SUCCESSFULLY!")

if __name__ == "__main__":
    test_admissions_crud()

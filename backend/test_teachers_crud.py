import pytest
import urllib.request
import json
import random
import time

BASE_URL = "http://localhost:8000/api/v1/teachers"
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
def test_teachers_crud():
    print("1. Testing GET /teachers/ ...")
    status, teachers = make_req(f"{BASE_URL}/")
    assert status == 200, f"Expected 200, got {status}: {teachers}"
    assert isinstance(teachers, list), f"Expected list, got {type(teachers)}"
    print(f"   Success: {len(teachers)} teachers returned.")

    unique_num = int(time.time())
    print("2. Testing POST /teachers/ ...")
    new_tch_data = {
        "name": f"Dr. Eleanor Vance {unique_num}",
        "designation": "Associate Professor",
        "email": f"eleanor.vance.{unique_num}@apex.edu",
        "phone": "+1 (555) 777-8899",
        "department_id": "DEP-01",
        "specialization": "Quantum Computing & Cryptography",
        "office_room": "Turing Hall, Room 499",
        "office_hours": "Tue 10:00 - 12:00"
    }
    status, created = make_req(f"{BASE_URL}/", method="POST", data=new_tch_data)
    assert status in (200, 201), f"Expected 200 or 201, got {status}: {created}"
    assert created.get("id"), "Created teacher missing ID"
    teacher_id = created["id"]
    print(f"   Success: Created teacher ID={teacher_id}, Name={created.get('name')}")

    print(f"3. Testing PUT /teachers/{teacher_id} ...")
    update_data = {
        "title": "Tenured Full Professor",
        "phone": "+1 (555) 999-0011",
        "office_room": "Turing Hall, Room 501"
    }
    status, updated = make_req(f"{BASE_URL}/{teacher_id}", method="PUT", data=update_data)
    assert status == 200, f"Expected 200, got {status}: {updated}"
    assert updated.get("designation") == "Tenured Full Professor" or updated.get("title") == "Tenured Full Professor"
    print(f"   Success: Updated title to {updated.get('designation')}, office: {updated.get('officeLocation')}")

    print(f"4. Testing POST /teachers/{teacher_id}/assign-course ...")
    assign_data = {"courseCode": "CS101"}
    status, assigned = make_req(f"{BASE_URL}/{teacher_id}/assign-course", method="POST", data=assign_data)
    assert status == 200, f"Expected 200, got {status}: {assigned}"
    assert "CS101" in assigned.get("assignedCourses", [])
    print(f"   Success: Course assigned. Current courses: {assigned.get('assignedCourses')}")

    print(f"5. Testing GET /teachers/{teacher_id}/classes (Teacher Portal) ...")
    status, classes = make_req(f"{BASE_URL}/{teacher_id}/classes")
    assert status == 200, f"Expected 200, got {status}: {classes}"
    print(f"   Success: {len(classes)} classes retrieved for teacher.")

    print(f"6. Testing DELETE /teachers/{teacher_id} ...")
    status, deleted = make_req(f"{BASE_URL}/{teacher_id}", method="DELETE")
    assert status == 200, f"Expected 200, got {status}: {deleted}"
    print(f"   Success: Teacher deleted.")

    print("7. Verifying teacher is no longer in GET /teachers/ ...")
    status, teachers_after = make_req(f"{BASE_URL}/")
    assert status == 200
    ids = [t["id"] for t in teachers_after]
    assert teacher_id not in ids, f"Deleted teacher {teacher_id} still present in list!"
    print("   Success: Deleted teacher successfully removed.")

    print("\nALL TEACHER CRUD TESTS PASSED SUCCESSFULLY!")

if __name__ == "__main__":
    test_teachers_crud()

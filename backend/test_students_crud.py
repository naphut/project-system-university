import pytest
import httpx

BASE_URL = "http://localhost:8000/api/v1"

@pytest.mark.integration
def test_students_crud():
    with httpx.Client(base_url=BASE_URL, timeout=10.0) as client:
        login_res = client.post("/auth/login", json={"username": "admin", "password": "AdminSecure123!"})
        assert login_res.status_code == 200, f"Login failed: {login_res.text}"
        client.headers.update({"Authorization": f"Bearer {login_res.json()['access_token']}"})

        print("1. Testing GET /students/")
        r = client.get("/students/")
        assert r.status_code == 200, f"GET failed: {r.status_code} {r.text}"
        students = r.json()
        print(f"   Success: Received {len(students)} students")
        assert len(students) >= 5, f"Expected at least 5 students, got {len(students)}"
        sample = students[0]
        print(f"   Sample student: {sample['name']} (ID: {sample['studentId']}) | {sample['programName']} | Status: {sample['academicStatus']}")

        print("\n2. Testing POST /students/ to create a new student")
        new_student_payload = {
            "firstName": "Lucas",
            "lastName": "Vanderbilt",
            "email": "lucas.v@student.apex.edu",
            "phone": "+1 (555) 987-6543",
            "gender": "Male",
            "dateOfBirth": "2004-05-12",
            "programName": "B.Sc. in Computer Science",
            "batch": "2026-2030",
            "currentSemester": "Semester 1 (Fall 2026)",
            "academicStatus": "Active",
            "cgpa": 3.90,
            "creditsCompleted": 15,
            "attendanceRate": 98.5
        }
        r = client.post("/students/", json=new_student_payload)
        assert r.status_code == 201, f"POST failed: {r.status_code} {r.text}"
        created = r.json()
        created_id = created["id"]
        created_student_id = created["studentId"]
        print(f"   Success: Created student {created['name']} with ID: {created_id} (Student ID: {created_student_id})")
        assert created["firstName"] == "Lucas"
        assert created["lastName"] == "Vanderbilt"

        print(f"\n3. Testing GET /students/{created_id}")
        r = client.get(f"/students/{created_id}")
        assert r.status_code == 200, f"GET by id failed: {r.status_code} {r.text}"
        fetched = r.json()
        assert fetched["id"] == created_id
        print(f"   Success: Fetched student {fetched['name']} via GET /{created_id}")

        print(f"\n4. Testing PUT /students/{created_id} to update details")
        update_payload = {
            "academicStatus": "Probation",
            "phone": "+1 (555) 111-2222",
            "cgpa": 2.10
        }
        r = client.put(f"/students/{created_id}", json=update_payload)
        assert r.status_code == 200, f"PUT failed: {r.status_code} {r.text}"
        updated = r.json()
        print(f"   Success: Updated student status to '{updated['academicStatus']}', CGPA to {updated['cgpa']}")
        assert updated["academicStatus"] == "Probation"
        assert updated["phone"] == "+1 (555) 111-2222"

        print(f"\n5. Testing DELETE /students/{created_id}")
        r = client.delete(f"/students/{created_id}")
        assert r.status_code == 200, f"DELETE failed: {r.status_code} {r.text}"
        del_res = r.json()
        print(f"   Success: {del_res['message']}")

        print("\n6. Verifying deleted student is no longer in GET /students/")
        r = client.get("/students/")
        ids = [s["id"] for s in r.json()]
        assert created_id not in ids, f"Error: Deleted student {created_id} still exists in list!"
        print(f"   Verified: Student {created_id} is permanently removed from database.")

        print("\nALL STUDENT BACKEND TESTS PASSED SUCCESSFULLY! 100% OK")

if __name__ == "__main__":
    test_students_crud()

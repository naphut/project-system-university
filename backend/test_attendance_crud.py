import pytest
import httpx
import sys

BASE_URL = "http://localhost:8000/api/v1"

@pytest.mark.integration
def test_attendance_crud():
    with httpx.Client() as client:
        login_res = client.post(f"{BASE_URL}/auth/login", json={"username": "admin", "password": "AdminSecure123!"})
        assert login_res.status_code == 200, f"Login failed: {login_res.text}"
        client.headers.update({"Authorization": f"Bearer {login_res.json()['access_token']}"})

        print("=== 1. Testing GET /attendance/ ===")
        r = client.get(f"{BASE_URL}/attendance/")
        assert r.status_code == 200, f"Expected 200, got {r.status_code}: {r.text}"
        items = r.json()
        print(f"Total attendance records found: {len(items)}")
        assert len(items) > 0, "Expected at least 1 attendance record"
        first = items[0]
        print(f"Sample record: ID={first['id']}, Student={first['studentName']}, Course={first['courseCode']}, Status={first['status']}")

        print("\n=== 2. Testing POST /attendance/ (Single Upsert) ===")
        create_payload = {
            "id": "ATT-TEST-999",
            "student_id": "STU-2022-001",
            "class_id": "CLS-01",
            "date": "2026-03-20",
            "status": "Present",
            "remarks": "Test Single Attendance Log",
            "time_slot": "09:00 - 10:30",
            "topic": "Graph Theory Lecture"
        }
        r = client.post(f"{BASE_URL}/attendance/", json=create_payload)
        assert r.status_code == 201, f"Expected 201, got {r.status_code}: {r.text}"
        created = r.json()
        print(f"Created attendance: ID={created['id']}, Student={created['studentName']}, Status={created['status']}")
        assert created["id"] == "ATT-TEST-999"

        print("\n=== 3. Testing POST /attendance/bulk (Roll Call Submission) ===")
        bulk_payload = {
            "class_id": "CLS-01",
            "date": "2026-03-21",
            "topic": "Distributed Systems",
            "records": [
                {"student_id": "STU-2022-001", "status": "Present", "remarks": "On time"},
                {"student_id": "STU-2022-002", "status": "Late", "remarks": "10 mins late"},
                {"student_id": "STU-2023-015", "status": "Excused", "remarks": "Medical note"}
            ]
        }
        r = client.post(f"{BASE_URL}/attendance/bulk", json=bulk_payload)
        assert r.status_code == 200, f"Expected 200, got {r.status_code}: {r.text}"
        bulk_res = r.json()
        print(f"Bulk roll call response: {bulk_res}")

        print("\n=== 4. Testing PUT /attendance/{id}/status (Status Update) ===")
        r = client.put(f"{BASE_URL}/attendance/ATT-TEST-999/status", json={"status": "Late", "remarks": "Traffic delay"})
        assert r.status_code == 200, f"Expected 200, got {r.status_code}: {r.text}"
        updated = r.json()
        print(f"Updated status: {updated['status']}, Remarks: {updated['remark']}")
        assert updated["status"] == "Late"

        print("\n=== 5. Testing DELETE /attendance/{id} (Persistent Deletion) ===")
        r = client.delete(f"{BASE_URL}/attendance/ATT-TEST-999")
        assert r.status_code == 200, f"Expected 200, got {r.status_code}: {r.text}"
        del_res = r.json()
        print(f"Delete response: {del_res}")

        # Verify deleted
        r = client.get(f"{BASE_URL}/attendance/ATT-TEST-999")
        assert r.status_code == 404, f"Expected 404 for deleted record, got {r.status_code}"
        print("Confirmed ATT-TEST-999 is 404 Not Found after deletion.")

        print("\n=== 6. Testing Teacher Portal /attendance/class/{class_id} ===")
        r = client.get(f"{BASE_URL}/attendance/class/CLS-01?attendance_date=2026-03-21")
        assert r.status_code == 200, f"Expected 200, got {r.status_code}: {r.text}"
        class_att = r.json()
        print(f"Class attendance records for 2026-03-21: {len(class_att)}")
        assert len(class_att) >= 3, f"Expected at least 3 records from bulk roll call, got {len(class_att)}"

        # Clean up temporary bulk records
        for rec in class_att:
            client.delete(f"{BASE_URL}/attendance/{rec['id']}")

        print("\n✅ ALL 6 ATTENDANCE CRUD & COMPATIBILITY TESTS PASSED 100%!")

if __name__ == "__main__":
    try:
        test_attendance_crud()
    except Exception as e:
        print(f"❌ Test failed: {e}")
        sys.exit(1)

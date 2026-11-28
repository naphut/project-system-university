import pytest
import httpx

BASE_URL = "http://localhost:8000/api/v1"

@pytest.mark.integration
def test_schedules():
    with httpx.Client(base_url=BASE_URL, timeout=10.0) as client:
        login_res = client.post("/auth/login", json={"username": "admin", "password": "AdminSecure123!"})
        assert login_res.status_code == 200, f"Login failed: {login_res.text}"
        client.headers.update({"Authorization": f"Bearer {login_res.json()['access_token']}"})

        print("1. Testing GET /schedules/")
        r = client.get("/schedules/")
        assert r.status_code == 200, f"GET failed: {r.status_code} {r.text}"
        schedules = r.json()
        print(f"   Success: Received {len(schedules)} schedules")
        sample = schedules[0]
        print(f"   Sample schedule: {sample['courseCode']} - {sample['day']} {sample['timeSlot']} with {sample['teacher']} in {sample['room']}")

        print("\n2. Testing POST /schedules/ to create a new slot")
        new_slot_payload = {
            "day": "Friday",
            "timeSlot": "14:00 - 15:30",
            "courseCode": "CS101",
            "courseName": "Intro to CS",
            "teacher": "Dr. Gregory Vance",
            "room": "Auditorium Turing A",
            "section": "SEC-A"
        }
        r = client.post("/schedules/", json=new_slot_payload)
        assert r.status_code == 201, f"POST failed: {r.status_code} {r.text}"
        created = r.json()
        created_id = created["id"]
        print(f"   Success: Created schedule with ID {created_id}")
        assert created["day"] == "Friday"
        assert created["timeSlot"] == "14:00 - 15:30"

        print("\n3. Testing PUT /schedules/{id} to update room or time")
        update_payload = {
            "day": "Friday",
            "timeSlot": "16:00 - 17:30"
        }
        r = client.put(f"/schedules/{created_id}", json=update_payload)
        assert r.status_code == 200, f"PUT failed: {r.status_code} {r.text}"
        updated = r.json()
        print(f"   Success: Updated schedule timeSlot to {updated['timeSlot']}")
        assert updated["timeSlot"] == "16:00 - 17:30"

        print("\n4. Testing GET /schedules/conflicts")
        r = client.get("/schedules/conflicts")
        assert r.status_code == 200, f"Conflicts failed: {r.status_code} {r.text}"
        conflicts_data = r.json()
        print(f"   Success: Conflicts check returned total_conflicts = {conflicts_data.get('total_conflicts', 0)}")

        print(f"\n5. Testing DELETE /schedules/{created_id}")
        r = client.delete(f"/schedules/{created_id}")
        assert r.status_code == 200, f"DELETE failed: {r.status_code} {r.text}"
        del_res = r.json()
        print(f"   Success: {del_res['message']}")

        print("\n6. Verifying deleted schedule is no longer in GET /schedules/")
        r = client.get("/schedules/")
        ids = [s["id"] for s in r.json()]
        assert created_id not in ids, "Error: Deleted schedule still exists!"
        print(f"   Verified: Schedule {created_id} is permanently removed.")

        print("\nALL SCHEDULE BACKEND TESTS PASSED SUCCESSFULLY! 100% OK")

if __name__ == "__main__":
    test_schedules()

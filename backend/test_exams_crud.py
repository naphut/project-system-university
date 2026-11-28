import pytest
import httpx

BASE_URL = "http://localhost:8000/api/v1/exams"

@pytest.mark.integration
def test_exams_crud():
    with httpx.Client(timeout=10.0) as client:
        login_res = client.post("http://localhost:8000/api/v1/auth/login", json={"username": "admin", "password": "AdminSecure123!"})
        assert login_res.status_code == 200, f"Login failed: {login_res.text}"
        client.headers.update({"Authorization": f"Bearer {login_res.json()['access_token']}"})

        print("=== 1. Testing GET /exams/ ===")
        res = client.get(f"{BASE_URL}/")
        assert res.status_code == 200, f"GET failed: {res.status_code} {res.text}"
        exams = res.json()
        assert len(exams) >= 5, f"Expected at least 5 exams, got {len(exams)}"
        print(f"Total exams found: {len(exams)}")
        print(f"Sample exam: ID={exams[0]['id']}, Title={exams[0]['title']}, Course={exams[0]['courseCode']}, Status={exams[0]['status']}")

        print("\n=== 2. Testing POST /exams/ (Create Exam) ===")
        new_exam_payload = {
            "title": "Machine Learning Lab Practical Test",
            "courseCode": "CS305",
            "courseName": "Distributed & Cloud Systems",
            "type": "Midterm",
            "date": "2026-04-25",
            "startTime": "14:00",
            "endTime": "16:00",
            "room": "AI & Robotics Lab 2",
            "invigilator": "Dr. Amara Sterling",
            "maxMarks": 100,
            "weight_percentage": 25,
            "instructions": "Cloud instances provided. Terminate before timer."
        }
        res = client.post(f"{BASE_URL}/", json=new_exam_payload)
        assert res.status_code == 201, f"POST failed: {res.status_code} {res.text}"
        created_exam = res.json()
        created_id = created_exam["id"]
        print(f"Created Exam: ID={created_id}, Title={created_exam['title']}, Room={created_exam['room']}")

        print("\n=== 3. Testing GET /exams/{id} ===")
        res = client.get(f"{BASE_URL}/{created_id}")
        assert res.status_code == 200, f"GET by ID failed: {res.status_code} {res.text}"
        fetched = res.json()
        assert fetched["id"] == created_id
        assert fetched["courseCode"] == "CS305"
        print(f"Fetched Exam: ID={fetched['id']}, Invigilator={fetched['invigilator']}")

        print("\n=== 4. Testing PUT /exams/{id} (Update Exam) ===")
        update_payload = {
            "room": "Auditorium Turing A",
            "startTime": "13:30",
            "status": "Upcoming"
        }
        res = client.put(f"{BASE_URL}/{created_id}", json=update_payload)
        assert res.status_code == 200, f"PUT failed: {res.status_code} {res.text}"
        updated = res.json()
        assert updated["room"] == "Auditorium Turing A"
        assert updated["startTime"] == "13:30"
        assert updated["status"] == "Upcoming"
        print(f"Updated Exam: Room={updated['room']}, Time={updated['startTime']}, Status={updated['status']}")

        print("\n=== 5. Testing GET /exams/{id}/roster ===")
        res = client.get(f"{BASE_URL}/{created_id}/roster")
        assert res.status_code == 200, f"Roster failed: {res.status_code} {res.text}"
        roster_data = res.json()
        assert "students" in roster_data
        print(f"Roster returned {len(roster_data['students'])} students for exam {created_id}")

        print("\n=== 6. Testing POST /exams/{id}/scores (Score Entry Ledger) ===")
        scores_payload = {
            "exam_id": created_id,
            "scores": [
                {"student_id": "STU-2022-001", "score": 92.5, "remarks": "Excellent performance"},
                {"student_id": "STU-2022-002", "score": 88.0, "remarks": "Solid work"},
                {"student_id": "STU-2023-015", "score": 95.0, "remarks": "Top score"}
            ]
        }
        res = client.post(f"{BASE_URL}/{created_id}/scores", json=scores_payload)
        assert res.status_code == 200, f"Scores post failed: {res.status_code} {res.text}"
        score_res = res.json()
        assert score_res["success"] is True
        print(f"Recorded scores response: {score_res['metrics']}")

        print("\n=== 7. Testing DELETE /exams/{id} (Delete Exam) ===")
        res = client.delete(f"{BASE_URL}/{created_id}")
        assert res.status_code == 200, f"DELETE failed: {res.status_code} {res.text}"
        print(f"Delete response: {res.json()['message']}")

        # Confirm 404
        res = client.get(f"{BASE_URL}/{created_id}")
        assert res.status_code == 404, "Exam should not be found after deletion"
        print(f"Confirmed exam {created_id} is 404 Not Found after deletion.")

        print("\n🎉 ALL 7 EXAMINATION CRUD, ROSTER & SCORE ENTRY TESTS PASSED 100%!")

if __name__ == "__main__":
    test_exams_crud()

import pytest
import httpx
import uuid

BASE_URL = "http://localhost:8000/api/v1"

@pytest.mark.integration
def test_grades_integration():
    with httpx.Client(base_url=BASE_URL, timeout=10.0) as client:
        login_res = client.post("/auth/login", json={"username": "admin", "password": "AdminSecure123!"})
        assert login_res.status_code == 200, f"Login failed: {login_res.text}"
        client.headers.update({"Authorization": f"Bearer {login_res.json()['access_token']}"})

        # 1. GET /grades
        print("\n=== 1. Testing GET /grades ===")
        res = client.get("/grades")
        assert res.status_code == 200, f"Expected 200, got {res.status_code}: {res.text}"
        grades = res.json()
        print(f"Total grades found: {len(grades)}")
        assert len(grades) >= 5, "Expected at least 5 grades"
        first = grades[0]
        print(f"Sample grade: ID={first.get('id')}, Student={first.get('studentName')}, Course={first.get('courseCode')}, Total={first.get('totalScore')}, Letter={first.get('gradeLetter')}")

        # 2. POST /grades (Create Grade)
        print("\n=== 2. Testing POST /grades (Create Grade) ===")
        new_grade_payload = {
            "student_id": "STU-2022-001",
            "course_code": "CS-499",
            "course_name": "Senior Capstone Project",
            "assignment_score": 96.0,
            "quiz_score": 94.0,
            "midterm_score": 95.0,
            "final_score": 98.0,
            "semester": "Spring 2026",
            "credits": 4.0,
            "status": "Official",
            "remarks": "Exceptional capstone presentation and system delivery."
        }
        res = client.post("/grades", json=new_grade_payload)
        assert res.status_code == 201, f"Expected 201, got {res.status_code}: {res.text}"
        created = res.json()
        test_grade_id = created["id"]
        print(f"Created Grade: ID={test_grade_id}, TotalScore={created.get('totalScore')}, Letter={created.get('gradeLetter')}, Points={created.get('gradePoint')}")
        # Formula check: (96*0.2) + (94*0.1) + (95*0.3) + (98*0.4) = 19.2 + 9.4 + 28.5 + 39.2 = 96.3 -> A+ (4.0)
        assert created.get("gradeLetter") == "A+", f"Expected A+, got {created.get('gradeLetter')}"
        assert created.get("gradePoint") == 4.0

        # 3. GET /grades/{id}
        print("\n=== 3. Testing GET /grades/{id} ===")
        res = client.get(f"/grades/{test_grade_id}")
        assert res.status_code == 200, f"Expected 200, got {res.status_code}"
        fetched = res.json()
        assert fetched["id"] == test_grade_id
        print(f"Fetched Grade: ID={fetched.get('id')}, Course={fetched.get('courseCode')}")

        # 4. PUT /grades/{id} (Update Grade)
        print("\n=== 4. Testing PUT /grades/{id} (Update Grade) ===")
        update_payload = {
            "assignment_score": 75.0,
            "quiz_score": 70.0,
            "midterm_score": 72.0,
            "final_score": 74.0,
            "status": "Submitted",
            "remarks": "Updated after grade appeal review."
        }
        res = client.put(f"/grades/{test_grade_id}", json=update_payload)
        assert res.status_code == 200, f"Expected 200, got {res.status_code}"
        updated = res.json()
        print(f"Updated Grade: {updated}")
        # Formula check: (75*0.2) + (70*0.1) + (72*0.3) + (74*0.4) = 15.0 + 7.0 + 21.6 + 29.6 = 73.2 -> C (2.0)
        updated_data = updated.get("data", {})
        assert updated_data.get("gradeLetter") == "C", f"Expected C, got {updated_data.get('gradeLetter')}"

        # 5. GET /grades/transcript/{student_id}
        print("\n=== 5. Testing GET /grades/transcript/{student_id} ===")
        res = client.get("/grades/transcript/STU-2022-001")
        assert res.status_code == 200, f"Expected 200, got {res.status_code}"
        transcript = res.json()
        print(f"Student: {transcript.get('studentName')} ({transcript.get('studentCode')})")
        print(f"Cumulative CGPA: {transcript.get('cgpa')}, Standing: {transcript.get('academic_standing')}")
        print(f"Total Attempted: {transcript.get('total_credits_attempted')} cr, Total Earned: {transcript.get('total_credits_earned')} cr")
        print(f"Courses in transcript: {len(transcript.get('courses', []))}")
        assert len(transcript.get("courses", [])) >= 2, "Expected multiple courses in transcript"

        # 6. GET /grades/stats/summary
        print("\n=== 6. Testing GET /grades/stats/summary ===")
        res = client.get("/grades/stats/summary")
        assert res.status_code == 200, f"Expected 200, got {res.status_code}"
        stats = res.json()
        print(f"Stats Summary: Total Grades={stats.get('total_grades')}, Avg GPA={stats.get('average_gpa')}, Pass Rate={stats.get('pass_percentage')}, Honors Count={stats.get('honors_count')}")
        assert stats.get("total_grades") >= 5

        # 7. DELETE /grades/{id}
        print("\n=== 7. Testing DELETE /grades/{id} ===")
        res = client.delete(f"/grades/{test_grade_id}")
        assert res.status_code == 200, f"Expected 200, got {res.status_code}"
        print(f"Delete response: {res.json().get('message')}")

        # Confirm deleted
        res_after = client.get(f"/grades/{test_grade_id}")
        assert res_after.status_code == 404, f"Expected 404 after deletion, got {res_after.status_code}"
        print(f"Confirmed grade {test_grade_id} is 404 Not Found after deletion.")

        print("\n🎉 ALL 7 GRADE MANAGEMENT INTEGRATION TESTS PASSED 100%!")

if __name__ == "__main__":
    test_grades_integration()

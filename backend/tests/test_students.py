from fastapi import status

def test_get_students_list(client, admin_token):
    headers = {"Authorization": f"Bearer {admin_token}"}
    response = client.get("/api/v1/students/", headers=headers)
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert len(data) == 16
    assert any(s["student_id"] == "BIU2026001" and s["first_name"] == "Vireak" for s in data)

def test_get_student_profile_me(client, student_token):
    headers = {"Authorization": f"Bearer {student_token}"}
    response = client.get("/api/v1/students/profile/me", headers=headers)
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert data["first_name"] == "Vireak"
    assert data["last_name"] == "Sok"
    assert 0.0 < data["cgpa"] <= 4.0
    assert "Software Engineering" in data["program_name"]

def test_student_attendance_stats(client, student_token):
    headers = {"Authorization": f"Bearer {student_token}"}
    response = client.get("/api/v1/attendance/my-stats", headers=headers)
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert data["total_classes"] >= 10
    assert data["attendance_percentage"] > 75.0

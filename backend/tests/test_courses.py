from fastapi import status

def test_get_courses_list(client):
    response = client.get("/api/v1/courses/")
    assert response.status_code == status.HTTP_200_OK
    courses = response.json()
    assert len(courses) >= 10
    codes = [c["code"] for c in courses]
    assert "SE101" in codes
    assert "SE201" in codes

def test_get_classes_list(client):
    response = client.get("/api/v1/classes/")
    assert response.status_code == status.HTTP_200_OK
    classes = response.json()
    assert len(classes) >= 10

def test_get_my_courses_enrolled(client, student_token):
    headers = {"Authorization": f"Bearer {student_token}"}
    response = client.get("/api/v1/enrollments/my-courses", headers=headers)
    assert response.status_code == status.HTTP_200_OK
    enrolled = response.json()
    assert len(enrolled) >= 3
    codes = [e["course_code"] for e in enrolled]
    assert "SE101" in codes

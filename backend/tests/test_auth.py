from fastapi import status

def test_admin_login(client):
    response = client.post("/api/v1/auth/login", json={
        "username": "admin",
        "password": "Admin@2026!"
    })
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert "access_token" in data
    assert "Admin" in data["role"]
    assert data["username"] == "admin"

def test_teacher_login(client):
    response = client.post("/api/v1/auth/login", json={
        "username": "ret.naphut",
        "password": "Teacher@2026!"
    })
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert "Faculty" in data["role"] or "Teacher" in data["role"]

def test_student_login(client):
    response = client.post("/api/v1/auth/login", json={
        "username": "vireak.sok",
        "password": "Student@2026!"
    })
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert "Student" in data["role"]

def test_parent_login(client):
    response = client.post("/api/v1/auth/login", json={
        "username": "sok.bunna@family.beltei.edu.kh",
        "password": "Parent@2026!"
    })
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert "Parent" in data["role"]

def test_login_invalid_password(client):
    response = client.post("/api/v1/auth/login", json={
        "username": "admin",
        "password": "WrongPassword123"
    })
    assert response.status_code == status.HTTP_401_UNAUTHORIZED

def test_get_me_endpoint(client, student_token):
    headers = {"Authorization": f"Bearer {student_token}"}
    response = client.get("/api/v1/auth/me", headers=headers)
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert data["username"] == "vireak.sok"
    assert "Student" in data["role"]
    assert "Vireak Sok" in data["display_name"]

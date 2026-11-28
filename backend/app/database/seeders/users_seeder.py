import uuid
from sqlalchemy.orm import Session
from app.models.user import User
from app.core.security import get_password_hash
from app.core.role_constants import resolve_role_id

DEFAULT_USERS = [
    {
        "id": "062bb990-0a89-4f8a-8cca-8d82fba6f57c",
        "username": "admin",
        "email": "admin@university.edu",
        "full_name": "Arthur Pendelton (Super Admin)",
        "role_id": "ROL-01",
        "password": "AdminSecure123!",
        "department": "Executive Administration",
        "title": "Chancellor & President",
        "phone": "+1 (800) 555-0199"
    },
    {
        "id": "1a2b3c4d-0001-4f8a-8cca-8d82fba6f57c",
        "username": "dr.alan",
        "email": "alan.turing@university.edu",
        "full_name": "Dr. Alan Turing",
        "role_id": "ROL-06",
        "password": "TeacherSecure123!",
        "department": "Department of Computer Science & Software Engineering",
        "title": "Associate Professor",
        "phone": "+1 (555) 234-5678"
    },
    {
        "id": "2b3c4d5e-0002-4f8a-8cca-8d82fba6f57c",
        "username": "sophia.chen",
        "email": "sophia.chen@student.univ.edu",
        "full_name": "Sophia Chen",
        "role_id": "ROL-07",
        "password": "StudentSecure123!",
        "department": "Department of Computer Science & Software Engineering",
        "title": "Undergraduate Scholar",
        "phone": "+1 (555) 345-6789"
    },
    {
        "id": "3c4d5e6f-0003-4f8a-8cca-8d82fba6f57c",
        "username": "robert.chen@family.univ.edu",
        "email": "robert.chen@family.univ.edu",
        "full_name": "Robert & Grace Chen",
        "role_id": "ROL-08",
        "password": "ParentSecure123!",
        "department": "Parent & Family Association",
        "title": "Primary Guardian",
        "phone": "+1 (555) 882-9901"
    },
    {
        "id": "4d5e6f7a-0004-4f8a-8cca-8d82fba6f57c",
        "username": "registrar",
        "email": "registrar@university.edu",
        "full_name": "Dr. Gregory Vance",
        "role_id": "ROL-02",
        "password": "AdminSecure123!",
        "department": "Office of the Academic Registrar",
        "title": "Chief Registrar",
        "phone": "+1 (555) 912-3301"
    },
    {
        "id": "5e6f7a8b-0005-4f8a-8cca-8d82fba6f57c",
        "username": "finance",
        "email": "finance@university.edu",
        "full_name": "Marcus Vance",
        "role_id": "ROL-03",
        "password": "AdminSecure123!",
        "department": "Office of the Bursar & Treasury",
        "title": "University Bursar",
        "phone": "+1 (555) 912-4402"
    },
    {
        "id": "6f7a8b9c-0006-4f8a-8cca-8d82fba6f57c",
        "username": "grace.hopper",
        "email": "grace.hopper@university.edu",
        "full_name": "Dr. Grace Hopper",
        "role_id": "ROL-06",
        "password": "TeacherSecure123!",
        "department": "Department of Computer Science & Software Engineering",
        "title": "Professor of Computer Systems",
        "phone": "+1 (555) 234-5679"
    }
]

def seed_users(db: Session):
    """Seed foundational institutional users idempotently."""
    for u_data in DEFAULT_USERS:
        user = db.query(User).filter(
            (User.username == u_data["username"]) | (User.email == u_data["email"])
        ).first()

        target_role_id = resolve_role_id(u_data["role_id"])

        if not user:
            user = User(
                id=u_data["id"],
                username=u_data["username"],
                email=u_data["email"],
                full_name=u_data["full_name"],
                role_id=target_role_id,
                hashed_password=get_password_hash(u_data["password"]),
                is_active=True,
                department=u_data["department"],
                title=u_data["title"],
                phone=u_data["phone"]
            )
            db.add(user)
        else:
            user.role_id = target_role_id
            user.full_name = u_data["full_name"]
            user.department = u_data["department"]
            user.title = u_data["title"]
            user.phone = u_data["phone"]
            user.is_active = True
    db.flush()

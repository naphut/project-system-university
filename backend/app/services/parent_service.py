import uuid
import random
from typing import Optional
from sqlalchemy.orm import Session
from app.models.user import User
from app.models.role import Role
from app.models.parent import Parent
from app.models.student import Student
from app.core.security import get_password_hash
from app.services.base_service import BaseService

class ParentService(BaseService):
    @staticmethod
    def create_or_link_parent(db: Session, student: Student, guardian_data: dict) -> Optional[Parent]:
        name = (guardian_data.get("name") or guardian_data.get("father_name") or guardian_data.get("primary_contact") or "").strip()
        if not name or name.lower() in ["none", "n/a", "unknown"]:
            return None

        email = (guardian_data.get("email") or "").strip()
        phone = (guardian_data.get("phone") or guardian_data.get("father_phone") or "").strip()
        relation = guardian_data.get("relation") or guardian_data.get("relationship") or "Primary Guardian"
        address = guardian_data.get("address") or getattr(student, "dormitory_room", "742 Evergreen Terrace, Palo Alto, CA")
        occupation = guardian_data.get("occupation")

        parent_user = None
        if email:
            parent_user = db.query(User).filter(User.email == email).first()

        parent_role = db.query(Role).filter((Role.id == "ROL-08") | (Role.name.ilike("%parent%"))).first()
        parent_role_id = parent_role.id if parent_role else "ROL-08"

        if not parent_user:
            # Generate deterministic username
            clean_name = "".join(c for c in name.lower() if c.isalnum())
            base_username = f"parent_{clean_name[:12]}" if clean_name else f"parent_{student.student_id.lower().replace('-', '_')}"
            username = base_username
            attempt = 1
            while db.query(User).filter(User.username == username).first():
                username = f"{base_username}_{attempt}"
                attempt += 1

            if not email:
                email = f"{username}@parents.apex.edu.kh"
                while db.query(User).filter(User.email == email).first():
                    email = f"{username}_{random.randint(100, 999)}@parents.apex.edu.kh"

            parent_user = User(
                id=str(uuid.uuid4()),
                username=username,
                email=email,
                full_name=name,
                phone=phone,
                hashed_password=get_password_hash("parent123"),
                role_id=parent_role_id,
                is_active=True
            )
            db.add(parent_user)
            db.flush()

        parent = db.query(Parent).filter(Parent.user_id == parent_user.id).first()
        if not parent:
            # Generate guardian ID
            gua_count = db.query(Parent).count()
            guardian_id = f"GUA-2026-{str(gua_count + 1).zfill(5)}"
            while db.query(Parent).filter(Parent.guardian_id == guardian_id).first():
                gua_count += 1
                guardian_id = f"GUA-2026-{str(gua_count + 1).zfill(5)}"

            parent = Parent(
                id=str(uuid.uuid4()),
                user_id=parent_user.id,
                guardian_id=guardian_id,
                name=name,
                primary_contact=name,
                relation=relation,
                phone=phone or "+1 (555) 882-9901",
                address=address,
                occupation=occupation
            )
            db.add(parent)
            db.flush()

        # Link parent and student if not already linked
        if student not in parent.students:
            parent.students.append(student)
            db.flush()

        return parent

parent_service = ParentService()

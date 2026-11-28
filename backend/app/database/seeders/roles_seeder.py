import json
from sqlalchemy.orm import Session
from app.models.role import Role
from app.core.role_constants import CANONICAL_ROLES

def seed_roles(db: Session):
    """Seed the 8 canonical institutional roles idempotently."""
    for role_dict in CANONICAL_ROLES:
        role = db.query(Role).filter(Role.id == role_dict["id"]).first()
        perms_json = json.dumps(role_dict["permissions"])
        if not role:
            role = Role(
                id=role_dict["id"],
                name=role_dict["name"],
                description=role_dict["description"],
                permissions=perms_json
            )
            db.add(role)
        else:
            role.name = role_dict["name"]
            role.description = role_dict["description"]
            role.permissions = perms_json
    db.flush()

from enum import Enum

class UserRole(str, Enum):
    ADMIN = "admin"
    TEACHER = "teacher"
    STUDENT = "student"
    PARENT = "parent"

ROLE_PERMISSIONS = {
    UserRole.ADMIN: [
        "users:all", "students:all", "teachers:all", "parents:all",
        "academics:all", "finance:all", "library:all", "reports:all",
        "admissions:all", "examinations:all", "graduation:all"
    ],
    UserRole.TEACHER: [
        "courses:read", "classes:manage", "attendance:mark", "attendance:edit",
        "assignments:manage", "exams:score", "grades:enter", "materials:upload",
        "announcements:publish"
    ],
    UserRole.STUDENT: [
        "courses:view", "registration:enroll", "schedule:view", "attendance:view",
        "assignments:submit", "exams:view", "grades:view", "finance:view",
        "finance:pay", "library:borrow", "library:renew", "documents:request"
    ],
    UserRole.PARENT: [
        "children:view", "attendance:view", "results:view", "schedule:view",
        "finance:view", "finance:pay", "advisor:contact", "announcements:view"
    ]
}

def has_permission(role: str, permission: str) -> bool:
    if role == UserRole.ADMIN:
        return True
    try:
        user_role = UserRole(role.lower())
        perms = ROLE_PERMISSIONS.get(user_role, [])
        return permission in perms or f"{permission.split(':')[0]}:all" in perms
    except ValueError:
        return False

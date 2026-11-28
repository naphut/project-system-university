"""
Canonical Role System Constants for University Management System.
Defines the 8 standardized institutional roles (ROL-01 through ROL-08),
their module permissions, descriptions, and alias mappings for backwards compatibility.
"""

from typing import Dict, List, Any

CANONICAL_ROLES: List[Dict[str, Any]] = [
    {
        "id": "ROL-01",
        "name": "Super Administrator",
        "description": "Unrestricted master access across all administrative modules, security governance, and system settings",
        "permissions": ["*"]
    },
    {
        "id": "ROL-02",
        "name": "Academic Registrar",
        "description": "Full control over student records, academic catalogs, curriculum, admissions, and graduation clearance",
        "permissions": [
            "Academic Curriculum", "Student Management", "Admissions Pipeline",
            "Enrollment Desk", "Class Scheduling", "Examinations",
            "Grades & Transcripts", "Graduation Clearance"
        ]
    },
    {
        "id": "ROL-03",
        "name": "Finance Officer",
        "description": "Access to tuition fee structures, invoices, payment receipts, student balances, and bursar audits",
        "permissions": [
            "Finance & Treasury", "Dashboard & Analytics"
        ]
    },
    {
        "id": "ROL-04",
        "name": "Librarian",
        "description": "Cataloging, book circulation, reservation queues, and overdue fines management",
        "permissions": [
            "Library Circulation"
        ]
    },
    {
        "id": "ROL-05",
        "name": "HR Manager",
        "description": "Employee records, attendance, faculty recruitment, leave management, and payroll processing",
        "permissions": [
            "HR & Payroll", "Faculty Management"
        ]
    },
    {
        "id": "ROL-06",
        "name": "Faculty / Teacher",
        "description": "Course lectures, assignment grading, exam scoring, and classroom attendance",
        "permissions": [
            "Attendance Records", "Grades & Transcripts", "Class Scheduling"
        ]
    },
    {
        "id": "ROL-07",
        "name": "Student",
        "description": "Undergraduate and postgraduate students: class schedules, learning materials, submissions, grades, and tuition invoices",
        "permissions": [
            "Class Scheduling", "Attendance Records", "Grades & Transcripts", "Library Circulation"
        ]
    },
    {
        "id": "ROL-08",
        "name": "Parent / Guardian",
        "description": "Parents and legal guardians: attendance tracking, grade transcripts, and tuition billing for linked children",
        "permissions": [
            "Attendance Records", "Grades & Transcripts"
        ]
    }
]

# Canonical role definition mappings supporting legacy aliases and acronyms
ROLE_ALIAS_MAP: Dict[str, List[str]] = {
    "ROL-01": ["rol-01", "super administrator", "super_admin", "admin", "superadmin", "administrator"],
    "ROL-02": ["rol-02", "academic registrar", "registrar"],
    "ROL-03": ["rol-03", "finance officer", "finance", "bursar", "accountant"],
    "ROL-04": ["rol-04", "librarian", "library"],
    "ROL-05": ["rol-05", "hr manager", "hr", "human resources"],
    "ROL-06": ["rol-06", "faculty / teacher", "teacher", "faculty", "instructor", "professor"],
    "ROL-07": ["rol-07", "student", "undergraduate", "postgraduate"],
    "ROL-08": ["rol-08", "parent / guardian", "parent", "guardian"]
}

# Administrative clearance roles
ADMIN_ROLES: List[str] = ["ROL-01", "ROL-02", "ROL-03", "ROL-04", "ROL-05"]

# Direct lookup dictionaries
ROLE_NAME_BY_ID: Dict[str, str] = {r["id"]: r["name"] for r in CANONICAL_ROLES}
ROLE_ID_BY_NAME: Dict[str, str] = {r["name"].lower(): r["id"] for r in CANONICAL_ROLES}

def resolve_role_id(role_identifier: str) -> str:
    """
    Resolve any role string (ID, canonical name, or alias) to its canonical ROL-XX ID.
    Returns the resolved ROL-XX ID or original uppercase identifier.
    """
    if not role_identifier:
        return "ROL-07"
    cleaned = role_identifier.strip().lower()
    for role_id, aliases in ROLE_ALIAS_MAP.items():
        if cleaned == role_id.lower() or cleaned in aliases:
            return role_id
    return role_identifier.upper()

from typing import List, Optional, Tuple, Any
from datetime import datetime, timezone
import uuid
from fastapi import Depends, Header, HTTPException, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.core.security import decode_access_token
from app.core.exceptions import UnauthorizedException, ForbiddenException, EntityNotFoundException
from app.models.user import User
from app.models.student import Student
from app.models.teacher import Teacher
from app.models.parent import Parent
from app.models.class_model import ClassModel
from app.models.enrollment import Enrollment
from app.models.academic_advisement import AcademicAdvisement
from app.models.audit_log import AuditLog
from app.core.role_constants import ROLE_ALIAS_MAP, ADMIN_ROLES, resolve_role_id

def get_current_user(
    authorization: Optional[str] = Header(None),
    db: Session = Depends(get_db)
) -> User:
    if not authorization or not authorization.startswith("Bearer "):
        raise UnauthorizedException("Missing or invalid Authorization header")

    token = authorization.split(" ")[1]
    payload = decode_access_token(token)
    if not payload or "sub" not in payload:
        raise UnauthorizedException("Invalid access token or signature")

    username_or_id = payload.get("sub")
    user = db.query(User).filter(
        (User.username == username_or_id) | (User.email == username_or_id) | (User.id == username_or_id)
    ).first()

    if not user:
        raise UnauthorizedException("User associated with token does not exist")
    if not user.is_active:
        raise UnauthorizedException("User account is disabled or suspended")

    return user

def user_has_role(user: User, allowed_roles: List[str]) -> bool:
    if not user.role:
        return False
    user_role_id = (user.role_id or user.role.id or "").upper()
    user_role_name = (user.role.name or "").lower()

    normalized_allowed = [r.lower() for r in allowed_roles]

    # Direct match on role ID or role name
    if user_role_id.lower() in normalized_allowed or user_role_name in normalized_allowed:
        return True

    # Check canonical aliases
    for canonical_id, aliases in ROLE_ALIAS_MAP.items():
        if canonical_id.lower() in normalized_allowed or any(a in normalized_allowed for a in aliases):
            if user_role_id == canonical_id or user_role_name in aliases:
                return True

    # Super Admin wildcard
    if user_role_id == "ROL-01" or "super" in user_role_name or user_role_name == "admin":
        return True

    return False

def require_roles(*allowed_roles):
    flat_roles = []
    for r in allowed_roles:
        if isinstance(r, (list, tuple, set)):
            flat_roles.extend(r)
        else:
            flat_roles.append(r)

    def role_checker(current_user: User = Depends(get_current_user)):
        if not user_has_role(current_user, flat_roles):
            raise ForbiddenException(
                f"Operation not permitted for current role. Required: {', '.join(flat_roles)}"
            )
        return current_user
    return role_checker

# Keep require_role as alias
require_role = require_roles

def require_permissions(*required_permissions):
    flat_perms = []
    for p in required_permissions:
        if isinstance(p, (list, tuple, set)):
            flat_perms.extend(p)
        else:
            flat_perms.append(p)

    def permission_checker(current_user: User = Depends(get_current_user)):
        user_role = current_user.role
        if not user_role:
            raise ForbiddenException("User does not have an assigned role")
        
        perms = getattr(user_role, "permission_list", [])
        if "*" in perms:
            return current_user

        for req in flat_perms:
            match = False
            req_prefix = req.split(":")[0] if ":" in req else req
            for p in perms:
                if p == "*" or p == req or p == f"{req_prefix}:*" or f"{p}:*" == req:
                    match = True
                    break
            if not match:
                raise ForbiddenException(f"Missing permission: {req}")
        return current_user
    return permission_checker

def get_optional_user(
    authorization: Optional[str] = Header(None),
    db: Session = Depends(get_db)
) -> Optional[User]:
    if not authorization or not authorization.startswith("Bearer "):
        return None
    try:
        token = authorization.split(" ")[1]
        payload = decode_access_token(token)
        if not payload or "sub" not in payload:
            return None
        username_or_id = payload.get("sub")
        return db.query(User).filter(
            (User.username == username_or_id) | (User.email == username_or_id) | (User.id == username_or_id)
        ).first()
    except Exception:
        return None

def validate_student_access(student_id: str, current_user: User, db: Session) -> Student:
    """
    Validates that current_user has legitimate access to the requested student:
    - Super Admins / Registrars / Staff: Full access
    - Teachers: Access if student is in one of teacher's classes or advised
    - Student: Can ONLY access own record
    - Parent: Can ONLY access own linked children
    """
    student = db.query(Student).filter(
        (Student.id == student_id) | (Student.student_id == student_id) | (Student.national_id == student_id)
    ).first()
    if not student:
        raise EntityNotFoundException("Student", student_id)

    user_role_id = (current_user.role_id or (current_user.role.id if current_user.role else "")).upper()
    role_name = (current_user.role.name if current_user.role else "").lower()

    # 1. Admin/Registrar check
    if user_role_id in ["ROL-01", "ROL-02", "ROL-03", "ROL-04", "ROL-05"] or "admin" in role_name or "registrar" in role_name:
        return student

    # 2. Student self-access check
    if user_role_id == "ROL-07" or "student" in role_name:
        if not current_user.student_profile or current_user.student_profile.id != student.id:
            raise ForbiddenException("Access denied: You can only access your own student record")
        return student

    # 3. Parent child access check
    if user_role_id == "ROL-08" or "parent" in role_name or "guardian" in role_name:
        if not current_user.parent_profile:
            raise ForbiddenException("Access denied: Parent profile not found")
        linked_ids = [c.id for c in current_user.parent_profile.students]
        if student.id not in linked_ids:
            raise ForbiddenException("Access denied: You can only access your linked children")
        return student

    # 4. Teacher class access check
    if user_role_id == "ROL-06" or "teacher" in role_name or "faculty" in role_name:
        if current_user.teacher_profile:
            teacher_id = current_user.teacher_profile.id
            if student.advisor_id == teacher_id:
                return student
            is_student_in_class = any(
                enr.class_obj and enr.class_obj.teacher_id == teacher_id
                for enr in student.enrollments
            )
            if is_student_in_class:
                return student
        raise ForbiddenException("Access denied: Student is not in your assigned classes or advisement")

    raise ForbiddenException("Access denied: Insufficient privileges")

def validate_parent_child_access(student_id: str, current_user: User, db: Session) -> Student:
    """
    Explicitly checks that current_user is a parent and that student_id is one of their linked children.
    """
    if not current_user.parent_profile:
        raise ForbiddenException("Access denied: Guardian account required")
    student = db.query(Student).filter(
        (Student.id == student_id) | (Student.student_id == student_id) | (Student.national_id == student_id)
    ).first()
    if not student:
        raise EntityNotFoundException("Student", student_id)

    linked_ids = [c.id for c in current_user.parent_profile.students]
    if student.id not in linked_ids:
        raise ForbiddenException("Access denied: Requested student is not your linked child")
    return student

def log_administrative_override(
    db: Session,
    user: User,
    action: str,
    resource: str,
    details: str,
    ip_address: Optional[str] = "127.0.0.1"
) -> AuditLog:
    """Logs an explicit administrative override action to audit_logs."""
    log = AuditLog(
        id=f"AUD-{str(uuid.uuid4())[:8]}",
        user_id=user.id,
        action=action,
        resource=resource,
        ip_address=ip_address,
        user_agent="FastAPI Dual Authorization Guard",
        details=details,
        created_at=datetime.now(timezone.utc)
    )
    db.add(log)
    try:
        db.flush()
    except Exception:
        pass
    return log

def require_course_teacher_access(
    class_id: str,
    current_user: User,
    db: Session,
    action: str = "course_operations"
) -> ClassModel:
    """
    Scope A: Course Teacher / Instructor Guard.
    Validates that current_user is assigned to instruct class_id.
    Admins are permitted ONLY with explicit clearance and an indelible audit log entry.
    """
    class_obj = db.query(ClassModel).filter(
        (ClassModel.id == class_id) | (ClassModel.section_code == class_id)
    ).first()
    if not class_obj:
        raise EntityNotFoundException("Class", class_id)

    user_role_id = (current_user.role_id or (current_user.role.id if current_user.role else "")).upper()
    role_name = (current_user.role.name if current_user.role else "").lower()

    # 1. Audited Admin / Registrar clearance
    if user_role_id in ["ROL-01", "ROL-02"] or "admin" in role_name or "registrar" in role_name:
        log_administrative_override(
            db=db,
            user=current_user,
            action=f"ADMIN_OVERRIDE_{action.upper()}",
            resource=f"class:{class_obj.id}",
            details=f"Admin {current_user.username} executed {action} on class {class_obj.id}"
        )
        return class_obj

    # 2. Strict Teacher verification
    if user_role_id == "ROL-06" or "teacher" in role_name or "faculty" in role_name:
        if not current_user.teacher_profile:
            raise ForbiddenException("Access denied: Faculty profile required")
        if class_obj.teacher_id != current_user.teacher_profile.id:
            raise ForbiddenException("Access denied: You are not assigned to instruct this class section")
        return class_obj

    raise ForbiddenException("Access denied: Course instructor credentials required")

# Alias for backward compatibility
validate_teacher_class_access = require_course_teacher_access

def require_student_in_class_access(
    class_id: str,
    student_id: str,
    current_user: User,
    db: Session
) -> Tuple[ClassModel, Student]:
    """
    Validates that:
    1. current_user has teacher authorization for class_id.
    2. student_id is legitimately enrolled in class_id.
    Prevents IDOR attacks where a teacher attempts to modify records of an un-enrolled student.
    """
    class_obj = require_course_teacher_access(class_id, current_user, db, action="student_roster_check")

    student = db.query(Student).filter(
        (Student.id == student_id) | (Student.student_id == student_id) | (Student.national_id == student_id)
    ).first()
    if not student:
        raise EntityNotFoundException("Student", student_id)

    is_enrolled = db.query(Enrollment).filter(
        Enrollment.class_id == class_obj.id,
        Enrollment.student_id == student.id,
        Enrollment.status.in_(["Enrolled", "Active", "Approved", "Completed"])
    ).first()

    if not is_enrolled:
        raise ForbiddenException(f"Access denied: Student {student.student_id or student.id} is not enrolled in class {class_obj.id}")

    return class_obj, student

def require_academic_advisor_access(
    student_id: str,
    current_user: User,
    db: Session,
    action: str = "advising_access"
) -> Tuple[Optional[Teacher], Student, Optional[AcademicAdvisement]]:
    """
    Scope B: Academic Advisor Guard.
    Validates that current_user is the assigned, active academic advisor for student_id.
    Advisors can view complete CGPA, academic standing, cumulative transcripts, and counseling notes.
    Admins are permitted with explicit clearance and audit logging.
    Course instructors who do not advise this student are REJECTED with HTTP 403 Forbidden.
    """
    student = db.query(Student).filter(
        (Student.id == student_id) | (Student.student_id == student_id) | (Student.national_id == student_id)
    ).first()
    if not student:
        raise EntityNotFoundException("Student", student_id)

    user_role_id = (current_user.role_id or (current_user.role.id if current_user.role else "")).upper()
    role_name = (current_user.role.name if current_user.role else "").lower()

    # 1. Audited Admin / Registrar clearance
    if user_role_id in ["ROL-01", "ROL-02"] or "admin" in role_name or "registrar" in role_name:
        log_administrative_override(
            db=db,
            user=current_user,
            action=f"ADMIN_OVERRIDE_{action.upper()}",
            resource=f"student:{student.id}",
            details=f"Admin {current_user.username} accessed advising records for student {student.student_id or student.id}"
        )
        return None, student, None

    # 2. Strict Teacher Advisor verification
    if user_role_id == "ROL-06" or "teacher" in role_name or "faculty" in role_name:
        if not current_user.teacher_profile:
            raise ForbiddenException("Access denied: Faculty profile required")
        teacher = current_user.teacher_profile

        # Check dedicated AcademicAdvisement record
        adv_record = db.query(AcademicAdvisement).filter(
            AcademicAdvisement.student_id == student.id,
            AcademicAdvisement.advisor_id == teacher.id,
            AcademicAdvisement.status == "Active"
        ).first()

        # Fallback to student.advisor_id
        if not adv_record and student.advisor_id == teacher.id:
            adv_record = AcademicAdvisement(
                id=f"ADV-{student.student_id or student.id[:8]}",
                student_id=student.id,
                advisor_id=teacher.id,
                advising_type="Academic Advising",
                status="Active"
            )
            db.add(adv_record)
            db.flush()

        if not adv_record:
            raise ForbiddenException(
                f"Access denied: You are not the active academic advisor for student {student.first_name} {student.last_name}. "
                "Course instructors may only access class-specific evaluations."
            )

        return teacher, student, adv_record

    raise ForbiddenException("Access denied: Academic advisor credentials required")

def require_advisee_or_student_access(student_id: str, current_user: User, db: Session) -> Student:
    """
    Validates access to cumulative transcripts & full CGPA:
    - Student: self-access only
    - Parent: linked child only
    - Teacher: ONLY active Academic Advisor (course instructors are forbidden)
    - Admin: Audited access
    """
    student = db.query(Student).filter(
        (Student.id == student_id) | (Student.student_id == student_id) | (Student.national_id == student_id)
    ).first()
    if not student:
        raise EntityNotFoundException("Student", student_id)

    user_role_id = (current_user.role_id or (current_user.role.id if current_user.role else "")).upper()
    role_name = (current_user.role.name if current_user.role else "").lower()

    # 1. Admin/Registrar
    if user_role_id in ["ROL-01", "ROL-02"] or "admin" in role_name or "registrar" in role_name:
        log_administrative_override(
            db=db,
            user=current_user,
            action="ADMIN_VIEW_TRANSCRIPT",
            resource=f"student:{student.id}",
            details=f"Admin {current_user.username} viewed full transcript for student {student.student_id or student.id}"
        )
        return student

    # 2. Student self-access
    if user_role_id == "ROL-07" or "student" in role_name:
        if not current_user.student_profile or current_user.student_profile.id != student.id:
            raise ForbiddenException("Access denied: You can only access your own academic record")
        return student

    # 3. Parent child access
    if user_role_id == "ROL-08" or "parent" in role_name or "guardian" in role_name:
        if not current_user.parent_profile:
            raise ForbiddenException("Access denied: Parent profile not found")
        linked_ids = [c.id for c in current_user.parent_profile.students]
        if student.id not in linked_ids:
            raise ForbiddenException("Access denied: You can only access your linked children's records")
        return student

    # 4. Teacher: ONLY if active academic advisor!
    if user_role_id == "ROL-06" or "teacher" in role_name or "faculty" in role_name:
        require_academic_advisor_access(student.id, current_user, db, action="view_transcript")
        return student

    raise ForbiddenException("Access denied: Insufficient privileges")

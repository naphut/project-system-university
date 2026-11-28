import json
import uuid
import random
from typing import Optional, List, Dict, Any
from datetime import datetime, timezone
from sqlalchemy.orm import Session
from sqlalchemy import or_, desc

from app.models.user import User
from app.models.role import Role
from app.models.audit_log import AuditLog
from app.models.teacher import Teacher
from app.models.student import Student
from app.models.department import Department
from app.models.program import Program
from app.core.security import get_password_hash
from app.schemas.user import (
    UserCreate, UserUpdate, UserPasswordReset, UserStatusToggle,
    RoleCreate, RoleUpdate, AuditLogCreate
)
from app.services.base_service import BaseService

DEFAULT_MODULES = [
    "Dashboard & Analytics",
    "University & Campuses",
    "Academic Curriculum",
    "Student Management",
    "Faculty Management",
    "Admissions Pipeline",
    "Enrollment Desk",
    "Class Scheduling",
    "Attendance Records",
    "Examinations",
    "Grades & Transcripts",
    "Finance & Treasury",
    "Library Circulation",
    "HR & Payroll",
    "Graduation Clearance",
    "System Settings"
]

class UserService(BaseService):
    @staticmethod
    def parse_name(full_name: Optional[str]) -> tuple:
        clean = (full_name or "").strip()
        for prefix in ["Prof. Dr.", "Prof.", "Dr.", "Mr.", "Ms.", "Mrs."]:
            if clean.startswith(prefix):
                clean = clean[len(prefix):].strip()
                break
        parts = clean.split()
        first_name = parts[0] if parts else "Member"
        last_name = " ".join(parts[1:]) if len(parts) > 1 else ""
        return first_name, last_name

    @staticmethod
    def resolve_role(db: Session, role_or_id: Optional[str]) -> Optional[Role]:
        if not role_or_id:
            return None
        raw = str(role_or_id).strip()
        # 1. Exact match on id or name
        role = db.query(Role).filter(or_(Role.id == raw, Role.name.ilike(raw))).first()
        if role:
            return role

        lower = raw.lower()
        # 2. Keyword/Synonym mapping to canonical institutional roles
        if "teach" in lower or "facult" in lower:
            return db.query(Role).filter(or_(Role.id == "ROL-06", Role.name.ilike("%faculty%"), Role.name.ilike("%teacher%"))).first()
        if "student" in lower:
            return db.query(Role).filter(or_(Role.id == "ROL-07", Role.name.ilike("%student%"))).first()
        if "parent" in lower or "guardian" in lower:
            return db.query(Role).filter(or_(Role.id == "ROL-08", Role.name.ilike("%parent%"))).first()
        if "admin" in lower or "super" in lower:
            return db.query(Role).filter(or_(Role.id == "ROL-01", Role.name.ilike("%super admin%"), Role.name.ilike("%admin%"))).first()
        if "registrar" in lower:
            return db.query(Role).filter(or_(Role.id == "ROL-02", Role.name.ilike("%registrar%"))).first()
        if "finance" in lower or "bursar" in lower:
            return db.query(Role).filter(or_(Role.id == "ROL-03", Role.name.ilike("%finance%"))).first()
        if "librar" in lower:
            return db.query(Role).filter(or_(Role.id == "ROL-04", Role.name.ilike("%librar%"))).first()
        if "hr" in lower or "human" in lower:
            return db.query(Role).filter(or_(Role.id == "ROL-05", Role.name.ilike("%hr%"))).first()

        # 3. Substring match
        return db.query(Role).filter(Role.name.ilike(f"%{raw}%")).first()

    # ==================== User Operations ====================
    @staticmethod
    def get_users(
        db: Session,
        role: Optional[str] = None,
        status: Optional[str] = None,
        search: Optional[str] = None,
        skip: int = 0,
        limit: int = 100
    ) -> List[User]:
        query = db.query(User)
        if role:
            clean_role = role.strip()
            resolved = UserService.resolve_role(db, clean_role)
            if resolved:
                query = query.filter(User.role_id == resolved.id)
            else:
                query = query.join(User.role).filter(
                    or_(Role.name.ilike(f"%{clean_role}%"), Role.id == clean_role)
                )
        if status:
            if status.lower() == "active":
                query = query.filter(User.is_active == True)
            elif status.lower() in ["inactive", "suspended"]:
                query = query.filter(User.is_active == False)
        if search:
            term = f"%{search.strip()}%"
            query = query.filter(
                or_(
                    User.username.ilike(term),
                    User.email.ilike(term),
                    User.full_name.ilike(term),
                    User.department.ilike(term)
                )
            )
        return query.order_by(desc(User.created_at)).offset(skip).limit(limit).all()

    @staticmethod
    def get_user_by_id(db: Session, identifier: str) -> Optional[User]:
        return db.query(User).filter(
            or_(User.id == identifier, User.username == identifier, User.email == identifier)
        ).first()

    @staticmethod
    def create_user(db: Session, payload: UserCreate, operator_user_id: Optional[str] = None) -> User:
        # Check duplicate
        existing = db.query(User).filter(
            or_(User.username == payload.username, User.email == payload.email)
        ).first()
        if existing:
            raise ValueError(f"Username '{payload.username}' or email '{payload.email}' already exists.")

        # Resolve role_id
        role_obj = UserService.resolve_role(db, payload.role_id or payload.role)
        if not role_obj:
            role_obj = db.query(Role).filter(Role.id == "ROL-01").first() or db.query(Role).first()
        role_id = role_obj.id if role_obj else str(uuid.uuid4())

        password_to_hash = payload.password or "Admin123!"
        new_user = User(
            id=str(uuid.uuid4()),
            username=payload.username.strip(),
            email=payload.email.strip().lower(),
            full_name=payload.full_name or payload.name or payload.username,
            department=payload.department or "General Administration",
            phone=payload.phone,
            hashed_password=get_password_hash(password_to_hash),
            role_id=role_id,
            is_active=payload.is_active if payload.is_active is not None else True,
            last_login="Never"
        )
        db.add(new_user)
        db.commit()
        db.refresh(new_user)

        # Bidirectional profile creation for Faculty & Students
        role_name_upper = role_obj.name.upper() if role_obj else ""
        if "TEACHER" in role_name_upper or "FACULTY" in role_name_upper:
            fn, ln = UserService.parse_name(new_user.full_name)
            new_teacher = Teacher(
                id=f"TCH-{uuid.uuid4().hex[:6].upper()}",
                user_id=new_user.id,
                employee_id=f"PROF-{random.randint(1000, 9999)}",
                first_name=fn,
                last_name=ln if ln else "Faculty",
                title=new_user.title or "Assistant Professor",
                department_id="DEP-01",
                phone=new_user.phone or "+1 (555) 000-0000",
                avatar=new_user.avatar,
                employment_type="Full-Time Permanent"
            )
            db.add(new_teacher)
            db.commit()
        elif "STUDENT" in role_name_upper:
            fn, ln = UserService.parse_name(new_user.full_name)
            new_student = Student(
                id=f"STU-{uuid.uuid4().hex[:6].upper()}",
                user_id=new_user.id,
                student_id=f"STU-2026-{random.randint(100, 999)}",
                first_name=fn,
                last_name=ln if ln else "Student",
                phone=new_user.phone or "+1 (555) 000-0000",
                avatar=new_user.avatar,
                program_id="PRG-01",
                academic_status="Active" if new_user.is_active else "Suspended"
            )
            db.add(new_student)
            db.commit()

        # Record audit log
        UserService.create_audit_log(
            db,
            AuditLogCreate(
                action="USER_CREATE",
                resource=f"User: @{new_user.username}",
                details=f"Created user account @{new_user.username} ({new_user.email})",
                user_id=operator_user_id
            )
        )
        return new_user

    @staticmethod
    def update_user(db: Session, identifier: str, payload: UserUpdate, operator_user_id: Optional[str] = None) -> Optional[User]:
        user = UserService.get_user_by_id(db, identifier)
        if not user:
            return None

        if payload.username and payload.username.strip() != user.username:
            new_un = payload.username.strip()
            dup = db.query(User).filter(User.username == new_un, User.id != user.id).first()
            if dup:
                raise ValueError(f"Username '{new_un}' is already taken.")
            user.username = new_un
        if payload.email and payload.email.strip().lower() != user.email:
            new_em = payload.email.strip().lower()
            dup = db.query(User).filter(User.email == new_em, User.id != user.id).first()
            if dup:
                raise ValueError(f"Email '{new_em}' is already in use.")
            user.email = new_em
        if payload.full_name is not None:
            user.full_name = payload.full_name
        elif payload.name is not None:
            user.full_name = payload.name
        if payload.department is not None:
            user.department = payload.department
        if payload.phone is not None:
            user.phone = payload.phone
        if payload.is_active is not None:
            user.is_active = payload.is_active
        elif payload.status is not None:
            user.is_active = (payload.status.lower() == "active")
        if payload.password:
            user.hashed_password = get_password_hash(payload.password)

        if payload.avatar is not None:
            user.avatar = payload.avatar
        elif payload.avatar_url is not None:
            user.avatar = payload.avatar_url

        if payload.role_id or payload.role:
            role_obj = UserService.resolve_role(db, payload.role_id or payload.role)
            if role_obj:
                user.role_id = role_obj.id

        current_role_name = (user.role.name.upper() if user.role else "")

        # Bidirectional sync to linked Student profile
        if getattr(user, "student_profile", None):
            sp = user.student_profile
            if user.avatar:
                sp.avatar = user.avatar
            if user.full_name:
                fn, ln = UserService.parse_name(user.full_name)
                sp.first_name = fn
                sp.last_name = ln
            if user.phone is not None:
                sp.phone = user.phone
            if user.is_active is not None:
                sp.academic_status = "Active" if user.is_active else "Suspended"
            if user.department:
                prog = db.query(Program).filter(Program.name.ilike(f"%{user.department}%")).first()
                if prog:
                    sp.program_id = prog.id
        elif "STUDENT" in current_role_name:
            fn, ln = UserService.parse_name(user.full_name or user.username)
            new_student = Student(
                id=f"STU-{uuid.uuid4().hex[:6].upper()}",
                user_id=user.id,
                student_id=f"STU-2026-{random.randint(100, 999)}",
                first_name=fn,
                last_name=ln if ln else "Student",
                phone=user.phone or "+1 (555) 000-0000",
                avatar=user.avatar,
                program_id="PRG-01",
                academic_status="Active" if user.is_active else "Suspended"
            )
            db.add(new_student)

        # Bidirectional sync to linked Teacher profile
        if getattr(user, "teacher_profile", None):
            tp = user.teacher_profile
            if user.avatar:
                tp.avatar = user.avatar
            if user.full_name:
                fn, ln = UserService.parse_name(user.full_name)
                tp.first_name = fn
                tp.last_name = ln
            if user.phone is not None:
                tp.phone = user.phone
            if user.is_active is not None:
                tp.status = "Active" if user.is_active else "On Leave"
            if user.department:
                dept = db.query(Department).filter(Department.name.ilike(f"%{user.department}%")).first()
                if dept:
                    tp.department_id = dept.id
        elif "TEACHER" in current_role_name or "FACULTY" in current_role_name:
            fn, ln = UserService.parse_name(user.full_name or user.username)
            new_teacher = Teacher(
                id=f"TCH-{uuid.uuid4().hex[:6].upper()}",
                user_id=user.id,
                employee_id=f"PROF-{random.randint(1000, 9999)}",
                first_name=fn,
                last_name=ln if ln else "Faculty",
                title=user.title or "Assistant Professor",
                department_id="DEP-01",
                phone=user.phone or "+1 (555) 000-0000",
                avatar=user.avatar,
                employment_type="Full-Time Permanent"
            )
            db.add(new_teacher)

        user.updated_at = datetime.now(timezone.utc)
        db.commit()
        db.refresh(user)

        UserService.create_audit_log(
            db,
            AuditLogCreate(
                action="USER_UPDATE",
                resource=f"User: @{user.username}",
                details=f"Updated profile for user @{user.username}",
                user_id=operator_user_id
            )
        )
        return user

    @staticmethod
    def toggle_user_status(db: Session, identifier: str, is_active: Optional[bool] = None, operator_user_id: Optional[str] = None) -> Optional[User]:
        user = UserService.get_user_by_id(db, identifier)
        if not user:
            return None
        if is_active is None:
            user.is_active = not user.is_active
        else:
            user.is_active = is_active

        # Sync linked student & teacher status
        if getattr(user, "student_profile", None):
            user.student_profile.academic_status = "Active" if user.is_active else "Suspended"
        if getattr(user, "teacher_profile", None):
            user.teacher_profile.status = "Active" if user.is_active else "On Leave"

        user.updated_at = datetime.now(timezone.utc)
        db.commit()
        db.refresh(user)

        status_label = "Activated" if user.is_active else "Suspended"
        UserService.create_audit_log(
            db,
            AuditLogCreate(
                action=f"USER_{status_label.upper()}",
                resource=f"User: @{user.username}",
                details=f"Account status switched to {status_label}",
                user_id=operator_user_id
            )
        )
        return user

    @staticmethod
    def reset_password(db: Session, identifier: str, new_password: str, operator_user_id: Optional[str] = None) -> Optional[User]:
        user = UserService.get_user_by_id(db, identifier)
        if not user:
            return None
        user.hashed_password = get_password_hash(new_password)
        user.updated_at = datetime.now(timezone.utc)
        db.commit()
        db.refresh(user)

        UserService.create_audit_log(
            db,
            AuditLogCreate(
                action="PASSWORD_RESET",
                resource=f"User: @{user.username}",
                details=f"Administrative password reset applied for @{user.username}",
                user_id=operator_user_id
            )
        )
        return user

    @staticmethod
    def delete_user(db: Session, identifier: str, operator_user_id: Optional[str] = None) -> bool:
        user = UserService.get_user_by_id(db, identifier)
        if not user:
            return False
        # Do not delete default admin
        if user.username == "admin":
            raise ValueError("The master root administrator account (@admin) cannot be deleted.")

        username_tag = user.username

        # Decouple foreign keys referencing this user
        try:
            from app.models.notification import Notification
            from app.models.session import UserSession
            from app.models.audit_log import AuditLog

            db.query(Notification).filter(Notification.user_id == user.id).delete(synchronize_session=False)
            db.query(UserSession).filter(UserSession.user_id == user.id).delete(synchronize_session=False)
            db.query(AuditLog).filter(AuditLog.user_id == user.id).update({"user_id": None}, synchronize_session=False)
        except Exception:
            pass

        # Safely decouple classes and advised students if teacher
        if getattr(user, "teacher_profile", None):
            tp = user.teacher_profile
            try:
                from app.models.class_model import ClassModel
                from app.models.student import Student
                db.query(ClassModel).filter(ClassModel.teacher_id == tp.id).update({"teacher_id": None}, synchronize_session=False)
                db.query(Student).filter(Student.advisor_id == tp.id).update({"advisor_id": None}, synchronize_session=False)
            except Exception:
                pass
            db.delete(tp)

        # Safely decouple children if student
        if getattr(user, "student_profile", None):
            sp = user.student_profile
            try:
                sp.parents.clear()
                from app.models.attendance import Attendance
                from app.models.grade import Grade
                from app.models.enrollment import Enrollment
                from app.models.assignment import AssignmentSubmission
                from app.models.graduation import Graduation
                from app.models.library import LibraryLoan
                from app.models.payment import Payment
                from app.models.invoice import Invoice
                from app.models.scholarship import StudentScholarship

                db.query(Attendance).filter(Attendance.student_id == sp.id).delete(synchronize_session=False)
                db.query(Grade).filter(Grade.student_id == sp.id).delete(synchronize_session=False)
                db.query(Enrollment).filter(Enrollment.student_id == sp.id).delete(synchronize_session=False)
                db.query(AssignmentSubmission).filter(AssignmentSubmission.student_id == sp.id).delete(synchronize_session=False)
                db.query(Graduation).filter(Graduation.student_id == sp.id).delete(synchronize_session=False)
                db.query(LibraryLoan).filter(LibraryLoan.student_id == sp.id).delete(synchronize_session=False)
                db.query(Payment).filter(Payment.student_id == sp.id).delete(synchronize_session=False)
                db.query(Invoice).filter(Invoice.student_id == sp.id).delete(synchronize_session=False)
                db.query(StudentScholarship).filter(StudentScholarship.student_id == sp.id).delete(synchronize_session=False)
            except Exception:
                pass
            db.delete(sp)

        if getattr(user, "parent_profile", None):
            pp = user.parent_profile
            try:
                pp.students.clear()
            except Exception:
                pass
            db.delete(pp)

        db.delete(user)
        db.commit()

        UserService.create_audit_log(
            db,
            AuditLogCreate(
                action="USER_DELETE",
                resource=f"User: @{username_tag}",
                details=f"Permanently de-provisioned account @{username_tag}",
                user_id=operator_user_id
            )
        )
        return True

    # ==================== Role Operations ====================
    @staticmethod
    def get_roles(db: Session) -> List[Role]:
        return db.query(Role).all()

    @staticmethod
    def get_role_by_id(db: Session, identifier: str) -> Optional[Role]:
        return db.query(Role).filter(
            or_(Role.id == identifier, Role.name == identifier)
        ).first()

    @staticmethod
    def create_role(db: Session, payload: RoleCreate, operator_user_id: Optional[str] = None) -> Role:
        existing = db.query(Role).filter(Role.name.ilike(payload.name.strip())).first()
        if existing:
            raise ValueError(f"Role '{payload.name}' already exists.")

        perms_str = json.dumps(payload.permissions or [])
        new_role = Role(
            id=payload.id or f"ROL-{str(uuid.uuid4())[:8].upper()}",
            name=payload.name.strip(),
            description=payload.description or "",
            permissions=perms_str
        )
        db.add(new_role)
        db.commit()
        db.refresh(new_role)

        UserService.create_audit_log(
            db,
            AuditLogCreate(
                action="ROLE_CREATE",
                resource=f"Role: {new_role.name}",
                details=f"Created security role {new_role.name} ({new_role.id})",
                user_id=operator_user_id
            )
        )
        return new_role

    @staticmethod
    def update_role(db: Session, identifier: str, payload: RoleUpdate, operator_user_id: Optional[str] = None) -> Optional[Role]:
        role = UserService.get_role_by_id(db, identifier)
        if not role:
            return None

        if payload.name:
            role.name = payload.name.strip()
        if payload.description is not None:
            role.description = payload.description
        if payload.permissions is not None:
            role.permissions = json.dumps(payload.permissions)

        db.commit()
        db.refresh(role)

        UserService.create_audit_log(
            db,
            AuditLogCreate(
                action="ROLE_UPDATE",
                resource=f"Role: {role.name}",
                details=f"Updated permissions / configuration for {role.name}",
                user_id=operator_user_id
            )
        )
        return role

    @staticmethod
    def delete_role(db: Session, identifier: str, operator_user_id: Optional[str] = None) -> bool:
        role = UserService.get_role_by_id(db, identifier)
        if not role:
            return False

        # Protect standard institutional roles
        protected_roles = [
            "ADMIN", "TEACHER", "STUDENT", "PARENT", "SUPER ADMINISTRATOR",
            "FACULTY / TEACHER", "PARENT / GUARDIAN", "ACADEMIC REGISTRAR",
            "FINANCE OFFICER", "LIBRARIAN", "HR MANAGER"
        ]
        if role.name.upper() in protected_roles or role.id in ["ROL-01", "ROL-02", "ROL-03", "ROL-04", "ROL-05", "ROL-06", "ROL-07", "ROL-08"]:
            raise ValueError(f"Role '{role.name}' is an institutional system-protected role and cannot be deleted.")

        role_name = role.name
        db.delete(role)
        db.commit()

        UserService.create_audit_log(
            db,
            AuditLogCreate(
                action="ROLE_DELETE",
                resource=f"Role: {role_name}",
                details=f"Deleted security role {role_name}",
                user_id=operator_user_id
            )
        )
        return True

    # ==================== Permission Matrix Operations ====================
    @staticmethod
    def get_permission_matrix(db: Session) -> Dict[str, Any]:
        roles = db.query(Role).all()
        role_names = [r.name for r in roles]

        matrix = {}
        for mod in DEFAULT_MODULES:
            matrix[mod] = {}
            for r in roles:
                perms = r.permission_list
                # Super Admin or admin gets everything
                if r.name.upper() in ["ADMIN", "SUPER ADMINISTRATOR"] or "*" in perms:
                    matrix[mod][r.name] = True
                elif mod in perms:
                    matrix[mod][r.name] = True
                else:
                    matrix[mod][r.name] = False

        return {
            "modules": DEFAULT_MODULES,
            "roles": role_names,
            "matrix": matrix
        }

    @staticmethod
    def update_permission_matrix(db: Session, matrix_data: Any, operator_user_id: Optional[str] = None) -> Dict[str, Any]:
        # Handle nested wrapper if present
        if isinstance(matrix_data, dict) and "matrix" in matrix_data and isinstance(matrix_data["matrix"], dict):
            matrix_data = matrix_data["matrix"]

        roles = db.query(Role).all()
        role_map = {r.name: r for r in roles}

        # Clear non-star permissions for roles and rebuild
        role_perms_acc: Dict[str, List[str]] = {r.name: [] for r in roles}

        if isinstance(matrix_data, dict):
            for mod, allowed in matrix_data.items():
                if isinstance(allowed, dict):
                    allowed_roles = [r for r, enabled in allowed.items() if enabled]
                elif isinstance(allowed, list):
                    allowed_roles = [r for r in allowed if isinstance(r, str)]
                else:
                    allowed_roles = []

                for rname in allowed_roles:
                    if rname in role_perms_acc and mod not in role_perms_acc[rname]:
                        role_perms_acc[rname].append(mod)

        for rname, r_obj in role_map.items():
            if r_obj.name.upper() in ["ADMIN", "SUPER ADMINISTRATOR"]:
                # Keep superadmin with wildcard
                r_obj.permissions = json.dumps(["*"] + role_perms_acc.get(rname, []))
            else:
                r_obj.permissions = json.dumps(role_perms_acc.get(rname, []))

        db.commit()

        UserService.create_audit_log(
            db,
            AuditLogCreate(
                action="RBAC_MATRIX_UPDATE",
                resource="Security Matrix",
                details="Updated functional module access permissions across institutional roles",
                user_id=operator_user_id
            )
        )
        return UserService.get_permission_matrix(db)

    # ==================== Audit Log Operations ====================
    @staticmethod
    def get_audit_logs(
        db: Session,
        action: Optional[str] = None,
        search: Optional[str] = None,
        skip: int = 0,
        limit: int = 100
    ) -> List[AuditLog]:
        query = db.query(AuditLog)
        if action:
            query = query.filter(AuditLog.action.ilike(f"%{action.strip()}%"))
        if search:
            term = f"%{search.strip()}%"
            query = query.filter(
                or_(
                    AuditLog.action.ilike(term),
                    AuditLog.resource.ilike(term),
                    AuditLog.details.ilike(term),
                    AuditLog.ip_address.ilike(term)
                )
            )
        return query.order_by(desc(AuditLog.created_at)).offset(skip).limit(limit).all()

    @staticmethod
    def create_audit_log(db: Session, payload: AuditLogCreate) -> AuditLog:
        log = AuditLog(
            id=f"LOG-{str(uuid.uuid4())[:8].upper()}",
            user_id=payload.user_id,
            action=payload.action,
            resource=payload.resource or payload.target or "System",
            ip_address=payload.ip_address or "127.0.0.1",
            user_agent="Apex-Admin/1.0",
            details=payload.details or "",
            created_at=datetime.now(timezone.utc)
        )
        db.add(log)
        db.commit()
        db.refresh(log)
        return log

    # ==================== Summary Stats ====================
    @staticmethod
    def get_stats(db: Session) -> Dict[str, Any]:
        users = db.query(User).all()
        roles = db.query(Role).all()
        audit_count = db.query(AuditLog).count()

        total_users = len(users)
        active_users = sum(1 for u in users if u.is_active)
        inactive_users = total_users - active_users
        total_roles = len(roles)

        admin_count = sum(1 for u in users if u.role and ("ADMIN" in u.role.name.upper() or "SUPER" in u.role.name.upper()))
        registrar_count = sum(1 for u in users if u.role and "REGISTRAR" in u.role.name.upper())
        faculty_count = sum(1 for u in users if u.role and ("TEACHER" in u.role.name.upper() or "FACULTY" in u.role.name.upper()))
        student_count = sum(1 for u in users if u.role and "STUDENT" in u.role.name.upper())

        return {
            "totalUsers": total_users,
            "activeUsers": active_users,
            "inactiveUsers": inactive_users,
            "totalRoles": total_roles,
            "totalAuditLogs": audit_count,
            "adminUsersCount": admin_count,
            "registrarCount": registrar_count,
            "facultyCount": faculty_count,
            "studentCount": student_count
        }

user_service = UserService()

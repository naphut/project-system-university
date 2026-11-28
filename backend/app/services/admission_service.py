import uuid
from datetime import date, timedelta, datetime, timezone
from typing import Optional, Dict, Any
from sqlalchemy.orm import Session
from app.models.admission import Admission
from app.models.user import User
from app.models.role import Role
from app.models.student import Student
from app.models.teacher import Teacher
from app.models.academic_advisement import AcademicAdvisement
from app.models.invoice import Invoice
from app.models.audit_log import AuditLog
from app.core.security import get_password_hash
from app.services.id_service import id_service
from app.services.parent_service import parent_service
from app.services.enrollment_service import enrollment_service
from app.services.base_service import BaseService

class AdmissionService(BaseService):
    @staticmethod
    def enroll_applicant_as_student(db: Session, admission_id: str, operator_id: Optional[str] = None) -> Dict[str, Any]:
        """
        Executes atomic matriculation from admission application to student:
        1. Validates admission record
        2. Creates/links user account with Student role (ROL-07)
        3. Generates safe sequential Student ID (STU-2026-XXXXX)
        4. Creates student profile
        5. Creates or links guardian account (ROL-08) & parent_student association
        6. Enrolls required Year 1 Semester 1 classes
        7. Issues matriculation invoice (INV-2026-XXXXX)
        8. Updates admission status to Enrolled
        9. Records audit log
        All operations run atomically; failure in any sub-step rolls back the transaction.
        """
        try:
            a = db.query(Admission).filter(
                (Admission.id == admission_id) | (Admission.application_number == admission_id)
            ).first()
            if not a:
                raise ValueError(f"Application '{admission_id}' not found")

            # Check if already enrolled
            if a.status == "Enrolled" and a.enrolled_student_id:
                existing_stu = db.query(Student).filter(Student.student_id == a.enrolled_student_id).first()
                if existing_stu:
                    return {
                        "status": "already_enrolled",
                        "student_id": existing_stu.student_id,
                        "student": existing_stu,
                        "message": "Student is already enrolled."
                    }

            clean_name = (a.candidate_name or "").strip()
            parts = clean_name.split()
            first_name = a.first_name or (parts[0] if parts else "Student")
            last_name = a.last_name or (" ".join(parts[1:]) if len(parts) > 1 else "Applicant")

            # 1. User lookup or creation
            student_role = db.query(Role).filter((Role.id == "ROL-07") | (Role.name.ilike("%student%"))).first()
            student_role_id = student_role.id if student_role else "ROL-07"

            user = db.query(User).filter(User.email == a.email).first()
            if not user:
                base_username = (a.email.split("@")[0] if a.email else f"{first_name.lower()}.{last_name.lower()}").strip()
                username = base_username
                attempt = 1
                while db.query(User).filter(User.username == username).first():
                    username = f"{base_username}_{attempt}"
                    attempt += 1

                user = User(
                    id=str(uuid.uuid4()),
                    username=username,
                    email=a.email,
                    full_name=f"{first_name} {last_name}",
                    phone=a.phone,
                    hashed_password=get_password_hash("student123"),
                    role_id=student_role_id,
                    is_active=True
                )
                db.add(user)
                db.flush()

            # 2. Check or create Student Profile
            student = db.query(Student).filter(
                (Student.user_id == user.id) | 
                (Student.national_id == a.application_number) |
                (Student.student_id == a.enrolled_student_id)
            ).first()

            if not student:
                gen_student_id = id_service.generate_student_id(db, year=2026)
                student = Student(
                    id=str(uuid.uuid4()),
                    user_id=user.id,
                    student_id=gen_student_id,
                    national_id=a.national_id or a.application_number,
                    first_name=first_name,
                    last_name=last_name,
                    phone=a.phone,
                    program_id=a.program_id,
                    year_level="Year 1 (Freshman)",
                    cgpa=float(a.high_school_gpa or 3.85),
                    credits_earned=0,
                    attendance_rate=100.0,
                    academic_status="Good Standing",
                    avatar=a.avatar or "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=250&auto=format&fit=crop&q=80",
                    admission_date=date.today()
                )
                db.add(student)
                db.flush()

                # Auto-assign Departmental Academic Advisor
                advisor = None
                if student.program_id:
                    advisor = db.query(Teacher).join(Teacher.department).filter(Teacher.department_id == student.program.department_id if student.program else True).first()
                if not advisor:
                    advisor = db.query(Teacher).first()

                if advisor:
                    student.advisor_id = advisor.id
                    db.add(AcademicAdvisement(
                        id=f"ADV-{student.student_id or student.id[:8]}",
                        student_id=student.id,
                        advisor_id=advisor.id,
                        advising_type="Academic Advising",
                        status="Active",
                        notes="Assigned departmental faculty advisor on admissions matriculation."
                    ))

            # 3. Create or Link Guardian Account
            guardian_name = getattr(a, "parent_name", None) or a.father_name or a.mother_name or getattr(a, "emergency_contact_name", None)
            guardian_phone = getattr(a, "parent_phone", None) or a.father_phone or a.mother_phone or getattr(a, "emergency_contact_phone", None)
            guardian_email = getattr(a, "parent_email", None)
            parent_profile = None
            if guardian_name:
                parent_data = {
                    "name": guardian_name,
                    "phone": guardian_phone,
                    "relation": "Father" if a.father_name else ("Mother" if a.mother_name else "Guardian"),
                    "email": guardian_email or f"guardian.{student.student_id.lower().replace('-', '_')}@family.beltei.edu.kh",
                    "address": a.address
                }
                parent_profile = parent_service.create_or_link_parent(db, student, parent_data)

            # 4. Automatically enroll in required Year 1 Semester 1 classes
            enrolled_classes = enrollment_service.enroll_student_in_required_classes(
                db=db,
                student_id=student.id,
                program_id=student.program_id,
                year_level=1,
                semester_number=1
            )

            # 5. Generate Matriculation Invoice
            existing_inv = db.query(Invoice).filter(Invoice.student_id == student.id).first()
            inv_num = None
            if not existing_inv:
                inv_num = id_service.generate_invoice_number(db, year=2026)
                net_tuition = float(a.net_tuition if a.net_tuition is not None else 1250.0)
                orig_tuition = float(a.original_tuition if a.original_tuition is not None else 1250.0)
                disc_amount = float(a.discount_amount if a.discount_amount is not None else 0.0)

                new_inv = Invoice(
                    id=str(uuid.uuid4()),
                    student_id=student.id,
                    invoice_number=inv_num,
                    title="Matriculation & Semester 1 Tuition Fee",
                    fee_type="Tuition & Matriculation",
                    subtotal=orig_tuition,
                    discount_amount=disc_amount,
                    scholarship_amount=disc_amount,
                    total_amount=net_tuition,
                    paid_amount=0.0,
                    due_date=date.today() + timedelta(days=30),
                    status="Pending",
                    term="Spring 2026",
                    issue_date=date.today(),
                    payment_method="Direct Bank Wire",
                    remarks=f"Generated automatically upon enrollment approval for program {student.program_id or 'General'}"
                )
                db.add(new_inv)
                db.flush()
            else:
                inv_num = existing_inv.invoice_number

            # 6. Finalize Admission record status
            a.status = "Enrolled"
            a.enrolled_student_id = student.student_id
            db.flush()

            # 7. Record Audit Log
            log = AuditLog(
                user_id=operator_id,
                action="ENROLL",
                resource=f"Admission:{a.application_number}",
                details=f"Matriculated student {student.student_id} ({student.first_name} {student.last_name}). Enrolled in {len(enrolled_classes)} classes."
            )
            db.add(log)
            db.commit()
            db.refresh(student)

            return {
                "success": True,
                "status": "Enrolled",
                "student_id": student.student_id,
                "student_db_id": student.id,
                "user_id": user.id,
                "parent_user_id": parent_profile.user_id if parent_profile else None,
                "invoice_number": inv_num,
                "enrolled_classes_count": len(enrolled_classes),
                "message": f"Successfully matriculated {student.first_name} {student.last_name} as {student.student_id}."
            }

        except Exception as e:
            db.rollback()
            raise e

admission_service = AdmissionService()

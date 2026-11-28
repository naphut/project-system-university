import uuid
from typing import List, Optional, Dict, Any
from datetime import date, datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.core.dependencies import get_current_user, require_roles
from app.models.user import User
from app.models.student import Student
from app.models.graduation import Graduation
from app.models.document import IssuedCertificate
from app.schemas.graduation import (
    GraduationResponse,
    GraduationCreate,
    GraduationUpdate,
    GraduationPetitionCreate,
    GraduationStatsResponse,
    DiplomaResponse,
    CreditCheckDetail,
    GPACheckDetail,
    FeeClearanceDetail,
    LibraryClearanceDetail
)
from app.services.graduation_service import graduation_service
from app.utils.response import success_response

router = APIRouter(prefix="/graduation", tags=["Graduation Clearance"])

def format_graduation(g: Graduation) -> dict:
    stu = g.student
    student_name = f"{stu.first_name} {stu.last_name}" if stu else g.studentName
    student_code = stu.student_id if stu else g.studentId
    program_name = (stu.program.name if stu and stu.program else None) or g.degree_awarded or "B.Sc. in Computer Science"

    cr_req = float(g.credits_required or 130.0)
    cr_comp = float(g.credits_completed or (stu.credits_earned if stu else 130.0))
    cr_sat = bool(g.credits_satisfied if g.credits_satisfied is not None else (cr_comp >= cr_req))

    gpa_min = float(g.gpa_minimum or 2.00)
    gpa_act = float(g.gpa_actual or (stu.cgpa if stu else 3.86))
    gpa_sat = bool(g.gpa_satisfied if g.gpa_satisfied is not None else (gpa_act >= gpa_min))

    fee_out = float(g.fee_outstanding or 0.0)
    fee_sat = bool(g.fee_satisfied if g.fee_satisfied is not None else (fee_out <= 0.0))

    lib_books = int(g.library_unreturned_books or 0)
    lib_fines = float(g.library_fines or 0.0)
    lib_sat = bool(g.library_satisfied if g.library_satisfied is not None else (lib_books == 0 and lib_fines <= 0.0))

    reg_app = bool(g.registrar_approval)
    dept_app = bool(g.department_approval if g.department_approval is not None else True)

    overall_status = g.status or ("Approved for Graduation" if (reg_app and cr_sat and gpa_sat and fee_sat and lib_sat) else "Pending Requirements")

    return {
        "id": g.id,
        "student_id": g.student_id,
        "studentId": g.student_id,
        "student_name": student_name,
        "studentName": student_name,
        "student_code": student_code,
        "studentCode": student_code,
        "program": program_name,
        "expected_term": g.expected_term or "Spring 2026",
        "expectedTerm": g.expected_term or "Spring 2026",
        "submission_date": str(g.petition_date) if g.petition_date else "2026-01-15",
        "submissionDate": str(g.petition_date) if g.petition_date else "2026-01-15",
        "petition_date": str(g.petition_date) if g.petition_date else None,
        "status": overall_status,
        "overall_status": overall_status,
        "overallStatus": overall_status,
        "creditCheck": {
            "required": cr_req,
            "completed": cr_comp,
            "satisfied": cr_sat
        },
        "credit_check": {
            "required": cr_req,
            "completed": cr_comp,
            "satisfied": cr_sat
        },
        "gpaCheck": {
            "minimum": gpa_min,
            "actual": gpa_act,
            "satisfied": gpa_sat
        },
        "gpa_check": {
            "minimum": gpa_min,
            "actual": gpa_act,
            "satisfied": gpa_sat
        },
        "feeClearance": {
            "outstanding": fee_out,
            "satisfied": fee_sat
        },
        "fee_clearance": {
            "outstanding": fee_out,
            "satisfied": fee_sat
        },
        "libraryClearance": {
            "unreturnedBooks": lib_books,
            "fines": lib_fines,
            "satisfied": lib_sat
        },
        "library_clearance": {
            "unreturnedBooks": lib_books,
            "fines": lib_fines,
            "satisfied": lib_sat
        },
        "departmentApproval": dept_app,
        "department_approval": dept_app,
        "registrarApproval": reg_app,
        "registrar_approval": reg_app,
        "academic_clearance": bool(g.academic_clearance if g.academic_clearance is not None else (cr_sat and gpa_sat)),
        "gown_size": g.gown_size or "M",
        "gownSize": g.gown_size or "M",
        "attending_ceremony": bool(g.attending_ceremony if g.attending_ceremony is not None else True),
        "attendingCeremony": bool(g.attending_ceremony if g.attending_ceremony is not None else True),
        "degree_awarded": g.degree_awarded or program_name,
        "honors": g.honors or "None",
        "ceremony_date": str(g.ceremony_date) if g.ceremony_date else None,
        "remarks": g.remarks or "",
        "created_at": g.created_at.isoformat() if g.created_at else None
    }

@router.get("", response_model=List[GraduationResponse])
@router.get("/", response_model=List[GraduationResponse])
def get_all_graduations(
    search: Optional[str] = None,
    status: Optional[str] = None,
    term: Optional[str] = None,
    honors: Optional[str] = None,
    db: Session = Depends(get_db)
):
    q = db.query(Graduation)
    if status and status != "All":
        q = q.filter((Graduation.status == status) | (Graduation.status.ilike(f"%{status}%")))
    if term and term != "All":
        q = q.filter(Graduation.expected_term == term)
    if honors and honors != "All":
        q = q.filter(Graduation.honors.ilike(f"%{honors}%"))

    candidates = q.order_by(Graduation.created_at.desc()).all()
    results = [format_graduation(c) for c in candidates]

    if search:
        s = search.lower()
        results = [
            r for r in results
            if s in r["studentName"].lower()
            or s in r["studentCode"].lower()
            or s in r["program"].lower()
            or s in r["honors"].lower()
        ]
    return results

@router.get("/stats/summary", response_model=GraduationStatsResponse)
def get_graduation_stats(db: Session = Depends(get_db)):
    candidates = db.query(Graduation).all()
    total = len(candidates)
    if total == 0:
        return {
            "total_candidates": 0,
            "totalCandidates": 0,
            "approved_count": 0,
            "approvedCount": 0,
            "approvedForGraduation": 0,
            "pending_count": 0,
            "pendingCount": 0,
            "pendingRequirements": 0,
            "honors_count": 0,
            "honorsCount": 0,
            "latinHonors": 0,
            "approval_rate": "0.0%",
            "approvalRate": "0.0%",
            "clearance_pillar_rates": {
                "credits": "100.0%",
                "gpa": "100.0%",
                "finance": "100.0%",
                "library": "100.0%"
            },
            "clearancePillarRates": {
                "credits": "100.0%",
                "gpa": "100.0%",
                "finance": "100.0%",
                "library": "100.0%"
            }
        }

    approved = sum(1 for c in candidates if c.registrar_approval or "Approved" in (c.status or ""))
    pending = total - approved
    honors_cnt = sum(1 for c in candidates if c.honors and c.honors != "None")

    cr_pass = sum(1 for c in candidates if c.credits_satisfied)
    gpa_pass = sum(1 for c in candidates if c.gpa_satisfied)
    fee_pass = sum(1 for c in candidates if c.fee_satisfied)
    lib_pass = sum(1 for c in candidates if c.library_satisfied)

    approval_rate = f"{round((approved / total) * 100, 1)}%"
    rates = {
        "credits": f"{round((cr_pass / total) * 100, 1)}%",
        "gpa": f"{round((gpa_pass / total) * 100, 1)}%",
        "finance": f"{round((fee_pass / total) * 100, 1)}%",
        "library": f"{round((lib_pass / total) * 100, 1)}%"
    }
    return {
        "total_candidates": total,
        "totalCandidates": total,
        "approved_count": approved,
        "approvedCount": approved,
        "approvedForGraduation": approved,
        "pending_count": pending,
        "pendingCount": pending,
        "pendingRequirements": pending,
        "honors_count": honors_cnt,
        "honorsCount": honors_cnt,
        "latinHonors": honors_cnt,
        "approval_rate": approval_rate,
        "approvalRate": approval_rate,
        "clearance_pillar_rates": rates,
        "clearancePillarRates": rates
    }

@router.get("/status", response_model=GraduationResponse)
def get_graduation_status(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not current_user.student_profile:
        raise HTTPException(status_code=400, detail="User is not a student")
    student_id = current_user.student_profile.id
    grad = db.query(Graduation).filter(Graduation.student_id == student_id).first()
    if not grad:
        grad = graduation_service.apply_for_graduation(db, student_id)
    return format_graduation(grad)

@router.post("/petition")
def submit_petition(
    payload: GraduationPetitionCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not current_user.student_profile:
        raise HTTPException(status_code=400, detail="User is not a student")
    grad = graduation_service.apply_for_graduation(
        db,
        current_user.student_profile.id,
        gown_size=payload.gown_size or "M",
        attending=payload.attending_ceremony if payload.attending_ceremony is not None else True
    )
    return success_response(data={"id": grad.id}, message="Graduation petition submitted successfully")

@router.get("/diploma/{id}", response_model=DiplomaResponse)
def get_degree_diploma(id: str, db: Session = Depends(get_db)):
    grad = db.query(Graduation).filter(Graduation.id == id).first()
    if not grad:
        raise HTTPException(status_code=404, detail="Graduation candidate record not found")

    formatted = format_graduation(grad)
    verification_code = f"APEX-DEG-{abs(hash(str(grad.id))) % 900000 + 100000}"
    conferral_date = str(grad.ceremony_date) if grad.ceremony_date else "June 28, 2026"

    return DiplomaResponse(
        id=grad.id,
        student_name=formatted["studentName"],
        studentName=formatted["studentName"],
        student_id=formatted["studentCode"],
        studentId=formatted["studentCode"],
        program=formatted["program"],
        degree_awarded=formatted["degree_awarded"],
        degreeAwarded=formatted["degree_awarded"],
        honors=formatted["honors"],
        conferral_date=conferral_date,
        conferralDate=conferral_date,
        chancellor_name="Dr. Arthur Pendelton",
        chancellorName="Dr. Arthur Pendelton",
        registrar_name="Eleanor Whitmore",
        registrarName="Eleanor Whitmore",
        verification_code=verification_code,
        verificationCode=verification_code,
        status=formatted["status"]
    )

@router.get("/{id}", response_model=GraduationResponse)
def get_graduation_by_id(id: str, db: Session = Depends(get_db)):
    grad = db.query(Graduation).filter(Graduation.id == id).first()
    if not grad:
        raise HTTPException(status_code=404, detail="Graduation candidate record not found")
    return format_graduation(grad)

@router.post("", response_model=GraduationResponse, status_code=status.HTTP_201_CREATED)
@router.post("/", response_model=GraduationResponse, status_code=status.HTTP_201_CREATED)
def create_graduation(
    payload: GraduationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(["ROL-01", "ROL-02"]))
):
    data = payload.model_dump(exclude_unset=False)

    student_id = data.get("student_id") or data.get("studentId")
    student_name = data.get("student_name") or data.get("studentName")

    # Resolve Student
    student = None
    if student_id:
        student = db.query(Student).filter(
            (Student.id == student_id) | (Student.student_id == student_id)
        ).first()
    if not student and student_name:
        parts = student_name.split()
        if len(parts) >= 2:
            student = db.query(Student).filter(
                Student.first_name.ilike(f"%{parts[0]}%"),
                Student.last_name.ilike(f"%{parts[-1]}%")
            ).first()

    if not student:
        student = db.query(Student).first()
        if not student:
            raise HTTPException(status_code=400, detail="Cannot create graduation record: No student records exist.")

    # Check if student already has a graduation record
    existing = db.query(Graduation).filter(Graduation.student_id == student.id).first()
    if existing:
        return format_graduation(existing)

    cr_req = float(data.get("credits_required") or 130.0)
    cr_comp = float(data.get("credits_completed") or (student.credits_earned or 130.0))
    cr_sat = cr_comp >= cr_req

    gpa_min = float(data.get("gpa_minimum") or 2.00)
    gpa_act = float(data.get("gpa_actual") or (student.cgpa or 3.86))
    gpa_sat = gpa_act >= gpa_min

    fee_out = float(data.get("fee_outstanding") or 0.0)
    fee_sat = fee_out <= 0.0

    lib_books = float(data.get("library_unreturned_books") or 0.0)
    lib_fines = float(data.get("library_fines") or 0.0)
    lib_sat = (lib_books == 0 and lib_fines <= 0.0)

    reg_app = bool(data.get("registrar_approval", False))
    dept_app = bool(data.get("department_approval", True))

    status_val = data.get("status")
    if not status_val or status_val == "Pending Requirements":
        status_val = "Approved for Graduation" if (reg_app and cr_sat and gpa_sat and fee_sat and lib_sat) else "Pending Requirements"

    program = data.get("program") or data.get("degree_awarded") or (student.program.name if student.program else "Bachelor of Science in Computer Science")

    # Determine Latin honors if not specified
    honors_val = data.get("honors")
    if not honors_val or honors_val == "None":
        if gpa_act >= 3.85:
            honors_val = "Summa Cum Laude"
        elif gpa_act >= 3.70:
            honors_val = "Magna Cum Laude"
        elif gpa_act >= 3.50:
            honors_val = "Cum Laude"
        else:
            honors_val = "None"

    grad = Graduation(
        id=f"GRAD-{uuid.uuid4().hex[:8].upper()}",
        student_id=student.id,
        petition_date=date.today(),
        expected_term=data.get("expected_term") or data.get("expectedTerm") or "Spring 2026",
        status=status_val,
        credits_required=cr_req,
        credits_completed=cr_comp,
        credits_satisfied=cr_sat,
        gpa_minimum=gpa_min,
        gpa_actual=gpa_act,
        gpa_satisfied=gpa_sat,
        fee_outstanding=fee_out,
        fee_satisfied=fee_sat,
        library_unreturned_books=lib_books,
        library_fines=lib_fines,
        library_satisfied=lib_sat,
        department_approval=dept_app,
        registrar_approval=reg_app,
        academic_clearance=cr_sat and gpa_sat,
        library_clearance=lib_sat,
        finance_clearance=fee_sat,
        gown_size=data.get("gown_size") or "M",
        attending_ceremony=data.get("attending_ceremony", True),
        degree_awarded=program,
        honors=honors_val,
        remarks=data.get("remarks") or "",
        created_at=datetime.now(timezone.utc)
    )
    db.add(grad)
    db.commit()
    db.refresh(grad)
    return format_graduation(grad)

@router.put("/{id}")
def update_graduation(
    id: str,
    payload: GraduationUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(["ROL-01", "ROL-02"]))
):
    grad = db.query(Graduation).filter(Graduation.id == id).first()
    if not grad:
        raise HTTPException(status_code=404, detail="Graduation candidate record not found")

    data = payload.model_dump(exclude_unset=True)

    if "credits_completed" in data and data["credits_completed"] is not None:
        grad.credits_completed = float(data["credits_completed"])
        grad.credits_satisfied = grad.credits_completed >= (grad.credits_required or 130.0)

    if "credits_satisfied" in data and data["credits_satisfied"] is not None:
        grad.credits_satisfied = bool(data["credits_satisfied"])

    if "gpa_actual" in data and data["gpa_actual"] is not None:
        grad.gpa_actual = float(data["gpa_actual"])
        grad.gpa_satisfied = grad.gpa_actual >= (grad.gpa_minimum or 2.00)

    if "gpa_satisfied" in data and data["gpa_satisfied"] is not None:
        grad.gpa_satisfied = bool(data["gpa_satisfied"])

    if "fee_outstanding" in data and data["fee_outstanding"] is not None:
        grad.fee_outstanding = float(data["fee_outstanding"])
        grad.fee_satisfied = grad.fee_outstanding <= 0.0

    if "fee_satisfied" in data and data["fee_satisfied"] is not None:
        grad.fee_satisfied = bool(data["fee_satisfied"])

    if "library_unreturned_books" in data and data["library_unreturned_books"] is not None:
        grad.library_unreturned_books = float(data["library_unreturned_books"])
        grad.library_satisfied = (grad.library_unreturned_books == 0 and (grad.library_fines or 0.0) <= 0.0)

    if "library_satisfied" in data and data["library_satisfied"] is not None:
        grad.library_satisfied = bool(data["library_satisfied"])

    if "department_approval" in data and data["department_approval"] is not None:
        grad.department_approval = bool(data["department_approval"])
    elif "departmentApproval" in data and data["departmentApproval"] is not None:
        grad.department_approval = bool(data["departmentApproval"])

    if "registrar_approval" in data and data["registrar_approval"] is not None:
        grad.registrar_approval = bool(data["registrar_approval"])
    elif "registrarApproval" in data and data["registrarApproval"] is not None:
        grad.registrar_approval = bool(data["registrarApproval"])

    if "gown_size" in data and data["gown_size"]:
        grad.gown_size = data["gown_size"]

    if "attending_ceremony" in data and data["attending_ceremony"] is not None:
        grad.attending_ceremony = bool(data["attending_ceremony"])

    if "honors" in data and data["honors"]:
        grad.honors = data["honors"]

    if "expected_term" in data and data["expected_term"]:
        grad.expected_term = data["expected_term"]
    elif "expectedTerm" in data and data["expectedTerm"]:
        grad.expected_term = data["expectedTerm"]

    if "status" in data and data["status"]:
        grad.status = data["status"]
    elif "overallStatus" in data and data["overallStatus"]:
        grad.status = data["overallStatus"]
    elif grad.registrar_approval and grad.credits_satisfied and grad.gpa_satisfied and grad.fee_satisfied and grad.library_satisfied:
        grad.status = "Approved for Graduation"

    if "remarks" in data and data["remarks"] is not None:
        grad.remarks = data["remarks"]

    db.commit()
    db.refresh(grad)
    return success_response(data=format_graduation(grad), message="Graduation record updated successfully")

@router.put("/{id}/approve")
def approve_graduation_candidate(
    id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(["ROL-01", "ROL-02"]))
):
    grad = db.query(Graduation).filter(Graduation.id == id).first()
    if not grad:
        raise HTTPException(status_code=404, detail="Graduation candidate record not found")

    grad.registrar_approval = True
    grad.status = "Approved for Graduation"
    grad.academic_clearance = True
    grad.finance_clearance = True
    grad.library_clearance = True

    # Update Student Academic Status to Graduated (Alumni)
    student = grad.student or db.query(Student).filter((Student.id == grad.student_id) | (Student.student_id == grad.student_id)).first()
    if student:
        student.academic_status = "Graduated"
        # Issue Official Degree Certificate in database if not already issued
        existing_cert = db.query(IssuedCertificate).filter(IssuedCertificate.student_id == student.id).first()
        if not existing_cert:
            deg_title = grad.degree_awarded or (student.program.name if student.program else "Bachelor of Science in Computer Science")
            cert_num = f"DEG-2026-{str(uuid.uuid4())[:6].upper()}"
            new_cert = IssuedCertificate(
                id=str(uuid.uuid4()),
                certificate_number=cert_num,
                name=f"Official Degree of {deg_title}",
                recipient_name=student.name,
                student_id=student.id,
                student_code=student.student_id,
                issue_date=date.today().strftime("%Y-%m-%d"),
                degree_type=deg_title,
                major=getattr(student, "major", None) or deg_title,
                gpa=float(student.cgpa or 3.85),
                verification_hash=f"sha256:{uuid.uuid4().hex[:16]}",
                is_verified=True,
                status="Active",
                signed_by="Dr. Gregory Vance, Academic Registrar"
            )
            db.add(new_cert)

    db.commit()
    db.refresh(grad)
    return success_response(data=format_graduation(grad), message="Graduation candidacy officially approved by Registrar and Degree Certificate issued.")

@router.delete("/{id}")
def delete_graduation_candidate(
    id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(["ROL-01", "ROL-02"]))
):
    grad = db.query(Graduation).filter(Graduation.id == id).first()
    if not grad:
        raise HTTPException(status_code=404, detail="Graduation candidate record not found")

    db.delete(grad)
    db.commit()
    return {"success": True, "message": f"Graduation record {id} deleted successfully."}


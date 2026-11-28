import uuid
import random
import json
from datetime import datetime, timezone, date, timedelta
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, Body, Request
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.admission import Admission
from app.models.program import Program
from app.models.student import Student
from app.models.user import User
from app.models.role import Role
from app.models.invoice import Invoice, InvoiceItem
from app.core.security import get_password_hash
from app.core.dependencies import get_current_user, require_roles
from app.services.admission_service import admission_service
from app.utils.response import success_response

router = APIRouter(prefix="/admissions", tags=["Admissions"])

def admission_to_dict(a: Admission) -> dict:
    prg_name = a.program.name if a.program else "B.Sc. in Computer Science"
    app_date_str = str(a.application_date) if a.application_date else "2026-01-14"

    dept_name = a.program.department.name if a.program and a.program.department else "Department of Computer Science"
    faculty_name = a.program.department.faculty.name if a.program and a.program.department and a.program.department.faculty else "Faculty of Computer Science & Engineering"

    # Safely parse documents_json
    docs = {
        "photo": "Verified",
        "national_id": "Verified",
        "diploma": "Verified",
        "transcript": "Verified",
        "national_exam": "Verified",
        "health_cert": "Verified"
    }
    if a.documents_json:
        try:
            docs = json.loads(a.documents_json)
        except Exception:
            pass

    return {
        "id": a.id,
        "applicationNumber": a.application_number,
        "application_number": a.application_number,
        "applicantName": a.candidate_name,
        "applicant_name": a.candidate_name,
        "candidate_name": a.candidate_name,
        "email": a.email,
        "phone": a.phone or "+1 (555) 912-3401",
        "avatar": a.avatar or "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=250&auto=format&fit=crop&q=80",
        "gender": a.gender or "Female",
        "programId": a.program_id or "PRG-01",
        "program_id": a.program_id or "PRG-01",
        "programName": prg_name,
        "program_name": prg_name,
        "departmentName": dept_name,
        "department_name": dept_name,
        "facultyName": faculty_name,
        "faculty_name": faculty_name,
        "highSchoolGPA": a.high_school_gpa if a.high_school_gpa is not None else 3.85,
        "high_school_gpa": a.high_school_gpa if a.high_school_gpa is not None else 3.85,
        "highSchoolName": a.high_school_name or "Preah Sisowath High School",
        "high_school_name": a.high_school_name or "Preah Sisowath High School",
        "satScore": a.sat_score if a.sat_score is not None else 1400,
        "sat_score": a.sat_score if a.sat_score is not None else 1400,
        "appliedDate": app_date_str,
        "applied_date": app_date_str,
        "application_date": app_date_str,
        "status": a.status or "Under Review",
        "examScore": a.exam_score,
        "exam_score": a.exam_score,
        "interviewScore": a.interview_score,
        "interview_score": a.interview_score,
        "scholarship": a.scholarship or "None",
        "decisionNotes": a.decision_notes or "",
        "decision_notes": a.decision_notes or "",
        "letterSent": bool(a.letter_sent),
        "letter_sent": bool(a.letter_sent),

        # 1. Personal Information
        "firstName": a.first_name or (a.candidate_name.split()[0] if a.candidate_name else ""),
        "lastName": a.last_name or (" ".join(a.candidate_name.split()[1:]) if a.candidate_name and len(a.candidate_name.split()) > 1 else ""),
        "nameKm": a.name_km or a.candidate_name,
        "nameEn": a.name_en or a.candidate_name,
        "dob": a.dob or "2007-05-15",
        "nationality": a.nationality or "Cambodian",
        "nationalId": a.national_id or "010894523",
        "maritalStatus": a.marital_status or "Single",

        # 2. Contact Information
        "secondaryPhone": a.secondary_phone or "",
        "address": a.address or "#45, St 271, Sangkat Phsar Doeum Thkov",
        "cityProvince": a.city_province or "Phnom Penh",
        "districtKhan": a.district_khan or "Chamkarmon",
        "communeSangkat": a.commune_sangkat or "Boeung Keng Kang",

        # 3. Prior Education Background
        "priorSchoolCountry": a.prior_school_country or "Cambodia",
        "graduationYear": a.graduation_year or 2025,
        "educationLevel": a.education_level or "High School Diploma",
        "nationalExamScore": a.national_exam_score or "Grade A (99.8%)",
        "certificateType": a.certificate_type or "National Bac II Certificate",
        "priorUniversity": a.prior_university or "",
        "bachelorDegree": a.bachelor_degree or "",
        "bachelorMajor": a.bachelor_major or "",
        "bachelorGPA": a.bachelor_gpa,
        "bachelorGradYear": a.bachelor_grad_year,

        # 4. Intended Academic Program
        "degreeLevel": a.degree_level or "Bachelor",
        "academicYear": a.academic_year or "2026-2027",
        "intakeSemester": a.intake_semester or "Spring 2026",
        "cohort": a.cohort or "Batch 22",
        "studyMode": a.study_mode or "Full-time",

        # 5. Examination & Interview
        "examDate": a.exam_date or "2026-02-20",
        "examResult": a.exam_result or ("Passed" if (a.exam_score or 0) >= 60 else "Pending"),
        "interviewDate": a.interview_date or "2026-03-01",
        "interviewResult": a.interview_result or ("Recommended" if (a.interview_score or 0) >= 70 else "Pending"),
        "interviewerNotes": a.interviewer_notes or a.decision_notes or "",

        # 6. Scholarship & Tuition Fee
        "scholarshipType": a.scholarship_type or a.scholarship or "None",
        "scholarshipPct": a.scholarship_pct if a.scholarship_pct is not None else 0.0,
        "originalTuition": a.original_tuition if a.original_tuition is not None else 1200.0,
        "discountAmount": a.discount_amount if a.discount_amount is not None else 0.0,
        "netTuition": a.net_tuition if a.net_tuition is not None else 1200.0,
        "scholarshipSource": a.scholarship_source or "Apex Academic Fund",
        "scholarshipStatus": a.scholarship_status or "Approved",

        # 7. Supporting Documents & Verification
        "documentsJson": a.documents_json,
        "documents": docs,
        "documentStatus": a.document_status or "Verified & Approved",

        # 8. Guardians & Emergency Contact
        "fatherName": a.father_name or "Sokha Keo",
        "fatherPhone": a.father_phone or "+855 12 888 999",
        "fatherOccupation": a.father_occupation or "Civil Engineer",
        "motherName": a.mother_name or "Bopha Pich",
        "motherPhone": a.mother_phone or "+855 12 777 666",
        "motherOccupation": a.mother_occupation or "Teacher",
        "emergencyContactName": a.emergency_contact_name or "Sokha Keo",
        "emergencyContactRelation": a.emergency_contact_relation or "Father",
        "emergencyContactPhone": a.emergency_contact_phone or "+855 12 888 999",

        # Meta
        "admissionOfficer": a.admission_officer or "Dr. Eleanor Vance (Dean of Admissions)",
        "enrolledStudentId": a.enrolled_student_id or ""
    }

@router.get("/")
@router.get("/applications")
def get_applications(
    status: Optional[str] = None,
    search: Optional[str] = None,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    q = db.query(Admission)
    if status and status != "All":
        q = q.filter(Admission.status.ilike(f"%{status}%"))
    if search:
        q = q.filter(
            (Admission.candidate_name.ilike(f"%{search}%")) |
            (Admission.application_number.ilike(f"%{search}%")) |
            (Admission.email.ilike(f"%{search}%")) |
            (Admission.name_km.ilike(f"%{search}%")) |
            (Admission.high_school_name.ilike(f"%{search}%"))
        )
    apps = q.order_by(Admission.application_number.asc()).offset(skip).limit(limit).all()
    return [admission_to_dict(a) for a in apps]

@router.get("/{admission_id}")
def get_admission_by_id(admission_id: str, db: Session = Depends(get_db)):
    a = db.query(Admission).filter(
        (Admission.id == admission_id) | (Admission.application_number == admission_id)
    ).first()
    if not a:
        raise HTTPException(status_code=404, detail=f"Application '{admission_id}' not found")
    return admission_to_dict(a)

@router.post("/", status_code=201)
def create_admission(payload: dict, db: Session = Depends(get_db)):
    cand_name = (
        payload.get("applicantName") or
        payload.get("applicant_name") or
        payload.get("candidate_name") or
        payload.get("name") or
        "Applicant"
    )
    email = payload.get("email") or f"{cand_name.lower().replace(' ', '.')}@gmail.com"

    # Automated APP-2026-00001 sequence generation
    app_num = payload.get("applicationNumber") or payload.get("application_number")
    if not app_num:
        count = db.query(Admission).count()
        app_num = f"APP-2026-{str(count + 1).zfill(5)}"
        while db.query(Admission).filter(Admission.application_number == app_num).first():
            count += 1
            app_num = f"APP-2026-{str(count + 1).zfill(5)}"

    # Resolve program
    prg_id = payload.get("programId") or payload.get("program_id")
    prg_name = payload.get("programName") or payload.get("program_name")
    prg = None
    if prg_id:
        prg = db.query(Program).filter((Program.id == prg_id) | (Program.code == prg_id)).first()
    if not prg and prg_name:
        prg = db.query(Program).filter(Program.name.ilike(f"%{prg_name}%")).first()
    if not prg:
        prg = db.query(Program).first()

    # Calculate financial numbers
    orig_tuition = float(payload.get("originalTuition") or payload.get("original_tuition") or 1200.0)
    scholar_pct = float(payload.get("scholarshipPct") or payload.get("scholarship_pct") or 0.0)
    if scholar_pct == 0.0:
        sch_str = str(payload.get("scholarship") or payload.get("scholarshipType") or "")
        if "100" in sch_str: scholar_pct = 100.0
        elif "50" in sch_str: scholar_pct = 50.0
        elif "25" in sch_str: scholar_pct = 25.0

    discount = orig_tuition * (scholar_pct / 100.0)
    net_tuit = max(0.0, orig_tuition - discount)

    # Names breakdown
    names = cand_name.split()
    f_name = payload.get("firstName") or payload.get("first_name") or (names[0] if names else "Candidate")
    l_name = payload.get("lastName") or payload.get("last_name") or (" ".join(names[1:]) if len(names) > 1 else "")

    docs_dict = payload.get("documents") or {
        "photo": "Verified",
        "national_id": "Verified",
        "diploma": "Verified",
        "transcript": "Verified",
        "national_exam": "Verified",
        "health_cert": "Verified"
    }

    admission = Admission(
        id=payload.get("id") or str(uuid.uuid4()),
        application_number=app_num,
        candidate_name=cand_name,
        email=email,
        phone=payload.get("phone") or "+855 12 345 678",
        program_id=prg.id if prg else None,
        status=payload.get("status") or "Under Review",
        application_date=date.today(),
        high_school_gpa=float(payload.get("highSchoolGPA") or payload.get("high_school_gpa") or 3.85),
        sat_score=int(payload.get("satScore") or payload.get("sat_score") or 1400),
        exam_score=int(payload["examScore"]) if payload.get("examScore") is not None else (
            int(payload["exam_score"]) if payload.get("exam_score") is not None else 85
        ),
        interview_score=int(payload["interviewScore"]) if payload.get("interviewScore") is not None else (
            int(payload["interview_score"]) if payload.get("interview_score") is not None else None
        ),
        decision_notes=payload.get("decisionNotes") or payload.get("decision_notes") or "",
        letter_sent=bool(payload.get("letterSent") or payload.get("letter_sent") or False),
        avatar=payload.get("avatar") or "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=250&auto=format&fit=crop&q=80",
        scholarship=payload.get("scholarship") or f"{int(scholar_pct)}% Scholarship" if scholar_pct > 0 else "None",
        gender=payload.get("gender") or "Female",
        high_school_name=payload.get("highSchoolName") or payload.get("high_school_name") or "Preah Sisowath High School",

        # 1. Personal
        first_name=f_name,
        last_name=l_name,
        name_km=payload.get("nameKm") or payload.get("name_km") or cand_name,
        name_en=payload.get("nameEn") or payload.get("name_en") or cand_name,
        dob=payload.get("dob") or "2007-05-15",
        nationality=payload.get("nationality") or "Cambodian",
        national_id=payload.get("nationalId") or payload.get("national_id") or "010894523",
        marital_status=payload.get("maritalStatus") or payload.get("marital_status") or "Single",

        # 2. Contact
        secondary_phone=payload.get("secondaryPhone") or payload.get("secondary_phone") or "",
        address=payload.get("address") or "#45, St 271, Sangkat Phsar Doeum Thkov",
        city_province=payload.get("cityProvince") or payload.get("city_province") or "Phnom Penh",
        district_khan=payload.get("districtKhan") or payload.get("district_khan") or "Chamkarmon",
        commune_sangkat=payload.get("communeSangkat") or payload.get("commune_sangkat") or "Boeung Keng Kang",

        # 3. Prior Education
        prior_school_country=payload.get("priorSchoolCountry") or payload.get("prior_school_country") or "Cambodia",
        graduation_year=int(payload.get("graduationYear") or payload.get("graduation_year") or 2025),
        education_level=payload.get("educationLevel") or payload.get("education_level") or "High School Diploma",
        national_exam_score=payload.get("nationalExamScore") or payload.get("national_exam_score") or "Grade A",
        certificate_type=payload.get("certificateType") or payload.get("certificate_type") or "National Bac II Certificate",
        prior_university=payload.get("priorUniversity") or payload.get("prior_university") or "",
        bachelor_degree=payload.get("bachelorDegree") or payload.get("bachelor_degree") or "",
        bachelor_major=payload.get("bachelorMajor") or payload.get("bachelor_major") or "",
        bachelor_gpa=float(payload["bachelorGPA"]) if payload.get("bachelorGPA") is not None else None,
        bachelor_grad_year=int(payload["bachelorGradYear"]) if payload.get("bachelorGradYear") is not None else None,

        # 4. Program
        degree_level=payload.get("degreeLevel") or payload.get("degree_level") or "Bachelor",
        academic_year=payload.get("academicYear") or payload.get("academic_year") or "2026-2027",
        intake_semester=payload.get("intakeSemester") or payload.get("intake_semester") or "Spring 2026",
        cohort=payload.get("cohort") or "Batch 22",
        study_mode=payload.get("studyMode") or payload.get("study_mode") or "Full-time",

        # 5. Exam & Interview
        exam_date=payload.get("examDate") or payload.get("exam_date") or "2026-02-20",
        exam_result=payload.get("examResult") or payload.get("exam_result") or "Passed",
        interview_date=payload.get("interviewDate") or payload.get("interview_date") or "2026-03-01",
        interview_result=payload.get("interviewResult") or payload.get("interview_result") or "Recommended",
        interviewer_notes=payload.get("interviewerNotes") or payload.get("interviewer_notes") or "",

        # 6. Scholarship & Tuition
        scholarship_type=payload.get("scholarshipType") or payload.get("scholarship_type") or "Merit Aid",
        scholarship_pct=scholar_pct,
        original_tuition=orig_tuition,
        discount_amount=discount,
        net_tuition=net_tuit,
        scholarship_source=payload.get("scholarshipSource") or payload.get("scholarship_source") or "Apex Academic Fund",
        scholarship_status=payload.get("scholarshipStatus") or payload.get("scholarship_status") or "Approved",

        # 7. Documents
        documents_json=json.dumps(docs_dict),
        document_status=payload.get("documentStatus") or payload.get("document_status") or "Verified & Approved",

        # 8. Guardians
        father_name=payload.get("fatherName") or payload.get("father_name") or "Sokha Keo",
        father_phone=payload.get("fatherPhone") or payload.get("father_phone") or "+855 12 888 999",
        father_occupation=payload.get("fatherOccupation") or payload.get("father_occupation") or "Civil Engineer",
        mother_name=payload.get("motherName") or payload.get("mother_name") or "Bopha Pich",
        mother_phone=payload.get("motherPhone") or payload.get("mother_phone") or "+855 12 777 666",
        mother_occupation=payload.get("motherOccupation") or payload.get("mother_occupation") or "Teacher",
        emergency_contact_name=payload.get("emergencyContactName") or payload.get("emergency_contact_name") or "Sokha Keo",
        emergency_contact_relation=payload.get("emergencyContactRelation") or payload.get("emergency_contact_relation") or "Father",
        emergency_contact_phone=payload.get("emergencyContactPhone") or payload.get("emergency_contact_phone") or "+855 12 888 999",

        # Meta
        admission_officer=payload.get("admissionOfficer") or payload.get("admission_officer") or "Dr. Eleanor Vance (Dean of Admissions)",
        enrolled_student_id=payload.get("enrolledStudentId") or payload.get("enrolled_student_id") or None
    )
    db.add(admission)
    db.commit()
    db.refresh(admission)
    return admission_to_dict(admission)

@router.put("/{admission_id}")
def update_admission(
    admission_id: str,
    payload: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(["ROL-01", "ROL-02", "SUPER_ADMIN", "REGISTRAR"]))
):
    a = db.query(Admission).filter(
        (Admission.id == admission_id) | (Admission.application_number == admission_id)
    ).first()
    if not a:
        raise HTTPException(status_code=404, detail=f"Application '{admission_id}' not found")

    # Basic fields
    if "applicantName" in payload or "candidate_name" in payload:
        a.candidate_name = payload.get("applicantName") or payload.get("candidate_name")
    if "email" in payload: a.email = payload["email"]
    if "phone" in payload: a.phone = payload["phone"]
    if "status" in payload: a.status = payload["status"]
    if "programId" in payload or "program_id" in payload:
        a.program_id = payload.get("programId") or payload.get("program_id")
    if "highSchoolGPA" in payload or "high_school_gpa" in payload:
        val = payload.get("highSchoolGPA") or payload.get("high_school_gpa")
        a.high_school_gpa = float(val) if val is not None else a.high_school_gpa
    if "satScore" in payload or "sat_score" in payload:
        val = payload.get("satScore") or payload.get("sat_score")
        a.sat_score = int(val) if val is not None else a.sat_score
    if "examScore" in payload or "exam_score" in payload:
        val = payload.get("examScore") or payload.get("exam_score")
        a.exam_score = int(val) if val is not None else None
    if "interviewScore" in payload or "interview_score" in payload:
        val = payload.get("interviewScore") or payload.get("interview_score")
        a.interview_score = int(val) if val is not None else None
    if "decisionNotes" in payload or "decision_notes" in payload:
        a.decision_notes = payload.get("decisionNotes") or payload.get("decision_notes")
    if "letterSent" in payload or "letter_sent" in payload:
        a.letter_sent = bool(payload.get("letterSent") or payload.get("letter_sent"))
    if "avatar" in payload and payload["avatar"]:
        a.avatar = payload["avatar"]
    if "scholarship" in payload:
        a.scholarship = payload["scholarship"]
    if "gender" in payload:
        a.gender = payload["gender"]
    if "highSchoolName" in payload or "high_school_name" in payload:
        a.high_school_name = payload.get("highSchoolName") or payload.get("high_school_name")

    # 1. Personal
    if "firstName" in payload or "first_name" in payload: a.first_name = payload.get("firstName") or payload.get("first_name")
    if "lastName" in payload or "last_name" in payload: a.last_name = payload.get("lastName") or payload.get("last_name")
    if "nameKm" in payload or "name_km" in payload: a.name_km = payload.get("nameKm") or payload.get("name_km")
    if "nameEn" in payload or "name_en" in payload: a.name_en = payload.get("nameEn") or payload.get("name_en")
    if "dob" in payload: a.dob = payload["dob"]
    if "nationality" in payload: a.nationality = payload["nationality"]
    if "nationalId" in payload or "national_id" in payload: a.national_id = payload.get("nationalId") or payload.get("national_id")
    if "maritalStatus" in payload or "marital_status" in payload: a.marital_status = payload.get("maritalStatus") or payload.get("marital_status")

    # 2. Contact
    if "secondaryPhone" in payload or "secondary_phone" in payload: a.secondary_phone = payload.get("secondaryPhone") or payload.get("secondary_phone")
    if "address" in payload: a.address = payload["address"]
    if "cityProvince" in payload or "city_province" in payload: a.city_province = payload.get("cityProvince") or payload.get("city_province")
    if "districtKhan" in payload or "district_khan" in payload: a.district_khan = payload.get("districtKhan") or payload.get("district_khan")
    if "communeSangkat" in payload or "commune_sangkat" in payload: a.commune_sangkat = payload.get("communeSangkat") or payload.get("commune_sangkat")

    # 3. Prior Education
    if "priorSchoolCountry" in payload or "prior_school_country" in payload: a.prior_school_country = payload.get("priorSchoolCountry") or payload.get("prior_school_country")
    if "graduationYear" in payload or "graduation_year" in payload:
        val = payload.get("graduationYear") or payload.get("graduation_year")
        a.graduation_year = int(val) if val is not None else a.graduation_year
    if "educationLevel" in payload or "education_level" in payload: a.education_level = payload.get("educationLevel") or payload.get("education_level")
    if "nationalExamScore" in payload or "national_exam_score" in payload: a.national_exam_score = payload.get("nationalExamScore") or payload.get("national_exam_score")
    if "certificateType" in payload or "certificate_type" in payload: a.certificate_type = payload.get("certificateType") or payload.get("certificate_type")
    if "priorUniversity" in payload or "prior_university" in payload: a.prior_university = payload.get("priorUniversity") or payload.get("prior_university")
    if "bachelorDegree" in payload or "bachelor_degree" in payload: a.bachelor_degree = payload.get("bachelorDegree") or payload.get("bachelor_degree")
    if "bachelorMajor" in payload or "bachelor_major" in payload: a.bachelor_major = payload.get("bachelorMajor") or payload.get("bachelor_major")
    if "bachelorGPA" in payload or "bachelor_gpa" in payload:
        val = payload.get("bachelorGPA") or payload.get("bachelor_gpa")
        a.bachelor_gpa = float(val) if val is not None else None

    # 4. Program
    if "degreeLevel" in payload or "degree_level" in payload: a.degree_level = payload.get("degreeLevel") or payload.get("degree_level")
    if "academicYear" in payload or "academic_year" in payload: a.academic_year = payload.get("academicYear") or payload.get("academic_year")
    if "intakeSemester" in payload or "intake_semester" in payload: a.intake_semester = payload.get("intakeSemester") or payload.get("intake_semester")
    if "cohort" in payload: a.cohort = payload["cohort"]
    if "studyMode" in payload or "study_mode" in payload: a.study_mode = payload.get("studyMode") or payload.get("study_mode")

    # 5. Exam & Interview
    if "examDate" in payload or "exam_date" in payload: a.exam_date = payload.get("examDate") or payload.get("exam_date")
    if "examResult" in payload or "exam_result" in payload: a.exam_result = payload.get("examResult") or payload.get("exam_result")
    if "interviewDate" in payload or "interview_date" in payload: a.interview_date = payload.get("interviewDate") or payload.get("interview_date")
    if "interviewResult" in payload or "interview_result" in payload: a.interview_result = payload.get("interviewResult") or payload.get("interview_result")
    if "interviewerNotes" in payload or "interviewer_notes" in payload: a.interviewer_notes = payload.get("interviewerNotes") or payload.get("interviewer_notes")

    # 6. Scholarship & Tuition
    if "scholarshipType" in payload or "scholarship_type" in payload: a.scholarship_type = payload.get("scholarshipType") or payload.get("scholarship_type")
    if "scholarshipPct" in payload or "scholarship_pct" in payload:
        a.scholarship_pct = float(payload.get("scholarshipPct") or payload.get("scholarship_pct") or 0.0)
    if "originalTuition" in payload or "original_tuition" in payload:
        a.original_tuition = float(payload.get("originalTuition") or payload.get("original_tuition") or 1200.0)

    # Recalculate discount & net tuition
    if a.original_tuition is not None and a.scholarship_pct is not None:
        a.discount_amount = a.original_tuition * (a.scholarship_pct / 100.0)
        a.net_tuition = max(0.0, a.original_tuition - a.discount_amount)

    if "scholarshipSource" in payload or "scholarship_source" in payload: a.scholarship_source = payload.get("scholarshipSource") or payload.get("scholarship_source")
    if "scholarshipStatus" in payload or "scholarship_status" in payload: a.scholarship_status = payload.get("scholarshipStatus") or payload.get("scholarship_status")

    # 7. Documents
    if "documents" in payload:
        a.documents_json = json.dumps(payload["documents"])
    elif "documentsJson" in payload or "documents_json" in payload:
        a.documents_json = payload.get("documentsJson") or payload.get("documents_json")
    if "documentStatus" in payload or "document_status" in payload: a.document_status = payload.get("documentStatus") or payload.get("document_status")

    # 8. Guardians
    if "fatherName" in payload or "father_name" in payload: a.father_name = payload.get("fatherName") or payload.get("father_name")
    if "fatherPhone" in payload or "father_phone" in payload: a.father_phone = payload.get("fatherPhone") or payload.get("father_phone")
    if "fatherOccupation" in payload or "father_occupation" in payload: a.father_occupation = payload.get("fatherOccupation") or payload.get("father_occupation")
    if "motherName" in payload or "mother_name" in payload: a.mother_name = payload.get("motherName") or payload.get("mother_name")
    if "motherPhone" in payload or "mother_phone" in payload: a.mother_phone = payload.get("motherPhone") or payload.get("mother_phone")
    if "motherOccupation" in payload or "mother_occupation" in payload: a.mother_occupation = payload.get("motherOccupation") or payload.get("mother_occupation")
    if "emergencyContactName" in payload or "emergency_contact_name" in payload: a.emergency_contact_name = payload.get("emergencyContactName") or payload.get("emergency_contact_name")
    if "emergencyContactRelation" in payload or "emergency_contact_relation" in payload: a.emergency_contact_relation = payload.get("emergencyContactRelation") or payload.get("emergency_contact_relation")
    if "emergencyContactPhone" in payload or "emergency_contact_phone" in payload: a.emergency_contact_phone = payload.get("emergencyContactPhone") or payload.get("emergency_contact_phone")

    db.commit()
    db.refresh(a)
    return admission_to_dict(a)

@router.put("/{admission_id}/status")
@router.put("/applications/{admission_id}/status")
async def update_admission_status(
    admission_id: str,
    request: Request,
    status: Optional[str] = None,
    new_status: Optional[str] = None,
    notes: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(["ROL-01", "ROL-02", "SUPER_ADMIN", "REGISTRAR"]))
):
    a = db.query(Admission).filter(
        (Admission.id == admission_id) | (Admission.application_number == admission_id)
    ).first()
    if not a:
        raise HTTPException(status_code=404, detail=f"Application '{admission_id}' not found")

    body_data = {}
    try:
        body_data = await request.json()
    except Exception:
        pass

    target_status = (
        body_data.get("status") or
        body_data.get("new_status") or
        status or
        new_status
    )
    target_notes = (
        body_data.get("notes") or
        body_data.get("decisionNotes") or
        body_data.get("decision_notes") or
        notes
    )

    if target_status:
        a.status = target_status
    if target_notes is not None:
        a.decision_notes = target_notes

    db.commit()
    db.refresh(a)
    return admission_to_dict(a)

@router.post("/{admission_id}/enroll")
def enroll_applicant_as_student(
    admission_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(["ROL-01", "ROL-02", "SUPER_ADMIN", "REGISTRAR"]))
):
    try:
        result = admission_service.enroll_applicant_as_student(
            db=db,
            admission_id=admission_id,
            operator_id=current_user.id if current_user else None
        )
        a = db.query(Admission).filter(
            (Admission.id == admission_id) | (Admission.application_number == admission_id)
        ).first()
        return {
            "status": "success",
            "message": result.get("message", "Successfully matriculated applicant as student."),
            "admission": admission_to_dict(a) if a else {},
            "student_id": result.get("student_id"),
            "studentId": result.get("student_id")
        }
    except ValueError as ve:
        raise HTTPException(status_code=404, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Matriculation failed: {str(e)}")

@router.delete("/{admission_id}")
def delete_admission(
    admission_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(["ROL-01", "ROL-02", "SUPER_ADMIN", "REGISTRAR"]))
):
    a = db.query(Admission).filter(
        (Admission.id == admission_id) | (Admission.application_number == admission_id)
    ).first()
    if not a:
        return {"status": "success", "message": f"Application '{admission_id}' already deleted", "id": admission_id}

    db.delete(a)
    db.commit()
    return {"status": "success", "message": "Application removed successfully", "id": admission_id}

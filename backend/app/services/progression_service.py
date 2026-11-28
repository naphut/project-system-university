from typing import Dict, Any, Optional
from sqlalchemy.orm import Session
from app.models.student import Student
from app.models.grade import Grade
from app.models.audit_log import AuditLog
from app.services.gpa_service import gpa_service

YEAR_LEVEL_MAP = {
    1: "Year 1 (Freshman)",
    2: "Year 2 (Sophomore)",
    3: "Year 3 (Junior)",
    4: "Year 4 (Senior)"
}

YEAR_CREDIT_THRESHOLDS = {
    1: 30, # Requires 30 credits to promote to Year 2
    2: 60, # Requires 60 credits to promote to Year 3
    3: 90, # Requires 90 credits to promote to Year 4
    4: 120 # Requires 120 credits for graduation
}
from app.services.base_service import BaseService

class ProgressionService(BaseService):
    @staticmethod
    def evaluate_student_progression(db: Session, student_id: str) -> Dict[str, Any]:
        student = db.query(Student).filter(
            (Student.id == student_id) | (Student.student_id == student_id)
        ).first()
        if not student:
            return {"error": f"Student '{student_id}' not found", "eligible": False}

        # Recalculate latest GPA and credits
        gpa_service.recalculate_student_gpa(db, student.id)

        # Determine current numeric year level
        raw_year = student.year_level or "Year 1"
        current_year = 1
        for yr in [1, 2, 3, 4]:
            if f"Year {yr}" in raw_year or f"year {yr}" in raw_year.lower():
                current_year = yr
                break

        completed_credits = int(student.credits_earned or 0)
        cgpa = float(student.cgpa or 0.0)

        # Compute failed credits
        grades = db.query(Grade).filter(
            (Grade.student_id == student.id) | (Grade.student_id == student.student_id)
        ).all()
        failed_credits = sum(int(g.credits or 3) for g in grades if (g.letter_grade or "").upper() == "F")

        required_credits = YEAR_CREDIT_THRESHOLDS.get(current_year, 30 * current_year)
        min_cgpa = 2.00

        eligible = (completed_credits >= required_credits) and (cgpa >= min_cgpa)
        next_year = min(current_year + 1, 4)

        if eligible:
            if current_year >= 4:
                reason = "Eligible for Graduation Clearance (120+ credits and CGPA >= 2.0)."
            else:
                reason = f"Academic criteria met. Qualified for promotion to {YEAR_LEVEL_MAP.get(next_year)}."
        else:
            reasons = []
            if completed_credits < required_credits:
                reasons.append(f"Completed credits ({completed_credits}) below required threshold ({required_credits})")
            if cgpa < min_cgpa:
                reasons.append(f"CGPA ({cgpa:.2f}) below minimum required ({min_cgpa:.2f})")
            reason = "; ".join(reasons)

        standing = student.academic_status or "Good Standing"
        if cgpa < 2.0:
            standing = "Academic Probation"
        elif cgpa >= 3.8:
            standing = "Dean's Honor List (Good Standing)"

        return {
            "student_id": student.student_id,
            "id": student.id,
            "student_name": f"{student.first_name} {student.last_name}",
            "eligible": eligible,
            "current_year": current_year,
            "current_year_label": YEAR_LEVEL_MAP.get(current_year, raw_year),
            "next_year": next_year,
            "next_year_label": YEAR_LEVEL_MAP.get(next_year, f"Year {next_year}"),
            "completed_credits": completed_credits,
            "required_credits": required_credits,
            "failed_credits": failed_credits,
            "cgpa": cgpa,
            "academic_standing": standing,
            "reason": reason
        }

    @staticmethod
    def promote_student(db: Session, student_id: str, operator_id: Optional[str] = None) -> Dict[str, Any]:
        evaluation = ProgressionService.evaluate_student_progression(db, student_id)
        if not evaluation.get("eligible"):
            raise ValueError(f"Student is not eligible for promotion: {evaluation.get('reason')}")

        student = db.query(Student).filter(
            (Student.id == student_id) | (Student.student_id == student_id)
        ).first()

        next_year = evaluation["next_year"]
        new_label = YEAR_LEVEL_MAP.get(next_year, f"Year {next_year}")
        student.year_level = new_label
        student.academic_status = evaluation["academic_standing"]

        # Audit log
        log = AuditLog(
            user_id=operator_id,
            action="PROMOTE",
            resource=f"Student:{student.student_id}",
            details=f"Promoted student to {new_label}. CGPA: {student.cgpa}, Credits: {student.credits_earned}"
        )
        db.add(log)
        db.commit()
        db.refresh(student)

        evaluation["promoted"] = True
        evaluation["new_year_level"] = student.year_level
        return evaluation

progression_service = ProgressionService()

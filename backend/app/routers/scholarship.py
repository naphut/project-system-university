from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.models.scholarship import Scholarship, StudentScholarship
from app.utils.response import success_response

router = APIRouter(prefix="/scholarships", tags=["Scholarships"])

@router.get("/")
@router.get("")
def get_scholarships(db: Session = Depends(get_db)):
    scholarships = db.query(Scholarship).filter(Scholarship.is_active == True).all()
    return [
        {
            "id": s.id,
            "name": s.name,
            "code": s.code,
            "sponsor": s.sponsor,
            "coverage_percentage": s.coverage_percentage,
            "coverage_amount": s.coverage_amount,
            "coverage": s.coverage,
            "criteria": s.criteria,
            "recipientsCount": s.recipientsCount,
            "recipients_count": s.recipientsCount,
            "annualBudget": s.annualBudget,
            "annual_budget": s.annualBudget
        }
        for s in scholarships
    ]


@router.get("/my-scholarships")
def get_my_scholarships(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not current_user.student_profile:
        return []
    student_id = current_user.student_profile.id
    awarded = db.query(StudentScholarship).filter(StudentScholarship.student_id == student_id).all()
    return [
        {
            "id": a.id,
            "scholarship_name": a.scholarship.name if a.scholarship else "Merit Scholarship",
            "coverage_percentage": a.scholarship.coverage_percentage if a.scholarship else 100.0,
            "awarded_date": a.awarded_date,
            "status": a.status
        }
        for a in awarded
    ]

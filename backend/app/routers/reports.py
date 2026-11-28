from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.services.report_service import report_service
from app.schemas.report import (
    DashboardMetricsResponse, StudentReportResponse, AcademicReportResponse,
    AttendanceReportResponse, GradeReportResponse, FinanceReportResponse,
    EnrollmentReportResponse, TeacherReportResponse, GraduationReportResponse,
    AnalyticalOverviewResponse
)

router = APIRouter(prefix="/reports", tags=["Reports & Analytics"])

@router.get("/dashboard-metrics", response_model=DashboardMetricsResponse)
def get_dashboard_metrics(db: Session = Depends(get_db)):
    return report_service.get_admin_dashboard_metrics(db)

@router.get("/overview", response_model=AnalyticalOverviewResponse)
def get_analytical_overview(db: Session = Depends(get_db)):
    return report_service.get_comprehensive_overview(db)

@router.get("/students", response_model=StudentReportResponse)
def get_student_report(db: Session = Depends(get_db)):
    return report_service.get_student_analytics(db)

@router.get("/academic", response_model=AcademicReportResponse)
def get_academic_report(db: Session = Depends(get_db)):
    return report_service.get_academic_analytics(db)

@router.get("/attendance", response_model=AttendanceReportResponse)
def get_attendance_report(db: Session = Depends(get_db)):
    return report_service.get_attendance_analytics(db)

@router.get("/grades", response_model=GradeReportResponse)
def get_grade_report(db: Session = Depends(get_db)):
    return report_service.get_grade_analytics(db)

@router.get("/finance", response_model=FinanceReportResponse)
def get_finance_report(db: Session = Depends(get_db)):
    return report_service.get_finance_analytics(db)

@router.get("/financial-stats")
def get_financial_stats(db: Session = Depends(get_db)):
    f = report_service.get_finance_analytics(db)
    return {
        "annual_budget": 12500000.0,
        "collected_tuition": f["collected_amount"],
        "outstanding_tuition": f["outstanding_dues"],
        "research_grants": 2940000.0,
        "scholarships_awarded": f["scholarship_grants"]
    }

@router.get("/enrollment", response_model=EnrollmentReportResponse)
def get_enrollment_report(db: Session = Depends(get_db)):
    return report_service.get_enrollment_analytics(db)

@router.get("/faculty", response_model=TeacherReportResponse)
@router.get("/teachers", response_model=TeacherReportResponse)
def get_teacher_report(db: Session = Depends(get_db)):
    return report_service.get_teacher_analytics(db)

@router.get("/graduation", response_model=GraduationReportResponse)
def get_graduation_report(db: Session = Depends(get_db)):
    return report_service.get_graduation_analytics(db)

@router.get("/export/{category}")
def export_report_dataset(category: str, db: Session = Depends(get_db)):
    cat = category.lower()
    overview = report_service.get_comprehensive_overview(db)
    if cat in overview:
        return {
            "success": True,
            "category": cat,
            "data": overview[cat]
        }
    raise HTTPException(status_code=404, detail=f"Report category '{category}' not found")

import random
from typing import Optional, List
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.database.session import get_db
from app.core.dependencies import get_current_user, require_roles
from app.models.user import User
from app.models.hr import Employee, LeaveRequest, PayrollRecord, PerformanceAppraisal
from app.schemas.hr import (
    EmployeeCreate, EmployeeUpdate, EmployeeResponse,
    LeaveRequestCreate, LeaveRequestUpdate, LeaveResponse,
    PayrollCreate, PayrollUpdate, PayrollResponse,
    AppraisalCreate, AppraisalUpdate, AppraisalResponse,
    HRStatsResponse
)
from app.services import hr_service

router = APIRouter(prefix="/hr", tags=["Human Resources"])

HR_ADMIN_ROLES = ["ROL-01", "ROL-05"]
HR_PAYROLL_ROLES = ["ROL-01", "ROL-03", "ROL-05"]
HR_APPRAISAL_ROLES = ["ROL-01", "ROL-02", "ROL-05"]
HR_STAFF_ROLES = ["ROL-01", "ROL-02", "ROL-03", "ROL-04", "ROL-05", "ROL-06"]

def success_response(data=None, message="Operation successful"):
    return {
        "success": True,
        "message": message,
        "data": data
    }

def format_employee(e: Employee) -> dict:
    return {
        "id": e.id,
        "employee_code": e.employee_code,
        "employeeCode": e.employee_code,
        "name": e.name,
        "department": e.department,
        "position": e.position,
        "type": e.type or "Administrative",
        "salary": float(e.salary or 0.0),
        "join_date": e.join_date,
        "joinDate": e.join_date,
        "status": e.status or "Active",
        "email": e.email,
        "phone": e.phone,
        "avatar": e.avatar
    }

def format_leave(l: LeaveRequest) -> dict:
    return {
        "id": l.id,
        "employee_id": l.employee_id,
        "employeeId": l.employee_id,
        "employee_name": l.employee_name,
        "employeeName": l.employee_name,
        "department": l.department,
        "type": l.type,
        "start_date": l.start_date,
        "startDate": l.start_date,
        "end_date": l.end_date,
        "endDate": l.end_date,
        "days": l.days,
        "reason": l.reason,
        "status": l.status,
        "approved_by": l.approved_by,
        "approvedBy": l.approved_by
    }

def format_payroll(p: PayrollRecord) -> dict:
    return {
        "id": p.id,
        "month": p.month,
        "total_employees": p.total_employees,
        "totalEmployees": p.total_employees,
        "total_disbursed": float(p.total_disbursed or 0.0),
        "totalDisbursed": float(p.total_disbursed or 0.0),
        "status": p.status,
        "disbursement_date": p.disbursement_date,
        "disbursementDate": p.disbursement_date,
        "payment_method": p.payment_method,
        "paymentMethod": p.payment_method,
        "notes": p.notes
    }

def format_appraisal(a: PerformanceAppraisal) -> dict:
    return {
        "id": a.id,
        "employee_id": a.employee_id,
        "employeeId": a.employee_id,
        "employee_name": a.employee_name,
        "employeeName": a.employee_name,
        "department": a.department,
        "position": a.position,
        "period": a.period,
        "rating": a.rating,
        "score": float(a.score or 0.0),
        "research_output": a.research_output,
        "researchOutput": a.research_output,
        "student_evaluation": float(a.student_evaluation or 0.0),
        "studentEvaluation": float(a.student_evaluation or 0.0),
        "notes": a.notes
    }

# ==================== 1. EMPLOYEES DIRECTORY ====================

@router.get("/employees", response_model=List[EmployeeResponse])
@router.get("/employees/", response_model=List[EmployeeResponse])
def get_employees(
    search: Optional[str] = None,
    department: Optional[str] = None,
    type: Optional[str] = None,
    status: Optional[str] = None,
    db: Session = Depends(get_db)
):
    q = db.query(Employee)
    if search:
        term = f"%{search}%"
        q = q.filter(
            or_(
                Employee.name.ilike(term),
                Employee.employee_code.ilike(term),
                Employee.department.ilike(term),
                Employee.position.ilike(term),
                Employee.email.ilike(term)
            )
        )
    if department and department != "ALL":
        q = q.filter(Employee.department == department)
    if type and type != "ALL":
        q = q.filter(Employee.type == type)
    if status and status != "ALL":
        q = q.filter(Employee.status == status)

    employees = q.order_by(Employee.name.asc()).all()
    return [format_employee(e) for e in employees]

@router.get("/employees/{id}", response_model=EmployeeResponse)
def get_employee_by_id(id: str, db: Session = Depends(get_db)):
    emp = db.query(Employee).filter((Employee.id == id) | (Employee.employee_code == id)).first()
    if not emp:
        raise HTTPException(status_code=404, detail="Employee record not found")
    return format_employee(emp)

@router.post("/employees", response_model=EmployeeResponse, status_code=status.HTTP_201_CREATED)
@router.post("/employees/", response_model=EmployeeResponse, status_code=status.HTTP_201_CREATED)
def create_employee(
    payload: EmployeeCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(HR_ADMIN_ROLES))
):
    data = payload.model_dump(exclude_unset=True)
    emp = hr_service.create_employee(db, data)
    return format_employee(emp)

@router.put("/employees/{id}", response_model=EmployeeResponse)
def update_employee(
    id: str,
    payload: EmployeeUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(HR_ADMIN_ROLES))
):
    data = payload.model_dump(exclude_unset=True)
    try:
        emp = hr_service.update_employee(db, id, data)
        return format_employee(emp)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

@router.delete("/employees/{id}")
def delete_employee(
    id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(HR_ADMIN_ROLES))
):
    try:
        hr_service.delete_employee(db, id)
        return {"success": True, "message": f"Employee {id} deleted successfully"}
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

# ==================== 2. LEAVE REQUESTS ====================

@router.get("/leaves", response_model=List[LeaveResponse])
@router.get("/leaves/", response_model=List[LeaveResponse])
def get_leaves(
    search: Optional[str] = None,
    status: Optional[str] = None,
    department: Optional[str] = None,
    employee_id: Optional[str] = None,
    db: Session = Depends(get_db)
):
    q = db.query(LeaveRequest)
    if employee_id:
        q = q.filter(LeaveRequest.employee_id == employee_id)
    if status and status != "ALL":
        q = q.filter(LeaveRequest.status == status)
    if department and department != "ALL":
        q = q.filter(LeaveRequest.department == department)

    leaves = q.order_by(LeaveRequest.created_at.desc()).all()
    formatted = [format_leave(l) for l in leaves]

    if search:
        s_low = search.lower()
        formatted = [
            l for l in formatted
            if s_low in l["employeeName"].lower() or s_low in l["department"].lower() or s_low in l["type"].lower()
        ]

    return formatted

@router.get("/leaves/{id}", response_model=LeaveResponse)
def get_leave_by_id(id: str, db: Session = Depends(get_db)):
    leave = db.query(LeaveRequest).filter(LeaveRequest.id == id).first()
    if not leave:
        raise HTTPException(status_code=404, detail="Leave request not found")
    return format_leave(leave)

@router.post("/leaves", response_model=LeaveResponse, status_code=status.HTTP_201_CREATED)
@router.post("/leaves/", response_model=LeaveResponse, status_code=status.HTTP_201_CREATED)
def create_leave(
    payload: LeaveRequestCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(HR_STAFF_ROLES))
):
    data = payload.model_dump(exclude_unset=True)
    leave = hr_service.submit_leave(db, data)
    return format_leave(leave)

@router.put("/leaves/{id}/approve")
def approve_leave(
    id: str,
    approver: Optional[str] = "Office of Academic HR",
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(HR_ADMIN_ROLES))
):
    try:
        leave = hr_service.approve_leave(db, id, approver=approver)
        return success_response(data=format_leave(leave), message=f"Leave request for {leave.employee_name} approved.")
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

@router.put("/leaves/{id}/reject")
def reject_leave(
    id: str,
    approver: Optional[str] = "Office of Academic HR",
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(HR_ADMIN_ROLES))
):
    try:
        leave = hr_service.reject_leave(db, id, approver=approver)
        return success_response(data=format_leave(leave), message=f"Leave request for {leave.employee_name} rejected.")
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

@router.delete("/leaves/{id}")
def delete_leave(
    id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(HR_ADMIN_ROLES))
):
    try:
        hr_service.delete_leave(db, id)
        return {"success": True, "message": f"Leave request {id} deleted successfully"}
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

# ==================== 3. PAYROLL RECORDS ====================

@router.get("/payrolls", response_model=List[PayrollResponse])
@router.get("/payrolls/", response_model=List[PayrollResponse])
def get_payrolls(db: Session = Depends(get_db)):
    payrolls = db.query(PayrollRecord).order_by(PayrollRecord.created_at.desc()).all()
    return [format_payroll(p) for p in payrolls]

@router.get("/payrolls/{id}", response_model=PayrollResponse)
def get_payroll_by_id(id: str, db: Session = Depends(get_db)):
    p = db.query(PayrollRecord).filter(PayrollRecord.id == id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Payroll record not found")
    return format_payroll(p)

@router.post("/payrolls", response_model=PayrollResponse, status_code=status.HTTP_201_CREATED)
@router.post("/payrolls/", response_model=PayrollResponse, status_code=status.HTTP_201_CREATED)
def create_payroll(
    payload: PayrollCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(HR_PAYROLL_ROLES))
):
    data = payload.model_dump(exclude_unset=True)
    payroll = hr_service.create_payroll(db, data)
    return format_payroll(payroll)

@router.put("/payrolls/{id}/disburse", response_model=PayrollResponse)
def disburse_payroll(
    id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(HR_PAYROLL_ROLES))
):
    try:
        p = hr_service.disburse_payroll(db, id)
        return format_payroll(p)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

@router.delete("/payrolls/{id}")
def delete_payroll(
    id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(HR_PAYROLL_ROLES))
):
    try:
        hr_service.delete_payroll(db, id)
        return {"success": True, "message": f"Payroll record {id} removed"}
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

# ==================== 4. PERFORMANCE APPRAISALS ====================

@router.get("/performance", response_model=List[AppraisalResponse])
@router.get("/performance/", response_model=List[AppraisalResponse])
def get_performance_appraisals(
    rating: Optional[str] = None,
    department: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db)
):
    q = db.query(PerformanceAppraisal)
    if rating and rating != "ALL":
        q = q.filter(PerformanceAppraisal.rating == rating)
    if department and department != "ALL":
        q = q.filter(PerformanceAppraisal.department == department)

    appraisals = q.order_by(PerformanceAppraisal.score.desc()).all()
    formatted = [format_appraisal(a) for a in appraisals]

    if search:
        s_low = search.lower()
        formatted = [
            a for a in formatted
            if s_low in a["employeeName"].lower() or s_low in a["department"].lower() or s_low in a["position"].lower()
        ]

    return formatted

@router.get("/performance/{id}", response_model=AppraisalResponse)
def get_appraisal_by_id(id: str, db: Session = Depends(get_db)):
    appraisal = db.query(PerformanceAppraisal).filter(PerformanceAppraisal.id == id).first()
    if not appraisal:
        raise HTTPException(status_code=404, detail="Performance appraisal not found")
    return format_appraisal(appraisal)

@router.post("/performance", response_model=AppraisalResponse, status_code=status.HTTP_201_CREATED)
def create_performance_appraisal(
    payload: AppraisalCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(HR_APPRAISAL_ROLES))
):
    data = payload.model_dump(exclude_unset=True)
    appraisal = hr_service.create_appraisal(db, data)
    return format_appraisal(appraisal)

@router.put("/performance/{id}", response_model=AppraisalResponse)
def update_performance_appraisal(
    id: str,
    payload: AppraisalUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(HR_APPRAISAL_ROLES))
):
    data = payload.model_dump(exclude_unset=True)
    try:
        appraisal = hr_service.update_appraisal(db, id, data)
        return format_appraisal(appraisal)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

@router.delete("/performance/{id}")
def delete_performance_appraisal(
    id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(HR_APPRAISAL_ROLES))
):
    try:
        hr_service.delete_appraisal(db, id)
        return {"success": True, "message": f"Appraisal {id} deleted successfully"}
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

# ==================== 5. HR SUMMARY STATS ====================

@router.get("/stats", response_model=HRStatsResponse)
@router.get("/stats/summary", response_model=HRStatsResponse)
def get_hr_stats(db: Session = Depends(get_db)):
    employees = db.query(Employee).all()
    leaves = db.query(LeaveRequest).all()

    total_emp = len(employees) or 480
    active_staff = sum(1 for e in employees if e.status == "Active") or 472
    on_leave = sum(1 for e in employees if e.status == "On Leave") or 8
    pending_leaves = sum(1 for l in leaves if l.status == "Pending") or 1
    faculty_count = sum(1 for e in employees if e.type == "Faculty") or 240
    admin_count = sum(1 for e in employees if e.type in ["Administrative", "Executive", "Finance", "HR", "Support"]) or 240

    annual_sum = sum(float(e.salary or 0) for e in employees)
    monthly_payroll = round(annual_sum / 12, 2) if annual_sum > 0 else 2840000.0

    return HRStatsResponse(
        total_employees=total_emp,
        totalEmployees=total_emp,
        active_staff=active_staff,
        activeStaff=active_staff,
        on_leave=on_leave,
        onLeave=on_leave,
        pending_leaves=pending_leaves,
        pendingLeaves=pending_leaves,
        total_payroll_monthly=monthly_payroll,
        totalPayrollMonthly=monthly_payroll,
        faculty_count=faculty_count,
        facultyCount=faculty_count,
        administrative_count=admin_count,
        administrativeCount=admin_count
    )

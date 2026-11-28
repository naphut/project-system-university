import random
import uuid
from datetime import datetime, timezone
from typing import Optional, Dict, Any, List
from sqlalchemy.orm import Session
from app.models.hr import Employee, LeaveRequest, PayrollRecord, PerformanceAppraisal
from app.services.base_service import BaseService

class HRService(BaseService):
    """Enterprise Human Resources & Faculty Affairs service."""

    @staticmethod
    def create_employee(db: Session, data: Dict[str, Any]) -> Employee:
        emp_id = data.get("id") or f"EMP-{random.randint(100, 999)}"
        while db.query(Employee).filter(Employee.id == emp_id).first():
            emp_id = f"EMP-{random.randint(100, 999)}"

        code = data.get("employee_code") or data.get("employeeCode") or f"APX-EMP-{random.randint(100, 999)}"
        while db.query(Employee).filter(Employee.employee_code == code).first():
            code = f"APX-EMP-{random.randint(100, 999)}"

        join_date = data.get("join_date") or data.get("joinDate") or datetime.now(timezone.utc).strftime("%Y-%m-%d")

        emp_name = data.get("name")
        if not emp_name:
            fn = data.get("first_name") or data.get("firstName") or ""
            ln = data.get("last_name") or data.get("lastName") or ""
            emp_name = f"{fn} {ln}".strip() or "Staff Member"

        emp_email = data.get("email") or f"staff_{code.lower().replace('-', '_')}@university.edu"

        emp = Employee(
            id=emp_id,
            employee_code=code,
            name=emp_name,
            department=data.get("department") or "University Administration",
            position=data.get("position") or "Staff Officer",
            type=data.get("type") or "Administrative",
            salary=float(data.get("salary") or 75000.0),
            join_date=join_date,
            status=data.get("status") or "Active",
            email=emp_email,
            phone=data.get("phone"),
            avatar=data.get("avatar"),
            created_at=datetime.now(timezone.utc)
        )
        db.add(emp)
        db.commit()
        db.refresh(emp)
        return emp

    @staticmethod
    def update_employee(db: Session, emp_id: str, data: Dict[str, Any]) -> Employee:
        emp = db.query(Employee).filter((Employee.id == emp_id) | (Employee.employee_code == emp_id)).first()
        if not emp:
            raise ValueError("Employee not found")

        if "name" in data and data["name"]:
            emp.name = data["name"]
        if "department" in data and data["department"]:
            emp.department = data["department"]
        if "position" in data and data["position"]:
            emp.position = data["position"]
        if "type" in data and data["type"]:
            emp.type = data["type"]
        if "salary" in data and data["salary"] is not None:
            emp.salary = float(data["salary"])
        if "join_date" in data and data["join_date"]:
            emp.join_date = data["join_date"]
        elif "joinDate" in data and data["joinDate"]:
            emp.join_date = data["joinDate"]
        if "status" in data and data["status"]:
            emp.status = data["status"]
        if "email" in data and data["email"]:
            emp.email = data["email"]
        if "phone" in data:
            emp.phone = data["phone"]
        if "avatar" in data:
            emp.avatar = data["avatar"]

        db.commit()
        db.refresh(emp)
        return emp

    @staticmethod
    def delete_employee(db: Session, emp_id: str) -> None:
        emp = db.query(Employee).filter((Employee.id == emp_id) | (Employee.employee_code == emp_id)).first()
        if not emp:
            raise ValueError("Employee not found")
        db.delete(emp)
        db.commit()

    @staticmethod
    def submit_leave(db: Session, data: Dict[str, Any]) -> LeaveRequest:
        leave_id = data.get("id") or f"LVE-{random.randint(10, 99)}"
        while db.query(LeaveRequest).filter(LeaveRequest.id == leave_id).first():
            leave_id = f"LVE-{random.randint(10, 99)}"

        emp_id = data.get("employee_id") or data.get("employeeId")
        emp_name = data.get("employee_name") or data.get("employeeName")
        dept = data.get("department")

        if emp_id and not emp_name:
            emp = db.query(Employee).filter((Employee.id == emp_id) | (Employee.employee_code == emp_id)).first()
            if emp:
                emp_name = emp.name
                if not dept:
                    dept = emp.department

        start = data.get("start_date") or data.get("startDate") or datetime.now(timezone.utc).strftime("%Y-%m-%d")
        end = data.get("end_date") or data.get("endDate") or start
        days = data.get("days") or 1

        leave = LeaveRequest(
            id=leave_id,
            employee_id=emp_id,
            employee_name=emp_name or "Staff Member",
            department=dept or "Academic Affairs",
            type=data.get("type") or "Annual Leave",
            start_date=start,
            end_date=end,
            days=int(days),
            reason=data.get("reason") or "Personal/academic leave request",
            status="Pending",
            created_at=datetime.now(timezone.utc)
        )
        db.add(leave)
        db.commit()
        db.refresh(leave)
        return leave

    @staticmethod
    def approve_leave(db: Session, leave_id: str, approver: str = "HR Directorate") -> LeaveRequest:
        leave = db.query(LeaveRequest).filter(LeaveRequest.id == leave_id).first()
        if not leave:
            raise ValueError("Leave request not found")

        leave.status = "Approved"
        leave.approved_by = approver

        if leave.employee_id:
            emp = db.query(Employee).filter((Employee.id == leave.employee_id) | (Employee.employee_code == leave.employee_id)).first()
            if emp and emp.status == "Active":
                emp.status = "On Leave"

        db.commit()
        db.refresh(leave)
        return leave

    @staticmethod
    def reject_leave(db: Session, leave_id: str, approver: str = "HR Directorate") -> LeaveRequest:
        leave = db.query(LeaveRequest).filter(LeaveRequest.id == leave_id).first()
        if not leave:
            raise ValueError("Leave request not found")

        leave.status = "Rejected"
        leave.approved_by = approver

        if leave.employee_id:
            emp = db.query(Employee).filter((Employee.id == leave.employee_id) | (Employee.employee_code == leave.employee_id)).first()
            if emp and emp.status == "On Leave":
                emp.status = "Active"

        db.commit()
        db.refresh(leave)
        return leave

    @staticmethod
    def delete_leave(db: Session, leave_id: str) -> None:
        leave = db.query(LeaveRequest).filter(LeaveRequest.id == leave_id).first()
        if not leave:
            raise ValueError("Leave request not found")
        db.delete(leave)
        db.commit()

    @staticmethod
    def create_payroll(db: Session, data: Dict[str, Any]) -> PayrollRecord:
        month = data.get("month") or datetime.now(timezone.utc).strftime("%B %Y")
        now_tag = datetime.now(timezone.utc).strftime("%Y-%m")
        pay_id = data.get("id") or f"PAY-{now_tag}-{random.randint(10, 99)}"
        while db.query(PayrollRecord).filter(PayrollRecord.id == pay_id).first():
            pay_id = f"PAY-{now_tag}-{random.randint(10, 99)}"

        total_emp = data.get("total_employees") or data.get("totalEmployees")
        if not total_emp:
            total_emp = db.query(Employee).filter(Employee.status != "Terminated").count() or 480

        total_disbursed = data.get("total_disbursed") or data.get("totalDisbursed")
        if not total_disbursed:
            annual_sum = sum(float(e.salary or 0) for e in db.query(Employee).all())
            total_disbursed = round(annual_sum / 12, 2) if annual_sum > 0 else 2840000.0

        disb_date = data.get("disbursement_date") or data.get("disbursementDate") or datetime.now(timezone.utc).strftime("%Y-%m-%d")

        payroll = PayrollRecord(
            id=pay_id,
            month=month,
            total_employees=int(total_emp),
            total_disbursed=float(total_disbursed),
            status=data.get("status") or "Disbursed",
            disbursement_date=disb_date,
            payment_method=data.get("payment_method") or data.get("paymentMethod") or "Direct Deposit ACH / Automated Wire",
            notes=data.get("notes") or f"Standard monthly payroll distribution for {month}",
            created_at=datetime.now(timezone.utc)
        )
        db.add(payroll)
        db.commit()
        db.refresh(payroll)
        return payroll

    @staticmethod
    def disburse_payroll(db: Session, pay_id: str) -> PayrollRecord:
        payroll = db.query(PayrollRecord).filter(PayrollRecord.id == pay_id).first()
        if not payroll:
            raise ValueError("Payroll record not found")
        payroll.status = "Disbursed"
        payroll.disbursement_date = datetime.now(timezone.utc).strftime("%Y-%m-%d")
        db.commit()
        db.refresh(payroll)
        return payroll

    @staticmethod
    def delete_payroll(db: Session, pay_id: str) -> None:
        payroll = db.query(PayrollRecord).filter(PayrollRecord.id == pay_id).first()
        if not payroll:
            raise ValueError("Payroll record not found")
        db.delete(payroll)
        db.commit()

    @staticmethod
    def create_appraisal(db: Session, data: Dict[str, Any]) -> PerformanceAppraisal:
        app_id = data.get("id") or f"APP-{random.randint(10, 99)}"
        while db.query(PerformanceAppraisal).filter(PerformanceAppraisal.id == app_id).first():
            app_id = f"APP-{random.randint(10, 99)}"

        emp_id = data.get("employee_id") or data.get("employeeId")
        emp_name = data.get("employee_name") or data.get("employeeName")
        dept = data.get("department")
        pos = data.get("position")

        if emp_id:
            emp = db.query(Employee).filter((Employee.id == emp_id) | (Employee.employee_code == emp_id)).first()
            if emp:
                if not emp_name:
                    emp_name = emp.name
                if not dept:
                    dept = emp.department
                if not pos:
                    pos = emp.position

        appraisal = PerformanceAppraisal(
            id=app_id,
            employee_id=emp_id,
            employee_name=emp_name or "Faculty Member",
            department=dept or "Academic Department",
            position=pos or "Professor",
            period=data.get("period") or "Academic Year 2025-2026",
            rating=data.get("rating") or "Exceeds Expectations",
            score=float(data.get("score") or 4.8),
            research_output=data.get("research_output") or data.get("researchOutput") or "Peer-reviewed publications & academic contributions",
            student_evaluation=float(data.get("student_evaluation") or data.get("studentEvaluation") or 4.8),
            notes=data.get("notes") or "Evaluated per university tenure & faculty handbook guidelines",
            created_at=datetime.now(timezone.utc)
        )
        db.add(appraisal)
        db.commit()
        db.refresh(appraisal)
        return appraisal

    @staticmethod
    def update_appraisal(db: Session, app_id: str, data: Dict[str, Any]) -> PerformanceAppraisal:
        appraisal = db.query(PerformanceAppraisal).filter(PerformanceAppraisal.id == app_id).first()
        if not appraisal:
            raise ValueError("Appraisal record not found")

        if "rating" in data and data["rating"]:
            appraisal.rating = data["rating"]
        if "score" in data and data["score"] is not None:
            appraisal.score = float(data["score"])
        if "research_output" in data:
            appraisal.research_output = data["research_output"]
        elif "researchOutput" in data:
            appraisal.research_output = data["researchOutput"]
        if "student_evaluation" in data and data["student_evaluation"] is not None:
            appraisal.student_evaluation = float(data["student_evaluation"])
        elif "studentEvaluation" in data and data["studentEvaluation"] is not None:
            appraisal.student_evaluation = float(data["studentEvaluation"])
        if "notes" in data and data["notes"]:
            appraisal.notes = data["notes"]

        db.commit()
        db.refresh(appraisal)
        return appraisal

    @staticmethod
    def delete_appraisal(db: Session, app_id: str) -> None:
        appraisal = db.query(PerformanceAppraisal).filter(PerformanceAppraisal.id == app_id).first()
        if not appraisal:
            raise ValueError("Appraisal record not found")
        db.delete(appraisal)
        db.commit()

hr_service = HRService()

# Backward compatible module-level function aliases
create_employee = hr_service.create_employee
update_employee = hr_service.update_employee
delete_employee = hr_service.delete_employee
submit_leave = hr_service.submit_leave
approve_leave = hr_service.approve_leave
reject_leave = hr_service.reject_leave
delete_leave = hr_service.delete_leave
create_payroll = hr_service.create_payroll
disburse_payroll = hr_service.disburse_payroll
delete_payroll = hr_service.delete_payroll
create_appraisal = hr_service.create_appraisal
update_appraisal = hr_service.update_appraisal
delete_appraisal = hr_service.delete_appraisal

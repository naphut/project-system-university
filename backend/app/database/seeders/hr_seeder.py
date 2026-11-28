from datetime import datetime, timezone
from sqlalchemy.orm import Session
from app.models.hr import Employee, LeaveRequest, PayrollRecord, PerformanceAppraisal

def seed_hr(db: Session):
    """Seed employees, leave requests, payroll records, and performance appraisals idempotently."""
    emp_data = [
        ("EMP-001", "APX-EMP-001", "Dr. Margaret Hamilton", "Department of Computer Science & Software Engineering", "Department Chair & Professor", "Academic", 135000.0, "margaret.hamilton@university.edu"),
        ("EMP-002", "APX-EMP-002", "Dr. Alan Turing", "Department of Computer Science & Software Engineering", "Associate Professor", "Academic", 115000.0, "alan.turing@university.edu"),
        ("EMP-003", "APX-EMP-003", "Marcus Vance", "Office of the Bursar & Treasury", "University Bursar", "Administrative", 92000.0, "finance@university.edu"),
        ("EMP-004", "APX-EMP-004", "Dr. Gregory Vance", "Office of the Academic Registrar", "Chief Registrar", "Administrative", 98000.0, "registrar@university.edu")
    ]

    for eid, code, name, dept, pos, etype, sal, email in emp_data:
        emp = db.query(Employee).filter((Employee.id == eid) | (Employee.employee_code == code)).first()
        if not emp:
            emp = Employee(
                id=eid,
                employee_code=code,
                name=name,
                department=dept,
                position=pos,
                type=etype,
                salary=sal,
                email=email,
                join_date="2021-08-01",
                status="Active"
            )
            db.add(emp)
    db.flush()

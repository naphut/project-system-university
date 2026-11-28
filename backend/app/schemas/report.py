from typing import Optional, List, Dict, Any
from pydantic import BaseModel, ConfigDict

# ==================== 1. DASHBOARD METRICS ====================
class DashboardMetricsResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    total_students: int
    totalStudents: int
    total_teachers: int
    totalTeachers: int
    total_courses: int
    totalCourses: int
    total_faculties: int
    totalFaculties: int
    attendance_rate: float
    attendanceRate: float
    average_gpa: float
    averageGPA: float
    total_revenue: float
    totalRevenue: float
    active_semesters: str
    activeSemesters: str
    retention_rate: float
    retentionRate: float

# ==================== 2. STUDENT ANALYTICS ====================
class StudentReportResponse(BaseModel):
    total_enrolled: int
    totalEnrolled: int
    good_standing_rate: float
    goodStandingRate: float
    probation_rate: float
    probationRate: float
    annual_growth: float
    annualGrowth: float
    department_breakdown: List[Dict[str, Any]]
    gender_distribution: Dict[str, int]

# ==================== 3. ACADEMIC ANALYTICS ====================
class AcademicReportResponse(BaseModel):
    active_courses: int
    activeCourses: int
    average_term_credits: float
    averageTermCredits: float
    ontime_graduation_rate: float
    ontimeGraduationRate: float
    curriculum_completion_rate: float
    curriculumCompletionRate: float
    department_offerings: List[Dict[str, Any]]

# ==================== 4. ATTENDANCE ANALYTICS ====================
class AttendanceReportResponse(BaseModel):
    overall_attendance_rate: float
    overallAttendanceRate: float
    faculty_punctuality_rate: float
    facultyPunctualityRate: float
    barring_warnings_count: int
    barringWarningsCount: int
    present_count: int
    presentCount: int
    absent_count: int
    absentCount: int
    late_count: int
    lateCount: int
    excused_count: int
    excusedCount: int
    weekly_trend: List[Dict[str, Any]]

# ==================== 5. GRADE ANALYTICS ====================
class GradeReportResponse(BaseModel):
    mean_cgpa: float
    meanCGPA: float
    deans_list_honors_rate: float
    deansListHonorsRate: float
    top_performing_faculty: str
    topPerformingFaculty: str
    letter_grade_distribution: Dict[str, int]
    gpa_brackets: List[Dict[str, Any]]

# ==================== 6. FINANCE ANALYTICS ====================
class FinanceReportResponse(BaseModel):
    tuition_invoiced: float
    tuitionInvoiced: float
    collection_rate: float
    collectionRate: float
    collected_amount: float
    collectedAmount: float
    outstanding_dues: float
    outstandingDues: float
    scholarship_grants: float
    scholarshipGrants: float
    revenue_by_status: Dict[str, float]

# ==================== 7. ENROLLMENT ANALYTICS ====================
class EnrollmentReportResponse(BaseModel):
    total_registrations: int
    totalRegistrations: int
    section_fill_rate: float
    sectionFillRate: float
    add_drop_petitions: int
    addDropPetitions: int
    most_requested_course: str
    mostRequestedCourse: str
    top_enrolled_courses: List[Dict[str, Any]]

# ==================== 8. TEACHER WORKLOAD ANALYTICS ====================
class TeacherReportResponse(BaseModel):
    faculty_headcount: int
    facultyHeadcount: int
    average_teaching_load: float
    averageTeachingLoad: float
    student_evaluation_avg: float
    studentEvaluationAvg: float
    faculty_to_student_ratio: str
    facultyToStudentRatio: str
    department_headcounts: List[Dict[str, Any]]

# ==================== 9. GRADUATION OUTCOMES ANALYTICS ====================
class GraduationReportResponse(BaseModel):
    graduands_count: int
    graduandsCount: int
    latin_honors_rate: float
    latinHonorsRate: float
    employment_rate: float
    employmentRate: float
    conferred_count: int
    conferredCount: int
    pending_count: int
    pendingCount: int
    honors_distribution: Dict[str, int]

# ==================== 10. COMPREHENSIVE OVERVIEW ====================
class AnalyticalOverviewResponse(BaseModel):
    dashboard: DashboardMetricsResponse
    student: StudentReportResponse
    academic: AcademicReportResponse
    attendance: AttendanceReportResponse
    grade: GradeReportResponse
    finance: FinanceReportResponse
    enrollment: EnrollmentReportResponse
    teacher: TeacherReportResponse
    graduation: GraduationReportResponse
    reporting_window: str
    reportingWindow: str
    last_synced: str
    lastSynced: str

export const API_BASE_URL = 'http://localhost:8000/api/v1';

export const getAuthToken = () => localStorage.getItem('access_token');
export const setAuthToken = (token) => localStorage.setItem('access_token', token);
export const removeAuthToken = () => localStorage.removeItem('access_token');

export const apiRequest = async (endpoint, options = {}) => {
  const token = getAuthToken();

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...options.headers,
  };

  try {
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({ detail: res.statusText }));
      throw new Error(errorData.detail || `Request failed with status ${res.status}`);
    }
    return await res.json();
  } catch (err) {
    console.warn(`[Backend API Warning] ${endpoint}:`, err.message);
    throw err;
  }
};

export const api = {
  // System Health
  getHealth: () => apiRequest('/health'),

  // Auth
  login: (username, password, two_factor_code = null) =>
    apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password, two_factor_code }),
    }),
  getMe: () => apiRequest('/auth/me'),
  updateProfile: (data) => apiRequest('/auth/me', { method: 'PUT', body: JSON.stringify(data) }),
  changePassword: (data) => apiRequest('/auth/change-password', { method: 'POST', body: JSON.stringify(data) }),
  getSessions: () => apiRequest('/auth/sessions'),

  // University Structure & Master Info
  getInfo: () => apiRequest('/university/info'),
  getUniversityStatistics: () => apiRequest('/university/statistics'),
  updateInfo: (data) => apiRequest('/university/info', { method: 'PUT', body: JSON.stringify(data) }),
  uploadUniversityLogo: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const token = getAuthToken();
    const res = await fetch(`${API_BASE_URL}/university/upload-logo`, {
      method: 'POST',
      headers: token ? { 'Authorization': `Bearer ${token}` } : {},
      body: formData
    });
    if (!res.ok) {
      let detail = `Logo upload failed with status ${res.status}`;
      try {
        const errBody = await res.json();
        detail = errBody.detail || detail;
      } catch {}
      throw new Error(detail);
    }
    return await res.json();
  },
  getCampuses: () => apiRequest('/university/campuses'),
  createCampus: (data) => apiRequest('/university/campuses', { method: 'POST', body: JSON.stringify(data) }),
  updateCampus: (id, data) => apiRequest(`/university/campuses/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteCampus: (id) => apiRequest(`/university/campuses/${id}`, { method: 'DELETE' }),
  getBuildings: () => apiRequest('/university/buildings'),
  createBuilding: (data) => apiRequest('/university/buildings', { method: 'POST', body: JSON.stringify(data) }),
  updateBuilding: (id, data) => apiRequest(`/university/buildings/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteBuilding: (id) => apiRequest(`/university/buildings/${id}`, { method: 'DELETE' }),
  getRooms: () => apiRequest('/university/rooms'),
  createRoom: (data) => apiRequest('/university/rooms', { method: 'POST', body: JSON.stringify(data) }),
  updateRoom: (id, data) => apiRequest(`/university/rooms/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteRoom: (id) => apiRequest(`/university/rooms/${id}`, { method: 'DELETE' }),
  getFaculties: () => apiRequest('/faculties/'),
  createFaculty: (data) => apiRequest('/faculties/', { method: 'POST', body: JSON.stringify(data) }),
  updateFaculty: (id, data) => apiRequest(`/faculties/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteFaculty: (id) => apiRequest(`/faculties/${id}`, { method: 'DELETE' }),
  getDepartments: () => apiRequest('/departments/'),
  createDepartment: (data) => apiRequest('/departments/', { method: 'POST', body: JSON.stringify(data) }),
  updateDepartment: (id, data) => apiRequest(`/departments/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteDepartment: (id) => apiRequest(`/departments/${id}`, { method: 'DELETE' }),
  getPrograms: () => apiRequest('/programs/'),
  createProgram: (data) => apiRequest('/programs/', { method: 'POST', body: JSON.stringify(data) }),
  updateProgram: (id, data) => apiRequest(`/programs/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteProgram: (id) => apiRequest(`/programs/${id}`, { method: 'DELETE' }),
  // Academic Structure
  getAcademicYears: () => apiRequest('/academic/years'),
  createAcademicYear: (data) => apiRequest('/academic/years', { method: 'POST', body: JSON.stringify(data) }),
  updateAcademicYear: (id, data) => apiRequest(`/academic/years/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteAcademicYear: (id) => apiRequest(`/academic/years/${id}`, { method: 'DELETE' }),
  getSemesters: () => apiRequest('/academic/semesters'),
  createSemester: (data) => apiRequest('/academic/semesters', { method: 'POST', body: JSON.stringify(data) }),
  updateSemester: (id, data) => apiRequest(`/academic/semesters/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteSemester: (id) => apiRequest(`/academic/semesters/${id}`, { method: 'DELETE' }),
  getCurriculums: (programId) => apiRequest(`/academic/curriculums${programId ? `?program_id=${programId}` : ''}`),
  getCourses: () => apiRequest('/courses/'),
  createCourse: (data) => apiRequest('/courses/', { method: 'POST', body: JSON.stringify(data) }),
  updateCourse: (id, data) => apiRequest(`/courses/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteCourse: (id) => apiRequest(`/courses/${id}`, { method: 'DELETE' }),
  getClasses: () => apiRequest('/classes/'),
  createClass: (data) => apiRequest('/classes/', { method: 'POST', body: JSON.stringify(data) }),
  updateClass: (id, data) => apiRequest(`/classes/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  getSchedules: () => apiRequest('/schedules/'),
  createSchedule: (data) => apiRequest('/schedules/', { method: 'POST', body: JSON.stringify(data) }),
  updateSchedule: (id, data) => apiRequest(`/schedules/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteSchedule: (id) => apiRequest(`/schedules/${id}`, { method: 'DELETE' }),
  getScheduleConflicts: () => apiRequest('/schedules/conflicts'),

  // Users & Entities
  getStudents: (search) => apiRequest(`/students/${search ? `?search=${encodeURIComponent(search)}` : ''}`),
  getStudentById: (id) => apiRequest(`/students/${id}`),
  createStudent: (data) => apiRequest('/students/', { method: 'POST', body: JSON.stringify(data) }),
  updateStudent: (id, data) => apiRequest(`/students/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  uploadAvatar: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const token = getAuthToken();
    const res = await fetch(`${API_BASE_URL}/students/upload-avatar`, {
      method: 'POST',
      headers: token ? { 'Authorization': `Bearer ${token}` } : {},
      body: formData
    });
    if (!res.ok) {
      throw new Error(`Upload failed with status ${res.status}`);
    }
    return await res.json();
  },
  getTeachers: () => apiRequest('/teachers/'),
  getTeacherById: (id) => apiRequest(`/teachers/${id}`),
  createTeacher: (data) => apiRequest('/teachers/', { method: 'POST', body: JSON.stringify(data) }),
  updateTeacher: (id, data) => apiRequest(`/teachers/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteTeacher: (id) => apiRequest(`/teachers/${id}`, { method: 'DELETE' }),
  assignCourseToTeacher: (teacherId, data) => apiRequest(`/teachers/${teacherId}/assign-course`, { method: 'POST', body: JSON.stringify(typeof data === 'string' ? { courseCode: data } : data) }),
  // Parent / Guardian Multi-Child Linking
  getParents: () => apiRequest('/parents/'),
  linkChildToParent: (parentId, studentId) => apiRequest(`/parents/${parentId}/children/${studentId}`, { method: 'POST' }),
  unlinkChildFromParent: (parentId, studentId) => apiRequest(`/parents/${parentId}/children/${studentId}`, { method: 'DELETE' }),

  // Users & Permissions Management
  getUsers: (params) => {
    const q = params ? new URLSearchParams(params).toString() : '';
    return apiRequest(`/users/${q ? `?${q}` : ''}`);
  },
  getUserById: (id) => apiRequest(`/users/${id}`),
  createUser: (data) => apiRequest('/users/', { method: 'POST', body: JSON.stringify(data) }),
  updateUser: (id, data) => apiRequest(`/users/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  toggleUserStatus: (id, data) => apiRequest(`/users/${id}/status`, { method: 'PUT', body: JSON.stringify(data || {}) }),
  resetUserPassword: (id, newPassword) => apiRequest(`/users/${id}/reset-password`, { method: 'PUT', body: JSON.stringify({ new_password: newPassword }) }),
  deleteUser: (id) => apiRequest(`/users/${id}`, { method: 'DELETE' }),
  getUserStats: () => apiRequest('/users/stats'),
  getRoles: () => apiRequest('/users/roles'),
  getRoleById: (id) => apiRequest(`/users/roles/${id}`),
  createRole: (data) => apiRequest('/users/roles', { method: 'POST', body: JSON.stringify(data) }),
  updateRole: (id, data) => apiRequest(`/users/roles/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteRole: (id) => apiRequest(`/users/roles/${id}`, { method: 'DELETE' }),
  getPermissionMatrix: () => apiRequest('/users/permissions/matrix'),
  updatePermissionMatrix: (matrix) => apiRequest('/users/permissions/matrix', { method: 'PUT', body: JSON.stringify({ matrix }) }),
  getAuditLogs: (params) => {
    const q = params ? new URLSearchParams(params).toString() : '';
    return apiRequest(`/users/audit-logs${q ? `?${q}` : ''}`);
  },
  createAuditLog: (data) => apiRequest('/users/audit-logs', { method: 'POST', body: JSON.stringify(data) }),
  // System Settings & Governance
  getSystemSettings: () => apiRequest('/settings/overview'),
  getSystemSettingByCategory: (category) => apiRequest(`/settings/${category}`),
  updateSystemSetting: (category, data) => apiRequest(`/settings/${category}`, { method: 'PUT', body: JSON.stringify(data) }),
  resetSystemSetting: (category) => apiRequest(`/settings/reset/${category}`, { method: 'POST' }),
  triggerDatabaseBackup: () => apiRequest('/settings/backup', { method: 'POST' }),
  getDatabaseBackups: () => apiRequest('/settings/backups'),
  runDatabaseMaintenance: () => apiRequest('/settings/maintenance/vacuum', { method: 'POST' }),
  getSystemMaintenanceHealth: () => apiRequest('/settings/maintenance/health'),
  getAdmissions: (status) => apiRequest(`/admissions/${status ? `?status=${encodeURIComponent(status)}` : ''}`),
  getAdmissionById: (id) => apiRequest(`/admissions/${id}`),
  createAdmission: (data) => apiRequest('/admissions/', { method: 'POST', body: JSON.stringify(data) }),
  updateAdmission: (id, data) => apiRequest(`/admissions/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  updateAdmissionStatus: (id, status, notes) => apiRequest(`/admissions/${id}/status`, { method: 'PUT', body: JSON.stringify({ status, notes, new_status: status, decisionNotes: notes }) }),
  enrollAdmission: (id) => apiRequest(`/admissions/${id}/enroll`, { method: 'POST' }),
  deleteAdmission: (id) => apiRequest(`/admissions/${id}`, { method: 'DELETE' }),
  getEnrollments: (status) => apiRequest(`/enrollments/${status ? `?status=${encodeURIComponent(status)}` : ''}`),
  getEnrollmentById: (id) => apiRequest(`/enrollments/${id}`),
  createEnrollment: (data) => apiRequest('/enrollments/', { method: 'POST', body: JSON.stringify(data) }),
  updateEnrollment: (id, data) => apiRequest(`/enrollments/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  updateEnrollmentStatus: (id, status) => apiRequest(`/enrollments/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) }),
  deleteEnrollment: (id) => apiRequest(`/enrollments/${id}`, { method: 'DELETE' }),
  // Finance & Bursar Management
  getInvoices: (params) => {
    const q = params ? new URLSearchParams(params).toString() : '';
    return apiRequest(`/finance/invoices${q ? `?${q}` : ''}`);
  },
  getInvoiceById: (id) => apiRequest(`/finance/invoices/${id}`),
  createInvoice: (data) => apiRequest('/finance/invoices', { method: 'POST', body: JSON.stringify(data) }),
  updateInvoice: (id, data) => apiRequest(`/finance/invoices/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteInvoice: (id) => apiRequest(`/finance/invoices/${id}`, { method: 'DELETE' }),
  recordPayment: (invoiceId, paymentData) => apiRequest(`/finance/invoices/${invoiceId}/pay`, { method: 'POST', body: JSON.stringify(paymentData) }),
  getFinanceStats: () => apiRequest('/finance/stats/summary'),
  getPayments: () => apiRequest('/finance/payments'),
  getBursarReceipt: (id) => apiRequest(`/finance/receipt/${id}`),
  sendPaymentReminder: (id) => apiRequest(`/finance/invoices/${id}/remind`, { method: 'POST' }),
  getFeeStructures: () => apiRequest('/finance/fee-structures'),
  createFeeStructure: (data) => apiRequest('/finance/fee-structures', { method: 'POST', body: JSON.stringify(data) }),
  updateFeeStructure: (id, data) => apiRequest(`/finance/fee-structures/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteFeeStructure: (id) => apiRequest(`/finance/fee-structures/${id}`, { method: 'DELETE' }),
  getScholarships: () => apiRequest('/finance/scholarships'),
  getDashboardMetrics: () => apiRequest('/reports/dashboard-metrics'),
  getFinancialStats: () => apiRequest('/reports/financial-stats'),


  // Attendance
  getAttendance: (params) => {
    const q = params ? new URLSearchParams(params).toString() : '';
    return apiRequest(`/attendance/${q ? `?${q}` : ''}`);
  },
  getAttendanceById: (id) => apiRequest(`/attendance/${id}`),
  recordAttendance: (data) => apiRequest('/attendance/', { method: 'POST', body: JSON.stringify(data) }),
  recordBulkAttendance: (data) => apiRequest('/attendance/bulk', { method: 'POST', body: JSON.stringify(data) }),
  updateAttendance: (id, data) => apiRequest(`/attendance/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  updateAttendanceStatus: (id, status, remarks) => apiRequest(`/attendance/${id}/status`, { method: 'PUT', body: JSON.stringify({ status, remarks }) }),
  deleteAttendance: (id) => apiRequest(`/attendance/${id}`, { method: 'DELETE' }),

  // Examinations
  getExams: (params) => {
    const q = params ? new URLSearchParams(params).toString() : '';
    return apiRequest(`/exams/${q ? `?${q}` : ''}`);
  },
  getExamById: (id) => apiRequest(`/exams/${id}`),
  createExam: (data) => apiRequest('/exams/', { method: 'POST', body: JSON.stringify(data) }),
  updateExam: (id, data) => apiRequest(`/exams/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteExam: (id) => apiRequest(`/exams/${id}`, { method: 'DELETE' }),
  getExamRoster: (id) => apiRequest(`/exams/${id}/roster`),
  recordExamScores: (id, scores) => apiRequest(`/exams/${id}/scores`, { method: 'POST', body: JSON.stringify(typeof scores === 'object' && scores.scores ? scores : { scores }) }),

  // Grades & Transcripts
  getGrades: (params) => {
    const q = params ? new URLSearchParams(params).toString() : '';
    return apiRequest(`/grades/${q ? `?${q}` : ''}`);
  },
  getGradeById: (id) => apiRequest(`/grades/${id}`),
  createGrade: (data) => apiRequest('/grades/', { method: 'POST', body: JSON.stringify(data) }),
  updateGrade: (id, data) => apiRequest(`/grades/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteGrade: (id) => apiRequest(`/grades/${id}`, { method: 'DELETE' }),
  getStudentTranscript: (studentId) => apiRequest(`/grades/transcript/${studentId}`),
  getGradeStats: () => apiRequest('/grades/stats/summary'),

  // Graduation & Clearance
  getGraduations: (params) => {
    const q = params ? new URLSearchParams(params).toString() : '';
    return apiRequest(`/graduation/${q ? `?${q}` : ''}`);
  },
  getGraduationById: (id) => apiRequest(`/graduation/${id}`),
  createGraduation: (data) => apiRequest('/graduation/', { method: 'POST', body: JSON.stringify(data) }),
  updateGraduation: (id, data) => apiRequest(`/graduation/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  approveGraduation: (id) => apiRequest(`/graduation/${id}/approve`, { method: 'PUT' }),
  deleteGraduation: (id) => apiRequest(`/graduation/${id}`, { method: 'DELETE' }),
  getGraduationStats: () => apiRequest('/graduation/stats/summary'),
  getDiploma: (id) => apiRequest(`/graduation/diploma/${id}`),

  // Library Management
  getBooks: (params) => {
    const q = params ? new URLSearchParams(params).toString() : '';
    return apiRequest(`/library/books${q ? `?${q}` : ''}`);
  },
  getBookById: (id) => apiRequest(`/library/books/${id}`),
  createBook: (data) => apiRequest('/library/books', { method: 'POST', body: JSON.stringify(data) }),
  updateBook: (id, data) => apiRequest(`/library/books/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteBook: (id) => apiRequest(`/library/books/${id}`, { method: 'DELETE' }),
  getLoans: (params) => {
    const q = params ? new URLSearchParams(params).toString() : '';
    return apiRequest(`/library/loans${q ? `?${q}` : ''}`);
  },
  getLoanById: (id) => apiRequest(`/library/loans/${id}`),
  borrowBook: (data) => apiRequest('/library/borrow', { method: 'POST', body: JSON.stringify(data) }),
  returnBook: (loanId) => apiRequest(`/library/return/${loanId}`, { method: 'POST' }),
  renewLoan: (loanId, data) => apiRequest(`/library/loans/${loanId}/renew`, { method: 'POST', body: JSON.stringify(data || {}) }),
  collectFine: (loanId, data) => apiRequest(`/library/loans/${loanId}/fine`, { method: 'POST', body: JSON.stringify(data || {}) }),
  deleteLoan: (loanId) => apiRequest(`/library/loans/${loanId}`, { method: 'DELETE' }),
  getLibraryStats: () => apiRequest('/library/stats/summary'),
  getLibraryCategories: () => apiRequest('/library/categories'),

  // HR Management
  getEmployees: (params) => {
    const q = params ? new URLSearchParams(params).toString() : '';
    return apiRequest(`/hr/employees${q ? `?${q}` : ''}`);
  },
  getEmployeeById: (id) => apiRequest(`/hr/employees/${id}`),
  createEmployee: (data) => apiRequest('/hr/employees', { method: 'POST', body: JSON.stringify(data) }),
  updateEmployee: (id, data) => apiRequest(`/hr/employees/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteEmployee: (id) => apiRequest(`/hr/employees/${id}`, { method: 'DELETE' }),
  getLeaves: (params) => {
    const q = params ? new URLSearchParams(params).toString() : '';
    return apiRequest(`/hr/leaves${q ? `?${q}` : ''}`);
  },
  getLeaveById: (id) => apiRequest(`/hr/leaves/${id}`),
  createLeave: (data) => apiRequest('/hr/leaves', { method: 'POST', body: JSON.stringify(data) }),
  approveLeave: (id) => apiRequest(`/hr/leaves/${id}/approve`, { method: 'PUT' }),
  rejectLeave: (id) => apiRequest(`/hr/leaves/${id}/reject`, { method: 'PUT' }),
  deleteLeave: (id) => apiRequest(`/hr/leaves/${id}`, { method: 'DELETE' }),
  getPayrolls: () => apiRequest('/hr/payrolls'),
  getPayrollById: (id) => apiRequest(`/hr/payrolls/${id}`),
  createPayroll: (data) => apiRequest('/hr/payrolls', { method: 'POST', body: JSON.stringify(data) }),
  disbursePayroll: (id) => apiRequest(`/hr/payrolls/${id}/disburse`, { method: 'PUT' }),
  deletePayroll: (id) => apiRequest(`/hr/payrolls/${id}`, { method: 'DELETE' }),
  getPerformanceAppraisals: (params) => {
    const q = params ? new URLSearchParams(params).toString() : '';
    return apiRequest(`/hr/performance${q ? `?${q}` : ''}`);
  },
  createPerformanceAppraisal: (data) => apiRequest('/hr/performance', { method: 'POST', body: JSON.stringify(data) }),
  updatePerformanceAppraisal: (id, data) => apiRequest(`/hr/performance/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deletePerformanceAppraisal: (id) => apiRequest(`/hr/performance/${id}`, { method: 'DELETE' }),
  getHRStats: () => apiRequest('/hr/stats/summary'),

  // --- Communication Center ---
  getAnnouncements: (params) => {
    const q = params ? new URLSearchParams(params).toString() : '';
    return apiRequest(`/communication/announcements${q ? `?${q}` : ''}`);
  },
  getAnnouncementById: (id) => apiRequest(`/communication/announcements/${id}`),
  createAnnouncement: (data) => apiRequest('/communication/announcements', { method: 'POST', body: JSON.stringify(data) }),
  updateAnnouncement: (id, data) => apiRequest(`/communication/announcements/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  togglePinAnnouncement: (id) => apiRequest(`/communication/announcements/${id}/pin`, { method: 'POST' }),
  deleteAnnouncement: (id) => apiRequest(`/communication/announcements/${id}`, { method: 'DELETE' }),

  getCommunicationNotifications: (params) => {
    const q = params ? new URLSearchParams(params).toString() : '';
    return apiRequest(`/communication/notifications${q ? `?${q}` : ''}`);
  },
  createCommunicationNotification: (data) => apiRequest('/communication/notifications', { method: 'POST', body: JSON.stringify(data) }),
  markCommunicationNotificationRead: (id) => apiRequest(`/communication/notifications/${id}/read`, { method: 'PUT' }),
  markAllCommunicationNotificationsRead: () => apiRequest('/communication/notifications/read-all', { method: 'PUT' }),
  deleteCommunicationNotification: (id) => apiRequest(`/communication/notifications/${id}`, { method: 'DELETE' }),

  getEmailBroadcasts: () => apiRequest('/communication/emails'),
  sendEmailBroadcast: (data) => apiRequest('/communication/emails/send', { method: 'POST', body: JSON.stringify(data) }),
  deleteEmailBroadcast: (id) => apiRequest(`/communication/emails/${id}`, { method: 'DELETE' }),

  getEvents: (params) => {
    const q = params ? new URLSearchParams(params).toString() : '';
    return apiRequest(`/communication/events${q ? `?${q}` : ''}`);
  },
  getEventById: (id) => apiRequest(`/communication/events/${id}`),
  createEvent: (data) => apiRequest('/communication/events', { method: 'POST', body: JSON.stringify(data) }),
  updateEvent: (id, data) => apiRequest(`/communication/events/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteEvent: (id) => apiRequest(`/communication/events/${id}`, { method: 'DELETE' }),

  getCommunicationStats: () => apiRequest('/communication/stats/summary'),

  // --- Document Center ---
  getDocumentTemplates: (params) => {
    const q = params ? new URLSearchParams(params).toString() : '';
    return apiRequest(`/documents/templates${q ? `?${q}` : ''}`);
  },
  getDocumentTemplateById: (id) => apiRequest(`/documents/templates/${id}`),
  createDocumentTemplate: (data) => apiRequest('/documents/templates', { method: 'POST', body: JSON.stringify(data) }),
  updateDocumentTemplate: (id, data) => apiRequest(`/documents/templates/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  downloadDocumentTemplate: (id) => apiRequest(`/documents/templates/${id}/download`, { method: 'POST' }),
  deleteDocumentTemplate: (id) => apiRequest(`/documents/templates/${id}`, { method: 'DELETE' }),

  getIssuedCertificates: (params) => {
    const q = params ? new URLSearchParams(params).toString() : '';
    return apiRequest(`/documents/certificates${q ? `?${q}` : ''}`);
  },
  getIssuedCertificateById: (id) => apiRequest(`/documents/certificates/${id}`),
  createIssuedCertificate: (data) => apiRequest('/documents/certificates', { method: 'POST', body: JSON.stringify(data) }),
  verifyIssuedCertificate: (id) => apiRequest(`/documents/certificates/${id}/verify`, { method: 'PUT' }),
  deleteIssuedCertificate: (id) => apiRequest(`/documents/certificates/${id}`, { method: 'DELETE' }),

  getStudentDossiers: (params) => {
    const q = params ? new URLSearchParams(params).toString() : '';
    return apiRequest(`/documents/dossiers${q ? `?${q}` : ''}`);
  },
  getStudentDossierById: (id) => apiRequest(`/documents/dossiers/${id}`),
  createStudentDossier: (data) => apiRequest('/documents/dossiers', { method: 'POST', body: JSON.stringify(data) }),
  updateStudentDossierStatus: (id, data) => apiRequest(`/documents/dossiers/${id}/status`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteStudentDossier: (id) => apiRequest(`/documents/dossiers/${id}`, { method: 'DELETE' }),

  getDocumentStats: () => apiRequest('/documents/stats/summary'),

  // --- Analytical Reports ---
  getAnalyticalReportsOverview: () => apiRequest('/reports/overview'),
  getStudentReport: () => apiRequest('/reports/students'),
  getAcademicReport: () => apiRequest('/reports/academic'),
  getAttendanceReport: () => apiRequest('/reports/attendance'),
  getGradeReport: () => apiRequest('/reports/grades'),
  getFinanceReport: () => apiRequest('/reports/finance'),
  getEnrollmentReport: () => apiRequest('/reports/enrollment'),
  getTeacherReport: () => apiRequest('/reports/faculty'),
  getGraduationReport: () => apiRequest('/reports/graduation')
};


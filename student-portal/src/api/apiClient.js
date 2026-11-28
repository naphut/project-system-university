const API_BASE_URL = 'http://localhost:8000/api/v1';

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
    console.warn(`[Student Backend API Warning] ${endpoint}:`, err.message);
    throw err;
  }
};

export const api = {
  // Auth & University Info
  getUniversityInfo: () => apiRequest('/university/info'),
  login: (username, password) =>
    apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
  getMe: () => apiRequest('/auth/me'),

  // Student Profile
  getProfile: () => apiRequest('/students/profile/me'),
  updateProfile: (data) =>
    apiRequest('/students/profile/me', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  changePassword: (data) =>
    apiRequest('/students/profile/change-password', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  getIdCardStatus: () => apiRequest('/students/id-card/status'),
  simulateNfcTap: (location) =>
    apiRequest('/students/id-card/simulate-tap', {
      method: 'POST',
      body: JSON.stringify({ location }),
    }),
  reportLostIdCard: (data) =>
    apiRequest('/students/id-card/report-lost', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Courses & Enrollment
  getMyCourses: () => apiRequest('/enrollments/my-courses'),
  getCompletedSemesters: () => apiRequest('/enrollments/completed-semesters'),
  getAvailableClasses: () => apiRequest('/enrollments/available-classes'),
  getRegistrationHistory: () => apiRequest('/enrollments/registration-history'),
  finalizeRegistration: () =>
    apiRequest('/enrollments/finalize-registration', {
      method: 'POST',
    }),
  registerCourse: (classId) =>
    apiRequest('/enrollments/register', {
      method: 'POST',
      body: JSON.stringify({ class_id: classId }),
    }),
  dropCourse: (enrollmentId) =>
    apiRequest(`/enrollments/drop/${enrollmentId}`, {
      method: 'POST',
    }),

  // Timetable
  getMySchedule: () => apiRequest('/schedules/my-schedule'),

  // Assignments & Coursework Deliverables
  getMyAssignments: () => apiRequest('/assignments/my-assignments'),
  submitAssignmentDeliverable: (assignmentId, data) =>
    apiRequest(`/assignments/${assignmentId}/submit`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Academic Results & Examinations
  getMyGrades: () => apiRequest('/grades/my-grades'),
  getMyTranscript: (studentId) => apiRequest(studentId ? `/grades/transcript/${studentId}` : '/grades/my-transcript'),
  getMyExams: () => apiRequest('/exams/my-exams'),
  getHallTicket: () => apiRequest('/exams/hall-ticket'),
  // Attendance Records & Regulations
  getMyAttendanceStats: () => apiRequest('/attendance/my-stats'),
  getMyAttendanceLogs: () => apiRequest('/attendance/my-attendance'),
  submitAbsenceExcuse: (data) =>
    apiRequest('/attendance/submit-excuse', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Finance & Tuition
  getInvoices: () => apiRequest('/finance/my-invoices'),
  getMyFinanceSummary: () => apiRequest('/finance/my-summary'),
  getMyPayments: () => apiRequest('/finance/my-payments'),
  getFeeStructures: () => apiRequest('/finance/fee-structures'),
  getScholarships: () => apiRequest('/finance/scholarships'),
  payInvoice: (data) =>
    apiRequest('/finance/pay', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  paySpecificInvoice: (invoiceId, data) =>
    apiRequest(`/finance/invoices/${invoiceId}/pay`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Library, Graduation, Documents & Notifications
  getBooks: () => apiRequest('/library/books'),
  getMyLoans: () => apiRequest('/library/my-loans'),
  getDocumentTemplates: () => apiRequest('/documents/templates'),
  getGraduationStatus: () => apiRequest('/graduation/status'),
  submitGraduationPetition: (data) =>
    apiRequest('/graduation/petition', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  getNotifications: () => apiRequest('/notifications/'),
  markAllNotificationsRead: () => apiRequest('/notifications/read-all', { method: 'PUT' }),
};

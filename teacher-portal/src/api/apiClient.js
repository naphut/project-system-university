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
    console.warn(`[Backend API Warning] ${endpoint}:`, err.message);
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
  changePassword: (currentPassword, newPassword) =>
    apiRequest('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({
        current_password: currentPassword,
        new_password: newPassword,
      }),
    }),

  // Faculty Profile & Classes
  getTeacherDashboard: () => apiRequest('/teachers/me/dashboard'),
  getProfile: () => apiRequest('/teachers/profile/me'),
  updateProfile: (data) =>
    apiRequest('/teachers/profile/me', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  getClasses: (teacherId) => apiRequest(teacherId ? `/teachers/${teacherId}/classes` : '/classes/'),
  getTeacherClasses: () => apiRequest('/teachers/me/classes'),
  getClassStudents: (classId) => apiRequest(`/classes/${classId}/students`),
  sendStudentMessage: (studentId, subject, body) =>
    apiRequest('/communication/messages', {
      method: 'POST',
      body: JSON.stringify({ recipient_id: studentId, subject, content: body }),
    }),
  getCourses: () => apiRequest('/courses/'),
  getTeacherCourses: () => apiRequest('/teachers/me/courses'),
  updateCourseSyllabus: (courseId, data) =>
    apiRequest(`/courses/${courseId}/syllabus`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  getMySchedule: () => apiRequest('/schedules/my-schedule?role=teacher'),

  // Academic Advising (Dual Authorization Scope B)
  getAdvisees: () => apiRequest('/advising/advisees'),
  getAdviseeDetail: (studentId) => apiRequest(`/advising/advisees/${studentId}`),
  getAdviseeTranscript: (studentId) => apiRequest(`/advising/advisees/${studentId}/transcript`),
  getAdviseeNotes: (studentId) => apiRequest(`/advising/advisees/${studentId}/notes`),
  addAdviseeNote: (studentId, noteData) =>
    apiRequest(`/advising/advisees/${studentId}/notes`, {
      method: 'POST',
      body: JSON.stringify(noteData),
    }),

  // Academic Actions
  getAttendanceSessions: (classId) =>
    apiRequest(classId ? `/attendance/sessions?class_id=${classId}` : '/attendance/sessions'),
  getAttendanceStats: (classId) =>
    apiRequest(classId ? `/attendance/stats?class_id=${classId}` : '/attendance/stats'),
  recordAttendance: (classId, date, records, topic) =>
    apiRequest('/attendance/bulk', {
      method: 'POST',
      body: JSON.stringify({ class_id: classId, date, records, topic }),
    }),
  updateAttendanceRecord: (attendanceId, data) =>
    apiRequest(`/attendance/${attendanceId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  deleteAttendanceRecord: (attendanceId) =>
    apiRequest(`/attendance/${attendanceId}`, {
      method: 'DELETE',
    }),
  getAssignments: (classId) =>
    apiRequest(classId ? `/assignments/?class_id=${classId}` : '/assignments/'),
  createAssignment: (data) =>
    apiRequest('/assignments/', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updateAssignment: (id, data) =>
    apiRequest(`/assignments/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  deleteAssignment: (id) =>
    apiRequest(`/assignments/${id}`, {
      method: 'DELETE',
    }),
  togglePublishAssignment: (id) =>
    apiRequest(`/assignments/${id}/toggle-publish`, {
      method: 'PATCH',
    }),
  getAssignmentSubmissions: (assignmentId) =>
    apiRequest(`/assignments/${assignmentId}/submissions`),
  getAllSubmissions: () =>
    apiRequest('/assignments/submissions/all'),
  gradeSubmission: (submissionId, data) =>
    apiRequest(`/assignments/submissions/${submissionId}/grade`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  // Institutional Gradebook & Calculations
  getGrades: (params) => {
    if (typeof params === 'string') {
      return apiRequest(`/grades/?class_id=${params}`);
    }
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return apiRequest(`/grades/${qs}`);
  },
  getGradesByClass: (classId) => apiRequest(`/grades/class/${classId}`),
  getGradeStats: () => apiRequest('/grades/stats/summary'),
  getStudentTranscript: (studentId) => apiRequest(`/grades/transcript/${studentId}`),
  submitGrade: (gradeId, data) =>
    apiRequest(`/grades/${gradeId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  bulkUpdateGrades: (classId, grades) =>
    apiRequest('/grades/bulk-update', {
      method: 'POST',
      body: JSON.stringify({ class_id: classId, grades }),
    }),
  submitGradesToRegistrar: (classId, signature) =>
    apiRequest('/grades/submit-to-registrar', {
      method: 'POST',
      body: JSON.stringify({ class_id: classId, signature }),
    }),

  // Examinations & Evaluations
  getExams: (params) =>
    apiRequest(`/exams/${params ? '?' + new URLSearchParams(params).toString() : ''}`),
  getExamById: (id) => apiRequest(`/exams/${id}`),
  createExam: (data) =>
    apiRequest('/exams/', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updateExam: (id, data) =>
    apiRequest(`/exams/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  deleteExam: (id) =>
    apiRequest(`/exams/${id}`, {
      method: 'DELETE',
    }),
  getExamRoster: (id) => apiRequest(`/exams/${id}/roster`),
  submitExamScores: (id, scores) =>
    apiRequest(`/exams/${id}/scores`, {
      method: 'POST',
      body: JSON.stringify({ scores }),
    }),

  // Curriculum Learning Materials
  getMaterials: (params) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return apiRequest(`/materials/${qs}`);
  },
  getMaterialById: (id) => apiRequest(`/materials/${id}`),
  uploadMaterial: (data) =>
    apiRequest('/materials/', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updateMaterial: (id, data) =>
    apiRequest(`/materials/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  deleteMaterial: (id) =>
    apiRequest(`/materials/${id}`, {
      method: 'DELETE',
    }),
  recordMaterialDownload: (id) =>
    apiRequest(`/materials/${id}/increment-download`, {
      method: 'PATCH',
    }),
  recordMaterialView: (id) =>
    apiRequest(`/materials/${id}/increment-view`, {
      method: 'PATCH',
    }),

  // Communication & Notifications
  getNotifications: (params) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return apiRequest(`/notifications/${qs}`);
  },
  getNotificationStats: () => apiRequest('/notifications/stats'),
  markNotificationRead: (id) =>
    apiRequest(`/notifications/${id}/read`, { method: 'PUT' }),
  markNotificationUnread: (id) =>
    apiRequest(`/notifications/${id}/unread`, { method: 'PUT' }),
  markAllNotificationsRead: () =>
    apiRequest('/notifications/read-all', { method: 'PUT' }),
  deleteNotification: (id) =>
    apiRequest(`/notifications/${id}`, { method: 'DELETE' }),
  createNotification: (data) =>
    apiRequest('/notifications/', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  getAnnouncements: () => apiRequest('/communication/announcements'),
  createAnnouncement: (data) =>
    apiRequest('/communication/announcements', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // System Health
  getHealth: async () => {
    try {
      const res = await fetch('http://localhost:8000/api/v1/health');
      return await res.json();
    } catch {
      return { status: 'offline' };
    }
  },
};

export default api;


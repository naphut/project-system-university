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
    console.warn(`[Parent Backend API Warning] ${endpoint}:`, err.message);
    throw err;
  }
};

export const api = {
  // Auth
  login: (username, password) =>
    apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
  getMe: () => apiRequest('/auth/me'),

  // University Branding & Announcements
  getUniversityInfo: () => apiRequest('/university/info'),
  getAnnouncements: () => apiRequest('/communication/announcements'),

  // Parent Profile & Children
  getProfile: () => apiRequest('/parents/profile/me'),
  getChildren: () => apiRequest('/parents/children'),
  getChildCourses: (childId) => apiRequest(`/parents/children/${childId}/courses`),
  getChildGrades: (childId) => apiRequest(`/parents/children/${childId}/grades`),
  getChildAttendance: (childId) => apiRequest(`/parents/children/${childId}/attendance`),
  getChildAssignments: (childId) => apiRequest(`/parents/children/${childId}/assignments`),
  getChildInvoices: (childId) => apiRequest(`/parents/children/${childId}/invoices`),
  getChildPayments: (childId) => apiRequest(`/parents/children/${childId}/payments`),
  getNotifications: () => apiRequest('/notifications/'),
  markNotificationRead: (id) => apiRequest(`/notifications/${id}/read`, { method: 'PUT' }),
  markAllNotificationsRead: () => apiRequest('/notifications/read-all', { method: 'PUT' }),

  // Tuition Payment
  payInvoice: (data) =>
    apiRequest('/finance/pay', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};

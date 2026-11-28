import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import { AuthProvider, useAuth } from './context/AuthContext';
import { UniversityProvider } from './context/UniversityContext';
import { LanguageProvider } from './context/LanguageContext';

import AdminLayout from './components/layout/AdminLayout';
import AuthLayout from './components/layout/AuthLayout';

// Auth Pages
import Login from './pages/auth/Login';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';
import Profile from './pages/auth/Profile';

// Module Pages
import AdminDashboard from './pages/dashboard/AdminDashboard';
import UniversityManagement from './pages/university/UniversityManagement';
import AcademicManagement from './pages/academic/AcademicManagement';
import StudentManagement from './pages/students/StudentManagement';
import TeacherManagement from './pages/teachers/TeacherManagement';
import AdmissionManagement from './pages/admission/AdmissionManagement';
import EnrollmentManagement from './pages/enrollment/EnrollmentManagement';
import ScheduleManagement from './pages/schedule/ScheduleManagement';
import AttendanceManagement from './pages/attendance/AttendanceManagement';
import ExamManagement from './pages/examination/ExamManagement';
import GradeManagement from './pages/grades/GradeManagement';
import FinanceManagement from './pages/finance/FinanceManagement';
import LibraryManagement from './pages/library/LibraryManagement';
import HRManagement from './pages/hr/HRManagement';
import GraduationManagement from './pages/graduation/GraduationManagement';
import CommunicationManagement from './pages/communication/CommunicationManagement';
import DocumentsManagement from './pages/documents/DocumentsManagement';
import ReportsManagement from './pages/reports/ReportsManagement';
import UserPermissionManagement from './pages/users/UserPermissionManagement';
import SettingsManagement from './pages/settings/SettingsManagement';

// Protected Route Guard for Admin Portal
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

function App() {
  return (
    <AuthProvider>
      <UniversityProvider>
        <LanguageProvider>
          <BrowserRouter>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: {
                background: '#0f172a',
                color: '#fff',
                fontSize: '13px',
                borderRadius: '12px',
                padding: '12px 16px',
                boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)'
              },
              success: {
                iconTheme: {
                  primary: '#10b981',
                  secondary: '#fff',
                },
              },
              error: {
                iconTheme: {
                  primary: '#ef4444',
                  secondary: '#fff',
                },
              },
            }}
          />

          <Routes>
            {/* Auth Routes */}
            <Route element={<AuthLayout />}>
              <Route path="/login" element={<Login />} />
              <Route path="/admin" element={<Navigate to="/login" replace />} />
              <Route path="/admin/login" element={<Navigate to="/login" replace />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
            </Route>

            {/* Admin Management System Routes (localhost:3000) */}
            <Route
              element={
                <ProtectedRoute>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<AdminDashboard />} />
              <Route path="/university" element={<UniversityManagement />} />
              <Route path="/academic" element={<AcademicManagement />} />
              <Route path="/students" element={<StudentManagement />} />
              <Route path="/teachers" element={<TeacherManagement />} />
              <Route path="/admission" element={<AdmissionManagement />} />
              <Route path="/enrollment" element={<EnrollmentManagement />} />
              <Route path="/schedule" element={<ScheduleManagement />} />
              <Route path="/attendance" element={<AttendanceManagement />} />
              <Route path="/examination" element={<ExamManagement />} />
              <Route path="/grades" element={<GradeManagement />} />
              <Route path="/finance" element={<FinanceManagement />} />
              <Route path="/library" element={<LibraryManagement />} />
              <Route path="/hr" element={<HRManagement />} />
              <Route path="/graduation" element={<GraduationManagement />} />
              <Route path="/communication" element={<CommunicationManagement />} />
              <Route path="/documents" element={<DocumentsManagement />} />
              <Route path="/reports" element={<ReportsManagement />} />
              <Route path="/users" element={<UserPermissionManagement />} />
              <Route path="/settings" element={<SettingsManagement />} />
              <Route path="/profile" element={<Profile />} />
            </Route>

            {/* Catch-all fallback */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
        </LanguageProvider>
      </UniversityProvider>
    </AuthProvider>
  );
}

export default App;

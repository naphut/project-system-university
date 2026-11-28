import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import { ParentAuthProvider, useParentAuth } from './context/ParentAuthContext';
import { ParentPortalProvider } from './context/ParentPortalContext';

import ParentLayout from './components/layout/ParentLayout';
import ParentLogin from './pages/auth/ParentLogin';
import ParentDashboard from './pages/dashboard/ParentDashboard';
import MyChildren from './pages/children/MyChildren';
import StudentProfile from './pages/profile/StudentProfile';
import ParentCourses from './pages/courses/ParentCourses';
import ParentSchedule from './pages/schedule/ParentSchedule';
import ParentAttendance from './pages/attendance/ParentAttendance';
import AcademicResult from './pages/results/AcademicResult';
import ParentFinance from './pages/finance/ParentFinance';
import Announcements from './pages/announcements/Announcements';
import ParentNotifications from './pages/notifications/ParentNotifications';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useParentAuth();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-950 text-white text-sm font-medium">
        Validating guardian credentials...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

function App() {
  return (
    <ParentAuthProvider>
      <ParentPortalProvider>
        <Router>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3500,
              style: {
                background: '#0f172a',
                color: '#fff',
                borderRadius: '0.75rem',
                fontSize: '0.85rem'
              }
            }}
          />
          <Routes>
            {/* Public Auth Route */}
            <Route path="/login" element={<ParentLogin />} />

            {/* Authenticated Guardian Portal Routes */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <ParentLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<ParentDashboard />} />
              <Route path="children" element={<MyChildren />} />
              <Route path="student-profile" element={<StudentProfile />} />
              <Route path="courses" element={<ParentCourses />} />
              <Route path="schedule" element={<ParentSchedule />} />
              <Route path="attendance" element={<ParentAttendance />} />
              <Route path="academic-result" element={<AcademicResult />} />
              <Route path="finance" element={<ParentFinance />} />
              <Route path="announcements" element={<Announcements />} />
              <Route path="notifications" element={<ParentNotifications />} />
            </Route>

            {/* Catch-all fallback */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </Router>
      </ParentPortalProvider>
    </ParentAuthProvider>
  );
}

export default App;

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import { TeacherAuthProvider, useTeacherAuth } from './context/TeacherAuthContext';
import { TeacherPortalProvider } from './context/TeacherPortalContext';

// Layout & Shell
import { TeacherLayout } from './components/layout/TeacherLayout';

// Pages
import TeacherLogin from './pages/auth/TeacherLogin';
import TeacherDashboard from './pages/dashboard/TeacherDashboard';
import TeacherProfile from './pages/profile/TeacherProfile';
import MyCourses from './pages/courses/MyCourses';
import MyClasses from './pages/classes/MyClasses';
import MyAdvisees from './pages/advising/MyAdvisees';
import MySchedule from './pages/schedule/MySchedule';
import TeacherAttendance from './pages/attendance/TeacherAttendance';
import TeacherAssignments from './pages/assignments/TeacherAssignments';
import TeacherExams from './pages/exams/TeacherExams';
import TeacherGrades from './pages/grades/TeacherGrades';
import LearningMaterials from './pages/materials/LearningMaterials';
import TeacherAnnouncements from './pages/announcements/TeacherAnnouncements';
import TeacherNotifications from './pages/notifications/TeacherNotifications';

// Protected Route Guard
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isLoadingAuth, teacher } = useTeacherAuth();

  if (isLoadingAuth || (isAuthenticated && !teacher)) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-emerald-400 gap-3">
        <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
        <span className="text-xs font-mono text-slate-400">Verifying Faculty Authorization...</span>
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
    <TeacherAuthProvider>
      <TeacherPortalProvider>
        <Router>
        {/* Toast feedback alerts */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              background: '#0f172a',
              color: '#fff',
              fontSize: '12px',
              borderRadius: '12px',
              padding: '12px 16px',
              boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.3)'
            },
            success: {
              iconTheme: {
                primary: '#10b981',
                secondary: '#fff'
              }
            },
            error: {
              iconTheme: {
                primary: '#f43f5e',
                secondary: '#fff'
              }
            }
          }}
        />

        <Routes>
          {/* Public Authentication Route */}
          <Route path="/login" element={<TeacherLogin />} />
          <Route path="/loginv" element={<Navigate to="/login" replace />} />
          <Route path="/login/*" element={<Navigate to="/login" replace />} />

          {/* Protected Portal Routes */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <TeacherLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<TeacherDashboard />} />
            <Route path="profile" element={<TeacherProfile />} />
            <Route path="courses" element={<MyCourses />} />
            <Route path="classes" element={<MyClasses />} />
            <Route path="advisees" element={<MyAdvisees />} />
            <Route path="schedule" element={<MySchedule />} />
            <Route path="attendance" element={<TeacherAttendance />} />
            <Route path="assignments" element={<TeacherAssignments />} />
            <Route path="exams" element={<TeacherExams />} />
            <Route path="grades" element={<TeacherGrades />} />
            <Route path="materials" element={<LearningMaterials />} />
            <Route path="announcements" element={<TeacherAnnouncements />} />
            <Route path="notifications" element={<TeacherNotifications />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
        </Router>
      </TeacherPortalProvider>
    </TeacherAuthProvider>
  );
}

export default App;

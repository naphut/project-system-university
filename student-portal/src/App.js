import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import { StudentAuthProvider, useStudentAuth } from './context/StudentAuthContext';
import { StudentPortalProvider } from './context/StudentPortalContext';

import StudentLayout from './components/layout/StudentLayout';
import StudentLogin from './pages/auth/StudentLogin';
import StudentDashboard from './pages/dashboard/StudentDashboard';
import StudentProfile from './pages/profile/StudentProfile';
import StudentIdCard from './pages/studentid/StudentIdCard';
import MyCourses from './pages/courses/MyCourses';
import CourseRegistration from './pages/registration/CourseRegistration';
import MySchedule from './pages/schedule/MySchedule';
import MyAttendance from './pages/attendance/MyAttendance';
import StudentAssignments from './pages/assignments/StudentAssignments';
import StudentExams from './pages/exams/StudentExams';
import StudentGrades from './pages/grades/StudentGrades';
import StudentFinance from './pages/finance/StudentFinance';
import StudentGraduation from './pages/graduation/StudentGraduation';
import StudentLibrary from './pages/library/StudentLibrary';
import StudentDocuments from './pages/documents/StudentDocuments';
import StudentNotifications from './pages/notifications/StudentNotifications';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading, student } = useStudentAuth();

  if (loading || (isAuthenticated && !student)) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-950 text-white text-sm font-medium">
        Validating student session...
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
    <StudentAuthProvider>
      <StudentPortalProvider>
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
          <Route path="/login" element={<StudentLogin />} />
          <Route path="/loginv" element={<Navigate to="/login" replace />} />
          <Route path="/login/*" element={<Navigate to="/login" replace />} />

          {/* Authenticated Student Portal Routes */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <StudentLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<StudentDashboard />} />
            <Route path="profile" element={<StudentProfile />} />
            <Route path="student-id" element={<StudentIdCard />} />
            <Route path="courses" element={<MyCourses />} />
            <Route path="registration" element={<CourseRegistration />} />
            <Route path="schedule" element={<MySchedule />} />
            <Route path="attendance" element={<MyAttendance />} />
            <Route path="assignments" element={<StudentAssignments />} />
            <Route path="exams" element={<StudentExams />} />
            <Route path="grades" element={<StudentGrades />} />
            <Route path="finance" element={<StudentFinance />} />
            <Route path="graduation" element={<StudentGraduation />} />
            <Route path="library" element={<StudentLibrary />} />
            <Route path="documents" element={<StudentDocuments />} />
            <Route path="notifications" element={<StudentNotifications />} />
          </Route>

          {/* Catch-all fallback */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
        </Router>
      </StudentPortalProvider>
    </StudentAuthProvider>
  );
}

export default App;

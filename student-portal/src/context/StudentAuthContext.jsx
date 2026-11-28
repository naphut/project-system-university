import React, { createContext, useContext, useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { api, setAuthToken, removeAuthToken } from '../api/apiClient';

const StudentAuthContext = createContext();

const EMPTY_STUDENT = {
  id: '',
  studentId: '',
  name: '',
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  program: '',
  department: '',
  faculty: '',
  currentSemester: 'Semester 2 (2025-2026)',
  yearLevel: '',
  cgpa: 0,
  creditsEarned: 0,
  attendanceRate: 0,
  academicStatus: 'Good Standing',
  dormitory: '',
  bloodGroup: '',
  academicAdvisor: '',
  advisorEmail: '',
  advisorOffice: '',
  admissionDate: '',
  expectedGraduation: '',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
  emergencyContact: {},
  academicProgress: { cgpa: 0, creditsEarned: 0, totalRequiredCredits: 132, completionPercentage: 0, overallAttendanceRate: 0 }
};

export const StudentAuthProvider = ({ children }) => {
  const [student, setStudent] = useState(() => {
    try {
      const token = localStorage.getItem('access_token');
      const auth = localStorage.getItem('student_auth') === 'true';
      if (!token || !auth) return null;
      const saved = localStorage.getItem('student_session');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    try {
      const token = localStorage.getItem('access_token');
      const auth = localStorage.getItem('student_auth') === 'true';
      return Boolean(token && auth);
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      if (student && isAuthenticated) {
        localStorage.setItem('student_session', JSON.stringify(student));
        localStorage.setItem('student_auth', 'true');
      } else {
        localStorage.removeItem('student_session');
        localStorage.removeItem('student_auth');
      }
    } catch (e) {
      console.error('Student session error:', e);
    }
  }, [student, isAuthenticated]);

  const [loading, setLoading] = useState(false);

  // Sync real profile from FastAPI Backend on mount
  const checkBackend = async () => {
    const token = localStorage.getItem('access_token');
    if (!token) {
      setIsAuthenticated(false);
      setStudent(null);
      return;
    }
    setLoading(true);
    try {
      const me = await api.getMe();
      if (!me) throw new Error('Unauthenticated');
      const roleStr = (me.role?.name || me.role || '').toLowerCase();
      if (!roleStr.includes('student') && me.role_id !== 'ROL-07') {
        throw new Error('Unauthorized role for student portal');
      }
      const profile = await api.getProfile();
      if (profile && (profile.first_name || profile.firstName || profile.name)) {
        setStudent(prev => ({
          ...EMPTY_STUDENT,
          ...(prev || {}),
          ...profile,
          id: profile.id || prev?.id || '',
          studentId: profile.studentId || profile.student_id || prev?.studentId || '',
          name: profile.name || profile.fullName || `${profile.firstName || profile.first_name || ''} ${profile.lastName || profile.last_name || ''}`.trim(),
          firstName: profile.firstName || profile.first_name || prev?.firstName || '',
          lastName: profile.lastName || profile.last_name || prev?.lastName || '',
          email: profile.email || prev?.email || '',
          phone: profile.phone || prev?.phone || '',
          program: profile.program || profile.programName || profile.program_name || prev?.program || '',
          department: profile.department || profile.departmentName || profile.department_name || prev?.department || '',
          faculty: profile.faculty || profile.facultyName || profile.faculty_name || prev?.faculty || '',
          currentSemester: profile.currentSemester || profile.current_semester || 'Semester 2 (2025-2026)',
          yearLevel: profile.yearLevel || profile.year_level || '',
          cgpa: profile.cgpa ?? 0,
          creditsEarned: profile.creditsEarned ?? profile.creditsCompleted ?? profile.credits_earned ?? 0,
          attendanceRate: profile.attendanceRate ?? profile.attendance_rate ?? 0,
          academicStatus: profile.academicStatus || profile.academic_status || 'Good Standing',
          dormitory: profile.dormitory || profile.dormitory_room || '',
          bloodGroup: profile.bloodGroup || profile.blood_group || '',
          academicAdvisor: profile.academicAdvisor || '',
          advisorEmail: profile.advisorEmail || '',
          advisorOffice: profile.advisorOffice || '',
          admissionDate: profile.admissionDate || profile.admission_date || '',
          expectedGraduation: profile.expectedGraduation || profile.expected_graduation || '',
          emergencyContact: profile.emergencyContact || profile.guardian || {},
          academicProgress: profile.academicProgress || EMPTY_STUDENT.academicProgress
        }));
        setIsAuthenticated(true);
      }
    } catch (_) {
      removeAuthToken();
      localStorage.removeItem('student_session');
      localStorage.removeItem('student_auth');
      setStudent(null);
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkBackend();
  }, []);

  const login = async (identifier, password) => {
    const cleanId = (identifier || '').trim();
    const cleanPass = (password || '').trim();

    if (!cleanId || !cleanPass) {
      toast.error('Please enter student ID/email and password.');
      return { success: false, message: 'Missing credentials' };
    }

    try {
      // 1. Authenticate with real FastAPI Backend
      const res = await api.login(cleanId, cleanPass);
      if (res && res.access_token) {
        const roleStr = (res.role || '').toLowerCase();
        if (!roleStr.includes('student') && res.role_id !== 'ROL-07') {
          removeAuthToken();
          localStorage.removeItem('student_auth');
          localStorage.removeItem('student_session');
          setIsAuthenticated(false);
          const errMsg = `Access Denied: Role '${res.role}' is not authorized for Student Portal.`;
          toast.error(errMsg);
          return { success: false, message: errMsg };
        }

        setAuthToken(res.access_token);
        localStorage.setItem('student_auth', 'true');
        setIsAuthenticated(true);

        const fallbackStudent = {
          ...EMPTY_STUDENT,
          name: res.display_name || res.username || 'Student',
          studentId: res.username || '',
        };
        setStudent(fallbackStudent);

        try {
          const profile = await api.getProfile();
          if (profile) {
            setStudent(prev => ({
              ...EMPTY_STUDENT,
              ...(prev || {}),
              ...profile,
              id: profile.id || prev?.id || '',
              studentId: profile.studentId || profile.student_id || prev?.studentId || '',
              name: profile.name || profile.fullName || `${profile.firstName || profile.first_name || ''} ${profile.lastName || profile.last_name || ''}`.trim(),
              email: profile.email || prev?.email || '',
              program: profile.program || profile.programName || profile.program_name || '',
              cgpa: profile.cgpa ?? 0,
              currentSemester: profile.currentSemester || profile.current_semester || 'Semester 2 (2025-2026)',
              yearLevel: profile.yearLevel || profile.year_level || '',
              faculty: profile.faculty || profile.facultyName || profile.faculty_name || '',
              avatar: profile.avatar || EMPTY_STUDENT.avatar,
              academicProgress: profile.academicProgress || EMPTY_STUDENT.academicProgress,
            }));
          }
        } catch (_) {}

        toast.success(`Welcome back, ${res.display_name || 'Student'}!`);
        return { success: true, user: res };
      }
    } catch (err) {
      removeAuthToken();
      localStorage.removeItem('student_auth');
      localStorage.removeItem('student_session');
      setIsAuthenticated(false);
      const errMsg = err?.response?.data?.detail || err?.message || 'Invalid matriculation ID or password.';
      toast.error(errMsg);
      return { success: false, message: errMsg };
    }

    toast.error('Invalid student credentials.');
    return { success: false, message: 'Invalid credentials' };
  };

  const logout = () => {
    removeAuthToken();
    localStorage.removeItem('student_auth');
    localStorage.removeItem('student_session');
    setStudent(null);
    setIsAuthenticated(false);
    toast.success('Signed out of Student Portal successfully.');
  };

  const updateProfile = async (fields) => {
    try {
      const res = await api.updateProfile(fields);
      const updatedData = res?.data || fields;
      setStudent(prev => ({
        ...prev,
        ...fields,
        ...updatedData,
        emergencyContact: {
          ...(prev.emergencyContact || {}),
          ...(fields.emergencyContact || updatedData.emergencyContact || {})
        }
      }));
      toast.success('Profile details synchronized with SQLite database!');
      return { success: true };
    } catch (err) {
      toast.error(err?.message || 'Failed to save profile changes to server.');
      return { success: false, message: err?.message };
    }
  };

  const changePassword = async (curPass, newPass) => {
    try {
      await api.changePassword({ current_password: curPass, new_password: newPass });
      toast.success('Security password updated and encrypted in database!');
      return { success: true };
    } catch (err) {
      toast.error(err?.message || 'Failed to update password.');
      return { success: false, message: err?.message };
    }
  };

  const syncProfile = async () => {
    try {
      const profile = await api.getProfile();
      if (profile) {
        setStudent(prev => ({
          ...prev,
          ...profile,
          id: profile.id || prev.id,
          studentId: profile.studentId || profile.student_id || prev.studentId,
          name: profile.name || profile.fullName || `${profile.firstName || profile.first_name} ${profile.lastName || profile.last_name}`,
          emergencyContact: profile.emergencyContact || profile.guardian || prev.emergencyContact,
          academicProgress: profile.academicProgress || prev.academicProgress
        }));
        toast.success('Student profile synchronized with FastAPI & SQLite!');
        return profile;
      }
    } catch (_) {
      toast.error('Sync failed, using cached session');
    }
  };

  return (
    <StudentAuthContext.Provider
      value={{
        student,
        isAuthenticated,
        loading,
        login,
        logout,
        updateProfile,
        changePassword,
        syncProfile,
        checkBackend
      }}
    >
      {children}
    </StudentAuthContext.Provider>
  );
};

export const useStudentAuth = () => {
  const context = useContext(StudentAuthContext);
  if (!context) {
    throw new Error('useStudentAuth must be used within a StudentAuthProvider');
  }
  return context;
};

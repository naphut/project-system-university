import React, { createContext, useContext, useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { api, setAuthToken, removeAuthToken } from '../api/apiClient';

const TeacherAuthContext = createContext();

const EMPTY_TEACHER = {
  id: '',
  employeeId: '',
  employeeNumber: '',
  name: '',
  title: 'Faculty',
  designation: 'Lecturer',
  email: '',
  department: '',
  faculty: '',
  office: '',
  officeLocation: '',
  officeHours: '',
  phone: '',
  avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
  bio: '',
  specialization: '',
  researchInterests: [],
  qualifications: [],
  assignedClasses: [],
  assignedCourses: [],
  joinedYear: '',
  employmentStatus: 'Active'
};

export const TeacherAuthProvider = ({ children }) => {
  const [teacher, setTeacher] = useState(() => {
    try {
      const token = localStorage.getItem('access_token');
      const auth = localStorage.getItem('teacher_auth') === 'true';
      const saved = localStorage.getItem('teacher_session');
      if (token && auth && saved) {
        return JSON.parse(saved);
      }
      return null;
    } catch {
      return null;
    }
  });

  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    try {
      const token = localStorage.getItem('access_token');
      const auth = localStorage.getItem('teacher_auth') === 'true';
      return Boolean(token && auth);
    } catch {
      return false;
    }
  });

  const [isLoadingAuth, setIsLoadingAuth] = useState(true);

  useEffect(() => {
    try {
      if (teacher && isAuthenticated) {
        localStorage.setItem('teacher_session', JSON.stringify(teacher));
        localStorage.setItem('teacher_auth', 'true');
      } else {
        localStorage.removeItem('teacher_session');
        localStorage.removeItem('teacher_auth');
      }
    } catch (e) {
      console.error('Storage sync error:', e);
    }
  }, [teacher, isAuthenticated]);

  const [backendStatus, setBackendStatus] = useState({
    connected: false,
    latency: null,
  });

  // Check backend health and ping latency
  const checkBackendHealth = async () => {
    const start = performance.now();
    try {
      const res = await api.getHealth();
      const latency = Math.round(performance.now() - start);
      if (res?.status === 'healthy') {
        setBackendStatus({ connected: true, latency });
      } else {
        setBackendStatus({ connected: false, latency: null });
      }
    } catch {
      setBackendStatus({ connected: false, latency: null });
    }
  };

  useEffect(() => {
    checkBackendHealth();
    const interval = setInterval(checkBackendHealth, 20000);
    return () => clearInterval(interval);
  }, []);

  const mapBackendProfile = (profile, prev) => {
    const safePrev = prev || EMPTY_TEACHER;
    if (!profile) return safePrev;
    const spec = profile.specialization || safePrev.specialization || '';
    const interests = typeof spec === 'string'
      ? spec.split(',').map(s => s.trim()).filter(Boolean)
      : (Array.isArray(spec) ? spec : (safePrev.researchInterests || []));

    const name = profile.name || `${profile.first_name || ''} ${profile.last_name || ''}`.trim() || safePrev.name || 'Faculty Member';

    return {
      ...safePrev,
      id: profile.id || safePrev.id,
      employeeId: profile.teacher_id || profile.employee_id || safePrev.employeeId,
      employeeNumber: profile.employee_id || profile.teacher_id || safePrev.employeeNumber,
      name,
      title: profile.title || profile.designation || safePrev.title,
      designation: profile.designation || profile.title || safePrev.designation,
      email: profile.email || safePrev.email,
      department: profile.department_name || profile.departmentName || safePrev.department,
      faculty: profile.faculty_name || profile.facultyName || safePrev.faculty,
      office: profile.office_room || profile.officeLocation || safePrev.office,
      officeLocation: profile.office_room || profile.officeLocation || safePrev.officeLocation,
      officeHours: profile.office_hours || profile.officeHours || safePrev.officeHours,
      phone: profile.phone || safePrev.phone,
      avatar: profile.avatar || safePrev.avatar,
      bio: profile.bio || safePrev.bio || `${name} is a faculty member at BELTEI International University.`,
      specialization: spec,
      researchInterests: interests,
      qualifications: (profile.qualifications && profile.qualifications.length > 0) ? profile.qualifications : (safePrev.qualifications || []),
      assignedClasses: profile.assigned_classes || profile.assignedClasses || safePrev.assignedClasses || [],
      assignedCourses: profile.assigned_courses || profile.assignedCourses || safePrev.assignedCourses || [],
      joinedYear: profile.joiningDate ? profile.joiningDate.slice(0, 4) : (safePrev.joinedYear || ''),
      employmentStatus: profile.employmentType || profile.status || safePrev.employmentStatus || 'Active'
    };
  };

  // Reload profile from backend on demand
  const reloadProfile = async () => {
    try {
      const profile = await api.getProfile();
      if (profile) {
        setTeacher(prev => mapBackendProfile(profile, prev));
        return profile;
      }
    } catch (e) {
      console.warn("Could not reload profile from backend:", e.message);
    }
    return null;
  };

  // Check token and fetch backend teacher profile strictly
  useEffect(() => {
    const checkBackendSession = async () => {
      const token = localStorage.getItem('access_token');
      if (!token) {
        setIsAuthenticated(false);
        setIsLoadingAuth(false);
        return;
      }

      try {
        const me = await api.getMe();
        if (!me) {
          throw new Error('Unauthorized');
        }

        const role = (me.role?.name || me.role || '').toLowerCase();
        const isFaculty = role.includes('teach') || role.includes('facult') || role.includes('admin') || Boolean(me.teacher_profile || me.profile_id);

        if (!isFaculty) {
          removeAuthToken();
          localStorage.removeItem('teacher_auth');
          localStorage.removeItem('teacher_session');
          setIsAuthenticated(false);
          setIsLoadingAuth(false);
          return;
        }

        const baseTeacher = {
          ...EMPTY_TEACHER,
          name: me.name || me.full_name || `${me.first_name || ''} ${me.last_name || ''}`.trim() || me.username || 'Faculty',
          email: me.email || '',
        };
        const profile = await api.getProfile();
        if (profile) {
          setTeacher(prev => mapBackendProfile(profile, prev || baseTeacher));
          setIsAuthenticated(true);
        } else {
          setTeacher(baseTeacher);
          setIsAuthenticated(true);
        }
      } catch (err) {
        removeAuthToken();
        localStorage.removeItem('teacher_auth');
        localStorage.removeItem('teacher_session');
        setIsAuthenticated(false);
      } finally {
        setIsLoadingAuth(false);
      }
    };

    checkBackendSession();
  }, []);

  const login = async (emailOrUsername, password) => {
    const cleanId = (emailOrUsername || '').trim();
    const cleanPw = (password || '').trim();

    if (!cleanId || !cleanPw) {
      toast.error('Please enter both your Faculty ID/Email and Password.');
      return { success: false, message: 'Missing credentials' };
    }

    try {
      // 1. Strict Authenticate with real FastAPI Backend
      const res = await api.login(cleanId, cleanPw);
      if (!res || !res.access_token) {
        throw new Error('Authentication failed: Missing session token');
      }

      // 2. Strict Role Verification: Only Teachers/Faculty or Admins allowed
      const role = (res.role || '').toLowerCase();
      const isFaculty = role.includes('teach') || role.includes('facult') || role.includes('admin');
      if (!isFaculty) {
        removeAuthToken();
        localStorage.removeItem('teacher_auth');
        localStorage.removeItem('teacher_session');
        setIsAuthenticated(false);
        const errMsg = `Access Denied: Account '${res.username}' has role '${res.role}'. The Teacher Portal is strictly reserved for Faculty and Teachers.`;
        toast.error(errMsg, { duration: 5000 });
        return { success: false, message: errMsg };
      }

      // 3. Set verified authentication state & immediate base teacher profile
      setAuthToken(res.access_token);
      localStorage.setItem('teacher_auth', 'true');
      setIsAuthenticated(true);

      const baseTeacher = {
        ...EMPTY_TEACHER,
        name: res.display_name || res.username || 'Faculty',
        email: res.email || '',
        employeeId: res.username || '',
        title: res.role || 'Faculty',
      };
      setTeacher(baseTeacher);

      try {
        const profile = await api.getProfile();
        if (profile) {
          setTeacher(prev => mapBackendProfile(profile, prev || baseTeacher));
        }
      } catch (_) {}

      setBackendStatus(prev => ({ ...prev, connected: true }));
      toast.success(`Welcome back, ${res.display_name}! (Securely Authenticated)`);
      return { success: true };
    } catch (err) {
      // On failure, ensure tokens are purged and state is locked
      removeAuthToken();
      localStorage.removeItem('teacher_auth');
      localStorage.removeItem('teacher_session');
      setIsAuthenticated(false);

      const errMsg = err.message || 'Invalid username or password. Please try again.';
      toast.error(errMsg);
      return { success: false, message: errMsg };
    }
  };

  const logout = () => {
    removeAuthToken();
    localStorage.removeItem('teacher_auth');
    localStorage.removeItem('teacher_session');
    [
      'teacher_courses', 'teacher_assigned_courses', 'teacher_classes', 'teacher_students',
      'teacher_schedule', 'teacher_attendance', 'teacher_assignments', 'teacher_submissions',
      'teacher_exams', 'teacher_grades', 'teacher_materials', 'teacher_notifications'
    ].forEach((k) => {
      try { localStorage.removeItem(k); } catch (_) {}
    });
    setTeacher(null);
    setIsAuthenticated(false);
    toast.success('Logged out successfully.');
  };

  const updateProfile = async (updatedFields) => {
    try {
      const saved = await api.updateProfile(updatedFields);
      if (saved) {
        setTeacher((prev) => mapBackendProfile(saved, prev));
      } else {
        setTeacher((prev) => ({ ...prev, ...updatedFields }));
      }
      toast.success('Faculty profile synchronized to FastAPI backend!');
      return { success: true, data: saved };
    } catch (e) {
      setTeacher((prev) => ({ ...prev, ...updatedFields }));
      toast.success('Faculty profile updated locally.');
      return { success: false, error: e.message };
    }
  };

  return (
    <TeacherAuthContext.Provider
      value={{
        teacher,
        isAuthenticated,
        isLoadingAuth,
        login,
        logout,
        updateProfile,
        reloadProfile,
        backendStatus,
        checkBackendHealth,
      }}
    >
      {children}
    </TeacherAuthContext.Provider>
  );
};

export const useTeacherAuth = () => {
  const context = useContext(TeacherAuthContext);
  if (!context) {
    throw new Error('useTeacherAuth must be used within a TeacherAuthProvider');
  }
  return context;
};

import React, { useState, useMemo } from 'react';
import {
  ShieldCheck,
  Users,
  KeyRound,
  History,
  Plus,
  Download,
  RefreshCw,
  Edit2,
  Trash2,
  Lock,
  Search,
  Filter,
  Check,
  Shield,
  UserCheck,
  UserX,
  Clock,
  GraduationCap,
  Upload,
  Link2,
  X
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useUniversity } from '../../context/UniversityContext';
import { useLanguage } from '../../context/LanguageContext';
import { api } from '../../api/apiClient';
import Tabs from '../../components/common/Tabs';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';
import toast from 'react-hot-toast';

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80'
];

const ALL_MODULES = [
  'Dashboard & Analytics',
  'University & Campuses',
  'Academic Curriculum',
  'Student Management',
  'Faculty Management',
  'Admissions Pipeline',
  'Enrollment Desk',
  'Class Scheduling',
  'Attendance Records',
  'Examinations',
  'Grades & Transcripts',
  'Finance & Treasury',
  'Library Circulation',
  'HR & Payroll',
  'Graduation Clearance',
  'System Settings'
];

const DEFAULT_ROLE_PERMISSIONS = {
  'Super Administrator': ALL_MODULES,
  'ADMIN': ALL_MODULES,
  'Academic Registrar': [
    'Academic Curriculum', 'Student Management', 'Admissions Pipeline',
    'Enrollment Desk', 'Class Scheduling', 'Examinations',
    'Grades & Transcripts', 'Graduation Clearance'
  ],
  'Finance Officer': [
    'Finance & Treasury', 'Dashboard & Analytics'
  ],
  'Librarian': [
    'Library Circulation'
  ],
  'HR Manager': [
    'HR & Payroll', 'Faculty Management'
  ],
  'Faculty / Teacher': [
    'Attendance Records', 'Grades & Transcripts', 'Class Scheduling'
  ],
  'TEACHER': [
    'Attendance Records', 'Grades & Transcripts', 'Class Scheduling'
  ],
  'Student': [],
  'STUDENT': [],
  'Parent / Guardian': [],
  'PARENT': []
};

const getUserAvatar = (u, linkedTeacher, linkedStudent) => {
  if (u.avatar && typeof u.avatar === 'string' && u.avatar.trim().length > 5) return u.avatar;
  if (linkedTeacher && linkedTeacher.avatar) return linkedTeacher.avatar;
  if (linkedStudent && linkedStudent.avatar) return linkedStudent.avatar;

  const r = (u.role || u.role_name || '').toLowerCase();
  if (r.includes('teacher') || r.includes('faculty')) {
    return 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80';
  }
  if (r.includes('student')) {
    return 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80';
  }
  if (r.includes('parent') || r.includes('guardian')) {
    return 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80';
  }
  if (r.includes('admin')) {
    return 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80';
  }
  return 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80';
};

export const UserPermissionManagement = () => {
  const { t, language } = useLanguage();
  const {
    users = [],
    teachers = [],
    students = [],
    roles = [],
    auditLogs = [],
    permissionMatrix,
    syncBackend,
    addUser,
    updateUser,
    toggleUserStatus,
    resetUserPassword,
    deleteUser,
    addRole,
    updateRole,
    deleteRole,
    savePermissionMatrix
  } = useUniversity();

  const [activeTab, setActiveTab] = useState('users');
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [auditSearch, setAuditSearch] = useState('');
  const [auditCategoryFilter, setAuditCategoryFilter] = useState('ALL');

  // Modals
  const [addUserModalOpen, setAddUserModalOpen] = useState(false);
  const [editUserModalOpen, setEditUserModalOpen] = useState(false);
  const [resetPwModalOpen, setResetPwModalOpen] = useState(false);
  const [deleteUserModalOpen, setDeleteUserModalOpen] = useState(false);
  const [addRoleModalOpen, setAddRoleModalOpen] = useState(false);
  const [editRoleModalOpen, setEditRoleModalOpen] = useState(false);
  const [deleteRoleModalOpen, setDeleteRoleModalOpen] = useState(false);

  // Selected entities
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedRole, setSelectedRole] = useState(null);

  // Form states
  const [newUserData, setNewUserData] = useState({
    name: '',
    username: '',
    email: '',
    password: 'Admin123!',
    role: 'Academic Registrar',
    department: 'Office of the Registrar',
    phone: ''
  });

  const [editUserData, setEditUserData] = useState({
    id: '',
    name: '',
    username: '',
    email: '',
    role: '',
    department: '',
    phone: '',
    status: 'Active'
  });

  const [newPasswordVal, setNewPasswordVal] = useState('SecurePass123!');

  const [newRoleData, setNewRoleData] = useState({
    name: '',
    description: '',
    permissions: []
  });

  const [editRoleData, setEditRoleData] = useState({
    id: '',
    name: '',
    description: '',
    permissions: []
  });

  // Local state for permissions matrix
  const [localMatrix, setLocalMatrix] = useState({});

  // Parent–Student Linking state
  const [parentsList, setParentsList] = useState([]);
  const [loadingParents, setLoadingParents] = useState(false);
  const [parentSearch, setParentSearch] = useState('');
  const [selectedStudentByParent, setSelectedStudentByParent] = useState({});
  const [linkingParentId, setLinkingParentId] = useState(null);

  const fetchParents = async () => {
    setLoadingParents(true);
    try {
      const data = await api.getParents();
      if (Array.isArray(data)) {
        setParentsList(data);
      }
    } catch (err) {
      console.warn('Could not load parents list:', err?.message);
    } finally {
      setLoadingParents(false);
    }
  };

  // Synchronize live backend data on component mount
  React.useEffect(() => {
    if (typeof syncBackend === 'function') {
      syncBackend();
    }
    fetchParents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLinkChild = async (parentId) => {
    const studentId = selectedStudentByParent[parentId];
    if (!studentId) {
      toast.error('Please select a student to link');
      return;
    }
    setLinkingParentId(parentId);
    try {
      await api.linkChildToParent(parentId, studentId);
      toast.success('Student linked to guardian — Parent Portal access granted');
      setSelectedStudentByParent(prev => ({ ...prev, [parentId]: '' }));
      await fetchParents();
    } catch (err) {
      toast.error(err?.message || 'Failed to link student to guardian');
    } finally {
      setLinkingParentId(null);
    }
  };

  const handleUnlinkChild = async (parentId, studentId, studentName) => {
    setLinkingParentId(parentId);
    try {
      await api.unlinkChildFromParent(parentId, studentId);
      toast.success(`Unlinked ${studentName || studentId} — Parent Portal access revoked`);
      await fetchParents();
    } catch (err) {
      toast.error(err?.message || 'Failed to unlink student from guardian');
    } finally {
      setLinkingParentId(null);
    }
  };

  // Comprehensive list of institutional roles with dynamic member count
  const allAvailableRoles = useMemo(() => {
    const defaultRoleEntries = [
      { id: 'ROL-01', name: 'Super Administrator', description: 'Unrestricted access across all university administrative modules and settings', permissions: ['*'] },
      { id: 'ROL-02', name: 'Academic Registrar', description: 'Full control over student records, academic catalogs, admissions, and graduation', permissions: ['Academic Curriculum', 'Student Management', 'Admissions Pipeline', 'Enrollment Desk', 'Class Scheduling', 'Examinations', 'Grades & Transcripts', 'Graduation Clearance'] },
      { id: 'ROL-03', name: 'Finance Officer', description: 'Access to fee structures, invoices, payment receipts, student balances, and finance audits', permissions: ['Finance & Treasury', 'Dashboard & Analytics'] },
      { id: 'ROL-04', name: 'Librarian', description: 'Cataloging, book circulation, reservation queues, and overdue fines management', permissions: ['Library Circulation'] },
      { id: 'ROL-05', name: 'HR Manager', description: 'Employee records, attendance, faculty recruitment, leave management, and payroll', permissions: ['HR & Payroll', 'Faculty Management'] },
      { id: 'ROL-06', name: 'Faculty / Teacher', description: 'Teacher portal access, attendance tracking, syllabus updates, exam grading, and student advisee mentorship', permissions: ['Attendance Records', 'Grades & Transcripts', 'Class Scheduling'] },
      { id: 'ROL-07', name: 'Student', description: 'Enrolled student account with access to student portal, grades, course registration, and attendance', permissions: [] },
      { id: 'ROL-08', name: 'Parent / Guardian', description: 'Parent and guardian account with view access to child academic progression, invoices, and attendance', permissions: [] }
    ];

    const roleMap = new Map();
    defaultRoleEntries.forEach(r => roleMap.set(r.name.toLowerCase(), { ...r }));

    (roles || []).forEach(r => {
      if (r && r.name) {
        const existing = roleMap.get(r.name.toLowerCase());
        if (existing) {
          roleMap.set(r.name.toLowerCase(), { ...existing, ...r });
        } else {
          roleMap.set(r.name.toLowerCase(), { ...r });
        }
      }
    });

    const list = Array.from(roleMap.values());

    return list.map(rol => {
      const fRole = rol.name.toLowerCase();
      const count = users.filter(u => {
        const uRole = (u.role || u.role_name || '').toLowerCase();
        if (u.role_id === rol.id) return true;
        if (uRole === fRole) return true;
        if (fRole.includes('teacher') && (uRole.includes('teacher') || uRole.includes('faculty'))) return true;
        if (fRole.includes('student') && uRole.includes('student')) return true;
        if (fRole.includes('parent') && (uRole.includes('parent') || uRole.includes('guardian'))) return true;
        if (fRole.includes('admin') && (uRole.includes('admin') || uRole.includes('super'))) return true;
        return false;
      }).length;

      return {
        ...rol,
        usersCount: count || rol.usersCount || 0
      };
    });
  }, [roles, users]);

  // Initialize or synchronize local matrix from backend or defaults
  React.useEffect(() => {
    const initialMap = {};
    ALL_MODULES.forEach(mod => {
      initialMap[mod] = {};
      allAvailableRoles.forEach(r => {
        if (r.name.toUpperCase().includes('ADMIN') || r.name.toUpperCase().includes('SUPER')) {
          initialMap[mod][r.name] = true;
        } else if (permissionMatrix && permissionMatrix.matrix && permissionMatrix.matrix[mod]) {
          initialMap[mod][r.name] = !!permissionMatrix.matrix[mod][r.name];
        } else if (r.permissions && Array.isArray(r.permissions)) {
          initialMap[mod][r.name] = r.permissions.includes(mod) || r.permissions.includes('*');
        } else if (DEFAULT_ROLE_PERMISSIONS[r.name]) {
          initialMap[mod][r.name] = DEFAULT_ROLE_PERMISSIONS[r.name].includes(mod);
        } else {
          initialMap[mod][r.name] = false;
        }
      });
    });
    setLocalMatrix(initialMap);
  }, [allAvailableRoles, permissionMatrix]);

  // Statistics calculation
  const stats = useMemo(() => {
    const totalUsers = users.length;
    const activeUsers = users.filter(u => u.status === 'Active' || u.is_active).length;
    const totalRoles = allAvailableRoles.length;
    const totalAuditLogs = auditLogs.length;
    return { totalUsers, activeUsers, totalRoles, totalAuditLogs };
  }, [users, allAvailableRoles, auditLogs]);

  // Filtered Users with comprehensive search and teacher prioritization
  const filteredUsers = useMemo(() => {
    const cleanTerm = (searchTerm || '').toLowerCase().trim().replace(/^@/, '');

    const list = users.filter(u => {
      const uName = (u.name || u.full_name || '').toLowerCase();
      const uUser = (u.username || '').toLowerCase();
      const uEmail = (u.email || '').toLowerCase();
      const uDept = (u.department || '').toLowerCase();
      const uId = (u.id || '').toLowerCase();

      const linkedTeacher = teachers.find(t =>
        (t.user_id && t.user_id === u.id) ||
        (t.email && u.email && t.email.toLowerCase() === u.email.toLowerCase()) ||
        (u.username && t.username && u.username.toLowerCase() === t.username.toLowerCase()) ||
        (u.username && t.teacherId && u.username.toLowerCase() === t.teacherId.toLowerCase()) ||
        (t.name && uName && t.name.toLowerCase() === uName)
      );
      const matchTeacher = linkedTeacher && (
        (linkedTeacher.teacherId && linkedTeacher.teacherId.toLowerCase().includes(cleanTerm)) ||
        (linkedTeacher.name && linkedTeacher.name.toLowerCase().includes(cleanTerm)) ||
        (linkedTeacher.id && linkedTeacher.id.toLowerCase().includes(cleanTerm))
      );

      const linkedStudent = students.find(s =>
        (s.user_id && s.user_id === u.id) ||
        (s.email && u.email && s.email.toLowerCase() === u.email.toLowerCase()) ||
        (u.username && s.email && s.email.toLowerCase().startsWith(u.username.toLowerCase())) ||
        (u.username && s.studentId && s.studentId.toLowerCase() === u.username.toLowerCase()) ||
        (s.name && uName && s.name.toLowerCase() === uName)
      );
      const matchStudent = linkedStudent && (
        (linkedStudent.studentId && linkedStudent.studentId.toLowerCase().includes(cleanTerm)) ||
        (linkedStudent.name && linkedStudent.name.toLowerCase().includes(cleanTerm)) ||
        (linkedStudent.id && linkedStudent.id.toLowerCase().includes(cleanTerm)) ||
        (linkedStudent.phone && linkedStudent.phone.toLowerCase().includes(cleanTerm))
      );

      const matchSearch =
        !cleanTerm ||
        uName.includes(cleanTerm) ||
        uUser.includes(cleanTerm) ||
        uEmail.includes(cleanTerm) ||
        uDept.includes(cleanTerm) ||
        uId.includes(cleanTerm) ||
        matchTeacher ||
        matchStudent;

      const uRole = (u.role || u.role_name || '').toLowerCase();
      const fRole = roleFilter.toLowerCase();
      const isTeacherFilter = fRole.includes('teacher') || fRole.includes('faculty');
      const isTeacherUser = uRole.includes('teacher') || uRole.includes('faculty');
      const isStudentFilter = fRole.includes('student');
      const isStudentUser = uRole.includes('student');
      const isAdminFilter = fRole.includes('admin') || fRole.includes('super');
      const isAdminUser = uRole.includes('admin') || uRole.includes('super');
      const isParentFilter = fRole.includes('parent') || fRole.includes('guardian');
      const isParentUser = uRole.includes('parent') || uRole.includes('guardian');

      const isRegistrarFilter = fRole.includes('registrar');
      const isRegistrarUser = uRole.includes('registrar');
      const isFinanceFilter = fRole.includes('finance') || fRole.includes('bursar');
      const isFinanceUser = uRole.includes('finance') || uRole.includes('bursar');
      const isLibrarianFilter = fRole.includes('librar');
      const isLibrarianUser = uRole.includes('librar');
      const isHRFilter = fRole.includes('hr') || fRole.includes('human');
      const isHRUser = uRole.includes('hr') || uRole.includes('human');

      const matchRole =
        roleFilter === 'ALL' ||
        uRole === fRole ||
        u.role_id === roleFilter ||
        (isTeacherFilter && isTeacherUser) ||
        (isStudentFilter && isStudentUser) ||
        (isAdminFilter && isAdminUser) ||
        (isParentFilter && isParentUser) ||
        (isRegistrarFilter && isRegistrarUser) ||
        (isFinanceFilter && isFinanceUser) ||
        (isLibrarianFilter && isLibrarianUser) ||
        (isHRFilter && isHRUser);

      const isActive = u.status === 'Active' || u.is_active;
      const matchStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'ACTIVE' && isActive) ||
        (statusFilter === 'SUSPENDED' && !isActive);

      return matchSearch && matchRole && matchStatus;
    });

    return list;
  }, [users, teachers, students, searchTerm, roleFilter, statusFilter]);

  // Filtered Audit Logs
  const filteredAuditLogs = useMemo(() => {
    return auditLogs.filter(log => {
      const matchSearch =
        !auditSearch ||
        (log.action && log.action.toLowerCase().includes(auditSearch.toLowerCase())) ||
        (log.user && log.user.toLowerCase().includes(auditSearch.toLowerCase())) ||
        (log.target && log.target.toLowerCase().includes(auditSearch.toLowerCase())) ||
        (log.details && log.details.toLowerCase().includes(auditSearch.toLowerCase()));

      const matchCat =
        auditCategoryFilter === 'ALL' ||
        (log.action && log.action.toUpperCase().startsWith(auditCategoryFilter));

      return matchSearch && matchCat;
    });
  }, [auditLogs, auditSearch, auditCategoryFilter]);

  // Filtered Parents
  const filteredParents = useMemo(() => {
    const term = (parentSearch || '').toLowerCase().trim();
    if (!term) return parentsList;
    return parentsList.filter(p => {
      const pName = (p.name || '').toLowerCase();
      const pEmail = (p.email || '').toLowerCase();
      const pId = (p.guardian_id || p.id || '').toLowerCase();
      const childMatch = (p.children || []).some(c =>
        (c.name || '').toLowerCase().includes(term) ||
        (c.student_id || '').toLowerCase().includes(term)
      );
      return pName.includes(term) || pEmail.includes(term) || pId.includes(term) || childMatch;
    });
  }, [parentsList, parentSearch]);

  // Tabs configuration
  const tabs = [
    { id: 'users', label: t('User Accounts'), icon: Users, count: users.length },
    { id: 'parents', label: t('Parent-Student Links'), icon: Link2, count: parentsList.length },
    { id: 'roles', label: t('Security Roles'), icon: KeyRound, count: allAvailableRoles.length },
    { id: 'matrix', label: t('Permissions Matrix'), icon: ShieldCheck },
    { id: 'audit', label: t('Security Audit Logs'), icon: History, count: auditLogs.length }
  ];

  // Helper for role color badge
  const getRoleBadgeStyle = (roleName = '') => {
    const rn = roleName.toLowerCase();
    if (rn.includes('admin') || rn.includes('super')) {
      return 'bg-purple-50 text-purple-700 border-purple-200';
    }
    if (rn.includes('registrar')) {
      return 'bg-blue-50 text-blue-700 border-blue-200';
    }
    if (rn.includes('finance') || rn.includes('bursar')) {
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    }
    if (rn.includes('hr') || rn.includes('human')) {
      return 'bg-amber-50 text-amber-700 border-amber-200';
    }
    if (rn.includes('librarian') || rn.includes('library')) {
      return 'bg-cyan-50 text-cyan-700 border-cyan-200';
    }
    if (rn.includes('teacher') || rn.includes('faculty')) {
      return 'bg-indigo-50 text-indigo-700 border-indigo-200';
    }
    if (rn.includes('student')) {
      return 'bg-sky-50 text-sky-700 border-sky-200';
    }
    if (rn.includes('parent') || rn.includes('guardian')) {
      return 'bg-teal-50 text-teal-700 border-teal-200';
    }
    return 'bg-slate-100 text-slate-700 border-slate-200';
  };

  // Helper for action badge color
  const getActionBadgeColor = (action = '') => {
    const act = action.toUpperCase();
    if (act.includes('CREATE') || act.includes('APPROVE')) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (act.includes('DELETE') || act.includes('SUSPEND') || act.includes('REJECT')) return 'bg-rose-50 text-rose-700 border-rose-200';
    if (act.includes('UPDATE') || act.includes('RESET')) return 'bg-blue-50 text-blue-700 border-blue-200';
    if (act.includes('AUTH') || act.includes('LOGIN')) return 'bg-indigo-50 text-indigo-700 border-indigo-200';
    return 'bg-slate-100 text-slate-700 border-slate-200';
  };

  // User Actions
  const handleOpenAddUser = () => {
    const defaultRole = allAvailableRoles.find(r => r.name === 'Faculty / Teacher') || allAvailableRoles[0];
    setNewUserData({
      name: '',
      username: '',
      email: '',
      password: 'Admin123!',
      role: defaultRole?.name || 'Faculty / Teacher',
      department: 'Department of Computer Science',
      phone: ''
    });
    setAddUserModalOpen(true);
  };

  const handleCreateUserSubmit = async (e) => {
    e.preventDefault();
    if (!newUserData.username || !newUserData.email) {
      toast.error('Username and Email are required');
      return;
    }
    const targetRole = allAvailableRoles.find(r => r.name === newUserData.role || r.id === newUserData.role);
    const payload = {
      ...newUserData,
      role_id: targetRole ? targetRole.id : undefined
    };
    await addUser(payload);
    setAddUserModalOpen(false);
  };

  const handleOpenEditUser = (user) => {
    const linkedTeacher = teachers.find(t =>
      (t.user_id && t.user_id === user.id) ||
      (t.email && user.email && t.email.toLowerCase() === user.email.toLowerCase()) ||
      (user.username && t.teacherId && user.username.toLowerCase() === t.teacherId.toLowerCase()) ||
      (t.name && user.name && t.name.toLowerCase() === user.name.toLowerCase())
    );
    const linkedStudent = students.find(s =>
      (s.user_id && s.user_id === user.id) ||
      (s.email && user.email && s.email.toLowerCase() === user.email.toLowerCase()) ||
      (user.username && s.studentId && user.username.toLowerCase() === s.studentId.toLowerCase()) ||
      (s.name && user.name && s.name.toLowerCase() === user.name.toLowerCase())
    );
    const avatarSrc = getUserAvatar(user, linkedTeacher, linkedStudent);

    const rawRole = (user.role || user.role_name || user.role_id || '').trim();
    let matchedRoleName = rawRole;
    const directMatch = allAvailableRoles.find(r => r.name.toLowerCase() === rawRole.toLowerCase() || r.id === rawRole);
    if (directMatch) {
      matchedRoleName = directMatch.name;
    } else {
      const lower = rawRole.toLowerCase();
      if (lower.includes('teach') || lower.includes('facult')) {
        matchedRoleName = allAvailableRoles.find(r => r.name.toLowerCase().includes('faculty'))?.name || 'Faculty / Teacher';
      } else if (lower.includes('student')) {
        matchedRoleName = allAvailableRoles.find(r => r.name.toLowerCase().includes('student'))?.name || 'Student';
      } else if (lower.includes('parent') || lower.includes('guardian')) {
        matchedRoleName = allAvailableRoles.find(r => r.name.toLowerCase().includes('parent'))?.name || 'Parent / Guardian';
      } else if (lower.includes('admin') || lower.includes('super')) {
        matchedRoleName = allAvailableRoles.find(r => r.name.toLowerCase().includes('super'))?.name || 'Super Administrator';
      }
    }

    setSelectedUser(user);
    setEditUserData({
      id: user.id,
      name: user.name || user.full_name || user.username,
      username: user.username,
      email: user.email,
      avatar: avatarSrc,
      role: matchedRoleName,
      department: user.department || (linkedStudent?.programName) || (linkedTeacher?.departmentName) || '',
      phone: user.phone || linkedStudent?.phone || linkedTeacher?.phone || '',
      status: (user.status === 'Active' || user.is_active) ? 'Active' : 'Suspended'
    });
    setEditUserModalOpen(true);
  };

  const handleUserPhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be less than 5MB');
      return;
    }
    try {
      const res = await api.uploadAvatar(file);
      const photoUrl = res.avatar_url || res.url;
      setEditUserData(prev => ({ ...prev, avatar: photoUrl }));
      toast.success('Photo uploaded successfully!');
    } catch {
      const reader = new FileReader();
      reader.onload = () => {
        setEditUserData(prev => ({ ...prev, avatar: reader.result }));
        toast.success('Photo loaded successfully!');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEditUserSubmit = async (e) => {
    e.preventDefault();
    if (!selectedUser) return;
    const targetRole = allAvailableRoles.find(r => r.name === editUserData.role || r.id === editUserData.role);
    const payload = {
      ...editUserData,
      role_id: targetRole ? targetRole.id : undefined
    };
    await updateUser(selectedUser.id, payload);
    setEditUserModalOpen(false);
  };

  const handleOpenResetPassword = (user) => {
    setSelectedUser(user);
    setNewPasswordVal('SecurePass123!');
    setResetPwModalOpen(true);
  };

  const handleResetPasswordSubmit = async (e) => {
    e.preventDefault();
    if (!selectedUser) return;
    await resetUserPassword(selectedUser.id, newPasswordVal);
    setResetPwModalOpen(false);
  };

  const handleOpenDeleteUser = (user) => {
    setSelectedUser(user);
    setDeleteUserModalOpen(true);
  };

  const handleDeleteUserSubmit = async () => {
    if (!selectedUser) return;
    await deleteUser(selectedUser.id);
    setDeleteUserModalOpen(false);
  };

  // Role Actions
  const handleOpenAddRole = () => {
    setNewRoleData({
      name: '',
      description: '',
      permissions: []
    });
    setAddRoleModalOpen(true);
  };

  const handleCreateRoleSubmit = async (e) => {
    e.preventDefault();
    if (!newRoleData.name) {
      toast.error('Role name is required');
      return;
    }
    await addRole(newRoleData);
    setAddRoleModalOpen(false);
  };

  const handleOpenEditRole = (role) => {
    setSelectedRole(role);
    setEditRoleData({
      id: role.id,
      name: role.name,
      description: role.description || '',
      permissions: role.permissions || []
    });
    setEditRoleModalOpen(true);
  };

  const handleEditRoleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedRole) return;
    await updateRole(selectedRole.id, editRoleData);
    setEditRoleModalOpen(false);
  };

  const handleOpenDeleteRole = (role) => {
    setSelectedRole(role);
    setDeleteRoleModalOpen(true);
  };

  const handleDeleteRoleSubmit = async () => {
    if (!selectedRole) return;
    await deleteRole(selectedRole.id);
    setDeleteRoleModalOpen(false);
  };

  // Matrix Checkbox Toggle
  const handleTogglePermission = (moduleName, roleName) => {
    if (roleName.toUpperCase().includes('ADMIN') || roleName.toUpperCase().includes('SUPER')) {
      toast('Super Administrator maintains unrestricted permissions by policy.', { icon: 'ℹ️' });
      return;
    }

    setLocalMatrix(prev => {
      const currentVal = prev[moduleName]?.[roleName] || false;
      return {
        ...prev,
        [moduleName]: {
          ...prev[moduleName],
          [roleName]: !currentVal
        }
      };
    });
  };

  const handleSaveMatrix = async () => {
    const matrixPayload = {};
    ALL_MODULES.forEach(mod => {
      const allowedRoles = [];
      allAvailableRoles.forEach(r => {
        if (localMatrix[mod]?.[r.name]) {
          allowedRoles.push(r.name);
        }
      });
      matrixPayload[mod] = allowedRoles;
    });

    await savePermissionMatrix(matrixPayload);
  };

  const handleResetMatrix = () => {
    const defaultMap = {};
    ALL_MODULES.forEach(mod => {
      defaultMap[mod] = {};
      allAvailableRoles.forEach(r => {
        if (r.name.toUpperCase().includes('ADMIN') || r.name.toUpperCase().includes('SUPER')) {
          defaultMap[mod][r.name] = true;
        } else if (DEFAULT_ROLE_PERMISSIONS[r.name]) {
          defaultMap[mod][r.name] = DEFAULT_ROLE_PERMISSIONS[r.name].includes(mod);
        } else {
          defaultMap[mod][r.name] = false;
        }
      });
    });
    setLocalMatrix(defaultMap);
    toast.success('Matrix reset to institutional defaults. Click "Save Changes" to persist.');
  };

  // CSV Export
  const handleExportCSV = () => {
    let filename = 'apex_users.csv';
    let headers = [];
    let rows = [];

    if (activeTab === 'users') {
      filename = `apex_users_${Date.now()}.csv`;
      headers = ['ID', 'Name', 'Username', 'Email', 'Role', 'Department', 'Phone', 'Status', 'Last Login'];
      rows = filteredUsers.map(u => [
        `"${u.id || ''}"`,
        `"${u.name || u.full_name || u.username || ''}"`,
        `"${u.username || ''}"`,
        `"${u.email || ''}"`,
        `"${u.role || u.role_name || ''}"`,
        `"${u.department || ''}"`,
        `"${u.phone || ''}"`,
        `"${u.status || (u.is_active ? 'Active' : 'Suspended')}"`,
        `"${u.lastLogin || u.last_login || 'Never'}"`
      ]);
    } else if (activeTab === 'roles') {
      filename = `apex_security_roles_${Date.now()}.csv`;
      headers = ['Role ID', 'Role Name', 'Description', 'Active Users Count', 'Permissions Configured'];
      rows = allAvailableRoles.map(r => [
        `"${r.id}"`,
        `"${r.name}"`,
        `"${r.description || ''}"`,
        r.usersCount || 0,
        `"${(r.permissions || []).join('; ')}"`
      ]);
    } else if (activeTab === 'audit') {
      filename = `apex_security_audit_${Date.now()}.csv`;
      headers = ['Event ID', 'Action', 'Operator', 'Target Entity', 'Details', 'IP Address', 'Timestamp'];
      rows = filteredAuditLogs.map(l => [
        `"${l.id}"`,
        `"${l.action}"`,
        `"${l.user || l.user_name || ''}"`,
        `"${l.target || l.resource || ''}"`,
        `"${(l.details || '').replace(/"/g, '""')}"`,
        `"${l.ip || l.ip_address || ''}"`,
        `"${l.timestamp || ''}"`
      ]);
    } else {
      filename = `apex_rbac_matrix_${Date.now()}.csv`;
      headers = ['Module', ...allAvailableRoles.map(r => r.name)];
      rows = ALL_MODULES.map(mod => [
        `"${mod}"`,
        ...allAvailableRoles.map(r => (localMatrix[mod]?.[r.name] ? 'GRANTED' : 'DENIED'))
      ]);
    }

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success(`Exported ${filename}`);
  };

  // User Table Columns
  const userColumns = [
    {
      header: 'Account User',
      accessor: 'name',
      render: (r) => {
        const uRole = (r.role || r.role_name || '').toLowerCase();
        const isFaculty = uRole.includes('teacher') || uRole.includes('faculty');
        const isStudent = uRole.includes('student');
        const linkedTeacher = isFaculty ? teachers.find(t =>
          (t.user_id && t.user_id === r.id) ||
          (t.email && r.email && t.email.toLowerCase() === r.email.toLowerCase()) ||
          (r.username && t.email && t.email.toLowerCase().startsWith(r.username.toLowerCase())) ||
          (r.username && t.teacherId && t.teacherId.toLowerCase() === r.username.toLowerCase()) ||
          (t.name && r.name && t.name.toLowerCase() === r.name.toLowerCase())
        ) : null;

        const linkedStudent = isStudent ? students.find(s =>
          (s.user_id && s.user_id === r.id) ||
          (s.email && r.email && s.email.toLowerCase() === r.email.toLowerCase()) ||
          (r.username && s.email && s.email.toLowerCase().startsWith(r.username.toLowerCase())) ||
          (r.username && s.studentId && s.studentId.toLowerCase() === r.username.toLowerCase()) ||
          (s.name && r.name && s.name.toLowerCase() === r.name.toLowerCase())
        ) : null;

        const avatarSrc = getUserAvatar(r, linkedTeacher, linkedStudent);

        return (
          <div className="flex items-center gap-3">
            <div className="relative shrink-0">
              <img
                src={avatarSrc}
                alt={r.name || r.username}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80";
                }}
                className="w-10 h-10 rounded-xl object-cover ring-2 ring-slate-200/90 shadow-xs"
              />
              <span className={`w-2.5 h-2.5 rounded-full absolute -bottom-0.5 -right-0.5 ring-2 ring-white ${
                r.is_active !== false && r.status !== 'Suspended' ? 'bg-emerald-500' : 'bg-slate-400'
              }`} />
            </div>
            <div>
              <span className="font-bold text-slate-900 block text-sm">{r.name || r.full_name || r.username}</span>
              <div className="flex flex-wrap items-center gap-2 mt-0.5">
                <span className="font-mono text-xs text-blue-600 font-semibold">@{r.username}</span>
                {linkedTeacher && (
                  <Link
                    to="/teachers"
                    title="View linked Faculty Profile in Teacher Management"
                    className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 px-1.5 py-0.5 rounded transition-colors"
                  >
                    <GraduationCap className="w-3 h-3 text-purple-600" />
                    <span>{linkedTeacher.teacherId || linkedTeacher.id}</span>
                  </Link>
                )}
                {linkedStudent && (
                  <Link
                    to="/students"
                    title="View linked Student Profile in Student Management"
                    className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-1.5 py-0.5 rounded transition-colors"
                  >
                    <Users className="w-3 h-3 text-blue-600" />
                    <span>{linkedStudent.studentId || linkedStudent.id}</span>
                  </Link>
                )}
              </div>
            </div>
          </div>
        );
      }
    },
    {
      header: 'Assigned Role',
      accessor: 'role',
      className: 'whitespace-nowrap min-w-[190px]',
      render: (r) => {
        let roleStr = r.role || r.role_name || 'General User';
        if (roleStr === 'TEACHER') roleStr = 'Faculty / Teacher';
        if (roleStr === 'STUDENT') roleStr = 'Student';
        if (roleStr === 'PARENT') roleStr = 'Parent / Guardian';
        if (roleStr === 'ADMIN') roleStr = 'Super Administrator';
        const isFaculty = roleStr.toLowerCase().includes('teacher') || roleStr.toLowerCase().includes('faculty');
        return (
          <div className="flex flex-col gap-1 items-start whitespace-nowrap">
            <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold border whitespace-nowrap ${getRoleBadgeStyle(roleStr)}`}>
              {roleStr}
            </span>
            {isFaculty && (
              <span className="text-[10px] text-indigo-600 font-mono font-medium whitespace-nowrap">
                Portal :3001 (faculty123)
              </span>
            )}
          </div>
        );
      }
    },
    {
      header: 'Department / Unit',
      accessor: 'department',
      render: (r) => <span className="text-xs text-slate-700 font-medium">{r.department || 'General Administration'}</span>
    },
    {
      header: 'Email Contact',
      accessor: 'email',
      render: (r) => <span className="text-xs text-slate-500 font-mono">{r.email}</span>
    },
    {
      header: 'Last Login Activity',
      accessor: 'lastLogin',
      render: (r) => (
        <div className="flex items-center gap-1.5 text-slate-500 text-xs">
          <Clock className="w-3.5 h-3.5 text-slate-400" />
          <span className="font-mono text-[11px]">{r.lastLogin || r.last_login || 'Never'}</span>
        </div>
      )
    },
    {
      header: 'Status',
      accessor: 'status',
      render: (r) => {
        const isActive = r.status === 'Active' || r.is_active;
        return (
          <button
            onClick={() => toggleUserStatus(r.id)}
            title="Click to toggle status"
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors ${
              isActive
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
            }`}
          >
            {isActive ? <UserCheck className="w-3 h-3" /> : <UserX className="w-3 h-3" />}
            <span>{isActive ? 'Active' : 'Suspended'}</span>
          </button>
        );
      }
    },
    {
      header: 'Actions',
      accessor: 'actions',
      render: (r) => {
        const uRole = (r.role || r.role_name || '').toLowerCase();
        const isFaculty = uRole.includes('teacher') || uRole.includes('faculty');

        return (
          <div className="flex items-center gap-1 justify-end">
            {isFaculty && (
              <Link
                to="/teachers"
                title="View Faculty in Teacher Management"
                className="p-1.5 hover:bg-purple-50 rounded-lg text-slate-400 hover:text-purple-600 transition-colors"
              >
                <GraduationCap className="w-4 h-4" />
              </Link>
            )}
            <button
              onClick={() => handleOpenEditUser(r)}
              title="Edit User Profile"
              className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-blue-600 transition-colors"
            >
              <Edit2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleOpenResetPassword(r)}
              title="Reset Password"
              className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-amber-600 transition-colors"
            >
              <KeyRound className="w-4 h-4" />
            </button>
            {r.username !== 'admin' && (
              <button
                onClick={() => handleOpenDeleteUser(r)}
                title="Delete User Account"
                className="p-1.5 hover:bg-rose-50 rounded-lg text-slate-400 hover:text-rose-600 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        );
      }
    }
  ];

  // Audit Columns
  const auditColumns = [
    {
      header: 'Event ID',
      accessor: 'id',
      render: (r) => <span className="font-mono font-bold text-xs text-blue-600">{r.id}</span>
    },
    {
      header: 'Action Taken',
      accessor: 'action',
      render: (r) => (
        <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-mono font-bold border ${getActionBadgeColor(r.action)}`}>
          {r.action}
        </span>
      )
    },
    {
      header: 'Operator',
      accessor: 'user',
      render: (r) => (
        <span className="font-semibold text-xs text-slate-700 font-mono">
          @{r.user || r.user_name || 'system'}
        </span>
      )
    },
    {
      header: 'Target Resource',
      accessor: 'target',
      render: (r) => <span className="font-mono text-xs text-slate-700 font-medium">{r.target || r.resource}</span>
    },
    {
      header: 'Details',
      accessor: 'details',
      render: (r) => <span className="text-xs text-slate-500 max-w-xs truncate block">{r.details}</span>
    },
    {
      header: 'IP Address',
      accessor: 'ip',
      render: (r) => <span className="font-mono text-[11px] text-slate-400">{r.ip || r.ip_address || '127.0.0.1'}</span>
    },
    {
      header: 'Timestamp',
      accessor: 'timestamp',
      render: (r) => <span className="font-mono text-[11px] text-slate-500">{r.timestamp}</span>
    }
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* 1. Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
            <ShieldCheck className="w-7 h-7 text-blue-600" />
            <span>{t('Users & Permissions')}</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {t('Administrative user accounts, RBAC permission sets, login sessions, and security audit logs')}
          </p>
        </div>

        <div className="flex items-center flex-wrap gap-2.5 self-start sm:self-auto">
          <button
            onClick={() => { syncBackend(); fetchParents(); }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-all shadow-xs cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
            <span>{language === 'km' ? 'សមកាលកម្មទិន្នន័យ' : 'Sync Live'}</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-all shadow-xs cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>{t('Export CSV')}</span>
          </button>

          <button
            onClick={handleOpenAddRole}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>{language === 'km' ? 'តួនាទីថ្មី' : 'New Role'}</span>
          </button>

          <button
            onClick={handleOpenAddUser}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs shadow-blue-500/20 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{language === 'km' ? 'បន្ថែមគណនីថ្មី' : 'Add User Account'}</span>
          </button>
        </div>
      </div>

      {/* 2. Top StatCards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">{t('Total User Accounts')}</span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">{stats.totalUsers}</span>
            <span className="text-xs text-emerald-600 font-semibold">{stats.activeUsers} {language === 'km' ? 'សកម្ម' : 'Active'}</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">{t('Security Roles')}</span>
            <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <KeyRound className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">{stats.totalRoles}</span>
            <span className="text-xs text-purple-600 font-semibold">{language === 'km' ? 'បានកំណត់' : 'Configured'}</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">{t('RBAC Functional Modules')}</span>
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Shield className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">{ALL_MODULES.length}</span>
            <span className="text-xs text-indigo-600 font-semibold">{language === 'km' ? 'ច្រកការពារ' : 'Protected Gates'}</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Audit Events Recorded</span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <History className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">{stats.totalAuditLogs}</span>
            <span className="text-xs text-slate-400 font-semibold">Immutable Logs</span>
          </div>
        </div>
      </div>

      {/* 3. Tabs Navigation */}
      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {/* ==================== TAB 1: USER ACCOUNTS ==================== */}
      {activeTab === 'users' && (
        <div className="space-y-4">
          {/* Filters Bar */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by name, username, email, unit..."
                className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            <div className="flex items-center flex-wrap sm:flex-nowrap gap-2.5 w-full md:w-auto shrink-0">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 shrink-0">
                <Filter className="w-3.5 h-3.5 text-slate-400" />
                <span className="font-semibold text-slate-700">Role:</span>
              </div>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="px-3.5 py-2 bg-slate-50 hover:bg-slate-100/70 border border-slate-200 rounded-xl text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-colors min-w-[210px] cursor-pointer"
              >
                <option value="ALL">All Roles ({allAvailableRoles.length})</option>
                {allAvailableRoles.map(r => (
                  <option key={r.id || r.name} value={r.name}>{r.name}</option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3.5 py-2 bg-slate-50 hover:bg-slate-100/70 border border-slate-200 rounded-xl text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-colors min-w-[140px] cursor-pointer"
              >
                <option value="ALL">All Statuses</option>
                <option value="ACTIVE">Active Only</option>
                <option value="SUSPENDED">Suspended Only</option>
              </select>
            </div>
          </div>

          <DataTable
            columns={userColumns}
            data={filteredUsers}
            showToolbar={false}
            pageSize={15}
          />
        </div>
      )}

      {/* ==================== TAB 1B: PARENT–STUDENT LINKS ==================== */}
      {activeTab === 'parents' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Guardian Multi-Child Access Control</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Link one or more students to a parent account. Unlinking immediately revokes Parent Portal access to that student.
              </p>
            </div>
            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={parentSearch}
                onChange={(e) => setParentSearch(e.target.value)}
                placeholder="Search parent, email, or child..."
                className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>

          {loadingParents && parentsList.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center text-xs text-slate-500">
              Loading guardian accounts...
            </div>
          ) : filteredParents.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center text-xs text-slate-500">
              No guardian accounts found.
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {filteredParents.map((parent) => {
                const linkedIds = new Set((parent.children || []).map(c => c.id));
                const availableStudents = students.filter(s => !linkedIds.has(s.id));
                const isBusy = linkingParentId === parent.id;

                return (
                  <div key={parent.id} className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
                    <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-slate-900">{parent.name || 'Guardian'}</h4>
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-teal-50 text-teal-700 border border-teal-200">
                            {parent.relation || 'Guardian'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">{parent.email || 'No email'} • {parent.phone || 'No phone'}</p>
                      </div>
                      <span className="font-mono text-[11px] font-semibold text-slate-400">
                        {parent.guardian_id || parent.id}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                        Linked Students ({(parent.children || []).length})
                      </span>
                      {(parent.children || []).length === 0 ? (
                        <p className="text-xs text-slate-400 italic">No students currently linked to this parent.</p>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {(parent.children || []).map(child => (
                            <span
                              key={child.id}
                              className="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-xl bg-blue-50 text-blue-800 border border-blue-200 text-xs font-semibold"
                            >
                              <GraduationCap className="w-3.5 h-3.5 text-blue-600" />
                              <span>{child.name}</span>
                              <span className="font-mono text-[10px] text-blue-500">({child.student_id})</span>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleUnlinkChild(parent.id, child.id, child.name)}
                                title="Revoke access / Unlink child"
                                className="ml-0.5 p-0.5 rounded-md hover:bg-rose-100 text-blue-400 hover:text-rose-600 transition-colors disabled:opacity-50"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="pt-2 flex flex-col sm:flex-row gap-2">
                      <select
                        value={selectedStudentByParent[parent.id] || ''}
                        onChange={(e) => setSelectedStudentByParent(prev => ({ ...prev, [parent.id]: e.target.value }))}
                        className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      >
                        <option value="">Select student to link...</option>
                        {availableStudents.map(s => (
                          <option key={s.id} value={s.id}>
                            {s.name} ({s.studentId || s.student_id || s.id})
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        disabled={isBusy || !selectedStudentByParent[parent.id]}
                        onClick={() => handleLinkChild(parent.id)}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors disabled:opacity-50 shrink-0"
                      >
                        <Link2 className="w-3.5 h-3.5" />
                        <span>{isBusy ? 'Saving...' : 'Link Student'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 2: SECURITY ROLES ==================== */}
      {activeTab === 'roles' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {allAvailableRoles.map((rol) => {
              const isProtected = ['ADMIN', 'TEACHER', 'STUDENT', 'PARENT', 'SUPER ADMINISTRATOR', 'FACULTY / TEACHER', 'PARENT / GUARDIAN', 'ACADEMIC REGISTRAR', 'FINANCE OFFICER', 'LIBRARIAN', 'HR MANAGER'].includes(rol.name.toUpperCase()) || ['ROL-01', 'ROL-02', 'ROL-03', 'ROL-04', 'ROL-05', 'ROL-06', 'ROL-07', 'ROL-08'].includes(rol.id);
              const perms = rol.permissions || rol.permission_list || [];

              return (
                <div key={rol.id} className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between hover:border-slate-300 transition-all">
                  <div>
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                      <div>
                        <h3 className="text-base font-bold text-slate-900">{rol.name}</h3>
                        <span className="font-mono text-xs text-slate-400">{rol.id}</span>
                      </div>
                      <span className={`px-2 py-0.5 rounded-md text-[11px] font-bold border ${getRoleBadgeStyle(rol.name)}`}>
                        {rol.usersCount || 0} Members
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 mt-3 leading-relaxed min-h-[38px]">
                      {rol.description || 'No descriptive summary specified for this institutional security role.'}
                    </p>

                    <div className="mt-4">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                        Granted Modules ({perms.includes('*') ? 'All' : perms.length})
                      </span>
                      <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto pr-1">
                        {perms.includes('*') ? (
                          <span className="px-2 py-0.5 rounded bg-purple-50 text-purple-700 text-[10px] font-semibold">
                            * Unrestricted Master Access
                          </span>
                        ) : perms.length > 0 ? (
                          perms.map((p, idx) => (
                            <span key={idx} className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-medium">
                              {p}
                            </span>
                          ))
                        ) : (
                          <span className="text-[11px] text-slate-400 italic">No module permissions assigned</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <button
                      onClick={() => handleOpenEditRole(rol)}
                      className="text-blue-600 hover:text-blue-700 font-bold flex items-center gap-1"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>Configure Role</span>
                    </button>

                    {!isProtected && (
                      <button
                        onClick={() => handleOpenDeleteRole(rol)}
                        className="text-rose-500 hover:text-rose-700 font-semibold flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================== TAB 3: PERMISSIONS MATRIX ==================== */}
      {activeTab === 'matrix' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4 overflow-x-auto">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-slate-900">Role-Based Access Control (RBAC) Matrix</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Toggle functional gates for each institutional role. Changes can be saved directly to the SQLite backend.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleResetMatrix}
                className="px-3 py-2 bg-slate-100 text-slate-700 text-xs font-semibold rounded-xl hover:bg-slate-200 transition-colors"
              >
                Reset to Defaults
              </button>
              <button
                onClick={handleSaveMatrix}
                className="px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded-xl hover:bg-blue-700 shadow-xs transition-colors flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>Save Matrix</span>
              </button>
            </div>
          </div>

          <table className="w-full text-left text-xs border-collapse min-w-[800px]">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px] font-bold">
                <th className="py-3 px-3 bg-slate-50/70 rounded-l-lg">Functional Module</th>
                {allAvailableRoles.map(r => (
                  <th key={r.id || r.name} className="py-3 px-2 text-center bg-slate-50/70 whitespace-nowrap">
                    <span className="block font-bold text-slate-800">{r.name}</span>
                    <span className="text-[9px] font-normal text-slate-400">({r.id})</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ALL_MODULES.map((mod, idx) => (
                <tr key={idx} className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3 px-3 font-semibold text-slate-800 flex items-center gap-2 whitespace-nowrap">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                    <span>{mod}</span>
                  </td>
                  {allAvailableRoles.map(r => {
                    const isChecked = !!localMatrix[mod]?.[r.name];
                    const isRootAdmin = r.name.toUpperCase().includes('ADMIN') || r.name.toUpperCase().includes('SUPER');

                    return (
                      <td key={r.id || r.name} className="py-3 px-2 text-center">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          disabled={isRootAdmin}
                          onChange={() => handleTogglePermission(mod, r.name)}
                          className={`w-4 h-4 rounded text-blue-600 focus:ring-blue-500 cursor-pointer ${
                            isRootAdmin ? 'opacity-70 cursor-not-allowed' : ''
                          }`}
                        />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ==================== TAB 4: SECURITY AUDIT LOGS ==================== */}
      {activeTab === 'audit' && (
        <div className="space-y-4">
          {/* Audit Filters */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={auditSearch}
                onChange={(e) => setAuditSearch(e.target.value)}
                placeholder="Search audit trail by action, operator, target..."
                className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div className="flex items-center gap-2.5 w-full md:w-auto">
              <span className="text-xs text-slate-500">Action Filter:</span>
              <select
                value={auditCategoryFilter}
                onChange={(e) => setAuditCategoryFilter(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="ALL">All Categories</option>
                <option value="USER">User Account Events</option>
                <option value="ROLE">Role & RBAC Events</option>
                <option value="UPDATE">Entity Updates</option>
                <option value="APPROVE">Approvals</option>
                <option value="RECORD">Financial & Bursar Events</option>
                <option value="AUTH">Authentication Events</option>
              </select>
            </div>
          </div>

          <DataTable
            columns={auditColumns}
            data={filteredAuditLogs}
            showToolbar={false}
            pageSize={15}
          />
        </div>
      )}

      {/* ==================== MODALS ==================== */}

      {/* 1. Add User Modal */}
      <Modal
        isOpen={addUserModalOpen}
        onClose={() => setAddUserModalOpen(false)}
        title="Create Administrative Account"
        subtitle="Provision user credentials with assigned institutional role"
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setAddUserModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="create-user-form"
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-xs transition-colors"
            >
              Create Account
            </button>
          </>
        }
      >
        <form id="create-user-form" onSubmit={handleCreateUserSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-700 font-semibold mb-1">Full Name</label>
            <input
              type="text"
              required
              placeholder="e.g. Arthur Pendelton"
              value={newUserData.name}
              onChange={(e) => setNewUserData({ ...newUserData, name: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Username</label>
              <input
                type="text"
                required
                placeholder="e.g. apendelton"
                value={newUserData.username}
                onChange={(e) => setNewUserData({ ...newUserData, username: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none font-mono"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Initial Password</label>
              <input
                type="password"
                required
                value={newUserData.password}
                onChange={(e) => setNewUserData({ ...newUserData, password: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-700 font-semibold mb-1">Email Address</label>
            <input
              type="email"
              required
              placeholder="e.g. apendelton@apex.edu"
              value={newUserData.email}
              onChange={(e) => setNewUserData({ ...newUserData, email: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Institutional Role</label>
              <select
                value={newUserData.role}
                onChange={(e) => setNewUserData({ ...newUserData, role: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
              >
                {allAvailableRoles.map(r => (
                  <option key={r.id || r.name} value={r.name}>{r.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Department / Office</label>
              <input
                type="text"
                placeholder="e.g. Office of the Registrar"
                value={newUserData.department}
                onChange={(e) => setNewUserData({ ...newUserData, department: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
              />
            </div>
          </div>
        </form>
      </Modal>

      {/* 2. Edit User Modal */}
      <Modal
        isOpen={editUserModalOpen}
        onClose={() => setEditUserModalOpen(false)}
        title="Edit User Profile"
        subtitle={`Modify account details for @${editUserData.username}`}
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setEditUserModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="edit-user-form"
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-xs transition-colors"
            >
              Save Changes
            </button>
          </>
        }
      >
        <form id="edit-user-form" onSubmit={handleEditUserSubmit} className="space-y-4 text-xs">
          {/* User Photo Preview & Presets */}
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col sm:flex-row items-center gap-4">
            <img
              src={editUserData.avatar || PRESET_AVATARS[0]}
              alt="User preview"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = PRESET_AVATARS[0];
              }}
              className="w-16 h-16 rounded-2xl object-cover border-2 border-white shadow-sm shrink-0"
            />
            <div className="space-y-2 flex-1 text-center sm:text-left">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-100 shadow-xs">
                  <Upload className="w-3.5 h-3.5 text-blue-600" />
                  <span>Change Photo</span>
                  <input type="file" accept="image/*" className="hidden" onChange={handleUserPhotoUpload} />
                </label>
                <span className="text-[11px] text-slate-400">or choose preset:</span>
              </div>
              <div className="flex items-center justify-center sm:justify-start gap-1.5 overflow-x-auto pb-1 max-w-full">
                {PRESET_AVATARS.map((url, i) => (
                  <img
                    key={i}
                    src={url}
                    alt={`Avatar preset ${i}`}
                    onClick={() => setEditUserData(prev => ({ ...prev, avatar: url }))}
                    className={`w-8 h-8 rounded-lg object-cover cursor-pointer border-2 transition-all hover:scale-110 shrink-0 ${
                      editUserData.avatar === url
                        ? 'border-blue-600 ring-2 ring-blue-500/30 scale-110 shadow-xs'
                        : 'border-slate-200 opacity-70 hover:opacity-100'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-slate-700 font-semibold mb-1">Full Name</label>
            <input
              type="text"
              required
              value={editUserData.name}
              onChange={(e) => setEditUserData({ ...editUserData, name: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Email Address</label>
              <input
                type="email"
                required
                value={editUserData.email}
                onChange={(e) => setEditUserData({ ...editUserData, email: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Phone Number</label>
              <input
                type="text"
                placeholder="+1 (555) 000-0000"
                value={editUserData.phone}
                onChange={(e) => setEditUserData({ ...editUserData, phone: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Role</label>
              <select
                value={editUserData.role}
                onChange={(e) => setEditUserData({ ...editUserData, role: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
              >
                {allAvailableRoles.map(r => (
                  <option key={r.id || r.name} value={r.name}>{r.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Department</label>
              <input
                type="text"
                value={editUserData.department}
                onChange={(e) => setEditUserData({ ...editUserData, department: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Status</label>
              <select
                value={editUserData.status}
                onChange={(e) => setEditUserData({ ...editUserData, status: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
              >
                <option value="Active">Active</option>
                <option value="Suspended">Suspended</option>
              </select>
            </div>
          </div>
        </form>
      </Modal>

      {/* 3. Reset Password Modal */}
      <Modal
        isOpen={resetPwModalOpen}
        onClose={() => setResetPwModalOpen(false)}
        title={t('Reset Account Password')}
        subtitle={language === 'km' ? `កំណត់ពាក្យសម្ងាត់បណ្តោះអាសន្នថ្មីសម្រាប់ @${selectedUser?.username}` : `Set a new temporary password for @${selectedUser?.username}`}
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setResetPwModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              {t('Cancel')}
            </button>
            <button
              type="submit"
              form="reset-pw-form"
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>{t('Update Password')}</span>
            </button>
          </>
        }
      >
        <form id="reset-pw-form" onSubmit={handleResetPasswordSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-700 font-semibold mb-1">{t('New Password')}</label>
            <input
              type="text"
              required
              value={newPasswordVal}
              onChange={(e) => setNewPasswordVal(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none font-mono text-sm"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              {language === 'km' ? 'យ៉ាងតិច ៤ តួអក្សរ។ អ្នកប្រើប្រាស់នឹងអាចប្រើពាក្យសម្ងាត់ថ្មីនេះដើម្បីចូលប្រព័ន្ធ។' : 'Minimum 4 characters. The user will be requested to change this password on next login.'}
            </p>
          </div>
        </form>
      </Modal>

      {/* 4. Delete User Confirmation Modal */}
      <Modal
        isOpen={deleteUserModalOpen}
        onClose={() => setDeleteUserModalOpen(false)}
        title="Delete User Account"
        subtitle="Confirm account de-provisioning"
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setDeleteUserModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleDeleteUserSubmit}
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 shadow-xs transition-colors"
            >
              Permanently Delete
            </button>
          </>
        }
      >
        <div className="text-xs text-slate-600 space-y-2">
          <p>
            Are you sure you want to delete the user account <span className="font-bold text-slate-900">@{selectedUser?.username}</span> ({selectedUser?.name})?
          </p>
          <p className="text-rose-600 font-medium">
            This action cannot be undone and will revoke all access privileges immediately.
          </p>
        </div>
      </Modal>

      {/* 5. Create Role Modal */}
      <Modal
        isOpen={addRoleModalOpen}
        onClose={() => setAddRoleModalOpen(false)}
        title="Create Security Role"
        subtitle="Define a custom institutional role with targeted module privileges"
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setAddRoleModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="create-role-form"
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-slate-800 hover:bg-slate-900 shadow-xs transition-colors"
            >
              Create Role
            </button>
          </>
        }
      >
        <form id="create-role-form" onSubmit={handleCreateRoleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-700 font-semibold mb-1">Role Title</label>
            <input
              type="text"
              required
              placeholder="e.g. Compliance Auditor"
              value={newRoleData.name}
              onChange={(e) => setNewRoleData({ ...newRoleData, name: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-slate-700 font-semibold mb-1">Role Description</label>
            <textarea
              rows={2}
              placeholder="Responsibilities and access scope..."
              value={newRoleData.description}
              onChange={(e) => setNewRoleData({ ...newRoleData, description: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none resize-none"
            />
          </div>

          <div>
            <label className="block text-slate-700 font-semibold mb-2">Assign Initial Modules</label>
            <div className="grid grid-cols-2 gap-2 max-h-44 overflow-y-auto p-2 border border-slate-100 rounded-xl bg-slate-50/50">
              {ALL_MODULES.map((mod, idx) => {
                const checked = newRoleData.permissions.includes(mod);
                return (
                  <label key={idx} className="flex items-center gap-2 text-[11px] text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => {
                        const next = checked
                          ? newRoleData.permissions.filter(p => p !== mod)
                          : [...newRoleData.permissions, mod];
                        setNewRoleData({ ...newRoleData, permissions: next });
                      }}
                      className="rounded text-blue-600"
                    />
                    <span>{mod}</span>
                  </label>
                );
              })}
            </div>
          </div>
        </form>
      </Modal>

      {/* 6. Edit Role Modal */}
      <Modal
        isOpen={editRoleModalOpen}
        onClose={() => setEditRoleModalOpen(false)}
        title="Configure Security Role"
        subtitle={`Modify permissions for role: ${selectedRole?.name}`}
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setEditRoleModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="edit-role-form"
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-xs transition-colors"
            >
              Save Configuration
            </button>
          </>
        }
      >
        <form id="edit-role-form" onSubmit={handleEditRoleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-700 font-semibold mb-1">Role Title</label>
            <input
              type="text"
              required
              value={editRoleData.name}
              onChange={(e) => setEditRoleData({ ...editRoleData, name: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-slate-700 font-semibold mb-1">Description</label>
            <textarea
              rows={2}
              value={editRoleData.description}
              onChange={(e) => setEditRoleData({ ...editRoleData, description: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none resize-none"
            />
          </div>

          <div>
            <label className="block text-slate-700 font-semibold mb-2">Granted Modules</label>
            <div className="grid grid-cols-2 gap-2 max-h-44 overflow-y-auto p-2 border border-slate-100 rounded-xl bg-slate-50/50">
              {ALL_MODULES.map((mod, idx) => {
                const checked = editRoleData.permissions.includes(mod) || editRoleData.permissions.includes('*');
                return (
                  <label key={idx} className="flex items-center gap-2 text-[11px] text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => {
                        const next = checked
                          ? editRoleData.permissions.filter(p => p !== mod && p !== '*')
                          : [...editRoleData.permissions, mod];
                        setEditRoleData({ ...editRoleData, permissions: next });
                      }}
                      className="rounded text-blue-600"
                    />
                    <span>{mod}</span>
                  </label>
                );
              })}
            </div>
          </div>
        </form>
      </Modal>

      {/* 7. Delete Role Modal */}
      <Modal
        isOpen={deleteRoleModalOpen}
        onClose={() => setDeleteRoleModalOpen(false)}
        title="Delete Security Role"
        subtitle="Confirm role removal"
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setDeleteRoleModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleDeleteRoleSubmit}
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 shadow-xs transition-colors"
            >
              Delete Role
            </button>
          </>
        }
      >
        <div className="text-xs text-slate-600 space-y-2">
          <p>
            Are you sure you want to remove role <span className="font-bold text-slate-900">{selectedRole?.name}</span>?
          </p>
          <p className="text-rose-600 font-medium">
            Accounts previously assigned to this role will default to base privileges.
          </p>
        </div>
      </Modal>
    </div>
  );
};

export default UserPermissionManagement;

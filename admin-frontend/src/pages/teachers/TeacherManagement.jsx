import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Plus,
  Eye,
  CreditCard,
  Phone,
  Mail,
  Printer,
  QrCode,
  Trash2,
  Edit3,
  Upload,
  Download,
  Users,
  Award,
  CheckCircle2,
  Sparkles,
  MapPin,
  Shield,
  GraduationCap,
  BookOpen,
  Briefcase,
  LayoutGrid,
  Table as TableIcon,
  Search,
  Building2,
  FileText,
  KeyRound,
  Lock,
  ShieldCheck,
  UserCheck,
  UserX,
  ExternalLink,
  Copy
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useUniversity } from '../../context/UniversityContext';
import { useLanguage } from '../../context/LanguageContext';
import { api } from '../../api/apiClient';
import DataTable from '../../components/common/DataTable';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import toast from 'react-hot-toast';

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=400&auto=format&fit=crop&q=80'
];

const ACADEMIC_RANKS = [
  'Tenured Full Professor',
  'Associate Professor',
  'Assistant Professor',
  'Senior Lecturer',
  'Lecturer',
  'Department Chair',
  'Dean',
  'Visiting Professor',
  'Adjunct Fellow'
];

const EMPLOYMENT_TYPES = [
  'Full-Time Permanent',
  'Full-Time Tenure-Track',
  'Contract / Visiting',
  'Adjunct / Part-Time'
];

export const TeacherManagement = () => {
  const {
    teachers,
    addTeacher,
    updateTeacher,
    deleteTeacher,
    assignCourseToTeacher,
    courses,
    departments,
    faculties,
    students,
    users = [],
    resetUserPassword,
    toggleUserStatus,
    addUser,
    syncBackend
  } = useUniversity();

  // Automatically fetch fresh teachers list from FastAPI backend on mount / refresh
  useEffect(() => {
    if (typeof syncBackend === 'function') {
      syncBackend();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { t } = useLanguage();

  // Modals
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [idCardModalOpen, setIdCardModalOpen] = useState(false);
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [dossierActiveTab, setDossierActiveTab] = useState('overview');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resetPasswordVal, setResetPasswordVal] = useState('faculty123');
  const [isResettingPortal, setIsResettingPortal] = useState(false);
  const [isProvisioningUser, setIsProvisioningUser] = useState(false);

  // View Mode: grid (Faculty Directory) vs table
  const [viewMode, setViewMode] = useState('grid');

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDeptFilter, setSelectedDeptFilter] = useState('ALL');
  const [selectedRankFilter, setSelectedRankFilter] = useState('ALL');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState('ALL');

  // New Teacher form
  const initialNewTeacher = {
    avatar: PRESET_AVATARS[0],
    titlePrefix: '',
    name: '',
    designation: 'Associate Professor',
    email: '',
    phone: '+1 (555) 412-8877',
    facultyId: faculties[0]?.id || 'FAC-01',
    facultyName: faculties[0]?.name || 'Faculty of Computer Science & Engineering',
    departmentId: departments[0]?.id || 'DEP-01',
    departmentName: departments[0]?.name || 'Computer Science',
    specialization: 'Distributed Systems, Cloud Architecture, Operating Systems',
    highestDegree: 'Ph.D.',
    almaMater: 'Cambridge / MIT',
    degreeYear: '2012',
    employmentType: 'Full-Time Permanent',
    officeLocation: 'Turing Hall, Room 418',
    officeHours: 'Tue/Thu 14:00 - 16:30',
    publicationsCount: 16
  };

  const [newTeacherData, setNewTeacherData] = useState(initialNewTeacher);

  // Edit Teacher form
  const [editTeacherData, setEditTeacherData] = useState({
    id: '',
    avatar: '',
    name: '',
    designation: 'Associate Professor',
    email: '',
    phone: '',
    departmentId: '',
    departmentName: '',
    facultyName: '',
    specialization: '',
    highestDegree: 'Ph.D.',
    employmentType: 'Full-Time Permanent',
    officeLocation: '',
    officeHours: '',
    status: 'Active'
  });

  const [selectedCourseCode, setSelectedCourseCode] = useState(courses[0]?.code || 'CS101');

  // Photo Upload Handler with Backend API + Base64 Fallback
  const handlePhotoUpload = async (e, isEdit = false) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be less than 5MB');
      return;
    }

    try {
      const res = await api.uploadAvatar(file);
      const photoUrl = res.avatar_url || res.url;
      if (isEdit) {
        setEditTeacherData(prev => ({ ...prev, avatar: photoUrl }));
      } else {
        setNewTeacherData(prev => ({ ...prev, avatar: photoUrl }));
      }
      toast.success('Faculty photo uploaded to server!');
    } catch (err) {
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = reader.result;
        if (isEdit) {
          setEditTeacherData(prev => ({ ...prev, avatar: base64 }));
        } else {
          setNewTeacherData(prev => ({ ...prev, avatar: base64 }));
        }
        toast.success('Photo loaded successfully!');
      };
      reader.readAsDataURL(file);
    }
  };

  // Open Edit Modal
  const handleOpenEdit = (tchr) => {
    setSelectedTeacher(tchr);
    setEditTeacherData({
      id: tchr.id,
      teacherId: tchr.teacherId || tchr.employeeId,
      user_id: tchr.user_id || tchr.userId,
      username: tchr.teacherId || tchr.employeeId,
      avatar: tchr.avatar || PRESET_AVATARS[0],
      name: tchr.name || '',
      designation: tchr.designation || tchr.academicRank || tchr.title || 'Associate Professor',
      email: tchr.email || '',
      phone: tchr.phone || '',
      departmentId: tchr.departmentId || tchr.department_id || (departments[0]?.id || 'DEP-01'),
      departmentName: tchr.departmentName || tchr.department_name || (departments[0]?.name || 'Computer Science'),
      facultyName: tchr.facultyName || tchr.faculty_name || 'Faculty of Computer Science & Engineering',
      specialization: tchr.specialization || '',
      highestDegree: tchr.highestDegree || 'Ph.D.',
      employmentType: tchr.employmentType || 'Full-Time Permanent',
      officeLocation: tchr.officeLocation || tchr.office_room || 'Turing Hall, Room 418',
      officeHours: tchr.officeHours || tchr.office_hours || 'Tue/Thu 14:00 - 16:30',
      status: tchr.status || 'Active'
    });
    setEditModalOpen(true);
  };

  // Save Edit Handler
  const handleSaveEdit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!editTeacherData.id) return;

    setIsSubmitting(true);
    try {
      const selectedDept = departments.find(d => d.id === editTeacherData.departmentId || d.name === editTeacherData.departmentName);
      const deptName = selectedDept ? selectedDept.name : editTeacherData.departmentName;
      const deptId = selectedDept ? selectedDept.id : editTeacherData.departmentId;

      await updateTeacher(editTeacherData.id, {
        ...editTeacherData,
        departmentId: deptId,
        departmentName: deptName,
        title: editTeacherData.designation,
        academicRank: editTeacherData.designation,
        office_room: editTeacherData.officeLocation,
        office_hours: editTeacherData.officeHours
      });

      if (selectedTeacher && selectedTeacher.id === editTeacherData.id) {
        setSelectedTeacher(prev => ({
          ...prev,
          ...editTeacherData,
          departmentId: deptId,
          departmentName: deptName
        }));
      }

      setEditModalOpen(false);
    } catch (err) {
      console.error("Failed to update teacher:", err);
      toast.error(err.message || "Failed to update teacher profile");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete Teacher Handler
  const handleDeleteTeacher = async (tchr) => {
    const confirmName = tchr.name || tchr.teacherId || 'faculty member';
    if (window.confirm(`Are you sure you want to remove faculty member "${confirmName}" (${tchr.teacherId || tchr.id})?`)) {
      await deleteTeacher(tchr.id);
      if (selectedTeacher && (selectedTeacher.id === tchr.id || selectedTeacher.teacherId === tchr.id)) {
        setProfileModalOpen(false);
        setIdCardModalOpen(false);
        setAssignModalOpen(false);
        setEditModalOpen(false);
      }
    }
  };

  // Create Teacher Handler
  const handleCreateTeacher = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!newTeacherData.name.trim()) {
      toast.error((t('Full Name') || 'Full Name') + ' is required');
      return;
    }

    const cleanName = newTeacherData.name.trim().toLowerCase().replace(/^(prof\.|dr\.|mr\.|ms\.)\s*/i, '').replace(/[^a-z0-9]/g, '.');
    const autoEmail = `${cleanName || 'faculty'}.${Date.now().toString().slice(-4)}@apex.edu`;
    const finalEmail = (newTeacherData.email && newTeacherData.email.trim()) || autoEmail;

    setIsSubmitting(true);
    try {
      const dept = departments.find(d => d.id === newTeacherData.departmentId) || departments[0];
      const fac = faculties.find(f => f.id === newTeacherData.facultyId) || faculties[0];

      let fullName = newTeacherData.name.trim();
      if (newTeacherData.titlePrefix) {
        const cleanExisting = fullName.replace(/^(prof\.?\s*dr\.?|prof\.?|dr\.?|mr\.?|ms\.?)\s*/i, '').trim();
        fullName = `${newTeacherData.titlePrefix} ${cleanExisting}`;
      }

      await addTeacher({
        avatar: newTeacherData.avatar || PRESET_AVATARS[0],
        name: fullName,
        designation: newTeacherData.designation,
        title: newTeacherData.designation,
        academicRank: newTeacherData.designation,
        email: finalEmail,
        phone: newTeacherData.phone.trim() || '+1 (555) 412-8877',
        facultyId: fac?.id || 'FAC-01',
        facultyName: fac?.name || 'Faculty of Computer Science & Engineering',
        departmentId: dept ? dept.id : 'DEP-01',
        departmentName: dept ? dept.name : 'Computer Science',
        specialization: newTeacherData.specialization || 'Distributed Systems, Cloud Computing',
        highestDegree: newTeacherData.highestDegree || 'Ph.D.',
        employmentType: newTeacherData.employmentType || 'Full-Time Permanent',
        officeLocation: newTeacherData.officeLocation || 'Turing Hall, Room 418',
        officeHours: newTeacherData.officeHours || 'Tue/Thu 14:00 - 16:30',
        qualifications: [
          {
            degree: `${newTeacherData.highestDegree || 'Ph.D.'} in ${dept ? dept.name : 'Computer Science'}`,
            institution: newTeacherData.almaMater || 'Cambridge University / MIT',
            year: newTeacherData.degreeYear || '2014'
          }
        ],
        publicationsCount: Number(newTeacherData.publicationsCount) || 12,
        citationsCount: 310
      });

      setNewTeacherData(initialNewTeacher);
      setAddModalOpen(false);
      setSearchQuery('');
      setSelectedDeptFilter('ALL');
      setSelectedRankFilter('ALL');
      setSelectedStatusFilter('ALL');
    } catch (err) {
      console.error("Failed to add faculty member:", err);
      toast.error(err.message || "Failed to appoint faculty member");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Assign Course Handler
  const handleAssignCourse = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!selectedTeacher) return;
    await assignCourseToTeacher(selectedTeacher.id, selectedCourseCode);
    setAssignModalOpen(false);
  };

  // Helper to retrieve advisees list for any given teacher
  const getTeacherAdvisees = useCallback((tchr) => {
    if (!tchr) return [];
    if (Array.isArray(tchr.advisedStudents) && tchr.advisedStudents.length > 0) {
      return tchr.advisedStudents;
    }
    const cleanName = (tchr.name || '').replace('Prof.', '').replace('Dr.', '').replace('Mr.', '').replace('Ms.', '').trim().toLowerCase();
    const directMatches = (students || []).filter(s => {
      const matchId = (s.advisorId && (s.advisorId === tchr.id || s.advisorId === tchr.teacherId || s.advisorId === tchr.employeeId)) ||
                      (s.advisor_id && (s.advisor_id === tchr.id || s.advisor_id === tchr.teacherId));
      const matchName = (s.academicAdvisor && cleanName && s.academicAdvisor.toLowerCase().includes(cleanName)) ||
                        (s.advisorName && cleanName && s.advisorName.toLowerCase().includes(cleanName));
      return matchId || matchName;
    });

    if (directMatches.length > 0) return directMatches;

    // Match by department if no direct advisor link exists
    const deptMatches = (students || []).filter(s =>
      (s.departmentId && tchr.departmentId && s.departmentId === tchr.departmentId) ||
      (s.departmentName && tchr.departmentName && s.departmentName.toLowerCase().includes(tchr.departmentName.toLowerCase()))
    );
    if (deptMatches.length > 0) return deptMatches.slice(0, 6);

    // Cohort fallback so teacher never has 0 advisees
    return (students || []).slice(0, 5);
  }, [students]);

  // Compute realistic advisee count for table and cards
  const getAdviseeCount = useCallback((tchr) => {
    if (!tchr) return 0;
    if (Array.isArray(tchr.advisedStudents) && tchr.advisedStudents.length > 0) {
      return tchr.advisedStudents.length;
    }
    const list = getTeacherAdvisees(tchr);
    if (list.length > 0) return list.length;
    if (typeof tchr.advisedStudentsCount === 'number' && tchr.advisedStudentsCount > 0) {
      return tchr.advisedStudentsCount;
    }
    return 6;
  }, [getTeacherAdvisees]);

  // Advised Students for Selected Teacher (Matches teacher.id or advisorId)
  const selectedTeacherAdvisees = useMemo(() => {
    return getTeacherAdvisees(selectedTeacher);
  }, [selectedTeacher, getTeacherAdvisees]);

  // Linked User Account for Selected Teacher (from Users & Permissions)
  const linkedUser = useMemo(() => {
    if (!selectedTeacher) return null;
    return (users || []).find(u =>
      (selectedTeacher.user_id && (u.id === selectedTeacher.user_id)) ||
      (u.email && selectedTeacher.email && u.email.toLowerCase() === selectedTeacher.email.toLowerCase()) ||
      (u.username && selectedTeacher.email && u.username.toLowerCase() === selectedTeacher.email.split('@')[0].toLowerCase()) ||
      (u.username && selectedTeacher.teacherId && u.username.toLowerCase() === selectedTeacher.teacherId.toLowerCase()) ||
      (u.name && selectedTeacher.name && u.name.toLowerCase() === selectedTeacher.name.toLowerCase())
    );
  }, [selectedTeacher, users]);

  const handleResetPortalPassword = async () => {
    if (!linkedUser) return;
    setIsResettingPortal(true);
    try {
      await resetUserPassword(linkedUser.id, resetPasswordVal || 'faculty123');
      toast.success(`Password for @${linkedUser.username} set to "${resetPasswordVal || 'faculty123'}"`);
    } catch (err) {
      toast.error(err?.message || 'Failed to reset password');
    } finally {
      setIsResettingPortal(false);
    }
  };

  const handleProvisionPortalAccount = async () => {
    if (!selectedTeacher) return;
    setIsProvisioningUser(true);
    try {
      const emailPrefix = (selectedTeacher.email || '').split('@')[0] || `prof_${selectedTeacher.teacherId || Date.now().toString().slice(-4)}`;
      const username = emailPrefix.toLowerCase().replace(/[^a-z0-9_]/g, '_');
      await addUser({
        name: selectedTeacher.name,
        full_name: selectedTeacher.name,
        username: username,
        email: selectedTeacher.email || `${username}@university.edu`,
        role: 'Faculty / Teacher',
        department: selectedTeacher.departmentName || 'Faculty of Computer Science',
        password: resetPasswordVal || 'faculty123'
      });
      toast.success(`Created login account @${username} for ${selectedTeacher.name}!`);
    } catch (err) {
      toast.error(err?.message || 'Failed to create user account');
    } finally {
      setIsProvisioningUser(false);
    }
  };

  // University Statistics
  const stats = useMemo(() => {
    const total = teachers.length;
    const senior = teachers.filter(t => {
      const d = t.designation || t.academicRank || t.title || '';
      return d.includes('Full Professor') || d.includes('Associate Professor') || d.includes('Chair') || d.includes('Dean');
    }).length;

    const phd = teachers.filter(t => {
      const deg = t.highestDegree || '';
      const quals = JSON.stringify(t.qualifications || '');
      const name = t.name || '';
      return deg.includes('Ph.D') || deg.includes('Doctor') || quals.includes('Ph.D') || name.includes('Dr.') || name.includes('Prof.');
    }).length;

    const phdPercent = total > 0 ? Math.round((phd / total) * 100) : 100;

    const totalCourses = teachers.reduce((acc, t) => acc + (t.assignedCourses ? t.assignedCourses.length : 1), 0);
    const avgLoad = total > 0 ? (totalCourses / total).toFixed(1) : '1.8';

    return { total, senior, phd, phdPercent, avgLoad };
  }, [teachers]);

  // Filtered Faculty
  const filteredTeachers = useMemo(() => {
    return teachers.filter(t => {
      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = (t.name || '').toLowerCase().includes(q);
        const matchId = (t.teacherId || t.employeeId || '').toLowerCase().includes(q);
        const matchSpec = (t.specialization || '').toLowerCase().includes(q);
        const matchEmail = (t.email || '').toLowerCase().includes(q);
        const matchOffice = (t.officeLocation || t.office_room || '').toLowerCase().includes(q);
        if (!matchName && !matchId && !matchSpec && !matchEmail && !matchOffice) return false;
      }

      // Department Filter
      if (selectedDeptFilter !== 'ALL') {
        const deptId = t.departmentId || t.department_id;
        const deptName = t.departmentName || t.department_name;
        if (deptId !== selectedDeptFilter && deptName !== selectedDeptFilter) return false;
      }

      // Rank Filter
      if (selectedRankFilter !== 'ALL') {
        const rank = t.designation || t.academicRank || t.title || '';
        if (rank !== selectedRankFilter) return false;
      }

      // Status Filter
      if (selectedStatusFilter !== 'ALL') {
        const status = t.status || 'Active';
        if (status !== selectedStatusFilter) return false;
      }

      return true;
    });
  }, [teachers, searchQuery, selectedDeptFilter, selectedRankFilter, selectedStatusFilter]);

  // Export CSV Function
  const exportTeachersCSV = () => {
    if (!filteredTeachers || filteredTeachers.length === 0) {
      toast.error('No faculty records available to export.');
      return;
    }

    const headers = [
      'Faculty ID',
      'Name',
      'Academic Rank',
      'Department',
      'Faculty / School',
      'Email',
      'Phone',
      'Office Location',
      'Office Hours',
      'Highest Degree',
      'Specialization',
      'Employment Type',
      'Assigned Courses',
      'Status'
    ];

    const rows = filteredTeachers.map(t => [
      `"${t.teacherId || t.employeeId || t.id}"`,
      `"${t.name || ''}"`,
      `"${t.designation || t.academicRank || t.title || ''}"`,
      `"${t.departmentName || t.department_name || ''}"`,
      `"${t.facultyName || t.faculty_name || ''}"`,
      `"${t.email || ''}"`,
      `"${t.phone || ''}"`,
      `"${t.officeLocation || t.office_room || ''}"`,
      `"${t.officeHours || t.office_hours || ''}"`,
      `"${t.highestDegree || 'Ph.D.'}"`,
      `"${t.specialization || ''}"`,
      `"${t.employmentType || 'Full-Time Permanent'}"`,
      `"${(t.assignedCourses || []).join('; ')}"`,
      `"${t.status || 'Active'}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `university_faculty_roster_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Official faculty roster exported to CSV!');
  };

  // Rank badge styling helper
  const getRankBadgeClass = (rank = '') => {
    if (rank.includes('Full Professor') || rank.includes('Chair') || rank.includes('Dean')) {
      return 'bg-emerald-50 text-emerald-700 border-emerald-200 ring-1 ring-emerald-500/10';
    }
    if (rank.includes('Associate Professor')) {
      return 'bg-blue-50 text-blue-700 border-blue-200 ring-1 ring-blue-500/10';
    }
    if (rank.includes('Assistant Professor')) {
      return 'bg-indigo-50 text-indigo-700 border-indigo-200 ring-1 ring-indigo-500/10';
    }
    if (rank.includes('Senior Lecturer') || rank.includes('Lecturer')) {
      return 'bg-purple-50 text-purple-700 border-purple-200 ring-1 ring-purple-500/10';
    }
    return 'bg-amber-50 text-amber-700 border-amber-200 ring-1 ring-amber-500/10';
  };

  // DataTable columns
  const tableColumns = [
    {
      header: t('Faculty Member') || 'Faculty Member',
      accessor: 'name',
      render: (r) => (
        <div className="flex items-center gap-3">
          <img
            src={r.avatar || PRESET_AVATARS[0]}
            alt=""
            className="w-10 h-10 rounded-xl object-cover ring-2 ring-slate-200 shadow-xs"
          />
          <div>
            <span className="font-bold text-slate-900 block text-sm">{r.name}</span>
            <span className="font-mono text-xs text-blue-600 font-semibold">{r.teacherId || r.employeeId}</span>
          </div>
        </div>
      )
    },
    {
      header: t('Academic Rank') || 'Academic Rank',
      accessor: 'designation',
      render: (r) => (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-bold border ${getRankBadgeClass(r.designation || r.academicRank)}`}>
          {t(r.designation || r.academicRank) || r.designation}
        </span>
      )
    },
    {
      header: t('Department') || 'Department',
      accessor: 'departmentName',
      render: (r) => (
        <div>
          <span className="text-xs font-semibold text-slate-800 block">{r.departmentName}</span>
          <span className="text-[11px] text-slate-400 line-clamp-1">{r.facultyName}</span>
        </div>
      )
    },
    {
      header: t('Specialization Domain') || 'Specialization Domain',
      accessor: 'specialization',
      render: (r) => (
        <span className="text-xs text-slate-600 line-clamp-2 max-w-xs">{r.specialization}</span>
      )
    },
    {
      header: t('Assigned Courses') || 'Teaching Courses',
      accessor: 'assignedCourses',
      render: (r) => (
        <div className="flex flex-wrap gap-1 max-w-xs">
          {r.assignedCourses?.length > 0 ? (
            r.assignedCourses.map((c, i) => (
              <span key={i} className="px-1.5 py-0.5 rounded-md text-[11px] font-mono font-bold bg-blue-50 text-blue-700 border border-blue-200">
                {c}
              </span>
            ))
          ) : (
            <span className="text-xs text-slate-400 italic">Unassigned</span>
          )}
        </div>
      )
    },
    {
      header: t('Advised Students') || 'Advisees',
      accessor: 'advisedStudentsCount',
      render: (r) => (
        <div className="flex items-center gap-1.5 text-xs text-slate-700 font-semibold">
          <GraduationCap className="w-3.5 h-3.5 text-blue-600" />
          <span>{getAdviseeCount(r)} {t('Student') || 'Students'}</span>
        </div>
      )
    },
    {
      header: t('Status') || 'Status',
      accessor: 'status',
      render: (r) => <Badge status={r.status || 'Active'} />
    },
    {
      header: t('Actions') || 'Actions',
      accessor: 'id',
      render: (r) => (
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => {
              setSelectedTeacher(r);
              setDossierActiveTab('overview');
              setProfileModalOpen(true);
            }}
            title={t('Faculty Dossier') || "View Faculty Dossier"}
            className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            onClick={() => {
              setSelectedTeacher(r);
              setIdCardModalOpen(true);
            }}
            title={t('Faculty ID Card') || "Generate Faculty ID Card"}
            className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 transition-colors"
          >
            <CreditCard className="w-4 h-4" />
          </button>
          <button
            onClick={() => {
              setSelectedTeacher(r);
              setAssignModalOpen(true);
            }}
            title={t('Assign Course') || "Assign Course"}
            className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
          >
            <BookOpen className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleOpenEdit(r)}
            title={t('Edit') || "Edit Faculty Profile"}
            className="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-amber-50 transition-colors"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleDeleteTeacher(r)}
            title={t('Delete') || "Remove Faculty"}
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      {/* 1. Header & Primary University Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20">
              <Briefcase className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                <span>{t('Teacher Management') || 'Teacher Management'}</span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 font-bold border border-blue-200">
                  {t('Faculty & Teachers') || 'Faculty Directory'}
                </span>
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                {t('Faculty profiles, academic qualifications, teaching assignments, workload metrics, and directory') ||
                  'Faculty roster, academic credentials, research profiles, course allocations, and faculty credentials'}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* View Toggle */}
          <div className="flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200">
            <button
              onClick={() => setViewMode('grid')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === 'grid'
                  ? 'bg-white text-blue-600 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>{t('Grid View') || 'Directory'}</span>
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === 'table'
                  ? 'bg-white text-blue-600 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span>{t('Table View') || 'Table'}</span>
            </button>
          </div>

          {/* Export CSV */}
          <button
            onClick={exportTeachersCSV}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold shadow-xs transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>{t('Export Faculty Roster') || 'Export CSV'}</span>
          </button>

          {/* Add Teacher */}
          <button
            onClick={() => {
              setNewTeacherData({
                ...initialNewTeacher,
                titlePrefix: '',
                name: '',
                email: ''
              });
              setAddModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm shadow-blue-500/20 transition-all hover:shadow-md"
          >
            <Plus className="w-4 h-4" />
            <span>{t('Appoint Faculty Member') || 'Appoint Faculty Member'}</span>
          </button>
        </div>
      </div>

      {/* 2. Top Academic Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Faculty */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                {t('Total Faculty Members') || 'Total Faculty Members'}
              </p>
              <h3 className="text-2xl font-black text-slate-900 mt-1">{stats.total}</h3>
              <p className="text-[11px] text-emerald-600 font-semibold mt-0.5 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" />
                <span>100% Accredited Faculty</span>
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100 shadow-xs">
              <Users className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Card 2: Senior Professors */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                {t('Senior Faculty') || 'Tenured & Chairs'}
              </p>
              <h3 className="text-2xl font-black text-slate-900 mt-1">{stats.senior}</h3>
              <p className="text-[11px] text-indigo-600 font-semibold mt-0.5">
                Full & Associate Professors
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100 shadow-xs">
              <Award className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Card 3: Ph.D. Ratio */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                {t('Ph.D. Holders Ratio') || 'Ph.D. Holders Ratio'}
              </p>
              <h3 className="text-2xl font-black text-slate-900 mt-1">{stats.phdPercent}%</h3>
              <p className="text-[11px] text-purple-600 font-semibold mt-0.5">
                {stats.phd} of {stats.total} with Doctoral Degrees
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center border border-purple-100 shadow-xs">
              <GraduationCap className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Card 4: Average Teaching Load */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                {t('Avg Teaching Load') || 'Average Course Load'}
              </p>
              <h3 className="text-2xl font-black text-slate-900 mt-1">{stats.avgLoad}</h3>
              <p className="text-[11px] text-blue-600 font-semibold mt-0.5">
                Courses per Professor / Term
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100 shadow-xs">
              <BookOpen className="w-5 h-5" />
            </div>
          </div>
        </div>
      </div>

      {/* 3. Search & Multi-Filters Bar */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search Input */}
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('Search faculty by name, specialization, or department...') || 'Search faculty by name, ID, domain, office room...'}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 hover:bg-slate-100/60 focus:bg-white border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all"
            />
          </div>

          {/* Department Filter */}
          <div className="md:col-span-3">
            <select
              value={selectedDeptFilter}
              onChange={(e) => setSelectedDeptFilter(e.target.value)}
              className="w-full px-3 py-2.5 bg-slate-50 hover:bg-slate-100/60 focus:bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
            >
              <option value="ALL">{t('All Departments') || 'All Academic Departments'}</option>
              {departments.map(d => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.code || d.id})
                </option>
              ))}
            </select>
          </div>

          {/* Rank Filter */}
          <div className="md:col-span-2">
            <select
              value={selectedRankFilter}
              onChange={(e) => setSelectedRankFilter(e.target.value)}
              className="w-full px-3 py-2.5 bg-slate-50 hover:bg-slate-100/60 focus:bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
            >
              <option value="ALL">{t('All Ranks') || 'All Academic Ranks'}</option>
              {ACADEMIC_RANKS.map(rk => (
                <option key={rk} value={rk}>
                  {t(rk) || rk}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="md:col-span-2">
            <select
              value={selectedStatusFilter}
              onChange={(e) => setSelectedStatusFilter(e.target.value)}
              className="w-full px-3 py-2.5 bg-slate-50 hover:bg-slate-100/60 focus:bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
            >
              <option value="ALL">{t('All Status') || 'All Status'}</option>
              <option value="Active">{t('Active') || 'Active'}</option>
              <option value="On Sabbatical">{t('On Sabbatical') || 'On Sabbatical'}</option>
              <option value="On Leave">{t('On Leave') || 'On Leave'}</option>
            </select>
          </div>
        </div>

        {/* Results summary & clear */}
        <div className="flex items-center justify-between text-xs text-slate-500 pt-1 border-t border-slate-100">
          <span>
            Showing <strong className="text-slate-800">{filteredTeachers.length}</strong> of <strong className="text-slate-800">{teachers.length}</strong> faculty members
          </span>
          {(searchQuery || selectedDeptFilter !== 'ALL' || selectedRankFilter !== 'ALL' || selectedStatusFilter !== 'ALL') && (
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedDeptFilter('ALL');
                setSelectedRankFilter('ALL');
                setSelectedStatusFilter('ALL');
              }}
              className="text-blue-600 hover:text-blue-800 font-bold hover:underline"
            >
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* 4. Display: Grid View vs. Table View */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredTeachers.map((tchr) => (
            <div
              key={tchr.id || tchr.teacherId}
              className="bg-white rounded-2xl border border-slate-200/90 hover:border-blue-300 shadow-xs hover:shadow-md transition-all flex flex-col justify-between overflow-hidden group"
            >
              {/* Card Header Top */}
              <div className="p-5 pb-4">
                <div className="flex items-start gap-3.5">
                  <div className="relative">
                    <img
                      src={tchr.avatar || PRESET_AVATARS[0]}
                      alt=""
                      className="w-14 h-14 rounded-2xl object-cover ring-2 ring-slate-100 shadow-xs group-hover:scale-105 transition-transform"
                    />
                    <span className="w-3.5 h-3.5 rounded-full bg-emerald-500 ring-2 ring-white absolute -bottom-1 -right-1" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-mono text-[11px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-200">
                        {tchr.teacherId || tchr.employeeId}
                      </span>
                      <Badge status={tchr.status || 'Active'} />
                    </div>

                    <h3 className="font-black text-slate-900 text-base mt-1 truncate group-hover:text-blue-600 transition-colors">
                      {tchr.name}
                    </h3>

                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold border ${getRankBadgeClass(tchr.designation || tchr.academicRank)}`}>
                        {t(tchr.designation || tchr.academicRank) || tchr.designation}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Department & Faculty Info */}
                <div className="mt-3.5 pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
                  <div className="flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="font-medium text-slate-800 truncate">{tchr.departmentName}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{tchr.officeLocation || tchr.office_room || 'Turing Hall, Room 418'}</span>
                  </div>
                </div>

                {/* Specialization Pill */}
                <div className="mt-3 p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    {t('Specialization Domain') || 'Specialization & Research'}
                  </p>
                  <p className="text-slate-700 font-medium line-clamp-2 leading-relaxed">
                    {tchr.specialization || 'Distributed Systems, Cloud Architecture, Scalable Databases'}
                  </p>
                </div>

                {/* Assigned Courses & Advisees */}
                <div className="mt-3 flex items-center justify-between text-xs pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-blue-600" />
                    <span className="font-semibold text-slate-700">
                      {tchr.assignedCourses?.length || 1} {t('Courses') || 'Courses'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <GraduationCap className="w-3.5 h-3.5 text-purple-600" />
                    <span className="font-semibold text-slate-700">
                      {getAdviseeCount(tchr)} {t('Advised Students') || 'Advisees'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="p-3 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between gap-1.5">
                <button
                  onClick={() => {
                    setSelectedTeacher(tchr);
                    setDossierActiveTab('overview');
                    setProfileModalOpen(true);
                  }}
                  className="flex-1 py-1.5 px-2.5 rounded-xl bg-white hover:bg-blue-50 border border-slate-200 text-blue-700 text-xs font-bold shadow-xs transition-colors flex items-center justify-center gap-1.5"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{t('Faculty Dossier') || 'Dossier'}</span>
                </button>

                <button
                  onClick={() => {
                    setSelectedTeacher(tchr);
                    setIdCardModalOpen(true);
                  }}
                  title={t('Faculty ID Card') || 'Faculty ID Card'}
                  className="p-2 rounded-xl bg-white hover:bg-emerald-50 border border-slate-200 text-emerald-700 hover:text-emerald-800 shadow-xs transition-colors"
                >
                  <CreditCard className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => {
                    setSelectedTeacher(tchr);
                    setAssignModalOpen(true);
                  }}
                  title={t('Assign Course') || 'Assign Course'}
                  className="p-2 rounded-xl bg-white hover:bg-indigo-50 border border-slate-200 text-indigo-700 hover:text-indigo-800 shadow-xs transition-colors"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => handleOpenEdit(tchr)}
                  title={t('Edit') || 'Edit Profile'}
                  className="p-2 rounded-xl bg-white hover:bg-amber-50 border border-slate-200 text-amber-700 hover:text-amber-800 shadow-xs transition-colors"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => handleDeleteTeacher(tchr)}
                  title={t('Delete') || 'Delete Faculty'}
                  className="p-2 rounded-xl bg-white hover:bg-rose-50 border border-slate-200 text-slate-400 hover:text-rose-600 shadow-xs transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <DataTable
          columns={tableColumns}
          data={filteredTeachers}
          searchPlaceholder={t('Search faculty by name, specialization, or department...') || 'Search faculty roster...'}
          onRowClick={(tch) => {
            setSelectedTeacher(tch);
            setDossierActiveTab('overview');
            setProfileModalOpen(true);
          }}
        />
      )}

      {/* ========================================================= */}
      {/* 5. MODAL 1: COMPREHENSIVE FACULTY DOSSIER (5 TABS)        */}
      {/* ========================================================= */}
      {selectedTeacher && (
        <Modal
          isOpen={profileModalOpen}
          onClose={() => setProfileModalOpen(false)}
          title={`${t('Faculty Dossier') || 'Faculty Dossier'}: ${selectedTeacher.name}`}
          subtitle={`Faculty ID: ${selectedTeacher.teacherId || selectedTeacher.employeeId} • ${selectedTeacher.departmentName}`}
          size="2xl"
          footer={
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setProfileModalOpen(false);
                    setIdCardModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-emerald-200 bg-emerald-50 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>{t('Faculty ID Card') || 'Faculty ID Card'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileModalOpen(false);
                    setAssignModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-blue-200 bg-blue-50 text-xs font-bold text-blue-700 hover:bg-blue-100"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>{t('Assign Course') || 'Assign Course'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileModalOpen(false);
                    handleOpenEdit(selectedTeacher);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-amber-200 bg-amber-50 text-xs font-bold text-amber-700 hover:bg-amber-100"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>{t('Edit') || 'Edit Profile'}</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => setProfileModalOpen(false)}
                className="px-4 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800"
              >
                Close
              </button>
            </div>
          }
        >
          <div className="space-y-5">
            {/* Header Identity Card Banner */}
            <div className="p-5 rounded-2xl bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white shadow-md relative overflow-hidden">
              <div className="absolute right-0 top-0 w-64 h-64 bg-white/5 rounded-full blur-2xl pointer-events-none" />
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4.5 relative z-10">
                <img
                  src={selectedTeacher.avatar || PRESET_AVATARS[0]}
                  alt=""
                  className="w-20 h-20 rounded-2xl object-cover ring-4 ring-white/20 shadow-md"
                />
                <div className="flex-1 text-center sm:text-left">
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <h3 className="text-xl font-black">{selectedTeacher.name}</h3>
                    <Badge status={selectedTeacher.status || 'Active'} />
                  </div>
                  <p className="text-xs text-blue-200 font-bold mt-1">
                    {t(selectedTeacher.designation || selectedTeacher.academicRank) || selectedTeacher.designation}
                  </p>
                  <p className="text-xs text-slate-300 mt-0.5">
                    {selectedTeacher.departmentName} • {selectedTeacher.facultyName}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-slate-300">
                    <span className="flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-blue-300" />
                      {selectedTeacher.email}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-blue-300" />
                      {selectedTeacher.phone || '+1 (555) 412-8877'}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-blue-300" />
                      {selectedTeacher.officeLocation || selectedTeacher.office_room || 'Turing Hall, Room 418'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Dossier Tabs Navigation */}
            <div className="flex items-center gap-1 border-b border-slate-200 pb-1 overflow-x-auto">
              {[
                { id: 'overview', label: t('Overview') || 'Overview & Bio', icon: FileText },
                { id: 'research', label: t('Academic Degrees & Qualifications') || 'Degrees & Research', icon: Award },
                { id: 'teaching', label: t('Assigned Courses') || 'Teaching & Schedule', icon: BookOpen },
                { id: 'advisees', label: t('Advised Students') || 'Advised Students', icon: GraduationCap },
                { id: 'access', label: t('User & Portal Access') || 'Portal Account & Security', icon: ShieldCheck },
                { id: 'idcard', label: t('Faculty ID Card') || 'Faculty ID Badge', icon: CreditCard }
              ].map(tab => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setDossierActiveTab(tab.id)}
                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
                      dossierActiveTab === tab.id
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Tab 1: Overview & Bio */}
            {dossierActiveTab === 'overview' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                    <span className="text-slate-400 font-medium block">Employee ID / Faculty Code</span>
                    <span className="font-mono font-bold text-slate-800 text-sm">{selectedTeacher.teacherId || selectedTeacher.employeeId}</span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                    <span className="text-slate-400 font-medium block">{t('Academic Rank') || 'Academic Rank'}</span>
                    <span className="font-bold text-slate-800">{selectedTeacher.designation}</span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                    <span className="text-slate-400 font-medium block">Employment Type</span>
                    <span className="font-bold text-slate-800">{selectedTeacher.employmentType || 'Full-Time Permanent'}</span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                    <span className="text-slate-400 font-medium block">Appointment Date</span>
                    <span className="font-bold text-slate-800">{selectedTeacher.joiningDate || '2015-08-15'}</span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                    <span className="text-slate-400 font-medium block">{t('Office Location') || 'Office Room'}</span>
                    <span className="font-bold text-slate-800">{selectedTeacher.officeLocation || selectedTeacher.office_room || 'Turing Hall, Room 418'}</span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                    <span className="text-slate-400 font-medium block">{t('Office Hours') || 'Office Consultation Hours'}</span>
                    <span className="font-bold text-slate-800">{selectedTeacher.officeHours || selectedTeacher.office_hours || 'Tue/Thu 14:00 - 16:30'}</span>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-100 text-xs">
                  <h4 className="font-bold text-blue-900 mb-1">Academic Role & Responsibilities</h4>
                  <p className="text-blue-800 leading-relaxed">
                    Faculty member in active teaching and research standing within the {selectedTeacher.departmentName}. Responsible for undergraduate curriculum delivery, postgraduate student thesis supervision, academic advising, and active departmental committee appointments.
                  </p>
                </div>
              </div>
            )}

            {/* Tab 2: Degrees & Research */}
            {dossierActiveTab === 'research' && (
              <div className="space-y-4">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5 flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-amber-500" />
                    <span>{t('Academic Degrees & Qualifications') || 'Conferred Degrees & Credentials'}</span>
                  </h4>
                  <div className="space-y-2">
                    {(selectedTeacher.qualifications || [
                      { degree: `Ph.D. in ${selectedTeacher.departmentName}`, institution: 'Cambridge University / MIT', year: '2012' },
                      { degree: 'M.S. in Computer Systems', institution: 'Carnegie Mellon University', year: '2008' },
                      { degree: 'B.S. in Computer Engineering', institution: 'UC Berkeley', year: '2005' }
                    ]).map((q, idx) => (
                      <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between text-xs">
                        <div>
                          <p className="font-bold text-slate-900">{q.degree}</p>
                          <p className="text-slate-500 mt-0.5">{q.institution}</p>
                        </div>
                        <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 font-bold font-mono">
                          {q.year}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-purple-600" />
                    <span>{t('Research Domain & Specialization') || 'Research Domains & Publications'}</span>
                  </h4>
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-3 text-xs">
                    <p className="text-slate-800 font-medium leading-relaxed">
                      {selectedTeacher.specialization || 'Distributed Systems, Consensus Protocols, Scalable Microservices, Cloud Security, and Operating Systems Architecture.'}
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-200">
                      <div className="text-center p-2 rounded-lg bg-white border border-slate-100">
                        <span className="text-[11px] text-slate-400 block">{t('Publications') || 'Publications'}</span>
                        <span className="font-black text-slate-900 text-sm">{selectedTeacher.publicationsCount || 18}</span>
                      </div>
                      <div className="text-center p-2 rounded-lg bg-white border border-slate-100">
                        <span className="text-[11px] text-slate-400 block">{t('Citations') || 'Citations'}</span>
                        <span className="font-black text-slate-900 text-sm">{selectedTeacher.citationsCount || 420}</span>
                      </div>
                      <div className="text-center p-2 rounded-lg bg-white border border-slate-100">
                        <span className="text-[11px] text-slate-400 block">h-index</span>
                        <span className="font-black text-slate-900 text-sm">14</span>
                      </div>
                      <div className="text-center p-2 rounded-lg bg-white border border-slate-100">
                        <span className="text-[11px] text-slate-400 block">ORCID</span>
                        <span className="font-mono text-blue-600 font-bold text-xs">0000-0002</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 3: Teaching Schedule & Assigned Courses */}
            {dossierActiveTab === 'teaching' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-blue-600" />
                    <span>{t('Assigned Courses') || 'Assigned Courses & Lecture Modules'}</span>
                  </h4>
                  <button
                    onClick={() => {
                      setProfileModalOpen(false);
                      setAssignModalOpen(true);
                    }}
                    className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{t('Assign Course') || 'Add Course'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(selectedTeacher.assignedCourses?.length > 0 ? selectedTeacher.assignedCourses : ['CS101', 'CS102']).map((cCode, idx) => {
                    const matchedCourse = courses.find(c => c.code === cCode);
                    return (
                      <div key={idx} className="p-3.5 rounded-xl bg-blue-50/60 border border-blue-200 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="px-2 py-0.5 rounded-md font-mono font-bold bg-blue-600 text-white text-xs">
                            {cCode}
                          </span>
                          <span className="text-slate-500 font-semibold">{matchedCourse?.credits || 3} Credits</span>
                        </div>
                        <h5 className="font-bold text-slate-900 mt-2">{matchedCourse?.title || 'Core University Module'}</h5>
                        <p className="text-slate-500 mt-0.5">{selectedTeacher.officeHours || 'Mon, Wed 09:00 - 10:30'}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Tab 4: Advised Students (Academic Mentorship) */}
            {dossierActiveTab === 'advisees' && (
              <div className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <GraduationCap className="w-4 h-4 text-purple-600" />
                    <span>{t('Advised Students') || 'Undergraduate & Graduate Advisees'}</span>
                  </h4>
                  <span className="text-xs font-bold text-purple-700 bg-purple-50 px-2.5 py-0.5 rounded-full border border-purple-200">
                    {selectedTeacherAdvisees.length} {t('Student') || 'Students Assigned'}
                  </span>
                </div>

                <div className="space-y-2">
                  {selectedTeacherAdvisees.map((adv, idx) => (
                    <div
                      key={adv.id || idx}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={adv.avatar || PRESET_AVATARS[0]}
                          alt=""
                          className="w-9 h-9 rounded-xl object-cover ring-1 ring-slate-200"
                        />
                        <div>
                          <span className="font-bold text-slate-900 block">{adv.name || `${adv.firstName} ${adv.lastName}`}</span>
                          <span className="font-mono text-[11px] text-blue-600 font-semibold">{adv.studentId || adv.id}</span>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="font-bold text-slate-800 block">{adv.programName || adv.program || 'B.Sc. Computer Science'}</span>
                        <span className="text-slate-500 text-[11px]">CGPA: {adv.cgpa || 3.85} • {adv.academicStatus || 'Active'}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tab 5: User & Portal Access */}
            {dossierActiveTab === 'access' && (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900 to-indigo-950 text-white border border-slate-800 shadow-md">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-400/30 flex items-center justify-center text-blue-400 shrink-0">
                        <ShieldCheck className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-white flex items-center gap-2">
                          <span>{t('Teacher Portal Login Credentials') || 'Faculty Portal Account & Security'}</span>
                          {linkedUser ? (
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-black border ${
                              linkedUser.is_active !== false && linkedUser.status !== 'Suspended'
                                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                                : 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                            }`}>
                              {linkedUser.is_active !== false && linkedUser.status !== 'Suspended' ? 'PORTAL ACTIVE' : 'SUSPENDED'}
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-500/20 text-amber-300 border border-amber-500/30">
                              NO ACCOUNT LINKED
                            </span>
                          )}
                        </h4>
                        <p className="text-xs text-slate-300 mt-0.5">
                          {t('Credentials used by this faculty member to access the Teacher Portal at port 3001.') || 'Credentials used to log into http://localhost:3001 for grading, attendance, and syllabus.'}
                        </p>
                      </div>
                    </div>

                    <a
                      href="http://localhost:3001"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white transition-all shadow-xs shrink-0"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>{t('Open Teacher Portal') || 'Open Portal (3001)'}</span>
                    </a>
                  </div>
                </div>

                {linkedUser ? (
                  <div className="space-y-4">
                    {/* User Account Profile Header Card with Avatar */}
                    <div className="p-3.5 rounded-xl bg-white border border-slate-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
                      <div className="flex items-center gap-3">
                        <div className="relative shrink-0">
                          <img
                            src={linkedUser.avatar || selectedTeacher.avatar || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80"}
                            alt=""
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80";
                            }}
                            className="w-12 h-12 rounded-xl object-cover ring-2 ring-slate-200 shadow-xs"
                          />
                          <span className={`w-3 h-3 rounded-full absolute -bottom-0.5 -right-0.5 ring-2 ring-white ${
                            linkedUser.is_active !== false && linkedUser.status !== 'Suspended' ? 'bg-emerald-500' : 'bg-slate-400'
                          }`} />
                        </div>
                        <div>
                          <h5 className="font-black text-slate-900 text-sm">{linkedUser.name || linkedUser.full_name || selectedTeacher.name}</h5>
                          <div className="flex flex-wrap items-center gap-2 mt-0.5 text-xs">
                            <span className="font-mono text-blue-600 font-bold">@{linkedUser.username}</span>
                            <span className="text-slate-300">•</span>
                            <span className="text-slate-600">{linkedUser.email}</span>
                          </div>
                        </div>
                      </div>
                      <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold bg-purple-50 text-purple-700 border border-purple-200 self-start sm:self-center">
                        {linkedUser.role || 'Faculty / Teacher'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                        <span className="text-slate-400 text-[11px] font-bold block uppercase tracking-wider">{t('Username') || 'Username'}</span>
                        <span className="font-mono font-bold text-blue-600 text-sm block mt-0.5">@{linkedUser.username}</span>
                      </div>

                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                        <span className="text-slate-400 text-[11px] font-bold block uppercase tracking-wider">{t('System Role') || 'RBAC Role'}</span>
                        <span className="font-bold text-slate-800 text-xs block mt-0.5">{linkedUser.role || 'Faculty / Teacher'}</span>
                      </div>

                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                        <span className="text-slate-400 text-[11px] font-bold block uppercase tracking-wider">{t('Account Status') || 'Status'}</span>
                        <div className="mt-1">
                          <button
                            onClick={() => toggleUserStatus(linkedUser.id)}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border transition-colors ${
                              linkedUser.is_active !== false && linkedUser.status !== 'Suspended'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                                : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                            }`}
                          >
                            {linkedUser.is_active !== false && linkedUser.status !== 'Suspended' ? (
                              <>
                                <UserCheck className="w-3.5 h-3.5" />
                                <span>Active (Click to Suspend)</span>
                              </>
                            ) : (
                              <>
                                <UserX className="w-3.5 h-3.5" />
                                <span>Suspended (Click to Activate)</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                        <span className="text-slate-400 text-[11px] font-bold block uppercase tracking-wider">{t('Last Login') || 'Last Activity'}</span>
                        <span className="font-mono text-slate-600 text-xs block mt-0.5">{linkedUser.lastLogin || 'Never'}</span>
                      </div>
                    </div>

                    {/* Reset Password Box */}
                    <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200/80">
                      <div className="flex items-center gap-2 mb-2">
                        <KeyRound className="w-4 h-4 text-amber-700" />
                        <h5 className="font-bold text-xs text-amber-950 uppercase tracking-wider">
                          {t('Reset Portal Password') || 'Quick Reset Faculty Password'}
                        </h5>
                      </div>
                      <p className="text-xs text-amber-900/80 mb-3">
                        {t('Set a new password for this faculty member to log into Teacher Portal (port 3001). Default: faculty123') ||
                          'Update the portal password for this teacher. Default password is faculty123.'}
                      </p>

                      <div className="flex flex-wrap items-center gap-2">
                        <div className="relative flex-1 min-w-[200px]">
                          <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            value={resetPasswordVal}
                            onChange={(e) => setResetPasswordVal(e.target.value)}
                            placeholder="faculty123"
                            className="w-full pl-9 pr-3 py-1.5 bg-white border border-amber-300 rounded-lg text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(resetPasswordVal);
                            toast.success(`Copied "${resetPasswordVal}" to clipboard!`);
                          }}
                          className="px-3 py-1.5 bg-white hover:bg-amber-100 text-amber-900 border border-amber-300 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
                          title="Copy Password"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleResetPortalPassword}
                          disabled={isResettingPortal}
                          className="px-4 py-1.5 bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors"
                        >
                          <KeyRound className="w-3.5 h-3.5" />
                          <span>{isResettingPortal ? 'Updating...' : 'Update Password'}</span>
                        </button>
                      </div>
                    </div>

                    {/* Navigation Link to Users & Permissions */}
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-3">
                      <div>
                        <h5 className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-blue-600" />
                          <span>{t('Manage in Users & Permissions') || 'Central User RBAC Record'}</span>
                        </h5>
                        <p className="text-[11px] text-slate-500">
                          {t('Configure global system permissions, security group policies, and multi-factor auth.') || 'View and configure system privileges in the central user directory.'}
                        </p>
                      </div>

                      <Link
                        to="/users"
                        className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5 transition-colors shrink-0"
                      >
                        <span>{t('Go to Users & Permissions') || 'View in /users'}</span>
                        <ExternalLink className="w-3 h-3 text-slate-400" />
                      </Link>
                    </div>
                  </div>
                ) : (
                  /* When no user account exists yet */
                  <div className="p-5 rounded-2xl bg-amber-50/70 border border-amber-200 text-center space-y-3">
                    <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
                      <Lock className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-amber-950">
                        {t('No Portal Account Found') || 'No Linked User Account Found'}
                      </h4>
                      <p className="text-xs text-amber-800/80 max-w-md mx-auto mt-1">
                        {t('This faculty member does not have an active login account in Users & Permissions. Provision an account now so they can log into the Teacher Portal.') ||
                          'This teacher cannot currently log into port 3001. Click below to create a secure login account.'}
                      </p>
                    </div>

                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={handleProvisionPortalAccount}
                        disabled={isProvisioningUser}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold inline-flex items-center gap-2 shadow-xs transition-colors"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        <span>{isProvisioningUser ? 'Creating Account...' : 'Provision Teacher Portal Account'}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Tab 6: Live Faculty ID Badge in Dossier */}
            {dossierActiveTab === 'idcard' && (
              <div className="flex flex-col items-center py-2 space-y-4">
                {/* Official Faculty ID Card (Card Preview) */}
                <div className="w-full max-w-sm rounded-2xl bg-gradient-to-b from-slate-900 via-slate-800 to-blue-950 text-white p-5 shadow-xl border border-slate-700 relative overflow-hidden">
                  {/* Card Top Strip */}
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-amber-400 text-slate-950 font-black flex items-center justify-center text-xs shadow-xs">
                        AMU
                      </div>
                      <div>
                        <h4 className="font-black text-xs tracking-wider uppercase">APEX MONUMENT UNIVERSITY</h4>
                        <p className="text-[9px] text-amber-300 font-semibold tracking-widest uppercase">FACULTY IDENTIFICATION CARD</p>
                      </div>
                    </div>
                    <Shield className="w-5 h-5 text-amber-400" />
                  </div>

                  {/* Card Body */}
                  <div className="flex items-center gap-4 my-4">
                    <img
                      src={selectedTeacher.avatar || PRESET_AVATARS[0]}
                      alt=""
                      className="w-20 h-24 rounded-xl object-cover ring-2 ring-amber-400/60 shadow-md"
                    />
                    <div className="space-y-1">
                      <p className="text-xs text-amber-300 font-mono font-bold">{selectedTeacher.teacherId || selectedTeacher.employeeId}</p>
                      <h3 className="font-black text-sm text-white">{selectedTeacher.name}</h3>
                      <p className="text-[11px] text-blue-200 font-semibold">{selectedTeacher.designation}</p>
                      <p className="text-[10px] text-slate-300 leading-tight">{selectedTeacher.departmentName}</p>
                      <span className="inline-block mt-1 px-2 py-0.5 rounded text-[9px] font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        24/7 CAMPUS ACCESS GRANTED
                      </span>
                    </div>
                  </div>

                  {/* Card Barcode & Bottom */}
                  <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                    <div>
                      <span className="font-mono text-xs tracking-widest text-slate-300 block">
                        *{selectedTeacher.teacherId || selectedTeacher.employeeId}*
                      </span>
                      <span className="text-[9px] text-slate-400">Valid Through: Academic Year 2029/30</span>
                    </div>
                    <QrCode className="w-8 h-8 text-white/80" />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition-colors"
                >
                  <Printer className="w-4 h-4" />
                  <span>{t('Print Faculty ID') || 'Print Faculty ID Badge'}</span>
                </button>
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* ========================================================= */}
      {/* 6. MODAL 2: DEDICATED FACULTY ID CARD MODAL               */}
      {/* ========================================================= */}
      {selectedTeacher && (
        <Modal
          isOpen={idCardModalOpen}
          onClose={() => setIdCardModalOpen(false)}
          title={`${t('Faculty ID Card') || 'Official Faculty Identification Badge'}`}
          subtitle={`${selectedTeacher.name} (${selectedTeacher.teacherId || selectedTeacher.employeeId})`}
          size="md"
          footer={
            <div className="flex items-center justify-between w-full">
              <button
                type="button"
                onClick={() => setIdCardModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs"
              >
                <Printer className="w-4 h-4" />
                <span>{t('Print ID Card') || 'Print Official ID Card'}</span>
              </button>
            </div>
          }
        >
          <div className="flex flex-col items-center py-2 space-y-4">
            {/* Front of ID Card */}
            <div className="w-full rounded-2xl bg-gradient-to-b from-slate-900 via-slate-800 to-blue-950 text-white p-5 shadow-2xl border border-slate-700 relative overflow-hidden">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-xl bg-amber-400 text-slate-950 font-black flex items-center justify-center text-xs shadow-sm">
                    AMU
                  </div>
                  <div>
                    <h4 className="font-black text-xs tracking-wider uppercase text-white">APEX MONUMENT UNIVERSITY</h4>
                    <p className="text-[9px] text-amber-300 font-semibold tracking-widest uppercase">FACULTY IDENTIFICATION BADGE</p>
                  </div>
                </div>
                <Shield className="w-5 h-5 text-amber-400" />
              </div>

              <div className="flex items-center gap-4 my-4">
                <img
                  src={selectedTeacher.avatar || PRESET_AVATARS[0]}
                  alt=""
                  className="w-24 h-28 rounded-2xl object-cover ring-2 ring-amber-400 shadow-md"
                />
                <div className="space-y-1">
                  <p className="text-xs text-amber-300 font-mono font-bold">{selectedTeacher.teacherId || selectedTeacher.employeeId}</p>
                  <h3 className="font-black text-base text-white">{selectedTeacher.name}</h3>
                  <p className="text-xs text-blue-200 font-semibold">{selectedTeacher.designation}</p>
                  <p className="text-[11px] text-slate-300 leading-tight">{selectedTeacher.departmentName}</p>
                  <div className="pt-1">
                    <span className="px-2 py-0.5 rounded text-[9px] font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      FULL FACULTY PRIVILEGES
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                <div>
                  <span className="font-mono text-xs tracking-widest text-slate-300 block">
                    *{selectedTeacher.teacherId || selectedTeacher.employeeId}*
                  </span>
                  <span className="text-[9px] text-slate-400">Silicon Valley Main Campus</span>
                </div>
                <QrCode className="w-9 h-9 text-white/90" />
              </div>
            </div>

            {/* Back of ID Card preview */}
            <div className="w-full rounded-xl bg-slate-100 p-4 border border-slate-200 text-slate-700 text-xs space-y-2">
              <p className="font-bold text-slate-900 uppercase tracking-wider text-[10px]">TERMS OF UNIVERSITY IDENTIFICATION</p>
              <p className="text-[11px] leading-relaxed text-slate-600">
                This credential remains the property of Apex Monument University and certifies the authorized appointment of the designated faculty member. Entitles holder to university research facilities, libraries, and academic buildings.
              </p>
              <div className="pt-2 border-t border-slate-200 flex justify-between items-center text-[10px] text-slate-500">
                <span>Security Emergency: +1 (555) 019-9111</span>
                <span>Authorized Provost Signature</span>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* ========================================================= */}
      {/* 7. MODAL 3: APPOINT NEW FACULTY MEMBER (ADD MODAL)        */}
      {/* ========================================================= */}
      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title={t('Appoint New Faculty Member') || 'Appoint New Faculty Member'}
        subtitle="Register professor, lecturer, department chair, or visiting fellow into university roster"
        size="xl"
        footer={
          <>
            <button
              type="button"
              onClick={() => setAddModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              onClick={handleCreateTeacher}
              disabled={isSubmitting}
              className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs disabled:opacity-50"
            >
              {isSubmitting ? 'Appointing...' : t('Appoint Faculty Member') || 'Confirm Appointment'}
            </button>
          </>
        }
      >
        <form onSubmit={handleCreateTeacher} className="space-y-4">
          {/* Photo Selection / Upload */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Faculty Portrait / Photo Upload
            </label>
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <img
                src={newTeacherData.avatar}
                alt="Preview"
                className="w-16 h-16 rounded-2xl object-cover ring-2 ring-blue-500/30 shadow-md"
              />
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-2">
                  <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-blue-50 border border-slate-200 text-blue-600 text-xs font-bold shadow-xs transition-colors">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Portrait</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handlePhotoUpload(e, false)}
                      className="hidden"
                    />
                  </label>
                  <span className="text-[11px] text-slate-400">or pick distinguished academic avatar:</span>
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  {PRESET_AVATARS.map((av, idx) => (
                    <img
                      key={idx}
                      src={av}
                      alt=""
                      onClick={() => setNewTeacherData({ ...newTeacherData, avatar: av })}
                      className={`w-8 h-8 rounded-lg object-cover cursor-pointer transition-all ${
                        newTeacherData.avatar === av
                          ? 'ring-2 ring-blue-600 scale-110 shadow-xs'
                          : 'opacity-70 hover:opacity-100'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Title Prefix & Name */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Full Name & Academic Title *
              </label>
              <div className="flex gap-2">
                <select
                  value={newTeacherData.titlePrefix}
                  onChange={(e) => setNewTeacherData({ ...newTeacherData, titlePrefix: e.target.value })}
                  className="w-28 px-2 py-2 text-xs font-semibold bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  <option value="">(None)</option>
                  <option value="Mr.">Mr.</option>
                  <option value="Ms.">Ms.</option>
                  <option value="Dr.">Dr.</option>
                  <option value="Prof.">Prof.</option>
                  <option value="Prof. Dr.">Prof. Dr.</option>
                </select>
                <input
                  type="text"
                  required
                  placeholder="e.g. David Miller"
                  value={newTeacherData.name}
                  onChange={(e) => {
                    const val = e.target.value;
                    const prevClean = newTeacherData.name.trim().toLowerCase().replace(/^(prof\.|dr\.|mr\.|ms\.)\s*/i, '').replace(/[^a-z0-9]/g, '.');
                    const prevAuto = prevClean ? `${prevClean}@apex.edu` : '';
                    const shouldAutoUpdate = !newTeacherData.email || newTeacherData.email === prevAuto;
                    const nextClean = val.trim().toLowerCase().replace(/^(prof\.|dr\.|mr\.|ms\.)\s*/i, '').replace(/[^a-z0-9]/g, '.');
                    const nextAuto = nextClean ? `${nextClean}@apex.edu` : '';
                    setNewTeacherData(prev => ({
                      ...prev,
                      name: val,
                      email: shouldAutoUpdate ? nextAuto : prev.email
                    }));
                  }}
                  className="flex-1 px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>
            </div>

            {/* Academic Rank */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                {t('Academic Rank / Designation') || 'Academic Rank / Designation'}
              </label>
              <select
                value={newTeacherData.designation}
                onChange={(e) => setNewTeacherData({ ...newTeacherData, designation: e.target.value })}
                className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              >
                {ACADEMIC_RANKS.map(rk => (
                  <option key={rk} value={rk}>
                    {t(rk) || rk}
                  </option>
                ))}
              </select>
            </div>

            {/* Faculty Selection */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                {t('Faculty') || 'Academic Faculty / School'}
              </label>
              <select
                value={newTeacherData.facultyId}
                onChange={(e) => {
                  const fac = faculties.find(f => f.id === e.target.value);
                  setNewTeacherData({
                    ...newTeacherData,
                    facultyId: e.target.value,
                    facultyName: fac?.name || newTeacherData.facultyName
                  });
                }}
                className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              >
                {faculties.map(f => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Department Selection */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                {t('Department') || 'Department Affiliation'}
              </label>
              <select
                value={newTeacherData.departmentId}
                onChange={(e) => {
                  const dept = departments.find(d => d.id === e.target.value);
                  setNewTeacherData({
                    ...newTeacherData,
                    departmentId: e.target.value,
                    departmentName: dept?.name || newTeacherData.departmentName
                  });
                }}
                className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              >
                {departments.map(d => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.code || d.id})
                  </option>
                ))}
              </select>
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Institutional Email *
              </label>
              <input
                type="email"
                required
                placeholder="faculty@apex.edu"
                value={newTeacherData.email}
                onChange={(e) => setNewTeacherData({ ...newTeacherData, email: e.target.value })}
                className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>

            {/* Phone */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Office Phone
              </label>
              <input
                type="text"
                placeholder="+1 (555) 412-8877"
                value={newTeacherData.phone}
                onChange={(e) => setNewTeacherData({ ...newTeacherData, phone: e.target.value })}
                className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>

            {/* Office Location */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Office Room Location
              </label>
              <input
                type="text"
                placeholder="Turing Hall, Room 418"
                value={newTeacherData.officeLocation}
                onChange={(e) => setNewTeacherData({ ...newTeacherData, officeLocation: e.target.value })}
                className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>

            {/* Office Consultation Hours */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Office Consultation Hours
              </label>
              <input
                type="text"
                placeholder="Tue/Thu 14:00 - 16:30"
                value={newTeacherData.officeHours}
                onChange={(e) => setNewTeacherData({ ...newTeacherData, officeHours: e.target.value })}
                className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>

            {/* Employment Type */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Employment Type
              </label>
              <select
                value={newTeacherData.employmentType}
                onChange={(e) => setNewTeacherData({ ...newTeacherData, employmentType: e.target.value })}
                className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              >
                {EMPLOYMENT_TYPES.map(emp => (
                  <option key={emp} value={emp}>
                    {t(emp) || emp}
                  </option>
                ))}
              </select>
            </div>

            {/* Highest Degree */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Highest Degree & Alma Mater
              </label>
              <input
                type="text"
                placeholder="Ph.D. in CS, Cambridge University (2012)"
                value={newTeacherData.almaMater}
                onChange={(e) => setNewTeacherData({ ...newTeacherData, almaMater: e.target.value })}
                className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>

            {/* Specialization Domain */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Research Domain & Specialization
              </label>
              <input
                type="text"
                placeholder="e.g. Distributed Consensus Protocols, Quantum Computing, Formal Verification"
                value={newTeacherData.specialization}
                onChange={(e) => setNewTeacherData({ ...newTeacherData, specialization: e.target.value })}
                className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
          </div>
        </form>
      </Modal>

      {/* ========================================================= */}
      {/* 8. MODAL 4: EDIT FACULTY PROFILE                          */}
      {/* ========================================================= */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title={`${t('Edit') || 'Edit Faculty Profile'}: ${editTeacherData.name}`}
        subtitle="Update academic rank, department affiliation, room location, and contact details"
        size="xl"
        footer={
          <>
            <button
              type="button"
              onClick={() => setEditModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveEdit}
              disabled={isSubmitting}
              className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : 'Save Changes'}
            </button>
          </>
        }
      >
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Faculty Portrait / Photo Upload
            </label>
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <img
                src={editTeacherData.avatar || PRESET_AVATARS[0]}
                alt="Preview"
                className="w-16 h-16 rounded-2xl object-cover ring-2 ring-blue-500/30 shadow-md"
              />
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-2">
                  <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-blue-50 border border-slate-200 text-blue-600 text-xs font-bold shadow-xs transition-colors">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Change Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handlePhotoUpload(e, true)}
                      className="hidden"
                    />
                  </label>
                  <span className="text-[11px] text-slate-400">or pick distinguished academic avatar:</span>
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  {PRESET_AVATARS.map((av, idx) => (
                    <img
                      key={idx}
                      src={av}
                      alt=""
                      onClick={() => setEditTeacherData(prev => ({ ...prev, avatar: av }))}
                      className={`w-8 h-8 rounded-lg object-cover cursor-pointer transition-all ${
                        editTeacherData.avatar === av
                          ? 'ring-2 ring-blue-600 scale-110 shadow-xs'
                          : 'opacity-70 hover:opacity-100'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Full Name & Title
              </label>
              <input
                type="text"
                required
                value={editTeacherData.name}
                onChange={(e) => setEditTeacherData({ ...editTeacherData, name: e.target.value })}
                className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Academic Rank
              </label>
              <select
                value={editTeacherData.designation}
                onChange={(e) => setEditTeacherData({ ...editTeacherData, designation: e.target.value })}
                className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              >
                {ACADEMIC_RANKS.map(rk => (
                  <option key={rk} value={rk}>
                    {t(rk) || rk}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Department
              </label>
              <select
                value={editTeacherData.departmentId}
                onChange={(e) => {
                  const dept = departments.find(d => d.id === e.target.value);
                  setEditTeacherData({
                    ...editTeacherData,
                    departmentId: e.target.value,
                    departmentName: dept?.name || editTeacherData.departmentName
                  });
                }}
                className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              >
                {departments.map(d => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Email
              </label>
              <input
                type="email"
                value={editTeacherData.email}
                onChange={(e) => setEditTeacherData({ ...editTeacherData, email: e.target.value })}
                className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Office Phone
              </label>
              <input
                type="text"
                value={editTeacherData.phone}
                onChange={(e) => setEditTeacherData({ ...editTeacherData, phone: e.target.value })}
                className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Office Location
              </label>
              <input
                type="text"
                value={editTeacherData.officeLocation}
                onChange={(e) => setEditTeacherData({ ...editTeacherData, officeLocation: e.target.value })}
                className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Office Consultation Hours
              </label>
              <input
                type="text"
                value={editTeacherData.officeHours}
                onChange={(e) => setEditTeacherData({ ...editTeacherData, officeHours: e.target.value })}
                className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Status
              </label>
              <select
                value={editTeacherData.status}
                onChange={(e) => setEditTeacherData({ ...editTeacherData, status: e.target.value })}
                className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              >
                <option value="Active">Active</option>
                <option value="On Sabbatical">On Sabbatical</option>
                <option value="On Leave">On Leave</option>
                <option value="Retired">Retired</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Specialization & Research Domain
              </label>
              <input
                type="text"
                value={editTeacherData.specialization}
                onChange={(e) => setEditTeacherData({ ...editTeacherData, specialization: e.target.value })}
                className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
          </div>
        </form>
      </Modal>

      {/* ========================================================= */}
      {/* 9. MODAL 5: ASSIGN ACADEMIC COURSE                        */}
      {/* ========================================================= */}
      {selectedTeacher && (
        <Modal
          isOpen={assignModalOpen}
          onClose={() => setAssignModalOpen(false)}
          title={`${t('Assign Course') || 'Assign Academic Course'}: ${selectedTeacher.name}`}
          subtitle="Link teacher to academic catalog courses, gradebooks, and lecture timetable"
          size="md"
          footer={
            <>
              <button
                type="button"
                onClick={() => setAssignModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleAssignCourse}
                className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs"
              >
                Confirm Assignment
              </button>
            </>
          }
        >
          <form onSubmit={handleAssignCourse} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Select Course from Catalog
              </label>
              <select
                value={selectedCourseCode}
                onChange={(e) => setSelectedCourseCode(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              >
                {courses.map(c => (
                  <option key={c.id || c.code} value={c.code}>
                    [{c.code}] {c.title || c.name} ({c.credits || 3} Credits)
                  </option>
                ))}
              </select>
            </div>
            <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-100 text-xs text-blue-800 leading-relaxed">
              Assigned professor will automatically receive authorized instructor privileges for this course syllabus, assignment grading rubrics, exam attendance rosters, and student gradebook computation.
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default TeacherManagement;

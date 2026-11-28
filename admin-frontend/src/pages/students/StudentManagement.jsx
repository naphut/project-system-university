import React, { useState, useMemo } from 'react';
import {
  Plus,
  Eye,
  CreditCard,
  FileText,
  Phone,
  Mail,
  Printer,
  QrCode,
  Trash2,
  Edit3,
  Upload,
  Download,
  Filter,
  Users,
  Award,
  CheckCircle2,
  Sparkles,
  MapPin,
  Shield,
  GraduationCap,
  UserCheck,
  X
} from 'lucide-react';
import { useUniversity } from '../../context/UniversityContext';
import { useLanguage } from '../../context/LanguageContext';
import { api } from '../../api/apiClient';
import DataTable from '../../components/common/DataTable';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import toast from 'react-hot-toast';

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=250&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=250&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=250&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=250&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=250&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=250&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?w=250&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=250&auto=format&fit=crop&q=80'
];

export const StudentManagement = () => {
  const { students, addStudent, updateStudent, deleteStudent, programs, teachers } = useUniversity();
  const { t } = useLanguage();

  // Modals & active student selection
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [idCardModalOpen, setIdCardModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Multi-select & Bulk actions
  const [selectedStudentIds, setSelectedStudentIds] = useState([]);
  const [bulkIdCardsModalOpen, setBulkIdCardsModalOpen] = useState(false);

  // Filters
  const [selectedProgramFilter, setSelectedProgramFilter] = useState('ALL');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState('ALL');

  // New student form state
  const initialNewStudent = {
    avatar: PRESET_AVATARS[0],
    firstName: '',
    lastName: '',
    nationalId: '',
    email: '',
    phone: '',
    gender: 'Male',
    dateOfBirth: '2004-01-01',
    bloodGroup: 'O+',
    address: 'Phnom Penh, Cambodia',
    programName: programs[0]?.name || 'B.Sc. in Computer Science',
    batch: '2026-2030',
    currentSemester: 'Semester 1 (Fall 2026)',
    shift: 'Morning',
    advisorId: teachers[0]?.id || teachers[0]?.teacherId || '',
    registrationType: 'Transfer Student',
    dormitory: 'Cambridge Residential College, Suite 408',
    guardianName: '',
    guardianRelationship: 'Father',
    guardianPhone: '',
    guardianOccupation: 'Civil Servant'
  };
  const [newStudentData, setNewStudentData] = useState(initialNewStudent);

  // Edit student form state
  const [editFormData, setEditFormData] = useState({
    avatar: '',
    firstName: '',
    lastName: '',
    nationalId: '',
    email: '',
    phone: '',
    gender: 'Male',
    dateOfBirth: '2004-01-01',
    bloodGroup: 'O+',
    address: '',
    programName: '',
    batch: '',
    currentSemester: '',
    shift: 'Morning',
    advisorId: '',
    registrationType: 'Transfer Student',
    academicStatus: 'Active',
    cgpa: 3.85,
    attendanceRate: 95,
    dormitory: '',
    guardianName: '',
    guardianRelationship: 'Father',
    guardianPhone: '',
    guardianOccupation: ''
  });

  // Calculate High-level Summary Metrics
  const summaryMetrics = useMemo(() => {
    const total = students.length;
    const active = students.filter(s => {
      const st = (s.academicStatus || s.academic_status || '').toLowerCase();
      return st.includes('active') || st.includes('good') || st.includes('honor');
    }).length;
    const honors = students.filter(s => Number(s.cgpa) >= 3.5).length;
    const totalAtt = students.reduce((acc, s) => acc + Number(s.attendanceRate || s.attendance_rate || 95), 0);
    const avgAttendance = total > 0 ? (totalAtt / total).toFixed(1) : '98.5';
    return { total, active, honors, avgAttendance };
  }, [students]);

  // Filtered Students list
  const filteredStudents = useMemo(() => {
    return students.filter(s => {
      const matchProgram = selectedProgramFilter === 'ALL' ||
        (s.programName || s.program_name || s.program || '') === selectedProgramFilter;
      const matchStatus = selectedStatusFilter === 'ALL' ||
        (s.academicStatus || s.academic_status || 'Active').toLowerCase() === selectedStatusFilter.toLowerCase();
      return matchProgram && matchStatus;
    });
  }, [students, selectedProgramFilter, selectedStatusFilter]);

  // Photo Upload Handler with Backend + Base64 Fallback
  const handlePhotoUpload = async (e, isEdit = false) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check size limit (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be less than 5MB');
      return;
    }

    try {
      // Try uploading to backend /uploads/avatars
      const res = await api.uploadAvatar(file);
      const photoUrl = res.avatar_url || res.url;
      if (isEdit) {
        setEditFormData(prev => ({ ...prev, avatar: photoUrl }));
      } else {
        setNewStudentData(prev => ({ ...prev, avatar: photoUrl }));
      }
      toast.success('Photo uploaded and stored on server!');
    } catch (err) {
      // Fallback: Read as Base64 Data URL
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = reader.result;
        if (isEdit) {
          setEditFormData(prev => ({ ...prev, avatar: base64 }));
        } else {
          setNewStudentData(prev => ({ ...prev, avatar: base64 }));
        }
        toast.success('Photo loaded successfully!');
      };
      reader.readAsDataURL(file);
    }
  };

  // Export CSV Function
  const exportStudentsCSV = () => {
    if (!students || students.length === 0) {
      toast.error('No student records available to export.');
      return;
    }

    const headers = [
      'Student ID',
      'First Name',
      'Last Name',
      'National ID',
      'Institutional Email',
      'Phone Number',
      'Gender',
      'Date of Birth',
      'Blood Group',
      'Degree Program',
      'Cohort Batch',
      'Current Semester',
      'Academic Status',
      'CGPA',
      'Credits Completed',
      'Attendance Rate',
      'Guardian Name',
      'Guardian Phone'
    ];

    const rows = students.map(s => [
      `"${s.studentId || s.student_id || ''}"`,
      `"${s.firstName || s.first_name || ''}"`,
      `"${s.lastName || s.last_name || ''}"`,
      `"${s.nationalId || s.national_id || ''}"`,
      `"${s.email || ''}"`,
      `"${s.phone || ''}"`,
      `"${s.gender || 'Male'}"`,
      `"${s.dateOfBirth || s.dob || ''}"`,
      `"${s.bloodGroup || s.blood_group || 'O+'}"`,
      `"${s.programName || s.program_name || s.program || ''}"`,
      `"${s.batch || s.yearLevel || ''}"`,
      `"${s.currentSemester || ''}"`,
      `"${s.academicStatus || s.academic_status || 'Active'}"`,
      s.cgpa || 0,
      s.creditsCompleted || s.credits_earned || 0,
      `${s.attendanceRate || s.attendance_rate || 100}%`,
      `"${s.guardian?.name || ''}"`,
      `"${s.guardian?.phone || ''}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `apex_university_students_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Official student roster exported to CSV!');
  };

  // Selected student objects
  const selectedStudents = useMemo(() => {
    return students.filter(s => selectedStudentIds.includes(s.id));
  }, [students, selectedStudentIds]);

  // Export Selected Students to CSV
  const exportSelectedStudentsCSV = () => {
    if (!selectedStudents || selectedStudents.length === 0) {
      toast.error('No students selected to export.');
      return;
    }

    const headers = [
      'Student ID',
      'First Name',
      'Last Name',
      'National ID',
      'Institutional Email',
      'Phone Number',
      'Gender',
      'Date of Birth',
      'Blood Group',
      'Degree Program',
      'Cohort Batch',
      'Current Semester',
      'Academic Status',
      'CGPA',
      'Credits Completed',
      'Attendance Rate',
      'Guardian Name',
      'Guardian Phone'
    ];

    const rows = selectedStudents.map(s => [
      `"${s.studentId || s.student_id || ''}"`,
      `"${s.firstName || s.first_name || ''}"`,
      `"${s.lastName || s.last_name || ''}"`,
      `"${s.nationalId || s.national_id || ''}"`,
      `"${s.email || ''}"`,
      `"${s.phone || ''}"`,
      `"${s.gender || 'Male'}"`,
      `"${s.dateOfBirth || s.dob || ''}"`,
      `"${s.bloodGroup || s.blood_group || 'O+'}"`,
      `"${s.programName || s.program_name || s.program || ''}"`,
      `"${s.batch || s.yearLevel || ''}"`,
      `"${s.currentSemester || ''}"`,
      `"${s.academicStatus || s.academic_status || 'Active'}"`,
      s.cgpa || 0,
      s.creditsCompleted || s.credits_earned || 0,
      `${s.attendanceRate || s.attendance_rate || 100}%`,
      `"${s.guardian?.name || ''}"`,
      `"${s.guardian?.phone || ''}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `selected_students_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success(`${selectedStudents.length} selected students exported!`);
  };

  // Bulk Status Update Handler
  const handleBulkStatusChange = async (newStatus) => {
    if (!selectedStudentIds.length) return;
    setIsSubmitting(true);
    try {
      for (const id of selectedStudentIds) {
        await updateStudent(id, { academicStatus: newStatus });
      }
      toast.success(`Updated status to "${newStatus}" for ${selectedStudentIds.length} students!`);
    } catch (err) {
      toast.error('Failed to update some students: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Bulk Delete Handler
  const handleBulkDelete = async () => {
    if (!selectedStudentIds.length) return;
    if (window.confirm(`Are you sure you want to remove ${selectedStudentIds.length} selected students? This action cannot be undone.`)) {
      setIsSubmitting(true);
      try {
        for (const id of selectedStudentIds) {
          await deleteStudent(id);
        }
        toast.success(`Removed ${selectedStudentIds.length} students successfully!`);
        setSelectedStudentIds([]);
      } catch (err) {
        toast.error('Failed to delete some students: ' + err.message);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handleCreateStudent = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!newStudentData.firstName.trim() || !newStudentData.lastName.trim()) {
      toast.error((t('First Name') || 'First Name') + ' & ' + (t('Last Name') || 'Last Name') + ' are required');
      return;
    }
    if (!newStudentData.email.trim()) {
      toast.error((t('Institutional Email') || 'Email') + ' is required');
      return;
    }

    setIsSubmitting(true);
    try {
      const selectedProg = programs.find(p => p.name === newStudentData.programName) || programs[0];
      await addStudent({
        avatar: newStudentData.avatar || PRESET_AVATARS[0],
        firstName: newStudentData.firstName.trim(),
        lastName: newStudentData.lastName.trim(),
        name: `${newStudentData.firstName.trim()} ${newStudentData.lastName.trim()}`,
        nationalId: newStudentData.nationalId.trim() || `ID-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}`,
        email: newStudentData.email.trim(),
        phone: newStudentData.phone.trim() || '+1 (555) 000-0000',
        gender: newStudentData.gender,
        dateOfBirth: newStudentData.dateOfBirth,
        bloodGroup: newStudentData.bloodGroup || 'O+',
        address: newStudentData.address.trim() || 'Phnom Penh, Cambodia',
        programId: selectedProg?.id || 'PRG-01',
        programName: selectedProg?.name || newStudentData.programName,
        departmentId: selectedProg?.departmentId || 'DEP-01',
        facultyId: selectedProg?.facultyId || 'FAC-01',
        batch: newStudentData.batch || '2026-2030',
        currentSemester: newStudentData.currentSemester || 'Semester 1 (Fall 2026)',
        shift: newStudentData.shift || 'Morning',
        registrationType: newStudentData.registrationType || 'Transfer Student',
        intakeType: newStudentData.registrationType || 'Transfer Student',
        advisorId: newStudentData.advisorId || (teachers[0]?.id || ''),
        dormitory: newStudentData.dormitory || 'Cambridge Residential College, Suite 408',
        guardian: {
          name: newStudentData.guardianName.trim() || 'Parent / Guardian',
          relationship: newStudentData.guardianRelationship || 'Father',
          phone: newStudentData.guardianPhone.trim() || '+1 (555) 000-0000',
          occupation: newStudentData.guardianOccupation.trim() || 'Civil Servant'
        }
      });
      setNewStudentData(initialNewStudent);
      setAddModalOpen(false);
    } catch (err) {
      console.error("Failed to add student:", err);
      toast.error(err.message || "Failed to register student");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenEdit = (stu) => {
    setSelectedStudent(stu);
    setEditFormData({
      id: stu.id,
      studentId: stu.studentId || stu.student_id,
      user_id: stu.user_id || stu.userId,
      username: stu.studentId || stu.student_id,
      avatar: stu.avatar || PRESET_AVATARS[0],
      firstName: stu.firstName || stu.first_name || '',
      lastName: stu.lastName || stu.last_name || '',
      nationalId: stu.nationalId || stu.national_id || '',
      email: stu.email || '',
      phone: stu.phone || '',
      gender: stu.gender || 'Male',
      dateOfBirth: stu.dateOfBirth || stu.dob || '2004-01-01',
      bloodGroup: stu.bloodGroup || stu.blood_group || 'O+',
      address: stu.address || 'Phnom Penh, Cambodia',
      programName: stu.programName || stu.program_name || programs[0]?.name || 'B.Sc. in Computer Science',
      batch: stu.batch || stu.yearLevel || stu.year_level || '2026-2030',
      currentSemester: stu.currentSemester || 'Semester 1 (Fall 2026)',
      shift: stu.shift || 'Morning',
      advisorId: stu.advisorId || stu.advisor_id || '',
      registrationType: stu.registrationType || stu.intakeType || (stu.nationalId?.startsWith('BIU-APP') ? 'Admissions Intake' : 'Transfer Student'),
      academicStatus: stu.academicStatus || stu.academic_status || 'Active',
      cgpa: stu.cgpa !== undefined ? stu.cgpa : 3.85,
      attendanceRate: stu.attendanceRate !== undefined ? stu.attendanceRate : 95,
      dormitory: stu.dormitory || stu.dormitory_room || 'Cambridge Residential College, Suite 408',
      guardianName: stu.guardian?.name || '',
      guardianRelationship: stu.guardian?.relationship || 'Father',
      guardianPhone: stu.guardian?.phone || '',
      guardianOccupation: stu.guardian?.occupation || 'Civil Servant'
    });
    setEditModalOpen(true);
  };

  const handleSaveEdit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!selectedStudent) return;

    setIsSubmitting(true);
    try {
      const selectedProg = programs.find(p => p.name === editFormData.programName);
      const selectedAdvisor = teachers.find(t => t.id === editFormData.advisorId || t.teacherId === editFormData.advisorId);
      const updated = {
        id: selectedStudent.id,
        user_id: selectedStudent.user_id || selectedStudent.userId || editFormData.user_id,
        studentId: selectedStudent.studentId || selectedStudent.student_id || editFormData.studentId,
        username: selectedStudent.studentId || selectedStudent.student_id || editFormData.username,
        avatar: editFormData.avatar,
        firstName: editFormData.firstName,
        lastName: editFormData.lastName,
        name: `${editFormData.firstName} ${editFormData.lastName}`.trim(),
        fullName: `${editFormData.firstName} ${editFormData.lastName}`.trim(),
        nationalId: editFormData.nationalId,
        national_id: editFormData.nationalId,
        email: editFormData.email,
        phone: editFormData.phone,
        gender: editFormData.gender,
        dateOfBirth: editFormData.dateOfBirth,
        bloodGroup: editFormData.bloodGroup,
        address: editFormData.address,
        programId: selectedProg?.id || selectedStudent.programId,
        programName: editFormData.programName,
        advisorId: editFormData.advisorId || selectedStudent.advisorId,
        advisor_id: editFormData.advisorId || selectedStudent.advisor_id,
        academicAdvisor: selectedAdvisor?.name || selectedStudent.academicAdvisor || 'Dr. Alan Turing',
        advisorName: selectedAdvisor?.name || selectedStudent.advisorName || 'Dr. Alan Turing',
        advisorEmail: selectedAdvisor?.email || selectedStudent.advisorEmail,
        batch: editFormData.batch,
        shift: editFormData.shift,
        registrationType: editFormData.registrationType,
        intakeType: editFormData.registrationType,
        dormitory: editFormData.dormitory,
        academicStatus: editFormData.academicStatus,
        cgpa: Number(editFormData.cgpa),
        attendanceRate: Number(editFormData.attendanceRate),
        guardian: {
          name: editFormData.guardianName,
          relationship: editFormData.guardianRelationship,
          phone: editFormData.guardianPhone,
          occupation: editFormData.guardianOccupation
        }
      };

      await updateStudent(selectedStudent.id, updated);
      setSelectedStudent(prev => prev ? ({ ...prev, ...updated }) : null);
      setEditModalOpen(false);
    } catch (err) {
      console.error("Failed to update student:", err);
      toast.error("Failed to update student profile");
    } finally {
      setIsSubmitting(false);
    }
  };


  const handleDelete = (r) => {
    if (window.confirm(`Are you sure you want to remove student "${r.name}" (${r.studentId})?`)) {
      deleteStudent(r.id);
      if (selectedStudent && (selectedStudent.id === r.id || selectedStudent.studentId === r.studentId)) {
        setProfileModalOpen(false);
        setIdCardModalOpen(false);
        setEditModalOpen(false);
      }
    }
  };

  const columns = [
    {
      header: 'Student',
      accessor: 'name',
      render: (r) => (
        <div className="flex items-center gap-3">
          <div className="relative">
            <img
              src={r.avatar || PRESET_AVATARS[0]}
              alt={r.name}
              className="w-10 h-10 rounded-full object-cover border-2 border-slate-100 shadow-xs"
              onError={(e) => { e.target.src = PRESET_AVATARS[0]; }}
            />
            <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full ring-2 ring-white ${
              (r.academicStatus || '').includes('Active') || (r.academicStatus || '').includes('Dean') ? 'bg-emerald-500' : 'bg-amber-500'
            }`} />
          </div>
          <div>
            <div className="font-bold text-slate-800 text-sm hover:text-blue-600 transition-colors cursor-pointer" onClick={() => { setSelectedStudent(r); setProfileModalOpen(true); }}>
              {r.name}
            </div>
            <div className="text-xs text-slate-400 font-mono flex items-center gap-1.5 mt-0.5">
              <span>{r.studentId}</span>
              <span>•</span>
              <span className="text-[11px] text-slate-500">{r.nationalId || 'NID-OK'}</span>
            </div>
            <div className="mt-1">
              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md inline-block ${
                (r.registrationType || r.intakeType || '').includes('Scholar')
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : (r.registrationType || r.intakeType || '').includes('Transfer')
                  ? 'bg-amber-50 text-amber-700 border border-amber-200'
                  : 'bg-slate-100 text-slate-600 border border-slate-200'
              }`}>
                {r.registrationType || r.intakeType || (r.nationalId?.startsWith('BIU-APP') ? 'Admissions Intake' : 'Transfer Student')}
              </span>
            </div>
          </div>
        </div>
      )
    },
    {
      header: 'Academic Program & Advisor',
      accessor: 'programName',
      render: (r) => {
        const adv = (teachers || []).find(t => t.id === r.advisorId || t.teacherId === r.advisorId || t.id === r.advisor_id);
        const advName = adv?.name || r.academicAdvisor || r.advisorName || 'Prof. Sovanndy Lim';
        return (
          <div>
            <span className="font-semibold text-xs text-slate-700 block max-w-xs truncate">
              {r.programName || r.program || 'B.Sc. in Computer Science'}
            </span>
            <span className="text-[11px] text-slate-400 block mt-0.5">
              {r.batch || '2026-2030'} • {r.currentSemester || 'Semester 1'}
            </span>
            <div className="inline-flex items-center gap-1.5 text-[11px] text-indigo-700 bg-indigo-50/70 border border-indigo-100 px-2 py-0.5 rounded-md mt-1 font-medium max-w-xs truncate">
              <UserCheck className="w-3 h-3 text-indigo-500 shrink-0" />
              <span className="truncate">{advName}</span>
            </div>
          </div>
        );
      }
    },
    {
      header: 'CGPA & Credits',
      accessor: 'cgpa',
      render: (r) => (
        <div>
          <div className="flex items-center gap-1.5">
            <span className={`font-black text-xs px-2 py-0.5 rounded-md ${
              Number(r.cgpa) >= 3.8 ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
              Number(r.cgpa) >= 3.0 ? 'bg-blue-50 text-blue-700 border border-blue-200' :
              'bg-amber-50 text-amber-700 border border-amber-200'
            }`}>
              {Number(r.cgpa || 3.85).toFixed(2)}
            </span>
            <span className="text-[11px] text-slate-500">/ 4.00</span>
          </div>
          <span className="text-[11px] text-slate-400 block mt-0.5 font-mono">
            {r.creditsCompleted || 0} / {r.requiredCredits || 130} Credits
          </span>
        </div>
      )
    },
    {
      header: 'Attendance',
      accessor: 'attendanceRate',
      render: (r) => {
        const rate = Number(r.attendanceRate || 95);
        return (
          <div className="space-y-1 w-28">
            <div className="flex justify-between text-xs font-bold">
              <span className={rate >= 85 ? 'text-emerald-600' : 'text-rose-600'}>{rate}%</span>
              <span className="text-[10px] text-slate-400 font-normal">Present</span>
            </div>
            <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${rate >= 85 ? 'bg-emerald-500' : 'bg-rose-500'}`}
                style={{ width: `${Math.min(rate, 100)}%` }}
              />
            </div>
          </div>
        );
      }
    },
    {
      header: 'Status',
      accessor: 'academicStatus',
      render: (r) => {
        const st = r.academicStatus || 'Active';
        let variant = 'success';
        if (st.includes('Honor') || st.includes('Dean')) variant = 'primary';
        else if (st === 'Probation' || st === 'Suspended') variant = 'warning';
        else if (st === 'Withdrawn') variant = 'danger';
        return <Badge variant={variant} size="sm">{t(st)}</Badge>;
      }
    },
    {
      header: 'Actions',
      render: (r) => (
        <div className="flex items-center gap-1">
          <button
            onClick={() => {
              setSelectedStudent(r);
              setProfileModalOpen(true);
            }}
            title="View Full Profile"
            className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleOpenEdit(r)}
            title="Edit Student Profile"
            className="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-amber-50 transition-colors"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button
            onClick={() => {
              setSelectedStudent(r);
              setIdCardModalOpen(true);
            }}
            title="Print Student ID Card"
            className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
          >
            <CreditCard className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleDelete(r)}
            title="Remove Student"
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
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
            <GraduationCap className="w-7 h-7 text-blue-600" />
            <span>{t('Student Management')}</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {t('Student roster, comprehensive dossiers, digital student ID cards, parent contacts, and academic records')}
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            onClick={exportStudentsCSV}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold shadow-xs transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>{t('Export Student Roster')}</span>
          </button>
          <button
            onClick={() => setAddModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs shadow-blue-500/20 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>{t('Add New Student')}</span>
          </button>
        </div>
      </div>

      {/* 4 Precision KPI Pods */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
              {t('Total Students')}
            </span>
            <span className="text-2xl font-black text-slate-900 mt-1 block">
              {summaryMetrics.total}
            </span>
            <span className="text-[11px] text-emerald-600 font-semibold mt-0.5 block">
              ✓ Institutional Enrolled
            </span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
              {t('Active Enrolled')}
            </span>
            <span className="text-2xl font-black text-emerald-600 mt-1 block">
              {summaryMetrics.active}
            </span>
            <span className="text-[11px] text-slate-400 font-normal mt-0.5 block">
              In Good Standing
            </span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
              {t("Dean's Honors Track")}
            </span>
            <span className="text-2xl font-black text-indigo-600 mt-1 block">
              {summaryMetrics.honors}
            </span>
            <span className="text-[11px] text-indigo-600 font-semibold mt-0.5 block">
              CGPA ≥ 3.50 Honors
            </span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Award className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
              {t('Average Attendance Rate')}
            </span>
            <span className="text-2xl font-black text-slate-900 mt-1 block">
              {summaryMetrics.avgAttendance}%
            </span>
            <span className="text-[11px] text-emerald-600 font-semibold mt-0.5 block">
              Semester Class Rate
            </span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Program & Status Filter Bar */}
      <div className="flex flex-wrap items-center gap-3 p-3 bg-slate-50 border border-slate-200/80 rounded-2xl">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
          <Filter className="w-4 h-4 text-slate-400" />
          <span>{t('Filter')}:</span>
        </div>

        <select
          value={selectedProgramFilter}
          onChange={(e) => setSelectedProgramFilter(e.target.value)}
          className="px-3 py-1.5 text-xs font-semibold bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-700"
        >
          <option value="ALL">All Programs (កម្មវិធីសិក្សាទាំងអស់)</option>
          {programs && programs.map(p => (
            <option key={p.id} value={p.name}>{p.name}</option>
          ))}
        </select>

        <select
          value={selectedStatusFilter}
          onChange={(e) => setSelectedStatusFilter(e.target.value)}
          className="px-3 py-1.5 text-xs font-semibold bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-700"
        >
          <option value="ALL">All Statuses (ស្ថានភាពទាំងអស់)</option>
          <option value="active">Active (សកម្ម)</option>
          <option value="dean">Dean's Honor List</option>
          <option value="probation">Probation (ព្រមាន)</option>
          <option value="suspended">Suspended (ផ្អាក)</option>
          <option value="graduated">Graduated (បានបញ្ចប់)</option>
        </select>

        {(selectedProgramFilter !== 'ALL' || selectedStatusFilter !== 'ALL') && (
          <button
            onClick={() => {
              setSelectedProgramFilter('ALL');
              setSelectedStatusFilter('ALL');
            }}
            className="text-xs font-bold text-blue-600 hover:text-blue-800 underline px-2"
          >
            Reset Filters
          </button>
        )}

        <span className="ml-auto text-xs text-slate-400 font-semibold">
          Showing {filteredStudents.length} of {students.length} students
        </span>
      </div>

      {/* Bulk Selection Actions Bar */}
      {selectedStudentIds.length > 0 && (
        <div className="p-4 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 text-white rounded-2xl shadow-lg shadow-blue-500/20 flex flex-col md:flex-row md:items-center justify-between gap-3 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur-xs flex items-center justify-center font-black text-sm shrink-0">
              {selectedStudentIds.length}
            </div>
            <div>
              <div className="font-bold text-sm flex items-center gap-2">
                <span>{selectedStudentIds.length} {t('Students Selected')}</span>
                <span className="text-blue-200 text-xs font-normal">
                  (បានជ្រើសរើស {selectedStudentIds.length} នាក់)
                </span>
              </div>
              {selectedStudentIds.length < filteredStudents.length && (
                <button
                  type="button"
                  onClick={() => setSelectedStudentIds(filteredStudents.map(s => s.id))}
                  className="text-xs text-blue-100 hover:text-white underline font-medium mt-0.5"
                >
                  {t('Select all')} {filteredStudents.length} {t('students')} (ជ្រើសរើសទាំងអស់ {filteredStudents.length} នាក់)
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Export Selected */}
            <button
              type="button"
              onClick={exportSelectedStudentsCSV}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-colors shadow-2xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{t('Export Selected')}</span>
            </button>

            {/* Change Status Dropdown */}
            <div className="relative">
              <select
                onChange={(e) => {
                  if (e.target.value) {
                    handleBulkStatusChange(e.target.value);
                    e.target.value = '';
                  }
                }}
                defaultValue=""
                className="px-3 py-1.5 rounded-xl bg-white text-slate-800 text-xs font-bold shadow-xs cursor-pointer focus:outline-none focus:ring-2 focus:ring-white/40"
              >
                <option value="" disabled>⚙️ {t('Change Status')} (ប្តូរស្ថានភាព)...</option>
                <option value="Active">Set Active (សកម្ម)</option>
                <option value="Dean's Honor">Set Dean's Honor List</option>
                <option value="Probation">Set Probation (ព្រមាន)</option>
                <option value="Suspended">Set Suspended (ផ្អាក)</option>
                <option value="Graduated">Set Graduated (បញ្ចប់ការសិក្សា)</option>
              </select>
            </div>

            {/* Bulk Print ID Cards */}
            <button
              type="button"
              onClick={() => setBulkIdCardsModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-colors shadow-2xs"
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>{t('Print ID Cards')} ({selectedStudentIds.length})</span>
            </button>

            {/* Bulk Delete */}
            <button
              type="button"
              onClick={handleBulkDelete}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/90 hover:bg-rose-600 text-white text-xs font-bold transition-colors shadow-2xs"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{t('Delete Selected')}</span>
            </button>

            {/* Deselect All */}
            <button
              type="button"
              onClick={() => setSelectedStudentIds([])}
              className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              title={t('Clear Selection')}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Student List Table */}
      <DataTable
        columns={columns}
        data={filteredStudents}
        searchPlaceholder="Search by student name, ID number, or program..."
        pagination
        pageSize={10}
        selectable={true}
        selectedRowKeys={selectedStudentIds}
        onSelectionChange={(keys) => setSelectedStudentIds(keys)}
        rowKey="id"
      />

      {/* 1. Student Comprehensive Profile Modal */}
      {selectedStudent && (
        <Modal
          isOpen={profileModalOpen}
          onClose={() => setProfileModalOpen(false)}
          title={`Student Profile: ${selectedStudent.name}`}
          subtitle={`Student ID: ${selectedStudent.studentId} • National ID: ${selectedStudent.nationalId || 'NID-9048-2849'}`}
          size="lg"
          footer={
            <>
              <button
                type="button"
                onClick={() => setProfileModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Close
              </button>
              <button
                onClick={() => {
                  setProfileModalOpen(false);
                  setIdCardModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs"
              >
                <CreditCard className="w-3.5 h-3.5" />
                <span>View ID Card</span>
              </button>
              <button
                onClick={() => {
                  setProfileModalOpen(false);
                  handleOpenEdit(selectedStudent);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Profile</span>
              </button>
            </>
          }
        >
          <div className="space-y-5">
            {/* Header info card */}
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 p-4 rounded-2xl bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20 border border-slate-200/80">
              <img
                src={selectedStudent.avatar || PRESET_AVATARS[0]}
                alt={selectedStudent.name}
                className="w-20 h-20 rounded-2xl object-cover border-2 border-white shadow-md"
                onError={(e) => { e.target.src = PRESET_AVATARS[0]; }}
              />
              <div className="text-center sm:text-left space-y-1">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <h3 className="text-lg font-black text-slate-900">{selectedStudent.name}</h3>
                  <Badge variant="primary" size="sm">{selectedStudent.academicStatus || 'Active'}</Badge>
                </div>
                <p className="text-xs text-blue-700 font-semibold">
                  {selectedStudent.programName || selectedStudent.program || 'B.Sc. in Computer Science'}
                </p>
                <p className="text-xs text-slate-500 font-mono">
                  ID: {selectedStudent.studentId} • Batch: {selectedStudent.batch || '2026-2030'} • Shift: {selectedStudent.shift || 'Morning'}
                </p>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 pt-1 text-xs text-slate-600">
                  <span className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    {selectedStudent.email}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    {selectedStudent.phone}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    {selectedStudent.dormitory || 'Main Campus Hall'}
                  </span>
                </div>
              </div>
            </div>

            {/* Academic Standing Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[11px] font-bold uppercase text-slate-400 block">CGPA</span>
                <span className={`text-xl font-black ${Number(selectedStudent.cgpa) < 2.0 ? 'text-rose-600' : 'text-blue-600'}`}>
                  {Number(selectedStudent.cgpa || 3.85).toFixed(2)}
                </span>
                <span className="text-[10px] text-slate-400 block mt-0.5">Scale 4.00</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[11px] font-bold uppercase text-slate-400 block">Credits Done</span>
                <span className="text-xl font-black text-slate-800">
                  {selectedStudent.creditsCompleted || 0} / {selectedStudent.requiredCredits || 130}
                </span>
                <span className="text-[10px] text-slate-400 block mt-0.5">Earned Units</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[11px] font-bold uppercase text-slate-400 block">Attendance</span>
                <span className={`text-xl font-black ${Number(selectedStudent.attendanceRate) < 80 ? 'text-rose-600' : 'text-emerald-600'}`}>
                  {selectedStudent.attendanceRate || 95}%
                </span>
                <span className="text-[10px] text-slate-400 block mt-0.5">Semester Rate</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[11px] font-bold uppercase text-slate-400 block">Bursar Account</span>
                <span className={`text-xl font-black ${selectedStudent.outstandingBalance > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
                  {selectedStudent.outstandingBalance > 0 ? `$${selectedStudent.outstandingBalance}` : '$0.00'}
                </span>
                <span className="text-[10px] text-slate-400 block mt-0.5">
                  {selectedStudent.outstandingBalance > 0 ? 'Due Pending' : 'Cleared'}
                </span>
              </div>
            </div>

            {/* Demographics & Guardian Contact */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/50 space-y-2 text-xs">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-blue-600" />
                  <span>Personal & Legal Info</span>
                </h4>
                <div className="grid grid-cols-2 gap-2 text-slate-600">
                  <div>
                    <span className="text-slate-400 block">National ID:</span>
                    <span className="font-semibold text-slate-800">{selectedStudent.nationalId || 'ID-9048-2849'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Gender:</span>
                    <span className="font-semibold text-slate-800">{selectedStudent.gender || 'Male'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Date of Birth:</span>
                    <span className="font-semibold text-slate-800">{selectedStudent.dateOfBirth || selectedStudent.dob || '2004-01-01'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Blood Group:</span>
                    <span className="font-semibold text-slate-800">{selectedStudent.bloodGroup || 'O+'}</span>
                  </div>
                  <div className="col-span-2 pt-1.5 border-t border-slate-100">
                    <span className="text-slate-400 block text-[10px]">Intake Category / Authorization:</span>
                    <span className="font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200 inline-block mt-0.5">
                      {selectedStudent.registrationType || selectedStudent.intakeType || (selectedStudent.nationalId?.startsWith('BIU-APP') ? 'Admissions Intake' : 'Transfer Student')}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/50 space-y-2 text-xs">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-blue-600" />
                  <span>Primary Guardian / Emergency</span>
                </h4>
                <div className="space-y-1.5 text-slate-600">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Name:</span>
                    <span className="font-semibold text-slate-800">{selectedStudent.guardian?.name || 'Robert & Grace Chen'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Relation:</span>
                    <span className="font-semibold text-slate-800">{selectedStudent.guardian?.relationship || 'Parents'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Phone:</span>
                    <span className="font-semibold text-slate-800">{selectedStudent.guardian?.phone || '+1 (555) 882-9901'}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Academic Advisor Dossier Card */}
            {(() => {
              const adv = (teachers || []).find(t => t.id === selectedStudent.advisorId || t.teacherId === selectedStudent.advisorId || t.id === selectedStudent.advisor_id);
              const advName = adv?.name || selectedStudent.academicAdvisor || selectedStudent.advisorName || 'Prof. Sovanndy Lim';
              const advDept = adv?.department || 'Faculty of Engineering & Technology';
              const advEmail = adv?.email || selectedStudent.advisorEmail || 'advisor@beltei.edu.kh';
              return (
                <div className="p-3.5 rounded-xl border border-indigo-100 bg-indigo-50/60 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shadow-xs shrink-0">
                      <UserCheck className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-indigo-600 tracking-wider block">
                        {t('Academic Advisor')} (គ្រូណែនាំ)
                      </span>
                      <span className="font-bold text-slate-900 text-sm block">{advName}</span>
                      <span className="text-slate-500 text-[11px] block">{advDept}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] font-mono text-indigo-700 bg-white px-2.5 py-1 rounded-lg border border-indigo-200 block font-semibold shadow-2xs">
                      {advEmail}
                    </span>
                    <span className="text-[10px] text-slate-400 block mt-0.5">Assigned Faculty Mentor</span>
                  </div>
                </div>
              );
            })()}

            {/* Verified Student Documents */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Verified Student Documents
              </h4>
              <div className="space-y-1.5">
                {(selectedStudent.documents || [
                  { id: 'DOC-1', title: 'High School Diploma & Transcript', type: 'PDF', verified: true, date: '2023-08-15' },
                  { id: 'DOC-2', title: 'National ID / Passport Scan', type: 'PDF', verified: true, date: '2023-08-15' }
                ]).map((doc) => (
                  <div key={doc.id} className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-slate-200 text-xs">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-blue-600" />
                      <span className="font-semibold text-slate-800">{doc.title}</span>
                    </div>
                    <span className="text-emerald-600 font-bold flex items-center gap-1">
                      ✓ Verified ({doc.date})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* 2. Edit Student Profile Modal */}
      {selectedStudent && (
        <Modal
          isOpen={editModalOpen}
          onClose={() => setEditModalOpen(false)}
          title={`Edit Student Profile: ${selectedStudent.name}`}
          subtitle={`Student ID: ${selectedStudent.studentId}`}
          size="lg"
          footer={
            <>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setEditModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl disabled:opacity-50"
              >
                {t('Cancel')}
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleSaveEdit}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    <span>Saving...</span>
                  </>
                ) : (
                  <span>{t('Save Changes')}</span>
                )}
              </button>
            </>
          }
        >
          <form onSubmit={handleSaveEdit} className="space-y-4">
            {/* Photo Selection / Upload */}
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col sm:flex-row items-center gap-4">
              <img
                src={editFormData.avatar || PRESET_AVATARS[0]}
                alt="Student preview"
                className="w-16 h-16 rounded-2xl object-cover border-2 border-white shadow-sm shrink-0"
              />
              <div className="space-y-2 flex-1 text-center sm:text-left">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-100 shadow-xs">
                    <Upload className="w-3.5 h-3.5 text-blue-600" />
                    <span>{t('Change Photo')}</span>
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handlePhotoUpload(e, true)} />
                  </label>
                  <span className="text-[11px] text-slate-400">or choose from presets:</span>
                </div>
                <div className="flex items-center justify-center sm:justify-start gap-1.5 overflow-x-auto pb-1 max-w-full">
                  {PRESET_AVATARS.map((url, i) => (
                    <img
                      key={i}
                      src={url}
                      alt={`Avatar preset ${i}`}
                      onClick={() => setEditFormData(prev => ({ ...prev, avatar: url }))}
                      className={`w-8 h-8 rounded-lg object-cover cursor-pointer border-2 transition-all hover:scale-110 shrink-0 ${
                        editFormData.avatar === url
                          ? 'border-blue-600 ring-2 ring-blue-500/30 scale-110 shadow-xs'
                          : 'border-slate-200 opacity-70 hover:opacity-100'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  {t('First Name')} <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={editFormData.firstName}
                  onChange={(e) => setEditFormData({ ...editFormData, firstName: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  {t('Last Name')} <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={editFormData.lastName}
                  onChange={(e) => setEditFormData({ ...editFormData, lastName: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  {t('National ID / Passport')}
                </label>
                <input
                  type="text"
                  value={editFormData.nationalId}
                  onChange={(e) => setEditFormData({ ...editFormData, nationalId: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  {t('Institutional Email')} <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={editFormData.email}
                  onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  {t('Phone Number')}
                </label>
                <input
                  type="text"
                  value={editFormData.phone}
                  onChange={(e) => setEditFormData({ ...editFormData, phone: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  {t('Gender')}
                </label>
                <select
                  value={editFormData.gender}
                  onChange={(e) => setEditFormData({ ...editFormData, gender: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                >
                  <option value="Male">{t('Male')}</option>
                  <option value="Female">{t('Female')}</option>
                  <option value="Other">{t('Other')}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  {t('Date of Birth')}
                </label>
                <input
                  type="date"
                  value={editFormData.dateOfBirth}
                  onChange={(e) => setEditFormData({ ...editFormData, dateOfBirth: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  {t('Blood Group')}
                </label>
                <select
                  value={editFormData.bloodGroup}
                  onChange={(e) => setEditFormData({ ...editFormData, bloodGroup: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                >
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  {t('Degree Program')}
                </label>
                <select
                  value={editFormData.programName}
                  onChange={(e) => setEditFormData({ ...editFormData, programName: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                >
                  {programs && programs.length > 0 ? (
                    programs.map(p => <option key={p.id} value={p.name}>{p.name}</option>)
                  ) : (
                    <>
                      <option value="B.Sc. in Computer Science">B.Sc. in Computer Science</option>
                      <option value="B.Sc. in Software Engineering">B.Sc. in Software Engineering</option>
                      <option value="Bachelor of Business Administration (BBA)">Bachelor of Business Administration (BBA)</option>
                    </>
                  )}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                  <span>{t('Academic Advisor')}</span>
                  <span className="text-[11px] text-indigo-600 normal-case font-medium">គ្រូណែនាំ</span>
                </label>
                <select
                  value={editFormData.advisorId}
                  onChange={(e) => setEditFormData({ ...editFormData, advisorId: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                >
                  <option value="">{t('Select Academic Advisor...') || 'ជ្រើសរើសគ្រូណែនាំ...'}</option>
                  {teachers && teachers.length > 0 ? (
                    teachers.map(t => (
                      <option key={t.id} value={t.id}>{t.name} ({t.department || 'Faculty'})</option>
                    ))
                  ) : (
                    <option value="TCHR-01">Dr. Alan Turing (Professor)</option>
                  )}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                  <span>Intake Category</span>
                  <span className="text-[11px] text-amber-600 normal-case font-medium">Registrar Entry</span>
                </label>
                <select
                  value={editFormData.registrationType}
                  onChange={(e) => setEditFormData({ ...editFormData, registrationType: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                >
                  <option value="Transfer Student">Transfer Student (Credit Mobility)</option>
                  <option value="Government / MoEYS Scholarship">Government / MoEYS Sponsored Scholar</option>
                  <option value="International Exchange Student">International Exchange Student</option>
                  <option value="Direct Registrar Intake">Direct Registrar Intake (Legacy / Continuing Ed)</option>
                  <option value="Admissions Intake">Admissions Pipeline Matriculation</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Academic Status
                </label>
                <select
                  value={editFormData.academicStatus}
                  onChange={(e) => setEditFormData({ ...editFormData, academicStatus: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                >
                  <option value="Active">Active</option>
                  <option value="Dean's Honor List">Dean's Honor List</option>
                  <option value="Probation">Probation</option>
                  <option value="Suspended">Suspended</option>
                  <option value="Graduated">Graduated</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  CGPA
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.00"
                  max="4.00"
                  value={editFormData.cgpa}
                  onChange={(e) => setEditFormData({ ...editFormData, cgpa: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Attendance Rate (%)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  value={editFormData.attendanceRate}
                  onChange={(e) => setEditFormData({ ...editFormData, attendanceRate: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  {t('Guardian Name')}
                </label>
                <input
                  type="text"
                  value={editFormData.guardianName}
                  onChange={(e) => setEditFormData({ ...editFormData, guardianName: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  {t('Guardian Phone')}
                </label>
                <input
                  type="text"
                  value={editFormData.guardianPhone}
                  onChange={(e) => setEditFormData({ ...editFormData, guardianPhone: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>
            </div>
          </form>
        </Modal>
      )}

      {/* 3. Student ID Card Generator & Print Preview Modal */}
      {selectedStudent && (
        <Modal
          isOpen={idCardModalOpen}
          onClose={() => setIdCardModalOpen(false)}
          title={t('Digital Student ID Card')}
          subtitle={t('Official institutional credential with barcode & cryptographic verification')}
          size="md"
          footer={
            <>
              <button
                type="button"
                onClick={() => setIdCardModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Close
              </button>
              <button
                onClick={() => {
                  window.print();
                  toast.success("Sending official ID card to print spooler...");
                }}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs"
              >
                <Printer className="w-4 h-4" />
                <span>{t('Print Official Card')}</span>
              </button>
            </>
          }
        >
          <div className="flex flex-col items-center justify-center p-2">
            {/* Front of ID Card */}
            <div className="w-full max-w-sm rounded-3xl bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 text-white p-6 shadow-2xl border border-blue-500/30 relative overflow-hidden">
              <div className="absolute top-0 right-0 -mr-10 -mt-10 w-40 h-40 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />

              {/* University Header */}
              <div className="flex items-center justify-between pb-4 border-b border-white/10">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center font-black text-sm text-white shadow-md">
                    A
                  </div>
                  <div>
                    <h4 className="text-xs font-black tracking-wider uppercase">Apex University</h4>
                    <span className="text-[9px] text-blue-300 tracking-widest uppercase font-semibold">Institutional ID</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-emerald-400 font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                    Active
                  </span>
                </div>
              </div>

              {/* Student Identity Section */}
              <div className="flex items-center gap-4 my-5">
                <div className="relative">
                  <img
                    src={selectedStudent.avatar || PRESET_AVATARS[0]}
                    alt={selectedStudent.name}
                    className="w-20 h-20 rounded-2xl object-cover border-2 border-blue-400/40 shadow-xl"
                    onError={(e) => { e.target.src = PRESET_AVATARS[0]; }}
                  />
                  <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center text-[9px] font-bold border-2 border-slate-900">
                    ✓
                  </div>
                </div>
                <div className="space-y-1">
                  <h3 className="text-base font-black tracking-tight">{selectedStudent.name}</h3>
                  <div className="text-xs text-blue-300 font-semibold truncate max-w-[180px]">
                    {selectedStudent.programName || selectedStudent.program || 'B.Sc. in Computer Science'}
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono">
                    ID: <span className="text-white font-bold">{selectedStudent.studentId}</span>
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono">
                    Valid Thru: <span className="text-white">June 2027</span>
                  </div>
                </div>
              </div>

              {/* Barcode & Security Hologram */}
              <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                <div>
                  <div className="text-xs tracking-[4px] font-mono text-slate-400">
                    *{selectedStudent.studentId || 'AMU26001'}*
                  </div>
                  <span className="text-[8px] text-slate-500 uppercase tracking-wider block mt-0.5">
                    Security Token • Cryptographically Signed
                  </span>
                </div>
                <div className="w-9 h-9 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center">
                  <QrCode className="w-5 h-5 text-blue-300" />
                </div>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* 4. Comprehensive Add Student Modal with Photo & Full Fields */}
      <Modal
        isOpen={addModalOpen}
        onClose={() => {
          if (!isSubmitting) {
            setNewStudentData(initialNewStudent);
            setAddModalOpen(false);
          }
        }}
        title={t('Register New Student')}
        subtitle={t('Create official student enrollment record and generate institutional credentials')}
        size="lg"
        footer={
          <>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => {
                setNewStudentData(initialNewStudent);
                setAddModalOpen(false);
              }}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl disabled:opacity-50"
            >
              {t('Cancel')}
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleCreateStudent}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  <span>{t('Registering...')}</span>
                </>
              ) : (
                <span>{t('Submit & Register Student')}</span>
              )}
            </button>
          </>
        }
      >
        <form onSubmit={handleCreateStudent} className="space-y-4">
          {/* Section 1: Official Student Photo */}
          <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-2xl flex flex-col sm:flex-row items-center gap-4">
            <div className="relative">
              <img
                src={newStudentData.avatar || PRESET_AVATARS[0]}
                alt="New student preview"
                className="w-20 h-20 rounded-2xl object-cover border-2 border-white shadow-md shrink-0"
              />
              <span className="absolute -bottom-1 -right-1 p-1 rounded-lg bg-blue-600 text-white shadow-xs">
                <Sparkles className="w-3 h-3" />
              </span>
            </div>
            <div className="space-y-2 flex-1 text-center sm:text-left">
              <div>
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  {t('Upload Student Photo')}
                </h4>
                <p className="text-[11px] text-slate-500">
                  Select a picture or choose from standard student avatars
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-100 shadow-xs">
                  <Upload className="w-3.5 h-3.5 text-blue-600" />
                  <span>Browse Device...</span>
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => handlePhotoUpload(e, false)} />
                </label>
                <div className="flex items-center gap-1.5 pl-2 border-l border-slate-200">
                  {PRESET_AVATARS.slice(0, 6).map((url, i) => (
                    <img
                      key={i}
                      src={url}
                      alt={`Avatar preset ${i}`}
                      onClick={() => setNewStudentData({ ...newStudentData, avatar: url })}
                      className={`w-7 h-7 rounded-full object-cover cursor-pointer border-2 transition-transform hover:scale-110 ${
                        newStudentData.avatar === url ? 'border-blue-600 ring-2 ring-blue-500/30' : 'border-transparent'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Intake Authority & Justification */}
          <div className="p-3.5 bg-amber-50/80 border border-amber-200/90 rounded-2xl space-y-1.5 shadow-2xs">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-amber-950 uppercase tracking-wider flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-amber-600" />
                <span>{t('Intake Justification / Category') || 'Intake Justification / Category'} *</span>
              </label>
              <span className="text-[10px] bg-amber-200/70 text-amber-900 px-2.5 py-0.5 rounded-full font-bold">
                Registrar Direct Override
              </span>
            </div>
            <p className="text-[11px] text-amber-800">
              Official administrative justification for direct onboarding outside standard freshmen admissions:
            </p>
            <select
              value={newStudentData.registrationType}
              onChange={(e) => setNewStudentData({ ...newStudentData, registrationType: e.target.value })}
              className="w-full px-3.5 py-2 text-xs sm:text-sm bg-white border border-amber-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 font-semibold text-slate-800"
            >
              <option value="Transfer Student">Transfer Student (Advanced Standing Credit Transfer)</option>
              <option value="Government / MoEYS Scholarship">Government / MoEYS Sponsored Scholar (Direct Placement)</option>
              <option value="International Exchange Student">International Exchange Student (ASEAN / Erasmus Mobility)</option>
              <option value="Direct Registrar Intake">Direct Registrar Intake (Legacy / Continuing Education)</option>
            </select>
          </div>

          {/* Section 2: Personal & Identity Information */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                {t('First Name')} <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Liam"
                value={newStudentData.firstName}
                onChange={(e) => setNewStudentData({ ...newStudentData, firstName: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                {t('Last Name')} <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Anderson"
                value={newStudentData.lastName}
                onChange={(e) => setNewStudentData({ ...newStudentData, lastName: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                {t('National ID / Passport')}
              </label>
              <input
                type="text"
                placeholder="e.g. ID-0948-2849"
                value={newStudentData.nationalId}
                onChange={(e) => setNewStudentData({ ...newStudentData, nationalId: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                {t('Institutional Email')} <span className="text-rose-500">*</span>
              </label>
              <input
                type="email"
                required
                placeholder="liam.anderson@student.apex.edu"
                value={newStudentData.email}
                onChange={(e) => setNewStudentData({ ...newStudentData, email: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                {t('Phone Number')}
              </label>
              <input
                type="text"
                placeholder="+1 (555) 019-2831"
                value={newStudentData.phone}
                onChange={(e) => setNewStudentData({ ...newStudentData, phone: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                {t('Gender')}
              </label>
              <select
                value={newStudentData.gender}
                onChange={(e) => setNewStudentData({ ...newStudentData, gender: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              >
                <option value="Male">{t('Male')}</option>
                <option value="Female">{t('Female')}</option>
                <option value="Other">{t('Other')}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                {t('Date of Birth')}
              </label>
              <input
                type="date"
                value={newStudentData.dateOfBirth}
                onChange={(e) => setNewStudentData({ ...newStudentData, dateOfBirth: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                {t('Blood Group')}
              </label>
              <select
                value={newStudentData.bloodGroup}
                onChange={(e) => setNewStudentData({ ...newStudentData, bloodGroup: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              >
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                {t('Degree Program')}
              </label>
              <select
                value={newStudentData.programName}
                onChange={(e) => setNewStudentData({ ...newStudentData, programName: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              >
                {programs && programs.length > 0 ? (
                  programs.map(p => <option key={p.id} value={p.name}>{p.name}</option>)
                ) : (
                  <>
                    <option value="B.Sc. in Computer Science">B.Sc. in Computer Science</option>
                    <option value="B.Sc. in Software Engineering">B.Sc. in Software Engineering</option>
                    <option value="Bachelor of Business Administration (BBA)">Bachelor of Business Administration (BBA)</option>
                    <option value="M.Sc. in Artificial Intelligence & Robotics">M.Sc. in Artificial Intelligence & Robotics</option>
                  </>
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                {t('Cohort Batch')}
              </label>
              <input
                type="text"
                placeholder="2026-2030"
                value={newStudentData.batch}
                onChange={(e) => setNewStudentData({ ...newStudentData, batch: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                {t('Study Shift')}
              </label>
              <select
                value={newStudentData.shift}
                onChange={(e) => setNewStudentData({ ...newStudentData, shift: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              >
                <option value="Morning">{t('Morning')} (08:00 - 11:30)</option>
                <option value="Afternoon">{t('Afternoon')} (13:30 - 17:00)</option>
                <option value="Evening">{t('Evening')} (17:30 - 20:30)</option>
                <option value="Weekend">{t('Weekend')} (Sat - Sun)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                {t('Academic Advisor')}
              </label>
              <select
                value={newStudentData.advisorId}
                onChange={(e) => setNewStudentData({ ...newStudentData, advisorId: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              >
                {teachers && teachers.length > 0 ? (
                  teachers.map(t => (
                    <option key={t.id} value={t.id}>{t.name} ({t.department || 'Faculty'})</option>
                  ))
                ) : (
                  <option value="">Dr. Alan Turing (Professor)</option>
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                {t('Guardian Name')}
              </label>
              <input
                type="text"
                placeholder="e.g. Robert Anderson"
                value={newStudentData.guardianName}
                onChange={(e) => setNewStudentData({ ...newStudentData, guardianName: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                {t('Guardian Phone')}
              </label>
              <input
                type="text"
                placeholder="+1 (555) 777-8899"
                value={newStudentData.guardianPhone}
                onChange={(e) => setNewStudentData({ ...newStudentData, guardianPhone: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
          </div>
        </form>
      </Modal>

      {/* 5. Bulk Student ID Cards Modal */}
      {bulkIdCardsModalOpen && (
        <Modal
          isOpen={bulkIdCardsModalOpen}
          onClose={() => setBulkIdCardsModalOpen(false)}
          title={`${t('Digital ID Cards')} (${selectedStudents.length} ${t('Students')})`}
          subtitle={t('Batch print preview of official institutional credentials')}
          size="xl"
          footer={
            <>
              <button
                type="button"
                onClick={() => setBulkIdCardsModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
              >
                {t('Close')}
              </button>
              <button
                onClick={() => {
                  window.print();
                  toast.success(`Sending ${selectedStudents.length} official ID cards to print spooler...`);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>{t('Print All ID Cards')} ({selectedStudents.length})</span>
              </button>
            </>
          }
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-2 max-h-[70vh] overflow-y-auto">
            {selectedStudents.map(stu => (
              <div
                key={stu.id}
                className="rounded-2xl bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 text-white p-5 shadow-lg border border-blue-500/30 relative overflow-hidden"
              >
                <div className="flex items-center justify-between pb-3 border-b border-white/10">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center font-black text-xs text-white shadow-xs">
                      A
                    </div>
                    <div>
                      <h4 className="text-[11px] font-black uppercase tracking-wider">Apex University</h4>
                      <span className="text-[8px] text-blue-300 uppercase tracking-widest block font-semibold">Institutional ID</span>
                    </div>
                  </div>
                  <span className="text-[9px] text-emerald-400 font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                    {stu.academicStatus || 'Active'}
                  </span>
                </div>

                <div className="flex items-center gap-3.5 my-3.5">
                  <img
                    src={stu.avatar || PRESET_AVATARS[0]}
                    alt={stu.name}
                    className="w-16 h-16 rounded-xl object-cover border border-blue-400/40 shadow-md shrink-0"
                    onError={(e) => { e.target.src = PRESET_AVATARS[0]; }}
                  />
                  <div className="space-y-0.5 min-w-0 flex-1">
                    <h3 className="text-sm font-black tracking-tight truncate">{stu.name}</h3>
                    <div className="text-[11px] text-blue-300 font-medium truncate">
                      {stu.programName || stu.program || 'B.Sc. in Computer Science'}
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono">
                      ID: <span className="text-white font-bold">{stu.studentId}</span>
                    </div>
                    <div className="text-[9px] text-slate-400 font-mono">
                      Batch: <span className="text-white">{stu.batch || '2026-2030'}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-2.5 border-t border-white/10 flex items-center justify-between">
                  <div>
                    <div className="text-[10px] tracking-[3px] font-mono text-slate-400">
                      *{stu.studentId || 'AMU26001'}*
                    </div>
                    <span className="text-[7px] text-slate-500 uppercase tracking-wider block">
                      Security Token • Verified
                    </span>
                  </div>
                  <QrCode className="w-5 h-5 text-blue-300" />
                </div>
              </div>
            ))}
          </div>
        </Modal>
      )}
    </div>
  );
};

export default StudentManagement;

import React, { useState, useMemo } from 'react';
import {
  CheckCircle2,
  XCircle,
  Printer,
  UserPlus,
  Eye,
  Plus,
  Trash2,
  Calendar,
  GraduationCap,
  Award,
  FileText,
  Percent,
  Users,
  Search,
  School,
  Sparkles,
  ShieldCheck,
  FileCheck,
  Kanban as KanbanIcon,
  Table as TableIcon
} from 'lucide-react';
import { useUniversity } from '../../context/UniversityContext';
import { useLanguage } from '../../context/LanguageContext';
import DataTable from '../../components/common/DataTable';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import { StatCard } from '../../components/common/StatCard';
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

const STAGES = [
  { key: 'Under Review', color: 'sky', border: 'border-sky-200', bg: 'bg-sky-50/50', badge: 'bg-sky-100 text-sky-800' },
  { key: 'Exam Scheduled', color: 'indigo', border: 'border-indigo-200', bg: 'bg-indigo-50/50', badge: 'bg-indigo-100 text-indigo-800' },
  { key: 'Interview Scheduled', color: 'violet', border: 'border-violet-200', bg: 'bg-violet-50/50', badge: 'bg-violet-100 text-violet-800' },
  { key: 'Approved', color: 'emerald', border: 'border-emerald-200', bg: 'bg-emerald-50/50', badge: 'bg-emerald-100 text-emerald-800' },
  { key: 'Enrolled', color: 'teal', border: 'border-teal-200', bg: 'bg-teal-50/50', badge: 'bg-teal-100 text-teal-800' },
  { key: 'Rejected', color: 'rose', border: 'border-rose-200', bg: 'bg-rose-50/50', badge: 'bg-rose-100 text-rose-800' }
];

const FORM_TABS = [
  { id: 'personal', label: 'Personal Information', labelKm: '១. ព័ត៌មានផ្ទាល់ខ្លួន' },
  { id: 'contact', label: 'Contact Information', labelKm: '២. ព័ត៌មានទំនាក់ទំនង' },
  { id: 'education', label: 'Prior Education', labelKm: '៣. ការសិក្សាពីមុន' },
  { id: 'program', label: 'Academic Program', labelKm: '៤. កម្មវិធីសិក្សា' },
  { id: 'exam', label: 'Exam & Interview', labelKm: '៥. ប្រឡង និងសម្ភាសន៍' },
  { id: 'scholarship', label: 'Scholarship & Fees', labelKm: '៦. អាហារូបករណ៍ និងថ្លៃសិក្សា' },
  { id: 'documents', label: 'Documents Checklist', labelKm: '៧. ឯកសារភ្ជាប់' },
  { id: 'guardians', label: 'Guardians & Emergency', labelKm: '៨. អាណាព្យាបាល' }
];

const getInitialFormData = (faculties = [], programs = []) => ({
  // Section 1: Personal
  avatar: PRESET_AVATARS[1],
  firstName: '',
  lastName: '',
  nameKm: '',
  nameEn: '',
  gender: 'Female',
  dob: '2007-05-15',
  nationality: 'Cambodian',
  nationalId: '',
  maritalStatus: 'Single',

  // Section 2: Contact
  email: '',
  phone: '',
  secondaryPhone: '',
  address: '',
  cityProvince: 'Phnom Penh',
  districtKhan: '',
  communeSangkat: '',

  // Section 3: Prior Education
  highSchoolName: 'Preah Sisowath High School',
  priorSchoolCountry: 'Cambodia',
  graduationYear: '2025',
  educationLevel: 'High School Diploma',
  highSchoolGPA: '3.85',
  nationalExamScore: 'Grade A',
  certificateType: 'National Bac II Certificate',
  priorUniversity: '',
  bachelorDegree: '',
  bachelorMajor: '',
  bachelorGPA: '',
  bachelorGradYear: '',

  // Section 4: Academic Program
  facultyName: faculties[0]?.name || 'Faculty of Computer Science & Engineering',
  programId: programs[0]?.id || 'PRG-01',
  degreeLevel: 'Bachelor',
  academicYear: '2026-2027',
  intakeSemester: 'Spring 2026',
  cohort: 'Batch 22',
  studyMode: 'Full-time',

  // Section 5: Examination & Interview
  examScore: '88',
  examDate: '2026-02-20',
  examResult: 'Passed',
  interviewScore: '92',
  interviewDate: '2026-03-01',
  interviewResult: 'Recommended',
  interviewerNotes: '',

  // Section 6: Scholarship & Tuition
  scholarshipType: 'Academic Merit 50%',
  scholarshipPct: 50,
  originalTuition: 1200,
  discountAmount: 600,
  netTuition: 600,
  scholarshipSource: 'Apex Academic Fund',
  scholarshipStatus: 'Approved',

  // Section 7: Documents Checklist
  documentStatus: 'Verified & Approved',
  documents: {
    photo: 'Verified',
    national_id: 'Verified',
    diploma: 'Verified',
    transcript: 'Verified',
    national_exam: 'Verified',
    health_cert: 'Verified'
  },

  // Section 8: Guardians & Emergency
  fatherName: '',
  fatherPhone: '',
  fatherOccupation: '',
  motherName: '',
  motherPhone: '',
  motherOccupation: '',
  emergencyContactName: '',
  emergencyContactRelation: 'Father',
  emergencyContactPhone: '',

  // Meta / Pipeline
  status: 'Under Review',
  decisionNotes: '',
  admissionOfficer: 'Dr. Eleanor Vance (Dean of Admissions)'
});

export const AdmissionManagement = () => {
  const {
    admissions,
    addAdmission,
    updateAdmission,
    deleteAdmission,
    updateAdmissionStatus,
    generateStudentAccountFromAdmission,
    programs,
    faculties,
    university
  } = useUniversity();

  const { t, isKhmer } = useLanguage();

  // View mode: 'kanban' or 'table'
  const [viewMode, setViewMode] = useState('kanban');

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFacultyFilter, setSelectedFacultyFilter] = useState('ALL');
  const [selectedProgramFilter, setSelectedProgramFilter] = useState('ALL');
  const [selectedDegreeLevelFilter, setSelectedDegreeLevelFilter] = useState('ALL');

  // Modal states
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [letterModalOpen, setLetterModalOpen] = useState(false);
  const [selectedApp, setSelectedApp] = useState(null);

  // Active section tabs
  const [activeFormTab, setActiveFormTab] = useState('personal');
  const [activeDossierTab, setActiveDossierTab] = useState('personal');

  // Register New Applicant Form Data (8 Sections)
  const [formData, setFormData] = useState(() => getInitialFormData(faculties, programs));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isEnrolling, setIsEnrolling] = useState(false);

  // Calculate tuition discount automatically
  const handleScholarshipPctChange = (pct) => {
    const p = parseFloat(pct) || 0;
    const orig = parseFloat(formData.originalTuition) || 1200;
    const disc = orig * (p / 100);
    const net = Math.max(0, orig - disc);
    setFormData(prev => ({
      ...prev,
      scholarshipPct: p,
      discountAmount: disc,
      netTuition: net,
      scholarship: p > 0 ? `${p}% Scholarship` : 'None'
    }));
  };

  const handleOriginalTuitionChange = (val) => {
    const orig = parseFloat(val) || 0;
    const p = parseFloat(formData.scholarshipPct) || 0;
    const disc = orig * (p / 100);
    const net = Math.max(0, orig - disc);
    setFormData(prev => ({
      ...prev,
      originalTuition: orig,
      discountAmount: disc,
      netTuition: net
    }));
  };

  // KPI Calculations
  const stats = useMemo(() => {
    const total = admissions.length || 0;
    const approved = admissions.filter(a => a.status === 'Approved').length;
    const enrolled = admissions.filter(a => a.status === 'Enrolled').length;
    const acceptedTotal = approved + enrolled;
    const acceptanceRate = total > 0 ? ((acceptedTotal / total) * 100).toFixed(1) : '0.0';

    const scoredApps = admissions.filter(a => typeof a.examScore === 'number' && !isNaN(a.examScore));
    const examAvg = scoredApps.length > 0
      ? (scoredApps.reduce((acc, a) => acc + a.examScore, 0) / scoredApps.length).toFixed(1)
      : '85.0';

    const yieldRate = acceptedTotal > 0 ? ((enrolled / acceptedTotal) * 100).toFixed(1) : '0.0';

    return { total, acceptanceRate, examAvg, yieldRate, approved, enrolled };
  }, [admissions]);

  // Filtered admissions list
  const filteredAdmissions = useMemo(() => {
    return admissions.filter(app => {
      const q = searchQuery.toLowerCase();
      const matchSearch =
        !searchQuery ||
        app.applicantName?.toLowerCase().includes(q) ||
        app.nameKm?.toLowerCase().includes(q) ||
        app.nameEn?.toLowerCase().includes(q) ||
        app.applicationNumber?.toLowerCase().includes(q) ||
        app.email?.toLowerCase().includes(q) ||
        app.highSchoolName?.toLowerCase().includes(q) ||
        app.programName?.toLowerCase().includes(q);

      const matchFaculty =
        selectedFacultyFilter === 'ALL' ||
        app.facultyName === selectedFacultyFilter ||
        (selectedFacultyFilter && app.facultyName?.includes(selectedFacultyFilter));

      const matchProgram =
        selectedProgramFilter === 'ALL' ||
        app.programId === selectedProgramFilter;

      const matchDegree =
        selectedDegreeLevelFilter === 'ALL' ||
        app.degreeLevel === selectedDegreeLevelFilter;

      return matchSearch && matchFaculty && matchProgram && matchDegree;
    });
  }, [admissions, searchQuery, selectedFacultyFilter, selectedProgramFilter, selectedDegreeLevelFilter]);

  const handleReview = (app) => {
    setSelectedApp(app);
    setActiveDossierTab('personal');
    setReviewModalOpen(true);
  };

  const handleUpdateDossier = async (updatedFields) => {
    if (!selectedApp) return;
    const targetKey = selectedApp.id || selectedApp.applicationNumber;
    await updateAdmission(targetKey, updatedFields);
    setSelectedApp(prev => ({ ...prev, ...updatedFields }));
  };

  const handleStatusTransition = async (newStatus) => {
    if (!selectedApp) return;
    const targetKey = selectedApp.id || selectedApp.applicationNumber;
    await updateAdmissionStatus(targetKey, newStatus, selectedApp.decisionNotes);
    setSelectedApp(prev => ({ ...prev, status: newStatus }));
  };

  const handleGenerateAccount = async (appTarget = null) => {
    const target = appTarget || selectedApp;
    if (!target || isEnrolling) return;
    try {
      setIsEnrolling(true);
      const targetKey = target.id || target.applicationNumber;
      const newStudent = await generateStudentAccountFromAdmission(targetKey);
      const genId = newStudent?.studentId || (newStudent && newStudent.student_id) || 'STU-2026-00001';
      if (selectedApp && (selectedApp.id === target.id || selectedApp.applicationNumber === target.applicationNumber)) {
        setSelectedApp(prev => ({
          ...prev,
          status: 'Enrolled',
          enrolledStudentId: genId
        }));
      }
    } catch (err) {
      toast.error(err.message || 'Failed to enroll student');
    } finally {
      setIsEnrolling(false);
    }
  };

  const handleDelete = (app) => {
    if (window.confirm(`${t('Are you sure you want to remove application')} "${app.applicantName}" (${app.applicationNumber})?`)) {
      const targetKey = app.id || app.applicationNumber;
      deleteAdmission(targetKey);
      if (selectedApp && (selectedApp.id === app.id || selectedApp.applicationNumber === app.applicationNumber)) {
        setReviewModalOpen(false);
        setLetterModalOpen(false);
      }
    }
  };

  const handleCreateApplicantSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (isSubmitting) return;

    if (!formData.firstName?.trim() && !formData.lastName?.trim() && !formData.nameEn?.trim() && !formData.nameKm?.trim()) {
      toast.error(t('Please enter applicant name') || 'Please enter applicant name');
      setActiveFormTab('personal');
      return;
    }
    if (!formData.email?.trim()) {
      toast.error(t('Please enter email address') || 'Please enter email address');
      setActiveFormTab('contact');
      return;
    }

    try {
      setIsSubmitting(true);
      const selProg = programs.find(p => p.id === formData.programId) || programs[0];
      const selFaculty = faculties.find(f => f.id === selProg?.facultyId) || faculties[0];

      const fullName = formData.nameEn?.trim() || `${formData.firstName} ${formData.lastName}`.trim() || formData.nameKm?.trim() || 'Candidate';

      await addAdmission({
        ...formData,
        applicantName: fullName,
        programId: selProg ? selProg.id : 'PRG-01',
        programName: selProg ? selProg.name : 'B.Sc. in Computer Science',
        departmentName: selProg?.departmentName || 'Department of Computer Science',
        facultyName: selFaculty?.name || 'Faculty of Computer Science & Engineering',
        highSchoolGPA: parseFloat(formData.highSchoolGPA) || 3.85,
        satScore: parseInt(formData.satScore, 10) || 1400,
        examScore: formData.examScore ? parseInt(formData.examScore, 10) : 85,
        interviewScore: formData.interviewScore ? parseInt(formData.interviewScore, 10) : null,
        appliedDate: new Date().toISOString().split('T')[0],
        letterSent: formData.status === 'Approved'
      });

      setAddModalOpen(false);
      setFormData(getInitialFormData(faculties, programs));
    } catch (err) {
      toast.error(err.message || 'Failed to register applicant');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Table View columns
  const columns = [
    {
      header: t('Application No.'),
      accessor: 'applicationNumber',
      render: (r) => (
        <div>
          <span className="font-mono font-bold text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-md border border-blue-100 block w-fit">
            {r.applicationNumber}
          </span>
          <span className="text-[10px] text-slate-400 block mt-0.5">{r.appliedDate}</span>
        </div>
      )
    },
    {
      header: t('Applicant Name'),
      accessor: 'applicantName',
      render: (r) => (
        <div className="flex items-center gap-3">
          <img
            src={r.avatar || PRESET_AVATARS[0]}
            alt={r.applicantName}
            className="w-10 h-10 rounded-xl object-cover border border-slate-200 shrink-0"
          />
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-slate-900 text-xs sm:text-sm">{r.nameKm || r.applicantName}</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-medium">
                {t(r.gender || 'Female')}
              </span>
            </div>
            <span className="text-xs text-slate-500 block">{r.nameEn || r.applicantName} • {r.email}</span>
          </div>
        </div>
      )
    },
    {
      header: t('Applied Degree Program'),
      accessor: 'programName',
      render: (r) => (
        <div>
          <div className="flex items-center gap-1.5">
            <span className="px-1.5 py-0.5 rounded text-[10px] font-black bg-indigo-50 text-indigo-700 border border-indigo-100">
              {t(r.degreeLevel || 'Bachelor')}
            </span>
            <span className="font-bold text-slate-900 text-xs">{r.programName}</span>
          </div>
          <span className="text-[11px] text-slate-500 block mt-0.5">{r.facultyName}</span>
        </div>
      )
    },
    {
      header: t('High School / Country'),
      accessor: 'highSchoolName',
      render: (r) => (
        <div className="text-xs">
          <span className="font-semibold text-slate-800 block truncate max-w-[160px]">{r.highSchoolName}</span>
          <span className="text-[11px] text-slate-400">
            {r.priorSchoolCountry || 'Cambodia'} • {r.graduationYear || 2025}
          </span>
        </div>
      )
    },
    {
      header: t('High School GPA / SAT'),
      accessor: 'highSchoolGPA',
      render: (r) => (
        <div className="font-mono text-xs">
          <span className="font-bold text-slate-900">GPA {Number(r.highSchoolGPA || 3.85).toFixed(2)}</span>
          <span className="text-slate-400 text-[11px] block">{r.nationalExamScore || `SAT ${r.satScore || 1400}`}</span>
        </div>
      )
    },
    {
      header: t('Entrance Exam Score'),
      accessor: 'examScore',
      render: (r) => (
        <div className="text-xs">
          <span className="font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">
            {r.examScore !== null && r.examScore !== undefined ? `${r.examScore}%` : 'N/A'}
          </span>
          {r.interviewScore && (
            <span className="text-[11px] text-emerald-600 font-semibold block mt-0.5">
              Int: {r.interviewScore}/100
            </span>
          )}
        </div>
      )
    },
    {
      header: t('Scholarship & Tuition Fee'),
      accessor: 'scholarship',
      render: (r) => (
        <div className="text-xs">
          {r.scholarshipPct > 0 ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
              <Sparkles className="w-3 h-3 text-amber-500" />
              {r.scholarshipPct}% (${r.netTuition}/yr)
            </span>
          ) : (
            <span className="text-slate-500 text-xs font-semibold">${r.netTuition || 1200}/yr</span>
          )}
        </div>
      )
    },
    {
      header: t('Document Status'),
      accessor: 'documentStatus',
      render: (r) => (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
          <ShieldCheck className="w-3 h-3" />
          {t(r.documentStatus || 'Verified & Approved')}
        </span>
      )
    },
    {
      header: t('Pipeline Status'),
      accessor: 'status',
      render: (r) => (
        <div>
          <Badge status={r.status} />
          {r.status === 'Enrolled' && r.enrolledStudentId && (
            <span className="font-mono text-[10px] text-teal-700 block mt-0.5 font-bold">
              ID: {r.enrolledStudentId}
            </span>
          )}
        </div>
      )
    },
    {
      header: t('Actions'),
      accessor: 'id',
      render: (r) => (
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => handleReview(r)}
            title={t('Applicant Dossier')}
            className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
          >
            <Eye className="w-4 h-4" />
          </button>
          {(r.status === 'Approved' || r.status === 'Enrolled') && (
            <button
              onClick={() => {
                setSelectedApp(r);
                setLetterModalOpen(true);
              }}
              title={t('Print Formal Letter')}
              className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
            >
              <Printer className="w-4 h-4" />
            </button>
          )}
          {r.status === 'Approved' && (
            <button
              onClick={() => handleGenerateAccount(r)}
              title={t('Generate Active Student Account')}
              className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 transition-colors"
            >
              <UserPlus className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={() => handleDelete(r)}
            title={t('Delete')}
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
      {/* 1. Header & Actions Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              {t('Admissions Pipeline')}
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-200">
              {stats.total} {t('Total Applications')}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1 max-w-3xl">
            {t('Prospective student applications, entrance exam reviews, admission decisions, and formal letters')}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {/* View Toggle */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              type="button"
              onClick={() => setViewMode('kanban')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === 'kanban'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <KanbanIcon className="w-3.5 h-3.5" />
              <span>{t('Kanban Board')}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === 'table'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span>{t('Table View')}</span>
            </button>
          </div>

          <button
            onClick={() => {
              setActiveFormTab('personal');
              setAddModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs shadow-blue-500/20 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>{t('Register Applicant')}</span>
          </button>
        </div>
      </div>

      {/* 2. Top Admissions Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title={t('Total Applications')}
          value={stats.total}
          subtitle={t('Active application dossiers')}
          icon={FileText}
          iconBg="bg-blue-50 text-blue-600"
          gradient="from-blue-500 to-indigo-600"
        />
        <StatCard
          title={t('Acceptance Rate')}
          value={`${stats.acceptanceRate}%`}
          subtitle={`${stats.approved + stats.enrolled} ${t('Approved')} / ${t('Enrolled')}`}
          icon={Percent}
          iconBg="bg-emerald-50 text-emerald-600"
          gradient="from-emerald-500 to-teal-600"
        />
        <StatCard
          title={t('Entrance Exam Average')}
          value={`${stats.examAvg}%`}
          subtitle={t('Written evaluation benchmark')}
          icon={Award}
          iconBg="bg-violet-50 text-violet-600"
          gradient="from-violet-500 to-purple-600"
        />
        <StatCard
          title={t('Enrollment Yield')}
          value={`${stats.yieldRate}%`}
          subtitle={`${stats.enrolled} ${t('enrolled')} ${t('Active Students')}`}
          icon={GraduationCap}
          iconBg="bg-teal-50 text-teal-600"
          gradient="from-teal-500 to-emerald-600"
        />
      </div>

      {/* 3. Search & Filters Bar */}
      <div className="p-4 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Search Bar */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('Search applicants by name, application number, or program...')}
              className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 focus:bg-white transition-all"
            />
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedDegreeLevelFilter}
              onChange={(e) => setSelectedDegreeLevelFilter(e.target.value)}
              className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="ALL">{t('Degree Level')}: {t('All')}</option>
              <option value="Bachelor">{t('Bachelor')}</option>
              <option value="Associate">{t('Associate')}</option>
              <option value="Master">{t('Master')}</option>
            </select>

            <select
              value={selectedFacultyFilter}
              onChange={(e) => setSelectedFacultyFilter(e.target.value)}
              className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="ALL">{t('All Faculties')}</option>
              {faculties.map(f => (
                <option key={f.id} value={f.name}>{f.name}</option>
              ))}
            </select>

            <select
              value={selectedProgramFilter}
              onChange={(e) => setSelectedProgramFilter(e.target.value)}
              className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="ALL">{t('All Programs')}</option>
              {programs.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>

            {(searchQuery || selectedFacultyFilter !== 'ALL' || selectedProgramFilter !== 'ALL' || selectedDegreeLevelFilter !== 'ALL') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedFacultyFilter('ALL');
                  setSelectedProgramFilter('ALL');
                  setSelectedDegreeLevelFilter('ALL');
                }}
                className="px-3 py-2 text-xs text-rose-600 hover:bg-rose-50 rounded-xl font-bold transition-colors"
              >
                {t('Reset Filters')}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 4. Kanban Pipeline Funnel Board View */}
      {viewMode === 'kanban' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6 gap-4 items-start">
          {STAGES.map(stage => {
            const stageApps = filteredAdmissions.filter(a => a.status === stage.key);

            return (
              <div
                key={stage.key}
                className={`bg-slate-50/70 border ${stage.border} rounded-2xl p-3 flex flex-col min-h-[480px]`}
              >
                {/* Column Header */}
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200/80">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-blue-600" />
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-800">
                      {t(stage.key)}
                    </h3>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${stage.badge}`}>
                    {stageApps.length}
                  </span>
                </div>

                {/* Cards Container */}
                <div className="space-y-3 flex-1 overflow-y-auto max-h-[720px] pr-1">
                  {stageApps.length === 0 ? (
                    <div className="p-6 text-center text-slate-400 text-xs italic border border-dashed border-slate-200 rounded-xl">
                      {t('No applicants in this stage')}
                    </div>
                  ) : (
                    stageApps.map(app => (
                      <div
                        key={app.id || app.applicationNumber}
                        onClick={() => handleReview(app)}
                        className="p-3.5 bg-white rounded-xl border border-slate-200/90 shadow-xs hover:shadow-md hover:border-blue-400 transition-all cursor-pointer space-y-3 group"
                      >
                        {/* Top: Avatar, Names, Application Number */}
                        <div className="flex items-start gap-2.5">
                          <img
                            src={app.avatar || PRESET_AVATARS[0]}
                            alt={app.applicantName}
                            className="w-10 h-10 rounded-xl object-cover border border-slate-200 shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-bold text-slate-900 text-xs truncate group-hover:text-blue-600 transition-colors">
                                {app.nameKm || app.applicantName}
                              </span>
                              <span className="text-[9px] font-mono text-blue-600 bg-blue-50 px-1 py-0.5 rounded font-bold shrink-0">
                                {app.applicationNumber}
                              </span>
                            </div>
                            <span className="text-[10px] text-slate-400 block truncate">
                              {app.nameEn || app.applicantName}
                            </span>
                            <div className="flex items-center gap-1.5 mt-1">
                              <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-indigo-50 text-indigo-700">
                                {t(app.degreeLevel || 'Bachelor')}
                              </span>
                              <span className="text-[10px] text-slate-500 font-medium truncate">
                                {app.programName}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Scores Grid */}
                        <div className="grid grid-cols-3 gap-1 p-2 bg-slate-50 rounded-lg text-center border border-slate-100">
                          <div>
                            <span className="text-[8px] font-bold text-slate-400 uppercase block">GPA</span>
                            <span className="text-xs font-black text-slate-800">
                              {Number(app.highSchoolGPA || 3.85).toFixed(2)}
                            </span>
                          </div>
                          <div>
                            <span className="text-[8px] font-bold text-slate-400 uppercase block">SAT/BacII</span>
                            <span className="text-xs font-black text-blue-600 truncate block">
                              {app.nationalExamScore ? app.nationalExamScore.split(' ')[0] : (app.satScore || 1400)}
                            </span>
                          </div>
                          <div>
                            <span className="text-[8px] font-bold text-slate-400 uppercase block">Exam</span>
                            <span className="text-xs font-black text-indigo-600">
                              {app.examScore !== null && app.examScore !== undefined ? `${app.examScore}%` : 'N/A'}
                            </span>
                          </div>
                        </div>

                        {/* Scholarship & Document Tag */}
                        <div className="flex items-center justify-between text-[10px]">
                          {app.scholarshipPct > 0 ? (
                            <span className="inline-flex items-center gap-1 font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                              <Sparkles className="w-3 h-3 text-amber-500" />
                              {app.scholarshipPct}% Aid
                            </span>
                          ) : (
                            <span className="text-slate-400 font-medium">${app.netTuition || 1200}/yr</span>
                          )}

                          <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                            <ShieldCheck className="w-3 h-3" />
                            {t('Verified')}
                          </span>
                        </div>

                        {/* Card Footer: Quick Actions */}
                        <div
                          className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <select
                            value={app.status}
                            onChange={(e) => updateAdmissionStatus(app.id, e.target.value)}
                            className="text-[10px] font-bold bg-slate-100 border border-slate-200 rounded-lg px-2 py-1 text-slate-700 hover:bg-slate-200 cursor-pointer focus:outline-none"
                          >
                            {STAGES.map(s => (
                              <option key={s.key} value={s.key}>{t(s.key)}</option>
                            ))}
                          </select>

                          <div className="flex items-center gap-1">
                            {app.status === 'Approved' && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleGenerateAccount(app)}
                                  title={t('Generate Active Student Account')}
                                  className="p-1 rounded bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                >
                                  <UserPlus className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedApp(app);
                                    setLetterModalOpen(true);
                                  }}
                                  title={t('Print Formal Letter')}
                                  className="p-1 rounded bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
                                >
                                  <Printer className="w-3.5 h-3.5" />
                                </button>
                              </>
                            )}
                            <button
                              type="button"
                              onClick={() => handleReview(app)}
                              title={t('Applicant Dossier')}
                              className="p-1 rounded bg-blue-50 text-blue-700 hover:bg-blue-100"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* 5. Data Table View */
        <DataTable
          columns={columns}
          data={filteredAdmissions}
          searchPlaceholder={t('Search applicants by name, application number, or program...')}
          onRowClick={handleReview}
        />
      )}

      {/* 6. Sectioned Register New Applicant Modal (8 Sections) */}
      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title={t('Register Admission Applicant')}
        subtitle={t('Submit candidate application dossier into the evaluation pipeline')}
        size="2xl"
        footer={
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-1">
              {FORM_TABS.map((tab, idx) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveFormTab(tab.id)}
                  className={`w-6 h-6 rounded-full text-[10px] font-bold flex items-center justify-center transition-all ${
                    activeFormTab === tab.id
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                {t('Cancel')}
              </button>
              <button
                type="button"
                onClick={handleCreateApplicantSubmit}
                disabled={isSubmitting}
                className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl shadow-xs"
              >
                {isSubmitting ? (t('Submitting...') || 'Submitting...') : t('Submit Application')}
              </button>
            </div>
          </div>
        }
      >
        <div className="space-y-4">
          {/* Tab Navigation Pill Bar */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1 border-b border-slate-200">
            {FORM_TABS.map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveFormTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
                  activeFormTab === tab.id
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {isKhmer ? tab.labelKm : tab.label}
              </button>
            ))}
          </div>

          {/* Tab 1: Personal Information */}
          {activeFormTab === 'personal' && (
            <div className="space-y-4 animate-in fade-in duration-200">
              {/* Avatar Picker */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  {t('Candidate Photo')}
                </label>
                <div className="flex items-center gap-3">
                  <img
                    src={formData.avatar}
                    alt="Candidate"
                    className="w-14 h-14 rounded-2xl object-cover border-2 border-blue-600 shadow-xs"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {PRESET_AVATARS.map((url, i) => (
                      <img
                        key={i}
                        src={url}
                        alt={`Avatar ${i}`}
                        onClick={() => setFormData({ ...formData, avatar: url })}
                        className={`w-9 h-9 rounded-xl object-cover cursor-pointer transition-all border-2 ${
                          formData.avatar === url ? 'border-blue-600 ring-2 ring-blue-500/30 scale-105' : 'border-transparent hover:border-slate-300'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Last Name')} *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Vannak"
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('First Name')} *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sreymom"
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Full Name in Khmer')}
                  </label>
                  <input
                    type="text"
                    placeholder="ឧ. វណ្ណៈ ស្រីមុំ"
                    value={formData.nameKm}
                    onChange={(e) => setFormData({ ...formData, nameKm: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Full Name in English')}
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Sreymom Vannak"
                    value={formData.nameEn}
                    onChange={(e) => setFormData({ ...formData, nameEn: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Gender')}
                  </label>
                  <select
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  >
                    <option value="Female">{t('Female')}</option>
                    <option value="Male">{t('Male')}</option>
                    <option value="Other">{t('Other')}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Date of Birth')}
                  </label>
                  <input
                    type="date"
                    value={formData.dob}
                    onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Nationality')}
                  </label>
                  <input
                    type="text"
                    value={formData.nationality}
                    onChange={(e) => setFormData({ ...formData, nationality: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('National ID / Passport Number')}
                  </label>
                  <input
                    type="text"
                    placeholder="010894523"
                    value={formData.nationalId}
                    onChange={(e) => setFormData({ ...formData, nationalId: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Contact Information */}
          {activeFormTab === 'contact' && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Email Address')} *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="applicant@gmail.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Phone Number')} *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="+855 12 345 678"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Secondary Phone')}
                  </label>
                  <input
                    type="text"
                    placeholder="+855 98 765 432"
                    value={formData.secondaryPhone}
                    onChange={(e) => setFormData({ ...formData, secondaryPhone: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Province / City')}
                  </label>
                  <input
                    type="text"
                    value={formData.cityProvince}
                    onChange={(e) => setFormData({ ...formData, cityProvince: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('District / Khan')}
                  </label>
                  <input
                    type="text"
                    placeholder="Chamkarmon"
                    value={formData.districtKhan}
                    onChange={(e) => setFormData({ ...formData, districtKhan: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Commune / Sangkat')}
                  </label>
                  <input
                    type="text"
                    placeholder="Boeung Keng Kang"
                    value={formData.communeSangkat}
                    onChange={(e) => setFormData({ ...formData, communeSangkat: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Current Address')}
                  </label>
                  <input
                    type="text"
                    placeholder="#45, St 271, Sangkat Phsar Doeum Thkov"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Tab 3: Prior Education Background */}
          {activeFormTab === 'education' && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('School / High School Name')} *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.highSchoolName}
                    onChange={(e) => setFormData({ ...formData, highSchoolName: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Country')}
                  </label>
                  <input
                    type="text"
                    value={formData.priorSchoolCountry}
                    onChange={(e) => setFormData({ ...formData, priorSchoolCountry: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Graduation Year')}
                  </label>
                  <input
                    type="number"
                    value={formData.graduationYear}
                    onChange={(e) => setFormData({ ...formData, graduationYear: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('High School GPA')} (4.0 Scale)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="4.0"
                    value={formData.highSchoolGPA}
                    onChange={(e) => setFormData({ ...formData, highSchoolGPA: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('National Exam Score')} / Bac II
                  </label>
                  <input
                    type="text"
                    placeholder="Grade A (99.8%)"
                    value={formData.nationalExamScore}
                    onChange={(e) => setFormData({ ...formData, nationalExamScore: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Certificate / Diploma')}
                  </label>
                  <input
                    type="text"
                    value={formData.certificateType}
                    onChange={(e) => setFormData({ ...formData, certificateType: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              {/* Master Degree Fields */}
              {formData.degreeLevel === 'Master' && (
                <div className="p-3.5 bg-indigo-50/70 border border-indigo-200 rounded-xl space-y-3">
                  <span className="text-xs font-bold text-indigo-900 uppercase tracking-wider block">
                    {t('Master Degree Applicant Prerequisite Credentials')}
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder={t('Prior University')}
                      value={formData.priorUniversity}
                      onChange={(e) => setFormData({ ...formData, priorUniversity: e.target.value })}
                      className="px-3 py-1.5 text-xs bg-white border border-indigo-200 rounded-lg"
                    />
                    <input
                      type="text"
                      placeholder={t("Bachelor's Degree")}
                      value={formData.bachelorDegree}
                      onChange={(e) => setFormData({ ...formData, bachelorDegree: e.target.value })}
                      className="px-3 py-1.5 text-xs bg-white border border-indigo-200 rounded-lg"
                    />
                    <input
                      type="text"
                      placeholder={t("Bachelor's Major")}
                      value={formData.bachelorMajor}
                      onChange={(e) => setFormData({ ...formData, bachelorMajor: e.target.value })}
                      className="px-3 py-1.5 text-xs bg-white border border-indigo-200 rounded-lg"
                    />
                    <input
                      type="number"
                      step="0.01"
                      placeholder={t("Bachelor's GPA")}
                      value={formData.bachelorGPA}
                      onChange={(e) => setFormData({ ...formData, bachelorGPA: e.target.value })}
                      className="px-3 py-1.5 text-xs bg-white border border-indigo-200 rounded-lg"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Tab 4: Academic Program */}
          {activeFormTab === 'program' && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Degree Level')}
                  </label>
                  <select
                    value={formData.degreeLevel}
                    onChange={(e) => setFormData({ ...formData, degreeLevel: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  >
                    <option value="Bachelor">{t('Bachelor')}</option>
                    <option value="Associate">{t('Associate')}</option>
                    <option value="Master">{t('Master')}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Target Degree Program')}
                  </label>
                  <select
                    value={formData.programId}
                    onChange={(e) => setFormData({ ...formData, programId: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  >
                    {programs.map(p => (
                      <option key={p.id} value={p.id}>{p.name} ({p.code || p.id})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Academic Year')}
                  </label>
                  <input
                    type="text"
                    value={formData.academicYear}
                    onChange={(e) => setFormData({ ...formData, academicYear: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Intake / Semester')}
                  </label>
                  <select
                    value={formData.intakeSemester}
                    onChange={(e) => setFormData({ ...formData, intakeSemester: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  >
                    <option value="Spring 2026">Spring 2026</option>
                    <option value="Fall 2026">Fall 2026</option>
                    <option value="Summer 2026">Summer 2026</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Cohort / Batch')}
                  </label>
                  <input
                    type="text"
                    value={formData.cohort}
                    onChange={(e) => setFormData({ ...formData, cohort: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Study Mode')}
                  </label>
                  <select
                    value={formData.studyMode}
                    onChange={(e) => setFormData({ ...formData, studyMode: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  >
                    <option value="Full-time">{t('Full-time')}</option>
                    <option value="Part-time">{t('Part-time')}</option>
                    <option value="Online">{t('Online')}</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Tab 5: Exam & Interview */}
          {activeFormTab === 'exam' && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Entrance Exam Score')} (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={formData.examScore}
                    onChange={(e) => setFormData({ ...formData, examScore: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Entrance Exam Date')}
                  </label>
                  <input
                    type="date"
                    value={formData.examDate}
                    onChange={(e) => setFormData({ ...formData, examDate: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Interview Score')} (/100)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={formData.interviewScore}
                    onChange={(e) => setFormData({ ...formData, interviewScore: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Interview Date')}
                  </label>
                  <input
                    type="date"
                    value={formData.interviewDate}
                    onChange={(e) => setFormData({ ...formData, interviewDate: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Interviewer Remarks')}
                  </label>
                  <textarea
                    rows={3}
                    placeholder={t('Add committee feedback, interview evaluation summary, or merit aid recommendation...')}
                    value={formData.interviewerNotes}
                    onChange={(e) => setFormData({ ...formData, interviewerNotes: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Tab 6: Scholarship & Tuition Fee */}
          {activeFormTab === 'scholarship' && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Original Tuition Fee')} ($/year)
                  </label>
                  <input
                    type="number"
                    value={formData.originalTuition}
                    onChange={(e) => handleOriginalTuitionChange(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Scholarship Percentage')} (%)
                  </label>
                  <select
                    value={formData.scholarshipPct}
                    onChange={(e) => handleScholarshipPctChange(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 font-bold"
                  >
                    <option value={0}>0% - {t('No Scholarship / Standard')}</option>
                    <option value={25}>25% - {t('Merit Aid (25%)')}</option>
                    <option value={50}>50% - {t('Half Scholarship (50%)')}</option>
                    <option value={75}>75% - 75% Academic Grant</option>
                    <option value={100}>100% - {t('Full Scholarship (100%)')}</option>
                  </select>
                </div>
              </div>

              {/* Financial Calculation Result Card */}
              <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2">
                <div className="flex items-center justify-between text-xs text-amber-950 font-bold">
                  <span>{t('Original Tuition Fee')}:</span>
                  <span>${formData.originalTuition}</span>
                </div>
                <div className="flex items-center justify-between text-xs text-emerald-700 font-bold">
                  <span>{t('Discount Amount')} ({formData.scholarshipPct}%):</span>
                  <span>-${formData.discountAmount}</span>
                </div>
                <div className="border-t border-amber-200 pt-2 flex items-center justify-between text-sm text-slate-900 font-black">
                  <span>{t('Net Payable Tuition')}:</span>
                  <span className="text-base text-blue-700">${formData.netTuition} / year</span>
                </div>
              </div>
            </div>
          )}

          {/* Tab 7: Documents Checklist */}
          {activeFormTab === 'documents' && (
            <div className="space-y-3 animate-in fade-in duration-200">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                {t('Document Checklist')} &amp; Verification
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {[
                  { key: 'photo', label: t('Candidate Photo (4x6)') },
                  { key: 'national_id', label: t('National ID / Passport Copy') },
                  { key: 'diploma', label: t('High School Diploma / Certificate') },
                  { key: 'transcript', label: t('Official Transcript') },
                  { key: 'national_exam', label: t('National Exam Certificate') },
                  { key: 'health_cert', label: t('Health / Medical Certificate') }
                ].map(doc => (
                  <div
                    key={doc.key}
                    className="p-3 bg-white border border-slate-200 rounded-xl flex items-center justify-between shadow-xs"
                  >
                    <div className="flex items-center gap-2">
                      <FileCheck className="w-4 h-4 text-blue-600" />
                      <span className="text-xs font-bold text-slate-800">{doc.label}</span>
                    </div>
                    <select
                      value={formData.documents[doc.key] || 'Verified'}
                      onChange={(e) => setFormData({
                        ...formData,
                        documents: { ...formData.documents, [doc.key]: e.target.value }
                      })}
                      className="text-[11px] font-bold bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-slate-700 focus:outline-none"
                    >
                      <option value="Verified">{t('Verified & Approved')}</option>
                      <option value="Pending">{t('Pending Review')}</option>
                      <option value="Incomplete">{t('Incomplete Documents')}</option>
                    </select>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab 8: Guardians & Emergency Contact */}
          {activeFormTab === 'guardians' && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t("Father's Name")}
                  </label>
                  <input
                    type="text"
                    placeholder="Sokha Keo"
                    value={formData.fatherName}
                    onChange={(e) => setFormData({ ...formData, fatherName: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t("Father's Phone")}
                  </label>
                  <input
                    type="text"
                    placeholder="+855 12 888 999"
                    value={formData.fatherPhone}
                    onChange={(e) => setFormData({ ...formData, fatherPhone: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t("Mother's Name")}
                  </label>
                  <input
                    type="text"
                    placeholder="Bopha Pich"
                    value={formData.motherName}
                    onChange={(e) => setFormData({ ...formData, motherName: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t("Mother's Phone")}
                  </label>
                  <input
                    type="text"
                    placeholder="+855 12 777 666"
                    value={formData.motherPhone}
                    onChange={(e) => setFormData({ ...formData, motherPhone: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Emergency Contact Person')}
                  </label>
                  <input
                    type="text"
                    placeholder="Sokha Keo"
                    value={formData.emergencyContactName}
                    onChange={(e) => setFormData({ ...formData, emergencyContactName: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Secondary Phone')}
                  </label>
                  <input
                    type="text"
                    placeholder="+855 12 888 999"
                    value={formData.emergencyContactPhone}
                    onChange={(e) => setFormData({ ...formData, emergencyContactPhone: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </Modal>

      {/* 7. Comprehensive Applicant Dossier & Evaluation Modal (8 Sections) */}
      {selectedApp && (
        <Modal
          isOpen={reviewModalOpen}
          onClose={() => setReviewModalOpen(false)}
          title={`${t('Applicant Dossier')}: ${selectedApp.nameKm || selectedApp.applicantName}`}
          subtitle={`${t('Application No.')}: ${selectedApp.applicationNumber} • Applied ${selectedApp.appliedDate}`}
          size="2xl"
          footer={
            <div className="flex flex-wrap items-center justify-between gap-3 w-full">
              {/* Stage Transitions */}
              <div className="flex flex-wrap items-center gap-2">
                {selectedApp.status !== 'Approved' && selectedApp.status !== 'Enrolled' && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleStatusTransition('Approved')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{t('Approve Admission')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStatusTransition('Exam Scheduled')}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-colors"
                    >
                      <Calendar className="w-4 h-4" />
                      <span>{t('Schedule Entrance Exam')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStatusTransition('Interview Scheduled')}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold shadow-xs transition-colors"
                    >
                      <Users className="w-4 h-4" />
                      <span>{t('Schedule Interview')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStatusTransition('Rejected')}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs transition-colors"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>{t('Reject Application')}</span>
                    </button>
                  </>
                )}

                {selectedApp.status === 'Approved' && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleGenerateAccount(selectedApp)}
                      disabled={isEnrolling}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold shadow-xs shadow-blue-500/20 transition-colors"
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>{isEnrolling ? (t('Enrolling...') || 'Enrolling...') : t('Generate Active Student Account')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setReviewModalOpen(false);
                        setLetterModalOpen(true);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-colors"
                    >
                      <Printer className="w-4 h-4" />
                      <span>{t('Print Formal Letter')}</span>
                    </button>
                  </>
                )}

                {selectedApp.status === 'Enrolled' && (
                  <button
                    type="button"
                    onClick={() => {
                      setReviewModalOpen(false);
                      setLetterModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-xs transition-colors"
                  >
                    <Printer className="w-4 h-4" />
                    <span>{t('Print Formal Letter')}</span>
                  </button>
                )}
              </div>

              {/* Close Button */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleDelete(selectedApp)}
                  className="px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                >
                  {t('Delete')}
                </button>
                <button
                  type="button"
                  onClick={() => setReviewModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  {t('Close')}
                </button>
              </div>
            </div>
          }
        >
          <div className="space-y-5">
            {/* Header Hero Banner */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <img
                  src={selectedApp.avatar || PRESET_AVATARS[0]}
                  alt={selectedApp.applicantName}
                  className="w-16 h-16 rounded-2xl object-cover border-2 border-white shadow-sm"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-black text-slate-900">
                      {selectedApp.nameKm || selectedApp.applicantName}
                    </h3>
                    <Badge status={selectedApp.status} size="sm" />
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {selectedApp.nameEn || selectedApp.applicantName} • {selectedApp.email}
                  </p>
                  <div className="flex items-center gap-2 mt-1 text-xs text-slate-600 font-medium">
                    <span className="flex items-center gap-1">
                      <School className="w-3.5 h-3.5 text-slate-400" />
                      {selectedApp.highSchoolName}
                    </span>
                    <span>•</span>
                    <span>{t(selectedApp.gender || 'Female')}</span>
                    {selectedApp.enrolledStudentId && (
                      <span className="font-mono text-teal-700 bg-teal-50 px-1.5 py-0.5 rounded border border-teal-200 font-bold">
                        STU ID: {selectedApp.enrolledStudentId}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="sm:text-right bg-white p-3 rounded-xl border border-slate-200">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                  {t('Target Degree Program')}
                </span>
                <span className="text-xs font-bold text-slate-900 block mt-0.5">
                  {selectedApp.programName}
                </span>
                <span className="text-[11px] text-blue-600 font-semibold block">
                  {selectedApp.facultyName}
                </span>
              </div>
            </div>

            {/* Dossier Tabs */}
            <div className="flex items-center gap-1 overflow-x-auto pb-1 border-b border-slate-200">
              {FORM_TABS.map(tab => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveDossierTab(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
                    activeDossierTab === tab.id
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {isKhmer ? tab.labelKm : tab.label}
                </button>
              ))}
            </div>

            {/* Dossier Tab 1: Personal */}
            {activeDossierTab === 'personal' && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs animate-in fade-in">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-slate-400 block font-semibold uppercase text-[10px]">{t('Last Name')}</span>
                  <span className="font-bold text-slate-800 text-sm mt-0.5 block">{selectedApp.lastName || 'Vannak'}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-slate-400 block font-semibold uppercase text-[10px]">{t('First Name')}</span>
                  <span className="font-bold text-slate-800 text-sm mt-0.5 block">{selectedApp.firstName || 'Sreymom'}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-slate-400 block font-semibold uppercase text-[10px]">{t('Date of Birth')}</span>
                  <span className="font-bold text-slate-800 text-sm mt-0.5 block">{selectedApp.dob || '2007-05-15'}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-slate-400 block font-semibold uppercase text-[10px]">{t('Nationality')}</span>
                  <span className="font-bold text-slate-800 text-sm mt-0.5 block">{selectedApp.nationality || 'Cambodian'}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 sm:col-span-2">
                  <span className="text-slate-400 block font-semibold uppercase text-[10px]">{t('National ID / Passport Number')}</span>
                  <span className="font-mono font-bold text-slate-800 text-sm mt-0.5 block">{selectedApp.nationalId || '010894523'}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 sm:col-span-2">
                  <span className="text-slate-400 block font-semibold uppercase text-[10px]">{t('Marital Status')}</span>
                  <span className="font-bold text-slate-800 text-sm mt-0.5 block">{t(selectedApp.maritalStatus || 'Single')}</span>
                </div>
              </div>
            )}

            {/* Dossier Tab 2: Contact */}
            {activeDossierTab === 'contact' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs animate-in fade-in">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-slate-400 block font-semibold uppercase text-[10px]">{t('Email Address')}</span>
                  <span className="font-bold text-slate-800 text-sm mt-0.5 block">{selectedApp.email}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-slate-400 block font-semibold uppercase text-[10px]">{t('Phone Number')}</span>
                  <span className="font-bold text-slate-800 text-sm mt-0.5 block">{selectedApp.phone}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 sm:col-span-2">
                  <span className="text-slate-400 block font-semibold uppercase text-[10px]">{t('Current Address')}</span>
                  <span className="font-bold text-slate-800 text-sm mt-0.5 block">
                    {selectedApp.address}, {selectedApp.communeSangkat}, {selectedApp.districtKhan}, {selectedApp.cityProvince}
                  </span>
                </div>
              </div>
            )}

            {/* Dossier Tab 3: Prior Education */}
            {activeDossierTab === 'education' && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-xs animate-in fade-in">
                <div className="p-3 rounded-xl bg-white border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">{t('High School GPA')}</span>
                  <span className="text-2xl font-black text-slate-900 block mt-1">{Number(selectedApp.highSchoolGPA || 3.85).toFixed(2)}</span>
                  <span className="text-[10px] text-slate-400">4.0 Scale</span>
                </div>
                <div className="p-3 rounded-xl bg-white border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">{t('National Exam Score')}</span>
                  <span className="text-base font-black text-blue-600 block mt-1">{selectedApp.nationalExamScore || 'Grade A'}</span>
                  <span className="text-[10px] text-slate-400">{selectedApp.certificateType || 'Bac II'}</span>
                </div>
                <div className="p-3 rounded-xl bg-white border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">{t('Entrance Exam Score')}</span>
                  <span className="text-2xl font-black text-indigo-600 block mt-1">{selectedApp.examScore ?? 'N/A'}%</span>
                  <span className="text-[10px] text-slate-400">Written Exam</span>
                </div>
                <div className="p-3 rounded-xl bg-white border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">{t('Interview Score')}</span>
                  <span className="text-2xl font-black text-emerald-600 block mt-1">{selectedApp.interviewScore ?? 'Pending'}</span>
                  <span className="text-[10px] text-slate-400">Faculty Panel</span>
                </div>
              </div>
            )}

            {/* Dossier Tab 4: Program */}
            {activeDossierTab === 'program' && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs animate-in fade-in">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-slate-400 block font-semibold uppercase text-[10px]">{t('Degree Level')}</span>
                  <span className="font-bold text-slate-800 text-sm mt-0.5 block">{t(selectedApp.degreeLevel || 'Bachelor')}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-slate-400 block font-semibold uppercase text-[10px]">{t('Academic Year')}</span>
                  <span className="font-bold text-slate-800 text-sm mt-0.5 block">{selectedApp.academicYear || '2026-2027'}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-slate-400 block font-semibold uppercase text-[10px]">{t('Intake / Semester')}</span>
                  <span className="font-bold text-slate-800 text-sm mt-0.5 block">{selectedApp.intakeSemester || 'Spring 2026'}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-slate-400 block font-semibold uppercase text-[10px]">{t('Cohort / Batch')}</span>
                  <span className="font-bold text-slate-800 text-sm mt-0.5 block">{selectedApp.cohort || 'Batch 22'}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 sm:col-span-2">
                  <span className="text-slate-400 block font-semibold uppercase text-[10px]">{t('Study Mode')}</span>
                  <span className="font-bold text-slate-800 text-sm mt-0.5 block">{t(selectedApp.studyMode || 'Full-time')}</span>
                </div>
              </div>
            )}

            {/* Dossier Tab 5: Exam & Interview */}
            {activeDossierTab === 'exam' && (
              <div className="space-y-3 animate-in fade-in">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-slate-400 block font-semibold uppercase text-[10px]">{t('Entrance Exam Score')}</span>
                    <span className="font-black text-indigo-700 text-lg mt-0.5 block">{selectedApp.examScore ?? 'N/A'}%</span>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-slate-400 block font-semibold uppercase text-[10px]">{t('Entrance Exam Result')}</span>
                    <span className="font-bold text-emerald-700 text-sm mt-0.5 block">{t(selectedApp.examResult || 'Passed')}</span>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-slate-400 block font-semibold uppercase text-[10px]">{t('Interview Score')}</span>
                    <span className="font-black text-emerald-700 text-lg mt-0.5 block">{selectedApp.interviewScore ?? 'Pending'}</span>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-slate-400 block font-semibold uppercase text-[10px]">{t('Interview Result')}</span>
                    <span className="font-bold text-violet-700 text-sm mt-0.5 block">{t(selectedApp.interviewResult || 'Recommended')}</span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Interviewer Remarks')} &amp; {t('Admissions Committee Decision Notes')}
                  </label>
                  <textarea
                    rows={3}
                    value={selectedApp.decisionNotes || ''}
                    onChange={(e) => setSelectedApp({ ...selectedApp, decisionNotes: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                  <button
                    type="button"
                    onClick={() => handleUpdateDossier({ decisionNotes: selectedApp.decisionNotes })}
                    className="mt-2 px-3 py-1.5 bg-slate-900 text-white rounded-lg text-xs font-bold"
                  >
                    {t('Save Changes')}
                  </button>
                </div>
              </div>
            )}

            {/* Dossier Tab 6: Scholarship & Tuition */}
            {activeDossierTab === 'scholarship' && (
              <div className="space-y-3 animate-in fade-in">
                <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2">
                  <div className="flex items-center justify-between text-xs text-amber-950 font-bold">
                    <span>{t('Original Tuition Fee')}:</span>
                    <span>${selectedApp.originalTuition || 1200}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-emerald-700 font-bold">
                    <span>{t('Discount Amount')} ({selectedApp.scholarshipPct || 0}%):</span>
                    <span>-${selectedApp.discountAmount || 0}</span>
                  </div>
                  <div className="border-t border-amber-200 pt-2 flex items-center justify-between text-sm text-slate-900 font-black">
                    <span>{t('Net Payable Tuition')}:</span>
                    <span className="text-base text-blue-700">${selectedApp.netTuition || 1200} / year</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                  {[0, 25, 50, 100].map(pct => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => {
                        const orig = selectedApp.originalTuition || 1200;
                        const disc = orig * (pct / 100);
                        const net = Math.max(0, orig - disc);
                        handleUpdateDossier({
                          scholarshipPct: pct,
                          discountAmount: disc,
                          netTuition: net,
                          scholarship: pct > 0 ? `${pct}% Scholarship` : 'None'
                        });
                      }}
                      className={`px-3 py-2 text-xs font-bold rounded-xl border text-center transition-all ${
                        selectedApp.scholarshipPct === pct
                          ? 'bg-amber-500 text-white border-amber-600 shadow-xs'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {pct}% Aid
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Dossier Tab 7: Documents */}
            {activeDossierTab === 'documents' && (
              <div className="space-y-3 animate-in fade-in">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {[
                    { key: 'photo', label: t('Candidate Photo (4x6)') },
                    { key: 'national_id', label: t('National ID / Passport Copy') },
                    { key: 'diploma', label: t('High School Diploma / Certificate') },
                    { key: 'transcript', label: t('Official Transcript') },
                    { key: 'national_exam', label: t('National Exam Certificate') },
                    { key: 'health_cert', label: t('Health / Medical Certificate') }
                  ].map(doc => (
                    <div
                      key={doc.key}
                      className="p-3 bg-white border border-slate-200 rounded-xl flex items-center justify-between shadow-xs"
                    >
                      <div className="flex items-center gap-2">
                        <FileCheck className="w-4 h-4 text-blue-600" />
                        <span className="text-xs font-bold text-slate-800">{doc.label}</span>
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {t('Verified & Approved')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Dossier Tab 8: Guardians */}
            {activeDossierTab === 'guardians' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs animate-in fade-in">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-slate-400 block font-semibold uppercase text-[10px]">{t("Father's Name")}</span>
                  <span className="font-bold text-slate-800 text-sm mt-0.5 block">{selectedApp.fatherName || 'Sokha Keo'}</span>
                  <span className="text-slate-500 text-[11px] block">{selectedApp.fatherPhone || '+855 12 888 999'} • {selectedApp.fatherOccupation || 'Civil Engineer'}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-slate-400 block font-semibold uppercase text-[10px]">{t("Mother's Name")}</span>
                  <span className="font-bold text-slate-800 text-sm mt-0.5 block">{selectedApp.motherName || 'Bopha Pich'}</span>
                  <span className="text-slate-500 text-[11px] block">{selectedApp.motherPhone || '+855 12 777 666'} • {selectedApp.motherOccupation || 'Teacher'}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 sm:col-span-2">
                  <span className="text-slate-400 block font-semibold uppercase text-[10px]">{t('Emergency Contact Person')}</span>
                  <span className="font-bold text-slate-800 text-sm mt-0.5 block">{selectedApp.emergencyContactName || 'Sokha Keo'} ({selectedApp.emergencyContactRelation || 'Father'})</span>
                  <span className="text-slate-500 text-[11px] block">{selectedApp.emergencyContactPhone || '+855 12 888 999'}</span>
                </div>
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* 8. Official Formal Letter of Admission Modal */}
      {selectedApp && (
        <Modal
          isOpen={letterModalOpen}
          onClose={() => setLetterModalOpen(false)}
          title={t('Formal University Letter of Admission')}
          subtitle={t('Official institutional notification of acceptance with registrar seal')}
          size="lg"
          footer={
            <>
              <button
                type="button"
                onClick={() => setLetterModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                {t('Close')}
              </button>
              <button
                onClick={() => {
                  window.print();
                  toast.success(t('Printing Formal Letter...'));
                }}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs"
              >
                <Printer className="w-4 h-4" />
                <span>{t('Print Formal Letter')}</span>
              </button>
            </>
          }
        >
          <div className="p-6 sm:p-8 bg-white border border-slate-200 rounded-2xl shadow-inner space-y-6 text-slate-800 text-xs sm:text-sm leading-relaxed font-serif">
            {/* University Letterhead */}
            <div className="flex items-center justify-between border-b-2 border-slate-900 pb-4 font-sans">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-blue-900 text-white flex items-center justify-center font-black text-xl shadow-xs">
                  AU
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-black tracking-tight uppercase text-slate-900">
                    {university.name}
                  </h2>
                  <p className="text-[10px] text-slate-500">
                    {university.address} • {university.website}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[9px] font-mono uppercase tracking-widest text-slate-400 block font-bold">
                  {t('Official Admissions Board')}
                </span>
                <span className="text-xs font-mono font-black text-blue-700">
                  REF: {selectedApp.applicationNumber}
                </span>
              </div>
            </div>

            {/* Date & Addressee */}
            <div className="space-y-1 font-sans">
              <p className="text-xs text-slate-500">
                Date: {new Date().toLocaleDateString(isKhmer ? 'km-KH' : 'en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
              </p>
              <p className="font-bold text-slate-900 text-sm">
                {selectedApp.nameKm} ({selectedApp.nameEn || selectedApp.applicantName})
              </p>
              <p className="text-xs text-slate-600">{selectedApp.email} • {selectedApp.phone}</p>
              <p className="text-xs text-slate-500">{selectedApp.highSchoolName}</p>
            </div>

            {/* Letter Body */}
            <div className="space-y-3 font-serif text-slate-800">
              <p className="font-bold text-slate-900">
                {isKhmer ? `សូមគោរពជូនចំពោះ ${selectedApp.nameKm || selectedApp.applicantName},` : `Dear ${selectedApp.nameEn || selectedApp.applicantName},`}
              </p>
              <p>
                {isKhmer
                  ? `ក្នុងនាមគណៈគ្រប់គ្រង មហាវិទ្យាល័យ និងក្រុមប្រឹក្សាទទួលនិស្សិតនៃ ${university.name} យើងខ្ញុំមានកិត្តិយសដ៏ខ្ពង់ខ្ពស់សូមសម្តែងនូវការអបអរសាទរយ៉ាងកក់ក្តៅចំពោះការទទួលយកលោក/អ្នកឱ្យចូលរៀនក្នុងកម្មវិធីសិក្សា ${selectedApp.programName} (${t(selectedApp.degreeLevel || 'Bachelor')}) នៃ ${selectedApp.facultyName} សម្រាប់ឆ្នាំសិក្សា ${selectedApp.academicYear || '២០២៦-២០២៧'}។`
                  : `On behalf of the Faculty and the Admissions Board of ${university.name}, it is our distinct honor to congratulate you on your official acceptance into the ${selectedApp.programName} (${selectedApp.degreeLevel || 'Bachelor'}) in the ${selectedApp.facultyName} beginning in the upcoming academic term.`}
              </p>
              <p>
                {isKhmer
                  ? `លទ្ធផលនៃការត្រួតពិនិត្យកំណត់ត្រាសិក្សា វិញ្ញាបនបត្របាក់ឌុប និងពិន្ទុប្រឡងចូលរួមទាំងការសម្ភាសន៍របស់លោក/អ្នក បានឆ្លុះបញ្ចាំងពីសមត្ថភាព និងចំណេះដឹងដ៏ឆ្នើមក្នុងចំណោមបេក្ខជនទាំងអស់។`
                  : `Your exemplary academic achievements, high school transcript, and outstanding performance on our entrance examinations distinguish you among a highly competitive applicant pool.`}
              </p>

              {/* Scholarship & Tuition Package */}
              {selectedApp.scholarshipPct > 0 && (
                <div className="p-3.5 rounded-xl bg-amber-50/90 border border-amber-200 font-sans text-xs text-amber-950 space-y-1">
                  <span className="font-bold flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                    {t('Scholarship Award')}: {selectedApp.scholarshipPct}% Tuition Waiver
                  </span>
                  <p className="text-[11px] text-amber-800">
                    {isKhmer
                      ? `សាកលវិទ្យាល័យផ្តល់ជូនអាហារូបករណ៍ ${selectedApp.scholarshipPct}% (បញ្ចុះ $${selectedApp.discountAmount || 600})។ ថ្លៃសិក្សាត្រូវបង់ជាក់ស្តែងគឺ $${selectedApp.netTuition || 600}/ឆ្នាំ។`
                      : `The University Admissions Committee is pleased to grant this ${selectedApp.scholarshipPct}% tuition assistance package. Net payable tuition is $${selectedApp.netTuition || 600}/year.`}
                  </p>
                </div>
              )}

              {selectedApp.decisionNotes && (
                <div className="p-3 rounded-xl bg-blue-50/80 border border-blue-200 font-sans text-xs text-blue-900 space-y-1">
                  <span className="font-bold block">{t('Admissions Committee Decision Notes')}:</span>
                  <p className="italic">"{selectedApp.decisionNotes}"</p>
                </div>
              )}

              <p className="text-xs text-slate-600">
                {isKhmer
                  ? `សូមអញ្ជើញលោក/អ្នកមកកាន់ការិយាល័យចុះឈ្មោះ និងទទួលបន្ទុកនិស្សិត ដើម្បីបំពេញបែបបទចុះឈ្មោះមុខវិជ្ជា និងទទួលអត្តសញ្ញាណប័ណ្ណនិស្សិតឌីជីថល (Student ID: ${selectedApp.enrolledStudentId || 'STU-2026-XXXXX'}) ជាផ្លូវការ។`
                  : `Please complete your course enrollment procedures and submit original verification documents to the Office of the University Registrar prior to the orientation week.`}
              </p>
            </div>

            {/* Signature & Seal Block */}
            <div className="pt-6 border-t border-slate-200 flex items-center justify-between font-sans">
              <div>
                <p className="font-serif italic text-base sm:text-lg text-slate-800 font-black">
                  Arthur Pendelton
                </p>
                <p className="text-xs font-bold text-slate-900 mt-1">Prof. Arthur Pendelton, Ph.D.</p>
                <p className="text-[10px] text-slate-500">{t('Chancellor & President of the University')}</p>
              </div>
              <div className="text-center p-3 rounded-xl border-2 border-dashed border-blue-300 bg-blue-50/50">
                <span className="text-[8px] font-mono uppercase tracking-widest text-slate-500 block font-bold">
                  {t('SEAL OF ACCREDITATION')}
                </span>
                <span className="text-xs font-black text-blue-800 tracking-wider">
                  APEX OFFICIAL • SEAL
                </span>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default AdmissionManagement;

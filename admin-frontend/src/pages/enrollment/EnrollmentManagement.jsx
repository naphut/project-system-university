import React, { useState, useMemo } from 'react';
import {
  CalendarCheck2,
  CheckCircle2,
  XCircle,
  Plus,
  RefreshCw,
  Layers,
  History,
  FileCheck,
  Trash2,
  Search,
  Printer,
  Download,
  BookOpen,
  Award,
  ArrowRightLeft,
  ShieldCheck,
  Clock,
  FileText
} from 'lucide-react';
import { useUniversity } from '../../context/UniversityContext';
import { useLanguage } from '../../context/LanguageContext';
import Tabs from '../../components/common/Tabs';
import DataTable from '../../components/common/DataTable';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import StatCard from '../../components/common/StatCard';
import { SearchableCoursePicker, SearchableStudentPicker } from '../../components/enrollment/SearchablePickers';
import toast from 'react-hot-toast';

export const EnrollmentManagement = () => {
  const { t } = useLanguage();
  const {
    enrollments,
    addEnrollment,
    updateEnrollmentStatus,
    deleteEnrollment,
    petitions,
    addPetition,
    updatePetitionStatus,
    deletePetition,
    students,
    courses,
    classes,
    updateClass
  } = useUniversity();

  const [activeTab, setActiveTab] = useState('registrations');
  const [registerModalOpen, setRegisterModalOpen] = useState(false);
  const [petitionModalOpen, setPetitionModalOpen] = useState(false);
  const [studyLoadModalOpen, setStudyLoadModalOpen] = useState(false);
  const [selectedStudentForSlip, setSelectedStudentForSlip] = useState(null);

  // Filter and search states
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [termFilter, setTermFilter] = useState('All');
  const [petitionStatusFilter, setPetitionStatusFilter] = useState('All');
  const [selectedBatchEnrollmentIds, setSelectedBatchEnrollmentIds] = useState([]);

  // New Registration Form Data
  const [formData, setFormData] = useState({
    studentId: '',
    courseCode: '',
    section: 'SEC-A',
    semester: 'Spring 2026',
    status: 'Approved',
    billingStatus: 'Cleared',
    prerequisitesMet: true,
    prerequisiteWaiver: false,
    advisorApproval: 'Approved'
  });

  // New Add/Drop Petition Form Data
  const [newPetitionData, setNewPetitionData] = useState({
    studentId: '',
    petitionType: 'Course Swap',
    dropCourseCode: '',
    addCourseCode: '',
    reason: '',
    advisor: 'Dr. Alan Turing'
  });

  // Set default student & course when modals open
  const openRegisterModal = () => {
    const defaultStudent = students[0]?.studentId || students[0]?.id || '';
    const defaultCourse = courses[0]?.code || 'CS101';
    setFormData({
      studentId: defaultStudent,
      courseCode: defaultCourse,
      section: 'SEC-A',
      semester: 'Spring 2026',
      status: 'Approved',
      billingStatus: 'Cleared',
      prerequisitesMet: true,
      prerequisiteWaiver: false,
      advisorApproval: 'Approved'
    });
    setRegisterModalOpen(true);
  };

  const openPetitionModal = () => {
    const defaultStudent = students[0]?.studentId || students[0]?.id || '';
    setNewPetitionData({
      studentId: defaultStudent,
      petitionType: 'Course Swap',
      dropCourseCode: courses[1]?.code || 'SE301',
      addCourseCode: courses[0]?.code || 'CS102',
      reason: '',
      advisor: 'Dr. Alan Turing'
    });
    setPetitionModalOpen(true);
  };

  // KPI Calculations
  const stats = useMemo(() => {
    const totalEnr = enrollments.length;
    const approvedEnr = enrollments.filter(e => e.status === 'Approved');
    const pendingEnr = enrollments.filter(e => e.status === 'Pending Approval');
    const waitlistedEnr = enrollments.filter(e => e.status === 'Waitlisted');
    const droppedEnr = enrollments.filter(e => e.status === 'Dropped');

    // Total credits of approved enrollments
    const totalCredits = approvedEnr.reduce((acc, e) => acc + (Number(e.credits) || 3), 0);
    // Standard Higher Ed definition: FTE = Total Credits / 15
    const fte = (totalCredits / 15).toFixed(1);

    // Unique students enrolled
    const uniqueStudentIds = new Set(approvedEnr.map(e => e.studentId || e.student_id));
    const studentCount = uniqueStudentIds.size || 1;
    const avgCredits = (totalCredits / studentCount).toFixed(1);

    // Pending petitions
    const pendingPetitionsCount = (petitions || []).filter(p => p.status === 'Pending').length;
    const totalPendingReview = pendingEnr.length + pendingPetitionsCount;

    return {
      totalEnr,
      approvedEnrCount: approvedEnr.length,
      pendingEnrCount: pendingEnr.length,
      waitlistedCount: waitlistedEnr.length,
      droppedCount: droppedEnr.length,
      totalCredits,
      fte,
      avgCredits,
      pendingPetitionsCount,
      totalPendingReview
    };
  }, [enrollments, petitions]);

  // Tabs navigation
  const tabs = [
    {
      id: 'registrations',
      label: t('Course Registrations') || 'Course Registrations',
      icon: CalendarCheck2,
      count: enrollments.length
    },
    {
      id: 'add_drop',
      label: t('Course Add / Drop') || 'Course Add / Drop',
      icon: RefreshCw,
      count: stats.pendingPetitionsCount
    },
    {
      id: 'approvals',
      label: t('Enrollment Approval Desk') || 'Enrollment Approval Desk',
      icon: FileCheck,
      count: stats.pendingEnrCount
    },
    {
      id: 'classes',
      label: t('Class Capacity Balancer') || 'Class Capacity Balancer',
      icon: Layers,
      count: classes.length
    },
    {
      id: 'quotas',
      label: t('Study Load & Quota Rules') || 'Study Load & Quota Rules',
      icon: BookOpen
    },
    {
      id: 'history',
      label: t('Enrollment Audit History') || 'Enrollment Audit History',
      icon: History
    }
  ];

  // Filtered registrations
  const filteredEnrollments = useMemo(() => {
    return enrollments.filter(e => {
      const matchStatus = statusFilter === 'All' || e.status === statusFilter;
      const matchTerm = termFilter === 'All' || e.semester === termFilter;
      return matchStatus && matchTerm;
    });
  }, [enrollments, statusFilter, termFilter]);

  // Filtered petitions
  const filteredPetitions = useMemo(() => {
    return (petitions || []).filter(p => {
      const matchSearch = !searchQuery ||
        (p.studentName && p.studentName.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (p.studentId && p.studentId.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (p.dropCourseCode && p.dropCourseCode.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (p.addCourseCode && p.addCourseCode.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (p.reason && p.reason.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchStatus = petitionStatusFilter === 'All' || p.status === petitionStatusFilter;
      return matchSearch && matchStatus;
    });
  }, [petitions, searchQuery, petitionStatusFilter]);

  // Unique students study load calculation for Quota tab
  const studentLoadSummary = useMemo(() => {
    const map = new Map();
    enrollments
      .filter(e => e.status === 'Approved')
      .forEach(e => {
        const sid = e.studentId || e.student_id;
        if (!map.has(sid)) {
          const studentObj = students.find(s => s.studentId === sid || s.id === sid);
          map.set(sid, {
            studentId: sid,
            studentName: e.studentName || studentObj?.name || 'Student',
            studentAvatar: e.studentAvatar || studentObj?.avatar || 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
            programName: e.programName || studentObj?.programName || 'Undergraduate',
            cgpa: studentObj?.cgpa || 3.75,
            courses: [],
            totalCredits: 0
          });
        }
        const item = map.get(sid);
        item.courses.push(e);
        item.totalCredits += Number(e.credits) || 3;
      });
    return Array.from(map.values());
  }, [enrollments, students]);

  // Dynamic Course Prerequisite & Section Capacity Inspector
  const selectedCourseObj = useMemo(() => {
    return courses.find(c => c.code === formData.courseCode || c.id === formData.courseCode);
  }, [courses, formData.courseCode]);

  const prereqCheck = useMemo(() => {
    if (!selectedCourseObj) return { hasPrereq: false, met: true, prereqCode: '' };
    const pCode = selectedCourseObj.prerequisite || selectedCourseObj.prerequisites;
    if (!pCode || pCode === 'None') return { hasPrereq: false, met: true, prereqCode: '' };
    const sid = formData.studentId;
    const studentHistory = enrollments.filter(e => (e.studentId === sid || e.student_id === sid));
    const passed = studentHistory.some(e => e.courseCode === pCode && (e.status === 'Approved' || e.status === 'Completed'));
    return { hasPrereq: true, met: passed, prereqCode: pCode };
  }, [selectedCourseObj, formData.studentId, enrollments]);

  const sectionCapacityCheck = useMemo(() => {
    const cls = classes.find(c => 
      (c.courseCode === formData.courseCode || c.code === formData.courseCode) &&
      (c.section === formData.section || c.sectionCode?.includes(formData.section))
    ) || classes.find(c => c.courseCode === formData.courseCode);
    const count = cls?.enrolledCount ?? cls?.enrolled_count ?? 18;
    const cap = cls?.capacity ?? 40;
    const isFull = count >= cap;
    return { count, cap, isFull, available: Math.max(0, cap - count) };
  }, [classes, formData.courseCode, formData.section]);

  // Handlers
  const handleCreateRegistration = async (e) => {
    e.preventDefault();
    const student = students.find(s => s.id === formData.studentId || s.studentId === formData.studentId) || students[0];
    const course = courses.find(c => c.code === formData.courseCode || c.id === formData.courseCode) || courses[0];

    const studentName = student ? (student.name || `${student.firstName} ${student.lastName}`) : 'Student';
    const studentId = student?.studentId || student?.id || 'AMU220194';
    const courseCode = course?.code || formData.courseCode;
    const courseName = course?.title || course?.name || 'University Course';
    const credits = course?.credits || 3;

    // Academic Policy: Auto-Waitlist if class is full
    let finalStatus = formData.status || 'Approved';
    if (sectionCapacityCheck.isFull) {
      finalStatus = 'Waitlisted';
      toast('Section is at full capacity. Student placed on Official Waitlist.', { icon: '⏳' });
    } else if (prereqCheck.hasPrereq && !prereqCheck.met && !formData.prerequisiteWaiver) {
      finalStatus = 'Pending Approval';
      toast.error(`Prerequisite ${prereqCheck.prereqCode} not completed. Registration marked Pending Approval.`);
    }

    const prereqPassed = prereqCheck.met || formData.prerequisiteWaiver;

    await addEnrollment({
      studentId,
      studentName,
      studentAvatar: student?.avatar,
      programName: student?.programName,
      departmentName: student?.departmentName,
      courseCode,
      courseName,
      semester: formData.semester || 'Spring 2026',
      credits,
      section: formData.section || 'SEC-A',
      status: finalStatus,
      billingStatus: formData.billingStatus || 'Cleared',
      prerequisitesMet: prereqPassed,
      advisorApproval: (prereqCheck.hasPrereq && !prereqCheck.met && formData.prerequisiteWaiver) ? 'Registrar Waiver' : (formData.advisorApproval || 'Approved'),
      registrationDate: new Date().toISOString().split('T')[0]
    });

    setRegisterModalOpen(false);
  };

  const handleCreatePetition = (e) => {
    e.preventDefault();
    const student = students.find(s => s.id === newPetitionData.studentId || s.studentId === newPetitionData.studentId) || students[0];
    const dropCourse = courses.find(c => c.code === newPetitionData.dropCourseCode);
    const addCourse = courses.find(c => c.code === newPetitionData.addCourseCode);

    addPetition({
      studentId: student?.studentId || student?.id || 'AMU220194',
      studentName: student?.name || 'Student',
      studentAvatar: student?.avatar,
      program: student?.programName || 'Degree Program',
      term: 'Spring 2026',
      petitionType: newPetitionData.petitionType,
      dropCourseCode: newPetitionData.petitionType === 'Add Course' ? null : (dropCourse?.code || newPetitionData.dropCourseCode),
      dropCourseName: dropCourse?.title || dropCourse?.name || null,
      dropCredits: dropCourse?.credits || 0,
      addCourseCode: newPetitionData.petitionType === 'Drop Course' ? null : (addCourse?.code || newPetitionData.addCourseCode),
      addCourseName: addCourse?.title || addCourse?.name || null,
      addCredits: addCourse?.credits || 0,
      reason: newPetitionData.reason || 'Schedule adjustment approved by academic faculty advisor.',
      advisor: newPetitionData.advisor || 'Dr. Alan Turing',
      advisorStatus: 'Endorsed',
      status: 'Pending'
    });

    setPetitionModalOpen(false);
  };

  const handleDeleteEnrollment = (r) => {
    if (window.confirm(`Are you sure you want to remove registration "${r.id}" for ${r.studentName} (${r.courseCode})?`)) {
      deleteEnrollment(r.id);
    }
  };

  const handleApprovePetition = (pet) => {
    if (updatePetitionStatus) {
      updatePetitionStatus(pet.id, 'Approved');
    }

    // If petition has a drop course, mark student enrollment as Dropped
    if (pet.dropCourseCode) {
      const match = enrollments.find(e =>
        (e.studentId === pet.studentId) &&
        (e.courseCode === pet.dropCourseCode) &&
        e.status === 'Approved'
      );
      if (match) {
        updateEnrollmentStatus(match.id, 'Dropped');
      }
    }

    // If petition has an add course, create new approved enrollment
    if (pet.addCourseCode) {
      const addC = courses.find(c => c.code === pet.addCourseCode);
      addEnrollment({
        studentId: pet.studentId,
        studentName: pet.studentName,
        studentAvatar: pet.studentAvatar,
        programName: pet.program,
        courseCode: pet.addCourseCode,
        courseName: pet.addCourseName || addC?.title || 'Course',
        semester: pet.term || 'Spring 2026',
        credits: pet.addCredits || addC?.credits || 3,
        section: 'SEC-A',
        status: 'Approved',
        billingStatus: 'Cleared',
        prerequisitesMet: true,
        advisorApproval: 'Approved'
      });
    }

    toast.success(`Add/Drop petition for ${pet.studentName} approved! Schedule updated.`);
  };

  const handleDenyPetition = (pet) => {
    if (updatePetitionStatus) {
      updatePetitionStatus(pet.id, 'Denied');
    }
    toast.error(`Add/Drop petition for ${pet.studentName} denied.`);
  };

  const handleExpandSeats = (cls, amount = 10) => {
    const currentCap = cls.maxCapacity || cls.capacity || 40;
    const newCap = currentCap + amount;
    if (updateClass) {
      updateClass(cls.id, { maxCapacity: newCap, capacity: newCap });
    }
    toast.success(`Section ${cls.section || cls.section_code || cls.courseCode} capacity expanded to ${newCap} seats (+${amount})`);
  };

  const handleBatchApprove = () => {
    if (selectedBatchEnrollmentIds.length === 0) {
      toast.error('Please select at least one pending enrollment to approve.');
      return;
    }
    selectedBatchEnrollmentIds.forEach(id => {
      updateEnrollmentStatus(id, 'Approved');
    });
    toast.success(`Successfully approved ${selectedBatchEnrollmentIds.length} course enrollments!`);
    setSelectedBatchEnrollmentIds([]);
  };

  const handleBatchReject = () => {
    if (selectedBatchEnrollmentIds.length === 0) {
      toast.error('Please select at least one pending enrollment to reject.');
      return;
    }
    selectedBatchEnrollmentIds.forEach(id => {
      updateEnrollmentStatus(id, 'Dropped');
    });
    toast.success(`Rejected ${selectedBatchEnrollmentIds.length} enrollments.`);
    setSelectedBatchEnrollmentIds([]);
  };

  const toggleSelectBatchEnrollment = (id) => {
    setSelectedBatchEnrollmentIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleOpenStudyLoadSlip = (enrOrStudent) => {
    const sid = enrOrStudent.studentId || enrOrStudent.student_id;
    const student = students.find(s => s.studentId === sid || s.id === sid);
    const studentCourses = enrollments.filter(e =>
      (e.studentId === sid || e.student_id === sid) && e.status === 'Approved'
    );

    setSelectedStudentForSlip({
      student: student || {
        name: enrOrStudent.studentName,
        studentId: sid,
        programName: enrOrStudent.programName || 'B.Sc. in Computer Science',
        batch: '2022-2026',
        cgpa: 3.82,
        currentSemester: 'Semester 6 (Spring 2026)'
      },
      courses: studentCourses.length > 0 ? studentCourses : [enrOrStudent]
    });
    setStudyLoadModalOpen(true);
  };

  // Export registrations CSV
  const handleExportCSV = () => {
    const headers = ['Enrollment ID', 'Student ID', 'Student Name', 'Course Code', 'Course Name', 'Credits', 'Section', 'Semester', 'Status', 'Billing', 'Registration Date'];
    const rows = enrollments.map(e => [
      e.id,
      e.studentId,
      `"${e.studentName || ''}"`,
      e.courseCode,
      `"${e.courseName || ''}"`,
      e.credits || 3,
      e.section || 'SEC-A',
      e.semester || 'Spring 2026',
      e.status,
      e.billingStatus || 'Cleared',
      e.registrationDate || '2026-01-28'
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `apex_university_enrollments_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Enrollments exported to CSV');
  };

  // Registration Columns for DataTable
  const registrationColumns = [
    {
      header: t('Enrollment ID') || 'Enrollment ID',
      accessor: 'id',
      render: (r) => (
        <span className="font-mono font-bold text-xs text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-100/80">
          {r.id}
        </span>
      )
    },
    {
      header: t('Student') || 'Student',
      accessor: 'studentName',
      render: (r) => (
        <div className="flex items-center gap-3">
          <img
            src={r.studentAvatar || "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80"}
            alt={r.studentName}
            className="w-9 h-9 rounded-xl object-cover ring-1 ring-slate-200"
          />
          <div>
            <span className="font-bold text-slate-900 block text-xs leading-snug">{r.studentName}</span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="font-mono text-[10px] text-slate-500 font-semibold">{r.studentId}</span>
              {r.programName && (
                <span className="text-[10px] text-slate-400 font-medium truncate max-w-[130px]" title={r.programName}>
                  • {r.programName.split('in')[1] || r.programName}
                </span>
              )}
            </div>
          </div>
        </div>
      )
    },
    {
      header: t('Course Code & Title') || 'Course Code & Title',
      accessor: 'courseCode',
      render: (r) => (
        <div>
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-blue-700 text-xs">{r.courseCode}</span>
            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-600">
              {r.credits || 3} Cr
            </span>
          </div>
          <span className="text-xs text-slate-600 block mt-0.5 line-clamp-1 max-w-[220px]" title={r.courseName}>
            {r.courseName}
          </span>
        </div>
      )
    },
    {
      header: t('Section') || 'Section',
      accessor: 'section',
      render: (r) => (
        <span className="px-2.5 py-1 rounded-lg font-bold text-xs bg-indigo-50 text-indigo-700 border border-indigo-100">
          {r.section || 'SEC-A'}
        </span>
      )
    },
    {
      header: t('Prerequisites & Billing') || 'Prerequisites & Billing',
      accessor: 'billingStatus',
      render: (r) => (
        <div className="space-y-1">
          <div className="flex items-center gap-1">
            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700">
              <ShieldCheck className="w-3 h-3" />
              {t('Prerequisites Met') || 'Prereq Met'}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <span
              className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                r.billingStatus === 'Cleared'
                  ? 'bg-blue-50 text-blue-700'
                  : r.billingStatus === 'Pending'
                  ? 'bg-amber-50 text-amber-700'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {t(r.billingStatus || 'Cleared')}
            </span>
          </div>
        </div>
      )
    },
    {
      header: t('Status') || 'Status',
      accessor: 'status',
      render: (r) => <Badge status={r.status} />
    },
    {
      header: t('Actions') || 'Actions',
      accessor: 'actions',
      render: (r) => (
        <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => handleOpenStudyLoadSlip(r)}
            title={t('Official Study Load Sheet') || 'Print Study Load Sheet'}
            className="p-1.5 rounded-lg text-slate-600 hover:text-blue-600 hover:bg-blue-50 transition-colors"
          >
            <Printer className="w-4 h-4" />
          </button>

          {r.status === 'Pending Approval' && (
            <>
              <button
                onClick={() => updateEnrollmentStatus(r.id, 'Approved')}
                title="Approve Enrollment"
                className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 transition-colors"
              >
                <CheckCircle2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => updateEnrollmentStatus(r.id, 'Dropped')}
                title="Reject Enrollment"
                className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors"
              >
                <XCircle className="w-4 h-4" />
              </button>
            </>
          )}

          {r.status === 'Approved' && (
            <button
              onClick={() => updateEnrollmentStatus(r.id, 'Dropped')}
              title="Drop Course"
              className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-50 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          )}

          {r.status === 'Dropped' && (
            <button
              onClick={() => updateEnrollmentStatus(r.id, 'Approved')}
              title="Re-enroll in Course"
              className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 transition-colors"
            >
              <CheckCircle2 className="w-4 h-4" />
            </button>
          )}

          <button
            onClick={() => handleDeleteEnrollment(r)}
            title="Remove Enrollment Record"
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
      {/* Top Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
              <CalendarCheck2 className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                {t('Course Enrollment')}
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                {t('Student course registrations, add/drop requests, academic advisor approvals, section balancing, and historical audit')}
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto">
          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-all shadow-xs"
          >
            <Download className="w-4 h-4 text-slate-500" />
            <span>{t('Export CSV') || 'Export CSV'}</span>
          </button>

          <button
            onClick={openPetitionModal}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-indigo-200 bg-indigo-50/70 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition-all shadow-xs"
          >
            <ArrowRightLeft className="w-4 h-4 text-indigo-600" />
            <span>{t('Submit Add/Drop Petition') || '+ Add/Drop Petition'}</span>
          </button>

          <button
            onClick={openRegisterModal}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm shadow-blue-500/25 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>{t('Manual Student Registration')}</span>
          </button>
        </div>
      </div>

      {/* Top University Enrollment KPI StatCards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title={t('Total Active Registrations')}
          value={stats.totalEnr}
          subtitle={`Approved: ${stats.approvedEnrCount} • Pending: ${stats.pendingEnrCount}`}
          change="+12% this term"
          isPositive={true}
          icon={CalendarCheck2}
          iconBg="bg-blue-50 text-blue-600"
        />
        <StatCard
          title={t('Full-Time Equivalency')}
          value={`${stats.fte} FTE`}
          subtitle={`Total Registered: ${stats.totalCredits} Credits`}
          change="Basis: 15 Cr/Student"
          isPositive={true}
          icon={Award}
          iconBg="bg-indigo-50 text-indigo-600"
        />
        <StatCard
          title={t('Average Study Load')}
          value={`${stats.avgCredits} Cr`}
          subtitle="Regular standard: 12 - 18 Cr"
          change="Full-time load"
          isPositive={true}
          icon={BookOpen}
          iconBg="bg-emerald-50 text-emerald-600"
        />
        <StatCard
          title={t('Pending Petitions & Approvals')}
          value={stats.totalPendingReview}
          subtitle={`Petitions: ${stats.pendingPetitionsCount} • Enr Queue: ${stats.pendingEnrCount}`}
          change={stats.totalPendingReview > 0 ? "Requires Review" : "Queue Cleared"}
          isPositive={stats.totalPendingReview === 0}
          icon={FileCheck}
          iconBg="bg-amber-50 text-amber-600"
        />
      </div>

      {/* Main Tabs Navigation */}
      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {/* TAB 1: Course Registrations */}
      {activeTab === 'registrations' && (
        <div className="space-y-4">
          {/* Quick Filter Bar */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider mr-1">
                {t('Filter Status') || 'Filter'}:
              </span>
              {['All', 'Approved', 'Pending Approval', 'Waitlisted', 'Dropped'].map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    statusFilter === st
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                  }`}
                >
                  {t(st) || st}
                  {st === 'All'
                    ? ` (${enrollments.length})`
                    : ` (${enrollments.filter(e => e.status === st).length})`}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <select
                value={termFilter}
                onChange={(e) => setTermFilter(e.target.value)}
                className="px-3 py-1.5 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="All">{t('All Terms') || 'All Academic Terms'}</option>
                <option value="Spring 2026">Spring Semester 2026 (Active)</option>
                <option value="Fall 2025">Fall Semester 2025</option>
              </select>
            </div>
          </div>

          <DataTable
            columns={registrationColumns}
            data={filteredEnrollments}
            searchPlaceholder={t('Search records...') || 'Search by student name, ID, or course code...'}
          />
        </div>
      )}

      {/* TAB 2: Course Add / Drop */}
      {activeTab === 'add_drop' && (
        <div className="space-y-5">
          {/* Add / Drop Notice Banner */}
          <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200/80 text-amber-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-xs sm:text-sm block text-amber-950">
                  {t('Spring 2026 Add/Drop Window Active')}:
                </span>
                <span className="text-xs text-amber-800">
                  Students may submit course schedule adjustments until Friday, March 20, 2026 11:59 PM. Course drops within this window incur no transcript penalty and full tuition credit refund.
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="px-3 py-1 text-xs font-bold bg-amber-200/80 text-amber-900 rounded-xl">
                Closes in 9 Days
              </span>
              <button
                onClick={openPetitionModal}
                className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors"
              >
                + New Petition
              </button>
            </div>
          </div>

          {/* Petitions Filter & Search */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  {t('Pending Add / Drop Petitions')}
                </h3>
                <p className="text-xs text-slate-500">
                  Official course alteration petitions reviewed and endorsed by academic advisors
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search petitions..."
                    className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 w-44"
                  />
                </div>

                <div className="flex items-center gap-1.5">
                  {['All', 'Pending', 'Approved', 'Denied'].map((st) => (
                    <button
                      key={st}
                      onClick={() => setPetitionStatusFilter(st)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                        petitionStatusFilter === st
                          ? 'bg-slate-900 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200/60'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Petitions List */}
            <div className="divide-y divide-slate-100">
              {filteredPetitions.length === 0 ? (
                <div className="text-center py-10 text-xs text-slate-400">
                  No add/drop petitions found matching current filter.
                </div>
              ) : (
                filteredPetitions.map((pet) => (
                  <div key={pet.id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1.5 max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-xs text-slate-900">{pet.studentName}</span>
                        <span className="font-mono text-[11px] text-slate-400 font-semibold">({pet.studentId})</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-600">
                          {pet.program}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            pet.petitionType === 'Course Swap'
                              ? 'bg-indigo-50 text-indigo-700'
                              : pet.petitionType === 'Credit Overload'
                              ? 'bg-purple-50 text-purple-700'
                              : pet.petitionType === 'Add Course'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {pet.petitionType}
                        </span>
                        <Badge status={pet.status} />
                      </div>

                      {/* Course changes */}
                      <div className="flex items-center gap-2 text-xs">
                        {pet.dropCourseCode && (
                          <span className="text-slate-600">
                            Drop: <b className="text-rose-600 font-bold">{pet.dropCourseCode}</b>{' '}
                            <span className="text-slate-400 font-normal">({pet.dropCourseName || 'Course'})</span>
                          </span>
                        )}
                        {pet.dropCourseCode && pet.addCourseCode && (
                          <ArrowRightLeft className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        )}
                        {pet.addCourseCode && (
                          <span className="text-slate-600">
                            Add: <b className="text-blue-600 font-bold">{pet.addCourseCode}</b>{' '}
                            <span className="text-slate-400 font-normal">({pet.addCourseName || 'Course'})</span>
                          </span>
                        )}
                      </div>

                      {/* Reason & Advisor */}
                      <p className="text-xs text-slate-500 italic bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                        "{pet.reason}"
                      </p>

                      <div className="flex items-center gap-3 text-[11px] text-slate-400">
                        <span>Advisor: <b className="text-slate-600">{pet.advisor}</b> ({pet.advisorStatus})</span>
                        <span>•</span>
                        <span>Date: {pet.submissionDate}</span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                      {pet.status === 'Pending' ? (
                        <>
                          <button
                            onClick={() => handleApprovePetition(pet)}
                            className="px-3.5 py-1.5 text-xs font-bold bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors shadow-xs"
                          >
                            {t('Approve') || 'Approve'}
                          </button>
                          <button
                            onClick={() => handleDenyPetition(pet)}
                            className="px-3 py-1.5 text-xs font-bold bg-rose-50 text-rose-600 rounded-xl hover:bg-rose-100 transition-colors"
                          >
                            {t('Deny') || 'Deny'}
                          </button>
                        </>
                      ) : (
                        <span className="text-xs font-semibold text-slate-400 italic">
                          Processed ({pet.status})
                        </span>
                      )}

                      {deletePetition && (
                        <button
                          onClick={() => deletePetition(pet.id)}
                          title="Remove Petition"
                          className="p-1.5 text-slate-300 hover:text-rose-600 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Enrollment Approval Desk */}
      {activeTab === 'approvals' && (
        <div className="space-y-4">
          {/* Dean & Registrar Fast-Track Queue Header */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                {t('Enrollment Approval Desk')}
              </h3>
              <p className="text-xs text-slate-500">
                Registrar and Dean queue to review pending student registrations and prerequisite exception overrides
              </p>
            </div>

            {/* Batch Actions */}
            <div className="flex items-center gap-2">
              <button
                onClick={handleBatchApprove}
                disabled={selectedBatchEnrollmentIds.length === 0}
                className="px-3.5 py-2 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 disabled:hover:bg-emerald-600 text-white rounded-xl shadow-xs transition-colors"
              >
                {t('Batch Approve Selected')} ({selectedBatchEnrollmentIds.length})
              </button>
              <button
                onClick={handleBatchReject}
                disabled={selectedBatchEnrollmentIds.length === 0}
                className="px-3 py-2 text-xs font-bold bg-rose-50 hover:bg-rose-100 disabled:opacity-40 text-rose-700 rounded-xl transition-colors"
              >
                {t('Batch Reject') || 'Batch Reject'}
              </button>
            </div>
          </div>

          {/* Pending items list */}
          {enrollments.filter(e => e.status === 'Pending Approval').length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center shadow-xs">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-slate-800">All Enrollment Approvals Cleared</h4>
              <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                There are no pending course registrations requiring Registrar or Dean sign-off at this time.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {enrollments
                .filter(e => e.status === 'Pending Approval')
                .map((enr) => {
                  const student = students.find(s => s.studentId === enr.studentId || s.id === enr.studentId);
                  const isSelected = selectedBatchEnrollmentIds.includes(enr.id);
                  return (
                    <div
                      key={enr.id}
                      className={`bg-white rounded-2xl border p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all ${
                        isSelected ? 'border-blue-500 bg-blue-50/20 ring-1 ring-blue-500' : 'border-slate-200/80'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelectBatchEnrollment(enr.id)}
                          className="mt-1 rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
                        />
                        <img
                          src={enr.studentAvatar || student?.avatar || "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80"}
                          alt={enr.studentName}
                          className="w-10 h-10 rounded-xl object-cover ring-1 ring-slate-200"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-xs text-slate-900">{enr.studentName}</span>
                            <span className="font-mono text-[10px] text-slate-500">({enr.studentId})</span>
                            <Badge status={enr.status} />
                          </div>
                          <p className="text-xs text-slate-700 font-semibold mt-1">
                            Course: <span className="text-blue-600">{enr.courseCode}</span> - {enr.courseName} ({enr.section})
                          </p>
                          <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400 mt-1">
                            <span>Credits: <b className="text-slate-600">{enr.credits || 3} Cr</b></span>
                            <span>•</span>
                            <span>Term: {enr.semester}</span>
                            <span>•</span>
                            <span>CGPA: <b className="text-slate-700">{student?.cgpa || 3.82}</b></span>
                            <span>•</span>
                            <span className="text-amber-600 font-medium">Prerequisite check required</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                        <button
                          onClick={() => updateEnrollmentStatus(enr.id, 'Approved')}
                          className="px-3.5 py-1.5 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-xs transition-colors"
                        >
                          Approve Registration
                        </button>
                        <button
                          onClick={() => updateEnrollmentStatus(enr.id, 'Dropped')}
                          className="px-3.5 py-1.5 text-xs font-bold bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl transition-colors"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: Class Capacity Balancer */}
      {activeTab === 'classes' && (
        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">{t('Class Capacity Balancer')}</h3>
              <p className="text-xs text-slate-500">
                Monitor lecture seat quotas, balance student cohorts across sections, and expand room allocations
              </p>
            </div>
            <span className="text-xs font-semibold px-3 py-1 bg-slate-100 rounded-xl text-slate-700">
              Active Lecture Sections: {classes.length}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {classes.map((cls) => {
              const currentCap = cls.maxCapacity || cls.capacity || 40;
              const enrolled = cls.enrolledCount ?? cls.enrolled_count ?? 0;
              const fillPct = Math.min(100, Math.round((enrolled / currentCap) * 100));
              const seatsOpen = Math.max(0, currentCap - enrolled);
              const isFull = seatsOpen === 0;

              return (
                <div
                  key={cls.id}
                  className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between hover:shadow-md transition-all"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-100">
                          {cls.courseCode}
                        </span>
                        <span className="px-2 py-0.5 text-xs font-bold bg-indigo-50 text-indigo-700 rounded-md">
                          {cls.section || cls.section_code || 'SEC-A'}
                        </span>
                      </div>
                      {isFull ? (
                        <span className="px-2 py-0.5 text-[10px] font-bold bg-rose-50 text-rose-600 rounded-md">
                          FULL
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-50 text-emerald-700 rounded-md">
                          OPEN
                        </span>
                      )}
                    </div>

                    <h4 className="text-sm font-bold text-slate-800 line-clamp-1" title={cls.courseTitle || cls.courseName}>
                      {cls.courseTitle || cls.courseName}
                    </h4>
                    <p className="text-xs text-slate-500 mt-1">Instructor: {cls.teacherName || cls.instructor || 'Dr. Alan Turing'}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{cls.roomName || 'Auditorium Turing A'} • {cls.schedule || 'Mon/Wed 10:00-11:30'}</p>

                    {/* Seat Utilization Bar */}
                    <div className="mt-4">
                      <div className="flex justify-between text-xs font-semibold mb-1">
                        <span className="text-slate-500">{t('Seat Utilization')}</span>
                        <span className={fillPct >= 90 ? 'text-rose-600 font-bold' : 'text-slate-800'}>
                          {enrolled} / {currentCap} ({fillPct}%)
                        </span>
                      </div>
                      <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            fillPct >= 95 ? 'bg-rose-500' : fillPct >= 80 ? 'bg-amber-500' : 'bg-emerald-500'
                          }`}
                          style={{ width: `${fillPct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-500 font-medium">
                      <b className={seatsOpen <= 3 ? 'text-rose-600' : 'text-slate-800'}>{seatsOpen}</b> {t('Seats Open')}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleExpandSeats(cls, 5)}
                        className="text-xs text-slate-600 font-semibold hover:text-blue-600 px-2 py-1 bg-slate-50 hover:bg-blue-50 rounded-lg transition-colors"
                      >
                        +5 Seats
                      </button>
                      <button
                        onClick={() => handleExpandSeats(cls, 10)}
                        className="text-xs text-blue-600 font-bold hover:text-blue-700 px-2.5 py-1 bg-blue-50 hover:bg-blue-100/70 rounded-lg transition-colors"
                      >
                        +10 Seats
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 5: Study Load & Quota Rules */}
      {activeTab === 'quotas' && (
        <div className="space-y-5">
          {/* Policy Overview Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Regular Full-Time</span>
              <p className="text-xl font-black text-slate-900 mt-1">12 - 18 Cr</p>
              <p className="text-xs text-slate-500 mt-1">Standard undergraduate term course load limit</p>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Minimum Full-Time</span>
              <p className="text-xl font-black text-blue-600 mt-1">12 Credits</p>
              <p className="text-xs text-slate-500 mt-1">Required to maintain full-time degree & scholarship</p>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Dean Overload Limit</span>
              <p className="text-xl font-black text-purple-600 mt-1">19 - 24 Cr</p>
              <p className="text-xs text-slate-500 mt-1">Eligible for students with CGPA ≥ 3.50 with Dean approval</p>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Probation Cap</span>
              <p className="text-xl font-black text-amber-600 mt-1">12 Cr Max</p>
              <p className="text-xs text-slate-500 mt-1">Mandatory ceiling for students under academic notice</p>
            </div>
          </div>

          {/* Student Study Load Breakdown Table */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Student Study Load Summary (Spring 2026)</h3>
                <p className="text-xs text-slate-500">Live enrolled credit tally and degree status per registered student</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
                    <th className="py-3 px-3">Student</th>
                    <th className="py-3 px-3">Program & CGPA</th>
                    <th className="py-3 px-3">Enrolled Courses</th>
                    <th className="py-3 px-3">Total Credits</th>
                    <th className="py-3 px-3">Load Category</th>
                    <th className="py-3 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {studentLoadSummary.map((item) => {
                    const isOverload = item.totalCredits > 18;
                    const isUnderload = item.totalCredits < 12;
                    return (
                      <tr key={item.studentId} className="hover:bg-slate-50/60 transition-colors">
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-2.5">
                            <img
                              src={item.studentAvatar}
                              alt={item.studentName}
                              className="w-8 h-8 rounded-xl object-cover ring-1 ring-slate-200"
                            />
                            <div>
                              <span className="font-bold text-slate-900 block">{item.studentName}</span>
                              <span className="font-mono text-[10px] text-slate-400">{item.studentId}</span>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3">
                          <span className="text-slate-700 font-medium block">{item.programName}</span>
                          <span className="text-[10px] text-slate-400 font-semibold">CGPA: {item.cgpa}</span>
                        </td>
                        <td className="py-3 px-3">
                          <div className="flex flex-wrap gap-1">
                            {item.courses.map((c, i) => (
                              <span
                                key={i}
                                className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[10px] font-bold"
                              >
                                {c.courseCode}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="py-3 px-3">
                          <span className="font-bold text-sm text-slate-900">{item.totalCredits} Cr</span>
                        </td>
                        <td className="py-3 px-3">
                          {isOverload ? (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-100">
                              Overload Allowed
                            </span>
                          ) : isUnderload ? (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-100">
                              Part-Time Underload
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100">
                              Normal Full-Time
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-right">
                          <button
                            onClick={() => handleOpenStudyLoadSlip(item)}
                            className="px-2.5 py-1 text-xs font-bold text-blue-600 hover:bg-blue-50 rounded-lg transition-colors inline-flex items-center gap-1"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>Study Load Slip</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: Enrollment Audit History */}
      {activeTab === 'history' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">{t('Enrollment Audit History')}</h3>
              <p className="text-xs text-slate-500">
                Immutable, chronological log of all student enrollment transactions, section movements, and approval events
              </p>
            </div>
            <button
              onClick={handleExportCSV}
              className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-bold border border-slate-200 rounded-xl hover:bg-slate-50 text-slate-700 self-start sm:self-auto"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Audit Trail</span>
            </button>
          </div>

          <div className="divide-y divide-slate-100 text-xs">
            {enrollments.map((enr, idx) => (
              <div key={idx} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <CalendarCheck2 className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <span className="font-semibold text-slate-800">
                      <b>{enr.studentName}</b> ({enr.studentId}) registered into{' '}
                      <b className="text-blue-600">{enr.courseCode}</b> ({enr.section})
                    </span>
                    <p className="text-[11px] text-slate-400">
                      Status: <span className="font-semibold text-slate-600">{enr.status}</span> • Billing:{' '}
                      <span className="font-semibold text-slate-600">{enr.billingStatus || 'Cleared'}</span> • Term:{' '}
                      {enr.semester}
                    </p>
                  </div>
                </div>
                <span className="text-slate-400 font-mono text-[11px] shrink-0 self-end sm:self-auto">
                  {enr.registrationDate || '2026-01-28'} 09:30 AM
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL 1: Manual Student Registration */}
      <Modal
        isOpen={registerModalOpen}
        onClose={() => setRegisterModalOpen(false)}
        title={t('Manual Student Registration')}
        subtitle="Registrar override to formally register student into accredited course lecture section"
        size="xl"
        footer={
          <>
            <button
              type="button"
              onClick={() => setRegisterModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              {t('Cancel') || 'Cancel'}
            </button>
            <button
              onClick={handleCreateRegistration}
              className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition-colors"
            >
              {t('Enroll Student')}
            </button>
          </>
        }
      >
        <form onSubmit={handleCreateRegistration} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Student Searchable Picker */}
            <div className="md:col-span-2">
              <SearchableStudentPicker
                students={students}
                value={formData.studentId}
                onChange={(studentId) => setFormData(prev => ({ ...prev, studentId }))}
                label={t('Select Student') + ' *'}
                required
              />
            </div>

            {/* Course Searchable Picker */}
            <div className="md:col-span-2">
              <SearchableCoursePicker
                courses={courses}
                value={formData.courseCode}
                onChange={(courseCode) => setFormData(prev => ({ ...prev, courseCode }))}
                label={t('Select Course') + ' *'}
                required
              />
            </div>

            {/* Section */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                <span>{t('Cohort Section')}</span>
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                  sectionCapacityCheck.isFull ? 'bg-rose-50 text-rose-700 border border-rose-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                }`}>
                  {sectionCapacityCheck.isFull ? 'FULL (Waitlist Only)' : `${sectionCapacityCheck.available} Seats Open`}
                </span>
              </label>
              <select
                value={formData.section}
                onChange={(e) => setFormData({ ...formData, section: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              >
                <option value="SEC-A">Section A (Mon/Wed 09:00 - 10:30)</option>
                <option value="SEC-B">Section B (Tue/Thu 11:00 - 12:30)</option>
                <option value="SEC-C">Section C (Fri 14:00 - 17:00)</option>
              </select>
            </div>

            {/* Academic Semester */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                {t('Semester') || 'Academic Term'}
              </label>
              <select
                value={formData.semester}
                onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              >
                <option value="Spring 2026">Spring Semester 2026 (Active)</option>
                <option value="Fall 2025">Fall Semester 2025</option>
                <option value="Summer 2026">Summer Term 2026</option>
              </select>
            </div>

            {/* Enrollment Status */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                {t('Enrollment Status')}
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              >
                <option value="Approved">{t('Approved') || 'Approved (Enrolled)'}</option>
                <option value="Pending Approval">{t('Pending Approval') || 'Pending Approval'}</option>
                <option value="Waitlisted">{t('Waitlisted') || 'Waitlisted'}</option>
              </select>
            </div>

            {/* Billing Status */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                {t('Billing Status')}
              </label>
              <select
                value={formData.billingStatus}
                onChange={(e) => setFormData({ ...formData, billingStatus: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              >
                <option value="Cleared">Cleared (Tuition Settled / Sponsored)</option>
                <option value="Pending">Pending Bursar Clearance</option>
                <option value="Waived">Waived (Scholarship 100%)</option>
              </select>
            </div>
          </div>

          {/* Prerequisite & Capacity Live Engine */}
          <div className="space-y-2">
            {prereqCheck.hasPrereq && (
              prereqCheck.met ? (
                <div className="p-3 bg-emerald-50/80 border border-emerald-200 rounded-xl text-xs text-emerald-900 flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <div>
                    <span className="font-bold block">Prerequisite Verified ({prereqCheck.prereqCode})</span>
                    <span className="text-[11px] text-emerald-700">Student completed accredited foundation requirement. Eligible for enrollment.</span>
                  </div>
                </div>
              ) : (
                <div className="p-3 bg-amber-50/80 border border-amber-200 rounded-xl text-xs text-amber-900 space-y-1.5">
                  <div className="flex items-start gap-2.5">
                    <XCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold block">Prerequisite Requirement: {prereqCheck.prereqCode}</span>
                      <span className="text-[11px] text-amber-800 block">
                        This student has no passed enrollment record for foundation course <b>{prereqCheck.prereqCode}</b>.
                      </span>
                    </div>
                  </div>
                  <label className="flex items-center gap-2 pt-1 border-t border-amber-200/80 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.prerequisiteWaiver}
                      onChange={(e) => setFormData({ ...formData, prerequisiteWaiver: e.target.checked })}
                      className="rounded border-amber-300 text-amber-600 focus:ring-amber-500 w-4 h-4"
                    />
                    <span className="font-semibold text-[11px] text-amber-950">
                      Grant Registrar Prerequisite Waiver (Dean / Department Academic Exemption)
                    </span>
                  </label>
                </div>
              )
            )}

            {sectionCapacityCheck.isFull && (
              <div className="p-3 bg-rose-50/80 border border-rose-200 rounded-xl text-xs text-rose-900 flex items-center gap-2.5">
                <Clock className="w-5 h-5 text-rose-600 shrink-0" />
                <div>
                  <span className="font-bold block">Section at Full Capacity ({sectionCapacityCheck.count}/{sectionCapacityCheck.cap})</span>
                  <span className="text-[11px] text-rose-700">
                    Maximum lecture hall capacity reached. Student will be placed on the Official Waitlist automatically.
                  </span>
                </div>
              </div>
            )}
          </div>
        </form>
      </Modal>

      {/* MODAL 2: Submit Add/Drop Petition */}
      <Modal
        isOpen={petitionModalOpen}
        onClose={() => setPetitionModalOpen(false)}
        title={t('Submit Add/Drop Petition')}
        subtitle="Formal academic petition to swap, add, or drop courses during registration period"
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setPetitionModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              {t('Cancel') || 'Cancel'}
            </button>
            <button
              onClick={handleCreatePetition}
              className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs transition-colors"
            >
              Submit Petition
            </button>
          </>
        }
      >
        <form onSubmit={handleCreatePetition} className="space-y-4">
          <div>
            <SearchableStudentPicker
              students={students}
              value={newPetitionData.studentId}
              onChange={(studentId) => setNewPetitionData(prev => ({ ...prev, studentId }))}
              label={t('Select Student') + ' *'}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Petition Type *
            </label>
            <select
              value={newPetitionData.petitionType}
              onChange={(e) => setNewPetitionData({ ...newPetitionData, petitionType: e.target.value })}
              className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="Course Swap">{t('Course Swap') || 'Course Swap (Drop & Add)'}</option>
              <option value="Add Course">{t('Add Course') || 'Add Course'}</option>
              <option value="Drop Course">{t('Drop Course') || 'Drop Course'}</option>
              <option value="Credit Overload">{t('Credit Overload') || 'Credit Overload (> 18 Cr)'}</option>
            </select>
          </div>

          {newPetitionData.petitionType !== 'Add Course' && (
            <div>
              <SearchableCoursePicker
                courses={courses}
                value={newPetitionData.dropCourseCode}
                onChange={(code) => setNewPetitionData(prev => ({ ...prev, dropCourseCode: code }))}
                label="Course to Drop"
                required={false}
              />
            </div>
          )}

          {newPetitionData.petitionType !== 'Drop Course' && (
            <div>
              <SearchableCoursePicker
                courses={courses}
                value={newPetitionData.addCourseCode}
                onChange={(code) => setNewPetitionData(prev => ({ ...prev, addCourseCode: code }))}
                label="Course to Add"
                required={false}
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Academic Justification & Reason *
            </label>
            <textarea
              rows={3}
              required
              value={newPetitionData.reason}
              onChange={(e) => setNewPetitionData({ ...newPetitionData, reason: e.target.value })}
              placeholder="e.g. Schedule adjustment with Senior Capstone laboratory hours..."
              className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Faculty Academic Advisor
            </label>
            <input
              type="text"
              value={newPetitionData.advisor}
              onChange={(e) => setNewPetitionData({ ...newPetitionData, advisor: e.target.value })}
              className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
        </form>
      </Modal>

      {/* MODAL 3: Official Study Load Sheet / Registration Confirmation Docket */}
      <Modal
        isOpen={studyLoadModalOpen}
        onClose={() => setStudyLoadModalOpen(false)}
        title={t('Official Study Load Sheet')}
        subtitle="Accredited academic study load confirmation slip issued by Office of the Registrar"
        size="lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setStudyLoadModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              {t('Close') || 'Close'}
            </button>
            <button
              onClick={() => window.print()}
              className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs inline-flex items-center gap-2"
            >
              <Printer className="w-4 h-4" />
              <span>Print Study Load Slip</span>
            </button>
          </>
        }
      >
        {selectedStudentForSlip && (
          <div className="space-y-6 print:m-0 print:p-0">
            {/* Header Docket */}
            <div className="border-b-2 border-slate-900 pb-4 flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-blue-600 tracking-widest block">
                  APEX GLOBAL UNIVERSITY • សាកលវិទ្យាល័យ អាភិច
                </span>
                <h2 className="text-base font-black text-slate-900 mt-0.5">
                  OFFICIAL COURSE REGISTRATION & STUDY LOAD DOCKET
                </h2>
                <span className="text-xs text-slate-500 font-medium">
                  Academic Term: Spring Semester 2026 • Validated Official Seal
                </span>
              </div>
              <div className="text-right">
                <span className="font-mono text-xs font-bold text-slate-800 block">
                  REG-2026-SP-90142
                </span>
                <span className="text-[10px] text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                  REGISTRAR SEAL VALIDATED
                </span>
              </div>
            </div>

            {/* Student Dossier Summary */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200/80 text-xs">
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Student Name</span>
                <span className="font-bold text-slate-900">{selectedStudentForSlip.student.name}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Student ID</span>
                <span className="font-mono font-bold text-blue-600">{selectedStudentForSlip.student.studentId}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Degree Program</span>
                <span className="font-semibold text-slate-800">{selectedStudentForSlip.student.programName}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Cumulative GPA</span>
                <span className="font-bold text-emerald-700">{selectedStudentForSlip.student.cgpa || '3.86'}</span>
              </div>
            </div>

            {/* Enrolled Courses Table */}
            <div>
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Enrolled Course Schedule
              </h4>
              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100/70 border-b border-slate-200 text-[10px] text-slate-600 uppercase font-bold">
                    <tr>
                      <th className="py-2.5 px-3">Course Code</th>
                      <th className="py-2.5 px-3">Course Title</th>
                      <th className="py-2.5 px-3">Section</th>
                      <th className="py-2.5 px-3">Credits</th>
                      <th className="py-2.5 px-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {selectedStudentForSlip.courses.map((c, i) => (
                      <tr key={i}>
                        <td className="py-2 px-3 font-mono font-bold text-blue-600">{c.courseCode}</td>
                        <td className="py-2 px-3 font-medium text-slate-800">{c.courseName}</td>
                        <td className="py-2 px-3">{c.section || 'SEC-A'}</td>
                        <td className="py-2 px-3 font-bold">{c.credits || 3} Cr</td>
                        <td className="py-2 px-3">
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                            {c.status || 'Approved'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-slate-50 border-t border-slate-200 font-bold">
                    <tr>
                      <td colSpan={3} className="py-2.5 px-3 text-right text-slate-600">
                        Total Registered Load:
                      </td>
                      <td colSpan={2} className="py-2.5 px-3 text-blue-700">
                        {selectedStudentForSlip.courses.reduce((sum, c) => sum + (Number(c.credits) || 3), 0)} Credits (Normal Full-Time)
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {/* Official Signatures */}
            <div className="pt-6 border-t border-slate-200 grid grid-cols-2 gap-8 text-center text-xs">
              <div>
                <div className="border-b border-slate-300 pb-12 mb-1.5" />
                <span className="font-bold text-slate-800 block">Dr. Alan Turing</span>
                <span className="text-[11px] text-slate-400">Academic Advisor / Faculty Mentor</span>
              </div>
              <div>
                <div className="border-b border-slate-300 pb-12 mb-1.5" />
                <span className="font-bold text-slate-800 block">Office of University Registrar</span>
                <span className="text-[11px] text-slate-400">Registrar Official Signature & Seal</span>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default EnrollmentManagement;

import React, { useState, useMemo } from 'react';
import {
  FileText,
  Printer,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  FileSpreadsheet,
  TrendingUp,
  Award,
  BookOpen,
  GraduationCap
} from 'lucide-react';
import { useUniversity } from '../../context/UniversityContext';
import DataTable from '../../components/common/DataTable';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import toast from 'react-hot-toast';

export const GradeManagement = () => {
  const {
    grades = [],
    students = [],
    courses = [],
    university = { name: 'Apex Global University' },
    addGrade,
    updateGrade,
    deleteGrade
  } = useUniversity();

  // Filters & State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSemester, setSelectedSemester] = useState('All');
  const [selectedCourse, setSelectedCourse] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');

  // Modals state
  const [recordModalOpen, setRecordModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [transcriptModalOpen, setTranscriptModalOpen] = useState(false);

  // Selected items
  const [activeGrade, setActiveGrade] = useState(null);
  const [transcriptStudentId, setTranscriptStudentId] = useState(students[0]?.id || 'STU-2022-001');

  // Form State for Record / Edit
  const initialFormState = {
    studentId: students[0]?.id || '',
    courseCode: courses[0]?.code || 'CS102',
    courseName: courses[0]?.name || 'Data Structures',
    semester: 'Fall 2025',
    credits: 3,
    assignmentScore: 90,
    quizScore: 90,
    midtermScore: 90,
    finalScore: 90,
    status: 'Official',
    remarks: ''
  };

  const [formData, setFormData] = useState(initialFormState);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Helper for live score calculation
  const calculateGradeDetails = (asg, quiz, mid, fnl) => {
    const a = Math.max(0, Math.min(100, parseFloat(asg) || 0));
    const q = Math.max(0, Math.min(100, parseFloat(quiz) || 0));
    const m = Math.max(0, Math.min(100, parseFloat(mid) || 0));
    const f = Math.max(0, Math.min(100, parseFloat(fnl) || 0));
    const tot = q > 0 ? (a * 0.20) + (q * 0.10) + (m * 0.30) + (f * 0.40) : (a * 0.30) + (m * 0.30) + (f * 0.40);
    const total = Math.round(tot * 10) / 10;
    let letter = 'F', points = 0.0;
    if (total >= 95) { letter = 'A+'; points = 4.0; }
    else if (total >= 90) { letter = 'A'; points = 4.0; }
    else if (total >= 85) { letter = 'B+'; points = 3.5; }
    else if (total >= 80) { letter = 'B'; points = 3.0; }
    else if (total >= 75) { letter = 'C+'; points = 2.5; }
    else if (total >= 70) { letter = 'C'; points = 2.0; }
    else if (total >= 60) { letter = 'D'; points = 1.0; }
    return { total, letter, points };
  };

  const livePreview = useMemo(() => {
    return calculateGradeDetails(
      formData.assignmentScore,
      formData.quizScore,
      formData.midtermScore,
      formData.finalScore
    );
  }, [formData.assignmentScore, formData.quizScore, formData.midtermScore, formData.finalScore]);

  // Overall Statistics Metrics
  const stats = useMemo(() => {
    const total = grades.length;
    if (total === 0) {
      return { total: 0, avgGpa: '0.00', passRate: '0.0%', honorsCount: 0, honorsRate: '0.0%' };
    }
    const totalPoints = grades.reduce((acc, g) => acc + (parseFloat(g.gradePoint ?? g.grade_point) || 0), 0);
    const avgGpa = (totalPoints / total).toFixed(2);

    const passCount = grades.filter(g => (g.gradeLetter || g.letter_grade) !== 'F').length;
    const passRate = ((passCount / total) * 100).toFixed(1) + '%';

    const honorsCount = grades.filter(g => (parseFloat(g.gradePoint ?? g.grade_point) || 0) >= 3.5).length;
    const honorsRate = ((honorsCount / total) * 100).toFixed(1) + '%';

    return { total, avgGpa, passRate, honorsCount, honorsRate };
  }, [grades]);

  // Filtered Grades List
  const filteredGrades = useMemo(() => {
    return grades.filter(g => {
      const matchSearch = !searchTerm ||
        (g.studentName || g.student_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (g.studentCode || g.student_code || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (g.courseCode || g.course_code || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (g.courseName || g.course_name || '').toLowerCase().includes(searchTerm.toLowerCase());

      const matchSemester = selectedSemester === 'All' || g.semester === selectedSemester;
      const matchCourse = selectedCourse === 'All' || (g.courseCode || g.course_code) === selectedCourse;
      const matchStatus = selectedStatus === 'All' || g.status === selectedStatus;

      return matchSearch && matchSemester && matchCourse && matchStatus;
    });
  }, [grades, searchTerm, selectedSemester, selectedCourse, selectedStatus]);

  // Handle Record Grade Submit
  const handleRecordSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const stu = students.find(s => s.id === formData.studentId || s.studentId === formData.studentId);
      const crs = courses.find(c => c.code === formData.courseCode);

      const payload = {
        studentId: stu ? stu.id : formData.studentId,
        student_id: stu ? stu.id : formData.studentId,
        studentName: stu ? `${stu.firstName || stu.name} ${stu.lastName || ''}`.trim() : 'Student',
        student_name: stu ? `${stu.firstName || stu.name} ${stu.lastName || ''}`.trim() : 'Student',
        studentCode: stu ? (stu.studentId || stu.student_id) : '',
        courseCode: formData.courseCode,
        course_code: formData.courseCode,
        courseName: crs ? crs.name : formData.courseName,
        course_name: crs ? crs.name : formData.courseName,
        semester: formData.semester,
        credits: parseFloat(formData.credits) || 3.0,
        assignmentScore: parseFloat(formData.assignmentScore) || 0,
        quizScore: parseFloat(formData.quizScore) || 0,
        midtermScore: parseFloat(formData.midtermScore) || 0,
        finalScore: parseFloat(formData.finalScore) || 0,
        status: formData.status,
        remarks: formData.remarks
      };

      if (addGrade) {
        await addGrade(payload);
      }
      setRecordModalOpen(false);
      setFormData(initialFormState);
    } catch (err) {
      toast.error('Failed to record grade: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Edit Grade Open
  const handleOpenEdit = (grade) => {
    setActiveGrade(grade);
    setFormData({
      studentId: grade.studentId || grade.student_id,
      courseCode: grade.courseCode || grade.course_code,
      courseName: grade.courseName || grade.course_name,
      semester: grade.semester || 'Fall 2025',
      credits: grade.credits || 3,
      assignmentScore: grade.assignmentScore ?? grade.assignment_score ?? 0,
      quizScore: grade.quizScore ?? grade.quiz_score ?? 0,
      midtermScore: grade.midtermScore ?? grade.midterm_score ?? 0,
      finalScore: grade.finalScore ?? grade.final_score ?? 0,
      status: grade.status || 'Official',
      remarks: grade.remarks || ''
    });
    setEditModalOpen(true);
  };

  // Handle Edit Submit
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!activeGrade) return;
    setIsSubmitting(true);
    try {
      const payload = {
        assignmentScore: parseFloat(formData.assignmentScore) || 0,
        assignment_score: parseFloat(formData.assignmentScore) || 0,
        quizScore: parseFloat(formData.quizScore) || 0,
        quiz_score: parseFloat(formData.quizScore) || 0,
        midtermScore: parseFloat(formData.midtermScore) || 0,
        midterm_score: parseFloat(formData.midtermScore) || 0,
        finalScore: parseFloat(formData.finalScore) || 0,
        final_score: parseFloat(formData.finalScore) || 0,
        status: formData.status,
        semester: formData.semester,
        remarks: formData.remarks
      };

      if (updateGrade) {
        await updateGrade(activeGrade.id, payload);
      }
      setEditModalOpen(false);
      setActiveGrade(null);
    } catch (err) {
      toast.error('Failed to update grade: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Delete Confirmation
  const handleDeleteConfirm = async () => {
    if (!activeGrade) return;
    setIsSubmitting(true);
    try {
      if (deleteGrade) {
        await deleteGrade(activeGrade.id);
      }
      setDeleteModalOpen(false);
      setActiveGrade(null);
    } catch (err) {
      toast.error('Failed to delete grade: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Open Transcript
  const handleOpenTranscript = (stuId) => {
    setTranscriptStudentId(stuId);
    setTranscriptModalOpen(true);
  };

  // CSV Export
  const handleExportCSV = () => {
    if (filteredGrades.length === 0) {
      toast.error('No grade records to export');
      return;
    }
    const headers = [
      'Grade ID',
      'Student ID',
      'Student Name',
      'Course Code',
      'Course Name',
      'Assignment (20%)',
      'Quiz (10%)',
      'Midterm (30%)',
      'Final (40%)',
      'Total Score',
      'Letter Grade',
      'Grade Point',
      'Semester',
      'Status',
      'Remarks'
    ];

    const rows = filteredGrades.map(g => [
      `"${g.id || ''}"`,
      `"${g.studentCode || g.student_code || g.studentId || ''}"`,
      `"${g.studentName || g.student_name || ''}"`,
      `"${g.courseCode || g.course_code || ''}"`,
      `"${g.courseName || g.course_name || ''}"`,
      g.assignmentScore ?? g.assignment_score ?? 0,
      g.quizScore ?? g.quiz_score ?? 0,
      g.midtermScore ?? g.midterm_score ?? 0,
      g.finalScore ?? g.final_score ?? 0,
      g.totalScore ?? g.total_score ?? 0,
      `"${g.gradeLetter || g.letter_grade || ''}"`,
      g.gradePoint ?? g.grade_point ?? 0,
      `"${g.semester || ''}"`,
      `"${g.status || ''}"`,
      `"${(g.remarks || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `apex_grades_ledger_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Grade ledger exported to CSV successfully');
  };

  // Selected Student Object for Transcript Modal
  const transcriptStudent = useMemo(() => {
    return students.find(s => s.id === transcriptStudentId || s.studentId === transcriptStudentId) || students[0] || {
      id: 'STU-2022-001',
      studentId: 'AMU220194',
      name: 'Alexander Hayes',
      programName: 'Bachelor of Science in Computer Science',
      academicStatus: 'Active',
      creditsCompleted: 98,
      cgpa: 3.86
    };
  }, [students, transcriptStudentId]);

  // Student Grades for Transcript
  const studentGradesList = useMemo(() => {
    const list = grades.filter(g =>
      g.studentId === transcriptStudent.id ||
      g.student_id === transcriptStudent.id ||
      g.studentCode === transcriptStudent.studentId ||
      g.student_code === transcriptStudent.studentId
    );
    return list.length > 0 ? list : grades.slice(0, 4);
  }, [grades, transcriptStudent]);

  // Transcript Calculated Summary
  const transcriptMetrics = useMemo(() => {
    let attempted = 0;
    let earned = 0;
    let qualityPoints = 0;

    studentGradesList.forEach(g => {
      const cr = parseFloat(g.credits) || 3.0;
      const gp = parseFloat(g.gradePoint ?? g.grade_point) || 4.0;
      const letGrade = g.gradeLetter || g.letter_grade || 'A';
      attempted += cr;
      if (letGrade !== 'F') {
        earned += cr;
      }
      qualityPoints += (cr * gp);
    });

    const cgpa = attempted > 0 ? (qualityPoints / attempted).toFixed(2) : (transcriptStudent.cgpa || '3.86');
    let standing = "Good Academic Standing";
    if (parseFloat(cgpa) >= 3.8) standing = "President's Honors";
    else if (parseFloat(cgpa) >= 3.5) standing = "Dean's List";
    else if (parseFloat(cgpa) < 2.0) standing = "Academic Probation";

    return { attempted: attempted || 98, earned: earned || 98, cgpa, standing };
  }, [studentGradesList, transcriptStudent]);

  // Table Columns Definition
  const columns = [
    {
      header: 'Student Name',
      accessor: 'studentName',
      render: (r) => (
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs shrink-0">
            {(r.studentName || r.student_name || 'S').charAt(0)}
          </div>
          <div>
            <span className="font-bold text-slate-900 block leading-snug">{r.studentName || r.student_name}</span>
            <span className="text-[11px] font-mono text-slate-400">{r.studentCode || r.student_code || r.studentId}</span>
          </div>
        </div>
      )
    },
    {
      header: 'Course Code & Name',
      accessor: 'courseCode',
      render: (r) => (
        <div>
          <div className="flex items-center gap-1.5">
            <span className="font-mono font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded text-xs">
              {r.courseCode || r.course_code}
            </span>
            <span className="text-[10px] text-slate-400">({r.credits || 3} cr)</span>
          </div>
          <span className="text-xs text-slate-600 line-clamp-1 mt-0.5">{r.courseName || r.course_name}</span>
        </div>
      )
    },
    {
      header: 'Assig (20%)',
      accessor: 'assignmentScore',
      render: (r) => <span className="font-mono text-xs font-semibold text-slate-700">{r.assignmentScore ?? r.assignment_score}%</span>
    },
    {
      header: 'Quiz (10%)',
      accessor: 'quizScore',
      render: (r) => <span className="font-mono text-xs font-semibold text-slate-700">{r.quizScore ?? r.quiz_score}%</span>
    },
    {
      header: 'Midterm (30%)',
      accessor: 'midtermScore',
      render: (r) => <span className="font-mono text-xs font-semibold text-slate-700">{r.midtermScore ?? r.midterm_score}%</span>
    },
    {
      header: 'Final (40%)',
      accessor: 'finalScore',
      render: (r) => <span className="font-mono text-xs font-semibold text-slate-700">{r.finalScore ?? r.final_score}%</span>
    },
    {
      header: 'Total Score',
      accessor: 'totalScore',
      render: (r) => {
        const tot = r.totalScore ?? r.total_score ?? 0;
        return (
          <div>
            <span className="font-mono font-black text-slate-900 text-xs block">{tot}%</span>
            <div className="w-14 bg-slate-100 rounded-full h-1 mt-1 overflow-hidden">
              <div
                className={`h-full rounded-full ${tot >= 85 ? 'bg-emerald-500' : tot >= 70 ? 'bg-blue-500' : tot >= 60 ? 'bg-amber-500' : 'bg-rose-500'}`}
                style={{ width: `${Math.min(100, tot)}%` }}
              />
            </div>
          </div>
        );
      }
    },
    {
      header: 'Letter Grade',
      accessor: 'gradeLetter',
      render: (r) => {
        const letGrade = r.gradeLetter || r.letter_grade || 'A';
        const pts = Number(r.gradePoint ?? r.grade_point ?? 4.0).toFixed(2);
        const colorClass =
          letGrade.startsWith('A') ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
          letGrade.startsWith('B') ? 'bg-blue-50 text-blue-700 border-blue-200' :
          letGrade.startsWith('C') ? 'bg-amber-50 text-amber-700 border-amber-200' :
          'bg-rose-50 text-rose-700 border-rose-200';

        return (
          <span className={`px-2 py-0.5 rounded-lg border font-mono font-bold text-xs inline-flex items-center gap-1 ${colorClass}`}>
            <span>{letGrade}</span>
            <span className="text-[10px] opacity-75">({pts})</span>
          </span>
        );
      }
    },
    {
      header: 'Status',
      accessor: 'status',
      render: (r) => (
        <Badge
          variant={r.status === 'Official' ? 'success' : r.status === 'Submitted' ? 'info' : 'default'}
          size="sm"
        >
          {r.status || 'Official'}
        </Badge>
      )
    },
    {
      header: 'Actions',
      accessor: 'id',
      render: (r) => (
        <div className="flex items-center gap-1">
          <button
            onClick={() => handleOpenTranscript(r.studentId || r.student_id)}
            title="View Official Transcript"
            className="inline-flex items-center gap-1 px-2 py-1 text-xs font-bold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
          >
            <FileText className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Transcript</span>
          </button>
          <button
            onClick={() => handleOpenEdit(r)}
            title="Edit Grade Record"
            className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => {
              setActiveGrade(r);
              setDeleteModalOpen(true);
            }}
            title="Delete Grade Record"
            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
            <span>Grade Management</span>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-blue-700">
              FastAPI Verified
            </span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Component grading weights (Assignment 20%, Quiz 10%, Midterm 30%, Final 40%), automated letter scale mapping, CGPA engine & certified academic transcripts
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold shadow-xs transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={() => handleOpenTranscript(transcriptStudentId)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold shadow-xs transition-colors"
          >
            <FileText className="w-4 h-4 text-blue-400" />
            <span>Official Transcript</span>
          </button>
          <button
            onClick={() => {
              setFormData(initialFormState);
              setRecordModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs shadow-blue-500/20 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Record Grade</span>
          </button>
        </div>
      </div>

      {/* 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Recorded</span>
            <div className="text-2xl font-black text-slate-900 mt-1">{stats.total}</div>
            <span className="text-[11px] text-slate-500">Grades across all terms</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <BookOpen className="w-6 h-6" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Institution Avg GPA</span>
            <div className="text-2xl font-black text-blue-600 mt-1">{stats.avgGpa} <span className="text-xs text-slate-400 font-semibold">/ 4.00</span></div>
            <span className="text-[11px] text-emerald-600 font-semibold">Standard 4.0 Quality Point scale</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Overall Pass Rate</span>
            <div className="text-2xl font-black text-emerald-600 mt-1">{stats.passRate}</div>
            <span className="text-[11px] text-slate-500">Letter grade D or above</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Honors Standing</span>
            <div className="text-2xl font-black text-purple-600 mt-1">{stats.honorsCount} <span className="text-xs text-slate-400 font-normal">({stats.honorsRate})</span></div>
            <span className="text-[11px] text-purple-600 font-semibold">Dean's list (GPA ≥ 3.50)</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
            <Award className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Institutional Grading Scale Strip */}
      <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <GraduationCap className="w-4 h-4 text-blue-600" />
          <span className="font-bold text-slate-700">Weights:</span>
          <span className="text-slate-500 font-mono text-[11px]">Assig (20%) + Quiz (10%) + Midterm (30%) + Final (40%) = 100%</span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
          <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">A+ (≥95)</span>
          <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">A (90-94)</span>
          <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-800 font-bold">B+ (85-89)</span>
          <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-800 font-bold">B (80-84)</span>
          <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">C+ (75-79)</span>
          <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">C (70-74)</span>
          <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-800 font-bold">D (60-69)</span>
          <span className="px-2 py-0.5 rounded bg-rose-200 text-rose-900 font-bold">F (&lt;60)</span>
        </div>
      </div>

      {/* Filter Control Deck */}
      <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
        <div>
          <label className="block font-bold text-slate-600 mb-1">Search Records</label>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search student, code, course..."
            className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block font-bold text-slate-600 mb-1">Academic Term</label>
          <select
            value={selectedSemester}
            onChange={(e) => setSelectedSemester(e.target.value)}
            className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
          >
            <option value="All">All Semesters</option>
            <option value="Fall 2025">Fall 2025</option>
            <option value="Spring 2026">Spring 2026</option>
            <option value="Summer 2026">Summer 2026</option>
          </select>
        </div>

        <div>
          <label className="block font-bold text-slate-600 mb-1">Filter by Course</label>
          <select
            value={selectedCourse}
            onChange={(e) => setSelectedCourse(e.target.value)}
            className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
          >
            <option value="All">All Courses</option>
            {courses.map(c => (
              <option key={c.id || c.code} value={c.code}>
                {c.code} - {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-bold text-slate-600 mb-1">Status</label>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
          >
            <option value="All">All Statuses</option>
            <option value="Official">Official</option>
            <option value="Submitted">Submitted</option>
            <option value="Draft">Draft</option>
          </select>
        </div>
      </div>

      {/* Grade Ledger Table */}
      <DataTable
        columns={columns}
        data={filteredGrades}
        searchPlaceholder="Filter grades within table..."
      />

      {/* Record Grade Modal */}
      <Modal
        isOpen={recordModalOpen}
        onClose={() => setRecordModalOpen(false)}
        title="Record New Course Grade"
        subtitle="Input student component scores with real-time institutional letter conversion"
        size="lg"
      >
        <form onSubmit={handleRecordSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Student *</label>
              <select
                value={formData.studentId}
                onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                required
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white font-medium"
              >
                {students.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.firstName || s.name} {s.lastName || ''} ({s.studentId || s.id})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Course *</label>
              <select
                value={formData.courseCode}
                onChange={(e) => {
                  const sel = courses.find(c => c.code === e.target.value);
                  setFormData({
                    ...formData,
                    courseCode: e.target.value,
                    courseName: sel ? sel.name : formData.courseName,
                    credits: sel ? sel.credits : formData.credits
                  });
                }}
                required
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white font-medium"
              >
                {courses.map(c => (
                  <option key={c.id || c.code} value={c.code}>
                    {c.code} - {c.name} ({c.credits || 3} cr)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Semester</label>
              <select
                value={formData.semester}
                onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
              >
                <option value="Fall 2025">Fall 2025</option>
                <option value="Spring 2026">Spring 2026</option>
                <option value="Summer 2026">Summer 2026</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Course Credits</label>
              <input
                type="number"
                step="0.5"
                min="1"
                max="6"
                value={formData.credits}
                onChange={(e) => setFormData({ ...formData, credits: e.target.value })}
                required
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
              >
                <option value="Official">Official</option>
                <option value="Submitted">Submitted</option>
                <option value="Draft">Draft</option>
              </select>
            </div>
          </div>

          {/* Component Marks Input Grid */}
          <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-800 text-xs">Component Numerical Scores (0 - 100)</span>
              <span className="text-[11px] text-slate-500">Weights applied automatically</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Assignment (20%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={formData.assignmentScore}
                  onChange={(e) => setFormData({ ...formData, assignmentScore: e.target.value })}
                  required
                  className="w-full px-3 py-1.5 font-mono text-center font-bold border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Quiz (10%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={formData.quizScore}
                  onChange={(e) => setFormData({ ...formData, quizScore: e.target.value })}
                  required
                  className="w-full px-3 py-1.5 font-mono text-center font-bold border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Midterm (30%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={formData.midtermScore}
                  onChange={(e) => setFormData({ ...formData, midtermScore: e.target.value })}
                  required
                  className="w-full px-3 py-1.5 font-mono text-center font-bold border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Final Exam (40%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={formData.finalScore}
                  onChange={(e) => setFormData({ ...formData, finalScore: e.target.value })}
                  required
                  className="w-full px-3 py-1.5 font-mono text-center font-bold border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Live Calculation Preview Banner */}
            <div className="p-3 bg-white rounded-lg border border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-bold text-slate-500">Live Computed Result:</span>
                <span className="font-mono font-black text-slate-900 text-sm">{livePreview.total}%</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500">Letter & Points:</span>
                <span className={`px-2 py-0.5 rounded-md font-mono font-black text-xs ${
                  livePreview.letter.startsWith('A') ? 'bg-emerald-100 text-emerald-800' :
                  livePreview.letter.startsWith('B') ? 'bg-blue-100 text-blue-800' :
                  livePreview.letter.startsWith('C') ? 'bg-amber-100 text-amber-800' :
                  'bg-rose-100 text-rose-800'
                }`}>
                  {livePreview.letter} ({livePreview.points.toFixed(2)})
                </span>
              </div>
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Registrar Remarks / Notes</label>
            <input
              type="text"
              value={formData.remarks}
              onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
              placeholder="e.g. Dean's list candidate, lab component completed"
              className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setRecordModalOpen(false)}
              className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-xs transition-colors disabled:opacity-50"
            >
              {isSubmitting ? 'Recording...' : 'Save & Publish Grade'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Grade Modal */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Edit Examination Grade Record"
        subtitle={`Adjust scores for ${formData.courseCode} - ${formData.courseName}`}
        size="md"
      >
        <form onSubmit={handleEditSubmit} className="space-y-4 text-xs">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 grid grid-cols-2 gap-2 text-[11px]">
            <div>
              <span className="text-slate-400 block uppercase">Course Code</span>
              <span className="font-mono font-bold text-blue-600">{formData.courseCode}</span>
            </div>
            <div>
              <span className="text-slate-400 block uppercase">Term</span>
              <span className="font-bold text-slate-700">{formData.semester}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Assignment (20%)</label>
              <input
                type="number"
                min="0"
                max="100"
                value={formData.assignmentScore}
                onChange={(e) => setFormData({ ...formData, assignmentScore: e.target.value })}
                required
                className="w-full px-3 py-1.5 font-mono text-center font-bold border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Quiz (10%)</label>
              <input
                type="number"
                min="0"
                max="100"
                value={formData.quizScore}
                onChange={(e) => setFormData({ ...formData, quizScore: e.target.value })}
                required
                className="w-full px-3 py-1.5 font-mono text-center font-bold border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Midterm (30%)</label>
              <input
                type="number"
                min="0"
                max="100"
                value={formData.midtermScore}
                onChange={(e) => setFormData({ ...formData, midtermScore: e.target.value })}
                required
                className="w-full px-3 py-1.5 font-mono text-center font-bold border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Final Exam (40%)</label>
              <input
                type="number"
                min="0"
                max="100"
                value={formData.finalScore}
                onChange={(e) => setFormData({ ...formData, finalScore: e.target.value })}
                required
                className="w-full px-3 py-1.5 font-mono text-center font-bold border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Live Preview */}
          <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-100 flex items-center justify-between">
            <span className="font-bold text-slate-700">Calculated Total: {livePreview.total}%</span>
            <span className={`px-2 py-0.5 rounded-lg font-mono font-bold text-xs ${
              livePreview.letter.startsWith('A') ? 'bg-emerald-100 text-emerald-800' :
              livePreview.letter.startsWith('B') ? 'bg-blue-100 text-blue-800' :
              livePreview.letter.startsWith('C') ? 'bg-amber-100 text-amber-800' :
              'bg-rose-100 text-rose-800'
            }`}>
              {livePreview.letter} ({livePreview.points.toFixed(2)})
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
              >
                <option value="Official">Official</option>
                <option value="Submitted">Submitted</option>
                <option value="Draft">Draft</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Remarks</label>
              <input
                type="text"
                value={formData.remarks}
                onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setEditModalOpen(false)}
              className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-xs transition-colors disabled:opacity-50"
            >
              {isSubmitting ? 'Updating...' : 'Update Grade'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Delete Grade Record"
        size="sm"
      >
        <div className="space-y-4 text-xs">
          <div className="flex items-start gap-3 p-3.5 bg-rose-50 rounded-xl border border-rose-100 text-rose-800">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-sm">Permanent Grade Deletion</p>
              <p className="mt-1 leading-relaxed">
                Are you sure you want to delete this grade record for{' '}
                <span className="font-bold underline">{activeGrade?.studentName || activeGrade?.student_name}</span> in{' '}
                <span className="font-mono font-bold">{activeGrade?.courseCode || activeGrade?.course_code}</span>? This action cannot be undone.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setDeleteModalOpen(false)}
              className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-bold"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleDeleteConfirm}
              disabled={isSubmitting}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold shadow-xs transition-colors disabled:opacity-50"
            >
              {isSubmitting ? 'Deleting...' : 'Confirm Delete'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Official Academic Transcript Modal */}
      <Modal
        isOpen={transcriptModalOpen}
        onClose={() => setTranscriptModalOpen(false)}
        title="Official Academic Transcript"
        subtitle="Certified academic history, component marks, and cumulative grade point average"
        size="xl"
        footer={
          <>
            <button
              type="button"
              onClick={() => setTranscriptModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Close
            </button>
            <button
              onClick={() => {
                window.print();
                toast.success("Printing official certified transcript...");
              }}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs"
            >
              <Printer className="w-4 h-4" />
              <span>Print Official Transcript</span>
            </button>
          </>
        }
      >
        <div className="space-y-4 text-xs">
          {/* Student Selector Toolbar inside Modal */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-slate-50 border border-slate-200 rounded-xl">
            <span className="font-bold text-slate-700 text-xs">Select Degree Candidate:</span>
            <select
              value={transcriptStudentId}
              onChange={(e) => setTranscriptStudentId(e.target.value)}
              className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500"
            >
              {students.map(s => (
                <option key={s.id} value={s.id}>
                  {s.firstName || s.name} {s.lastName || ''} ({s.studentId || s.id})
                </option>
              ))}
            </select>
          </div>

          {/* Certified Certificate Card */}
          <div className="p-6 bg-white border-2 border-slate-300 rounded-2xl space-y-6 text-slate-800 text-xs sm:text-sm shadow-xs">
            {/* Header */}
            <div className="flex items-center justify-between border-b-2 border-slate-900 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-blue-900 text-white flex items-center justify-center font-black text-xl shadow-xs">
                  A
                </div>
                <div>
                  <h2 className="text-base font-black tracking-tight uppercase text-slate-900">{university.name}</h2>
                  <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">
                    OFFICE OF THE UNIVERSITY REGISTRAR • OFFICIAL RECORD
                  </p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-400 font-mono block">
                  TRANSCRIPT NO: TR-2026-{Math.abs(transcriptStudent.id?.split('').reduce((a, b) => ((a << 5) - a) + b.charCodeAt(0), 0) || 1234) % 9000 + 1000}
                </span>
                <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">DEGREE CANDIDATE</span>
              </div>
            </div>

            {/* Student Info Card */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Student Name</span>
                <span className="font-bold text-slate-900 text-sm">
                  {transcriptStudent.firstName || transcriptStudent.name} {transcriptStudent.lastName || ''}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Student ID</span>
                <span className="font-mono font-bold text-blue-600 text-sm">
                  {transcriptStudent.studentId || transcriptStudent.id}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Degree Program</span>
                <span className="font-semibold text-slate-800">
                  {transcriptStudent.programName || 'B.Sc. in Computer Science'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Conferral Status</span>
                <span className="font-semibold text-emerald-600">
                  {transcriptStudent.academicStatus || 'Active (Candidate)'}
                </span>
              </div>
            </div>

            {/* Course Grades Breakdown */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b-2 border-slate-200 text-slate-500 font-bold uppercase text-[10px]">
                    <th className="py-2.5">Course Code</th>
                    <th className="py-2.5">Course Title</th>
                    <th className="py-2.5">Term</th>
                    <th className="py-2.5 text-center">Credits</th>
                    <th className="py-2.5 text-center">Final Score</th>
                    <th className="py-2.5 text-center">Grade</th>
                    <th className="py-2.5 text-right">Quality Points</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {studentGradesList.map((g, idx) => {
                    const cr = parseFloat(g.credits) || 3.0;
                    const gp = parseFloat(g.gradePoint ?? g.grade_point) || 4.0;
                    const qp = (cr * gp).toFixed(2);
                    const letGrade = g.gradeLetter || g.letter_grade || 'A';
                    return (
                      <tr key={g.id || idx} className="hover:bg-slate-50/60 transition-colors">
                        <td className="py-2 font-mono font-bold text-blue-600">{g.courseCode || g.course_code}</td>
                        <td className="py-2 font-medium text-slate-800">{g.courseName || g.course_name}</td>
                        <td className="py-2 text-slate-500 text-[11px]">{g.semester || 'Fall 2025'}</td>
                        <td className="py-2 text-center font-mono">{cr.toFixed(1)}</td>
                        <td className="py-2 text-center font-mono font-bold text-slate-700">{g.totalScore ?? g.total_score}%</td>
                        <td className="py-2 text-center font-bold">
                          <span className={`px-2 py-0.5 rounded text-xs font-mono ${
                            letGrade.startsWith('A') ? 'bg-emerald-100 text-emerald-800' :
                            letGrade.startsWith('B') ? 'bg-blue-100 text-blue-800' :
                            letGrade.startsWith('C') ? 'bg-amber-100 text-amber-800' :
                            'bg-rose-100 text-rose-800'
                          }`}>
                            {letGrade}
                          </span>
                        </td>
                        <td className="py-2 text-right font-mono font-bold text-slate-900">{qp}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* GPA Summary & Official Seal */}
            <div className="pt-4 border-t-2 border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex flex-wrap gap-6 text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Earned Credits</span>
                  <span className="font-bold text-slate-800 text-sm">{transcriptMetrics.earned} Credits</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Cumulative CGPA</span>
                  <span className="font-black text-blue-600 text-sm">{transcriptMetrics.cgpa} / 4.00</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Academic Standing</span>
                  <span className="font-bold text-emerald-600 text-sm">{transcriptMetrics.standing}</span>
                </div>
              </div>

              {/* Seal Block */}
              <div className="text-center p-3 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/80 min-w-[200px]">
                <span className="text-[9px] font-mono uppercase tracking-widest text-slate-400 block">
                  CERTIFIED REGISTRAR SEAL
                </span>
                <span className="text-xs font-black text-blue-900 block mt-0.5">
                  {university.name.toUpperCase()} OFFICIAL
                </span>
                <span className="text-[9px] text-slate-400 font-mono block mt-1">
                  VERIFIED DIGITAL SIGNATURE
                </span>
              </div>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default GradeManagement;


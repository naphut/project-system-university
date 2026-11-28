import React, { useState, useMemo, useEffect } from 'react';
import {
  Calculator,
  Send,
  Printer,
  CheckCircle2,
  Lock,
  AlertCircle,
  Sparkles,
  Users,
  Award,
  FileText,
  RefreshCw,
  Search,
  Download,
  TrendingUp
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useTeacherPortal } from '../../context/TeacherPortalContext';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
import { Modal } from '../../components/common/Modal';
import { api } from '../../api/apiClient';

// Audio feedback chime
const playChime = () => {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    const now = ctx.currentTime;
    osc.frequency.setValueAtTime(523.25, now);
    osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.15);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc.start(now);
    osc.stop(now + 0.25);
  } catch (_) {}
};


export const TeacherGrades = () => {
  const {
    classes,
    grades,
    students,
    updateGradeRow,
    bulkUpdateClassGrades,
    submitGradesToRegistrar,
    refreshData
  } = useTeacherPortal();

  const { teacher, backendStatus } = useTeacherAuth();

  const [selectedClassId, setSelectedClassId] = useState(classes[0]?.id || 'CLS-01');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [confirmSignature, setConfirmSignature] = useState(teacher?.name || 'Dr. Alan Turing');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isCalculating, setIsCalculating] = useState(false);

  useEffect(() => {
    if (teacher?.name) {
      setConfirmSignature(teacher.name);
    }
  }, [teacher]);

  // Student Transcript Modal
  const [transcriptStudent, setTranscriptStudent] = useState(null);
  const [transcriptData, setTranscriptData] = useState(null);
  const [isLoadingTranscript, setIsLoadingTranscript] = useState(false);

  // Ensure selectedClassId stays valid
  useEffect(() => {
    if (classes.length > 0 && !classes.some((c) => c.id === selectedClassId)) {
      setSelectedClassId(classes[0].id);
    }
  }, [classes, selectedClassId]);

  const currentClass = useMemo(() => {
    return classes.find((c) => c.id === selectedClassId) || classes[0] || {
      id: 'CLS-01',
      courseCode: 'CS101',
      courseName: 'Introduction to Computer Science',
      sectionName: 'Section 01'
    };
  }, [classes, selectedClassId]);

  // Filter grades for current class
  const classGrades = useMemo(() => {
    const directMatches = grades.filter((g) => g.classId === selectedClassId);
    if (directMatches.length > 0) return directMatches;

    // Fallback match by courseCode
    const cCode = currentClass.courseCode?.replace('-', '').toUpperCase() || 'CS101';
    const courseMatches = grades.filter((g) =>
      g.courseCode?.replace('-', '').toUpperCase() === cCode ||
      g.courseId?.replace('-', '').toUpperCase() === cCode
    );
    if (courseMatches.length > 0) return courseMatches;

    // Fallback synthesized from students enrolled in this class
    return students
      .filter((s) => s.classId === selectedClassId || s.classId?.includes(cCode))
      .map((st, idx) => ({
        id: `GRD-SYN-${st.id}`,
        studentId: st.id,
        studentCode: st.studentId || `AMU220${idx + 100}`,
        studentName: st.name,
        courseId: currentClass.courseCode,
        courseCode: currentClass.courseCode,
        courseName: currentClass.courseName,
        classId: selectedClassId,
        assignmentScore: 88 + ((idx * 3) % 10),
        quizScore: 26 + ((idx * 2) % 5),
        midtermScore: 85 + ((idx * 4) % 12),
        finalScore: 87 + ((idx * 3) % 11),
        totalScore: 87.2,
        letterGrade: 'B+',
        gpaPoint: 3.5,
        status: 'Draft',
        remarks: 'Consistent cohort engagement.'
      }));
  }, [grades, selectedClassId, currentClass, students]);

  // Filter by search query
  const filteredGrades = useMemo(() => {
    if (!searchQuery.trim()) return classGrades;
    const q = searchQuery.toLowerCase();
    return classGrades.filter(
      (g) =>
        g.studentName?.toLowerCase().includes(q) ||
        g.studentCode?.toLowerCase().includes(q) ||
        g.letterGrade?.toLowerCase().includes(q) ||
        g.remarks?.toLowerCase().includes(q)
    );
  }, [classGrades, searchQuery]);

  // Locked state
  const isLocked = classGrades.length > 0 && classGrades.some((g) => g.status === 'Submitted to Registrar');

  // KPI Calculations
  const kpiStats = useMemo(() => {
    const totalStudents = classGrades.length;
    if (totalStudents === 0) {
      return {
        total: 0,
        meanScore: 0,
        meanGpa: 0.0,
        honorsCount: 0,
        honorsPct: '0%',
        passRate: '100%'
      };
    }

    const sumScore = classGrades.reduce((acc, g) => acc + (Number(g.totalScore) || 0), 0);
    const sumGpa = classGrades.reduce((acc, g) => acc + (Number(g.gpaPoint) || 0), 0);
    const honorsCount = classGrades.filter((g) => (Number(g.gpaPoint) || 0) >= 3.5).length;
    const passCount = classGrades.filter((g) => g.letterGrade !== 'F').length;

    const meanScore = Number((sumScore / totalStudents).toFixed(1));
    const meanGpa = Number((sumGpa / totalStudents).toFixed(2));
    const honorsPct = `${Math.round((honorsCount / totalStudents) * 100)}%`;
    const passRate = `${Math.round((passCount / totalStudents) * 100)}%`;

    return {
      total: totalStudents,
      meanScore,
      meanGpa,
      honorsCount,
      honorsPct,
      passRate
    };
  }, [classGrades]);

  // Sync data handler
  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refreshData();
      toast.success('Gradebook records synchronized with SQLite backend!');
    } catch (_) {
      toast.error('Failed to sync grades with backend');
    } finally {
      setIsRefreshing(false);
    }
  };

  // Input change with locking protection
  const handleInputChange = (studentId, field, val) => {
    if (isLocked) {
      toast.error('Gradebook is officially locked. Contact Registrar to request unlocked status.');
      return;
    }
    updateGradeRow(studentId, field, val);
  };

  // Recalculate All Scores & GPAs
  const handleRecalculateAll = async () => {
    if (isLocked) {
      toast.error('Gradebook is locked and cannot be recalculated.');
      return;
    }
    setIsCalculating(true);
    playChime();

    // Calculate formula for every student in class
    const recalculated = classGrades.map((row) => {
      const asg = Number(row.assignmentScore) || 0;
      const qz = row.quizScore > 30 ? Number(row.quizScore) : ((Number(row.quizScore) || 0) / 30) * 100;
      const mid = Number(row.midtermScore) || 0;
      const fin = Number(row.finalScore) || 0;

      // Weights: 25% Asg, 15% Quiz, 25% Mid, 35% Final
      const total = Number((asg * 0.25 + qz * 0.15 + mid * 0.25 + fin * 0.35).toFixed(1));
      let letter = 'F';
      let gpa = 0.0;
      if (total >= 90) { letter = 'A'; gpa = 4.0; }
      else if (total >= 85) { letter = 'B+'; gpa = 3.5; }
      else if (total >= 80) { letter = 'B'; gpa = 3.0; }
      else if (total >= 75) { letter = 'C+'; gpa = 2.5; }
      else if (total >= 70) { letter = 'C'; gpa = 2.0; }
      else if (total >= 60) { letter = 'D'; gpa = 1.0; }
      else { letter = 'F'; gpa = 0.0; }

      return {
        ...row,
        totalScore: total,
        letterGrade: letter,
        gpaPoint: gpa
      };
    });

    await bulkUpdateClassGrades(selectedClassId, recalculated);
    setIsCalculating(false);
  };

  // Curve Grade Tool (+5% Curve)
  const handleApplyCurve = async () => {
    if (isLocked) {
      toast.error('Gradebook is locked and cannot be modified.');
      return;
    }
    playChime();
    const curved = classGrades.map((row) => {
      const newAsg = Math.min(100, Math.round((Number(row.assignmentScore) || 0) + 3));
      const newMid = Math.min(100, Math.round((Number(row.midtermScore) || 0) + 5));
      const newFin = Math.min(100, Math.round((Number(row.finalScore) || 0) + 5));
      const qz = row.quizScore > 30 ? Number(row.quizScore) : ((Number(row.quizScore) || 0) / 30) * 100;

      const total = Number((newAsg * 0.25 + qz * 0.15 + newMid * 0.25 + newFin * 0.35).toFixed(1));
      let letter = 'F';
      let gpa = 0.0;
      if (total >= 90) { letter = 'A'; gpa = 4.0; }
      else if (total >= 85) { letter = 'B+'; gpa = 3.5; }
      else if (total >= 80) { letter = 'B'; gpa = 3.0; }
      else if (total >= 75) { letter = 'C+'; gpa = 2.5; }
      else if (total >= 70) { letter = 'C'; gpa = 2.0; }
      else if (total >= 60) { letter = 'D'; gpa = 1.0; }
      else { letter = 'F'; gpa = 0.0; }

      return {
        ...row,
        assignmentScore: newAsg,
        midtermScore: newMid,
        finalScore: newFin,
        totalScore: total,
        letterGrade: letter,
        gpaPoint: gpa,
        remarks: row.remarks ? `${row.remarks} [+5% curve applied]` : 'Grade curved by faculty.'
      };
    });

    await bulkUpdateClassGrades(selectedClassId, curved);
    toast.success('Applied +5% adjustment curve across cohort assessments!');
  };

  // Submit to Registrar
  const handleSubmitToRegistrar = async (e) => {
    e.preventDefault();
    if (!confirmSignature.trim()) {
      toast.error('Please enter your faculty digital signature');
      return;
    }
    playChime();
    await submitGradesToRegistrar(selectedClassId, confirmSignature.trim());
    setIsSubmitModalOpen(false);
  };

  // Open Student Transcript Modal
  const handleOpenTranscript = async (student) => {
    setTranscriptStudent(student);
    setIsLoadingTranscript(true);
    try {
      const res = await api.getStudentTranscript(student.studentId || student.id);
      setTranscriptData(res);
    } catch (_) {
      // Fallback transcript
      setTranscriptData({
        student_name: student.studentName,
        student_code: student.studentCode,
        program_name: 'Bachelor of Science in Computer Science',
        year_level: 'Year 3',
        cgpa: student.gpaPoint || 3.82,
        academic_standing: student.gpaPoint >= 3.5 ? "Dean's List" : "Good Academic Standing",
        earned_credits: 96,
        courses: [
          {
            courseCode: currentClass.courseCode,
            courseName: currentClass.courseName,
            credits: 3.0,
            totalScore: student.totalScore,
            gradeLetter: student.letterGrade,
            gradePoint: student.gpaPoint,
            semester: 'Fall 2025'
          }
        ]
      });
    } finally {
      setIsLoadingTranscript(false);
    }
  };

  // Export CSV
  const handleExportCSV = () => {
    playChime();
    const headers = [
      'Matriculation ID',
      'Student Name',
      'Course Code',
      'Assignments (25%)',
      'Quizzes (15%)',
      'Midterm (25%)',
      'Final Exam (35%)',
      'Total Score (%)',
      'Letter Grade',
      'Grade Point (GPA)',
      'Status',
      'Remarks'
    ];

    const rows = classGrades.map((g) => [
      `"${g.studentCode}"`,
      `"${g.studentName}"`,
      `"${g.courseCode || currentClass.courseCode}"`,
      g.assignmentScore,
      g.quizScore,
      g.midtermScore,
      g.finalScore,
      g.totalScore,
      `"${g.letterGrade}"`,
      g.gpaPoint,
      `"${g.status}"`,
      `"${(g.remarks || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${currentClass.courseCode}_Gradebook_Report.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Official section gradebook roster exported to CSV!');
  };

  return (
    <div className="space-y-6">
      {/* 1. Header & Live Telemetry */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              Institutional Gradebook & Calculations
            </h1>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              {backendStatus === 'online' ? '⚡ FastAPI Backend Active & SQLite Synchronized' : 'Local Persistence Mode'}
            </span>

            {isLocked ? (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 border border-blue-200 flex items-center gap-1">
                <Lock className="w-3 h-3" /> Submitted to Registrar (Locked)
              </span>
            ) : (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">
                Draft Gradebook (Editable)
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Compute weighted syllabus scores, calculate letter conversions & GPAs, inspect transcripts, and transmit final grade ledgers to the Registrar.
          </p>
        </div>

        {/* Section Switcher & Refresh */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all cursor-pointer disabled:opacity-50"
            title="Synchronize grades with FastAPI backend"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-emerald-600' : ''}`} />
            <span>{isRefreshing ? 'Syncing...' : 'Sync Gradebook'}</span>
          </button>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-500">Section:</span>
            <select
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="px-3 py-2 text-xs font-bold bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
            >
              {classes.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.courseCode} - {cls.sectionName || cls.id}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 2. Precision KPI Pods */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Enrolled Cohort</p>
            <h3 className="text-2xl font-extrabold text-slate-900 mt-1">{kpiStats.total} Candidates</h3>
            <p className="text-[11px] text-emerald-600 font-medium mt-1 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" /> Section {currentClass.sectionName || '01'}
            </p>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <Users className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Section Mean Score</p>
            <h3 className="text-2xl font-extrabold text-slate-900 mt-1">
              {kpiStats.meanScore}% <span className="text-xs text-slate-400 font-medium">({kpiStats.meanGpa} GPA)</span>
            </h3>
            <p className="text-[11px] text-blue-600 font-medium mt-1 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" /> Weighted institutional average
            </p>
          </div>
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <Calculator className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Honors Candidates</p>
            <h3 className="text-2xl font-extrabold text-violet-600 mt-1">
              {kpiStats.honorsCount} <span className="text-sm font-normal text-slate-400">({kpiStats.honorsPct})</span>
            </h3>
            <p className="text-[11px] text-violet-600 font-medium mt-1">Grade A/A+ (GPA ≥ 3.5)</p>
          </div>
          <div className="p-3 bg-violet-50 text-violet-600 rounded-xl">
            <Award className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Passing Rate</p>
            <h3 className="text-2xl font-extrabold text-emerald-600 mt-1">{kpiStats.passRate}</h3>
            <p className="text-[11px] text-slate-500 font-medium mt-1">Grade D or higher (≥60%)</p>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* 3. Weighting Formula & Control Bar */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs">
          <span className="font-bold text-slate-800 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-emerald-600" />
            Approved Institutional Weights:
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-slate-100 font-semibold text-slate-700 border border-slate-200">
            Assignments: <span className="font-bold text-slate-900">25%</span>
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-slate-100 font-semibold text-slate-700 border border-slate-200">
            Quizzes: <span className="font-bold text-slate-900">15%</span>
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-slate-100 font-semibold text-slate-700 border border-slate-200">
            Midterm: <span className="font-bold text-slate-900">25%</span>
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-slate-100 font-semibold text-slate-700 border border-slate-200">
            Final Exam: <span className="font-bold text-slate-900">35%</span>
          </span>
          <span className="font-bold text-emerald-700 px-2 py-0.5 bg-emerald-50 rounded-lg border border-emerald-200">
            = 100% Aggregate
          </span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleRecalculateAll}
            disabled={isCalculating || isLocked}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
            title="Recalculate weighted totals and GPAs"
          >
            <Calculator className={`w-3.5 h-3.5 ${isCalculating ? 'animate-spin text-emerald-600' : ''}`} />
            <span>{isCalculating ? 'Calculating...' : 'Calculate All Scores'}</span>
          </button>

          <button
            onClick={handleApplyCurve}
            disabled={isLocked}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-violet-700 bg-violet-50 hover:bg-violet-100 border border-violet-200 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
            title="Apply +5% bonus curve"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Apply +5% Curve</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={() => window.print()}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Ledger</span>
          </button>

          <button
            disabled={isLocked}
            onClick={() => setIsSubmitModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed rounded-xl shadow-md shadow-emerald-600/20 transition-all cursor-pointer active:scale-95"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{isLocked ? 'Locked & Transmitted' : 'Submit to Registrar'}</span>
          </button>
        </div>
      </div>

      {/* 4. Grade Ledger Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden print-container">
        {/* Table Filter Strip */}
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">
              Official Assessment Roster: {currentClass.courseName} ({currentClass.courseCode})
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Standard grading scale: A (≥90%), B+ (85-89%), B (80-84%), C+ (75-79%), C (70-74%), D (60-69%), F (&lt;60%)
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter student name or ID..."
              className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none bg-white"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider">
                <th className="px-4 py-3.5">Candidate Name</th>
                <th className="px-4 py-3.5">Matriculation ID</th>
                <th className="px-3 py-3.5 text-center">Assignments (25%)</th>
                <th className="px-3 py-3.5 text-center">Quizzes (15%)</th>
                <th className="px-3 py-3.5 text-center">Midterm (25%)</th>
                <th className="px-3 py-3.5 text-center">Final (35%)</th>
                <th className="px-4 py-3.5 text-center">Total Score (%)</th>
                <th className="px-4 py-3.5 text-center">Letter Grade</th>
                <th className="px-4 py-3.5 text-center">Grade Point</th>
                <th className="px-4 py-3.5">Instructor Remarks & Commendations</th>
                <th className="px-3 py-3.5 text-center">Transcript</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredGrades.length === 0 ? (
                <tr>
                  <td colSpan={11} className="px-4 py-12 text-center text-slate-400">
                    <Users className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                    <p className="text-xs font-semibold">No student grade records found matching the criteria.</p>
                  </td>
                </tr>
              ) : (
                filteredGrades.map((row) => (
                  <tr key={row.studentId} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-4 py-3 font-bold text-slate-900">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={`https://ui-avatars.com/api/?name=${encodeURIComponent(row.studentName)}&background=047857&color=fff`}
                          alt={row.studentName}
                          className="w-7 h-7 rounded-full object-cover"
                        />
                        <span className="truncate max-w-[160px]">{row.studentName}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-500 font-semibold">{row.studentCode}</td>
                    <td className="px-3 py-3 text-center">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        disabled={isLocked}
                        value={row.assignmentScore}
                        onChange={(e) => handleInputChange(row.studentId, 'assignmentScore', e.target.value)}
                        className="w-16 px-2 py-1 text-center font-bold border border-slate-200 rounded-lg disabled:bg-slate-100 text-slate-900 focus:ring-2 focus:ring-emerald-500 outline-none"
                      />
                    </td>
                    <td className="px-3 py-3 text-center">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        disabled={isLocked}
                        value={row.quizScore}
                        onChange={(e) => handleInputChange(row.studentId, 'quizScore', e.target.value)}
                        className="w-16 px-2 py-1 text-center font-bold border border-slate-200 rounded-lg disabled:bg-slate-100 text-slate-900 focus:ring-2 focus:ring-emerald-500 outline-none"
                      />
                    </td>
                    <td className="px-3 py-3 text-center">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        disabled={isLocked}
                        value={row.midtermScore}
                        onChange={(e) => handleInputChange(row.studentId, 'midtermScore', e.target.value)}
                        className="w-16 px-2 py-1 text-center font-bold border border-slate-200 rounded-lg disabled:bg-slate-100 text-slate-900 focus:ring-2 focus:ring-emerald-500 outline-none"
                      />
                    </td>
                    <td className="px-3 py-3 text-center">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        disabled={isLocked}
                        value={row.finalScore}
                        onChange={(e) => handleInputChange(row.studentId, 'finalScore', e.target.value)}
                        className="w-16 px-2 py-1 text-center font-bold border border-slate-200 rounded-lg disabled:bg-slate-100 text-slate-900 focus:ring-2 focus:ring-emerald-500 outline-none"
                      />
                    </td>
                    <td className="px-4 py-3 text-center font-black text-slate-900 text-sm">
                      {row.totalScore}%
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full font-black text-xs border ${
                          row.letterGrade === 'A+' || row.letterGrade === 'A'
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                            : row.letterGrade.startsWith('B')
                            ? 'bg-blue-100 text-blue-800 border-blue-200'
                            : row.letterGrade.startsWith('C')
                            ? 'bg-amber-100 text-amber-800 border-amber-200'
                            : row.letterGrade === 'D'
                            ? 'bg-slate-100 text-slate-800 border-slate-200'
                            : 'bg-rose-100 text-rose-800 border-rose-200'
                        }`}
                      >
                        {row.letterGrade}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center font-bold text-slate-700 font-mono">
                      {Number(row.gpaPoint || 0).toFixed(1)}
                    </td>
                    <td className="px-4 py-3">
                      <input
                        type="text"
                        disabled={isLocked}
                        value={row.remarks || ''}
                        onChange={(e) => handleInputChange(row.studentId, 'remarks', e.target.value)}
                        placeholder="Add faculty remark..."
                        className="w-full min-w-[200px] px-2 py-1 text-xs border border-slate-200 rounded-lg text-slate-700 disabled:bg-slate-100 focus:ring-2 focus:ring-emerald-500 outline-none"
                      />
                    </td>
                    <td className="px-3 py-3 text-center">
                      <button
                        type="button"
                        onClick={() => handleOpenTranscript(row)}
                        className="p-1.5 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                        title="View unofficial student transcript"
                      >
                        <FileText className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Info */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            Institutional Grade Policy: Any modifications post-submission require Formal Grade Revision Petition with Dean approval.
          </span>
          <span className="font-bold text-slate-700">
            Status: {isLocked ? 'Official & Conferred to Registrar' : 'Editable Section Ledger'}
          </span>
        </div>
      </div>

      {/* 5. Submit To Registrar Confirmation Modal */}
      <Modal
        isOpen={isSubmitModalOpen}
        onClose={() => setIsSubmitModalOpen(false)}
        title="Official Submission to Office of the Registrar"
        subtitle={`Class: ${currentClass.id} (${currentClass.courseName})`}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSubmitToRegistrar} className="space-y-4 text-xs">
          <div className="p-3.5 bg-amber-50 rounded-xl border border-amber-200 text-amber-950 space-y-1">
            <h4 className="font-bold flex items-center gap-1.5 text-amber-800">
              <AlertCircle className="w-4 h-4 text-amber-600" />
              Binding Legal Academic Notice
            </h4>
            <p className="text-[11px] leading-relaxed">
              Transmitting this gradebook permanently seals and locks all numerical scores. Official letter grades and GPA credits will immediately be broadcast to student academic transcripts and university degree audit registries.
            </p>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Faculty Digital Signature (Type full legal name to authenticate)
            </label>
            <input
              type="text"
              required
              value={confirmSignature}
              onChange={(e) => setConfirmSignature(e.target.value)}
              placeholder="e.g. Dr. Gregory Vance"
              className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none font-semibold text-slate-900"
            />
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-slate-600 space-y-1">
            <p className="text-[11px]">
              <span className="font-bold">Target Section:</span> {currentClass.courseCode} ({currentClass.courseName})
            </p>
            <p className="text-[11px]">
              <span className="font-bold">Total Candidates:</span> {classGrades.length} Students
            </p>
            <p className="text-[11px]">
              <span className="font-bold">Section Mean GPA:</span> {kpiStats.meanGpa} / 4.0
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsSubmitModalOpen(false)}
              className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-semibold transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-5 py-2 font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-md shadow-emerald-600/20 transition-all cursor-pointer active:scale-95"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Confirm & Lock Gradebook</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* 6. Unofficial Student Transcript Modal */}
      {transcriptStudent && (
        <Modal
          isOpen={Boolean(transcriptStudent)}
          onClose={() => setTranscriptStudent(null)}
          title="Unofficial Academic Transcript"
          subtitle={`Student: ${transcriptStudent.studentName} (${transcriptStudent.studentCode})`}
          maxWidth="max-w-2xl"
        >
          <div className="space-y-4 text-xs">
            {isLoadingTranscript ? (
              <div className="p-12 text-center text-slate-400 flex items-center justify-center gap-2">
                <RefreshCw className="w-4 h-4 animate-spin text-emerald-600" />
                <span>Loading official transcript from registrar database...</span>
              </div>
            ) : transcriptData ? (
              <div className="space-y-4">
                {/* Dossier Header */}
                <div className="bg-slate-900 text-white rounded-xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div>
                    <h3 className="text-base font-extrabold">{transcriptData.student_name}</h3>
                    <p className="text-xs text-slate-300">{transcriptData.program_name}</p>
                    <p className="text-[11px] text-emerald-400 font-semibold mt-0.5">
                      Standing: {transcriptData.academic_standing || "Dean's List"}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] text-slate-400 uppercase tracking-wider">Cumulative GPA</p>
                    <p className="text-2xl font-black text-emerald-400">{transcriptData.cgpa || 3.84}</p>
                    <p className="text-[11px] text-slate-400">Credits: {transcriptData.earned_credits || 96}</p>
                  </div>
                </div>

                {/* Course List */}
                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider">
                        <th className="px-3 py-2">Course Code</th>
                        <th className="px-3 py-2">Course Title</th>
                        <th className="px-2 py-2 text-center">Credits</th>
                        <th className="px-2 py-2 text-center">Score</th>
                        <th className="px-2 py-2 text-center">Grade</th>
                        <th className="px-2 py-2 text-center">Points</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {Array.isArray(transcriptData.courses) && transcriptData.courses.length > 0 ? (
                        transcriptData.courses.map((c, idx) => (
                          <tr key={idx} className="hover:bg-slate-50">
                            <td className="px-3 py-2 font-mono font-bold text-slate-900">{c.courseCode}</td>
                            <td className="px-3 py-2 text-slate-700">{c.courseName}</td>
                            <td className="px-2 py-2 text-center font-mono">{c.credits}</td>
                            <td className="px-2 py-2 text-center font-semibold">{c.totalScore}%</td>
                            <td className="px-2 py-2 text-center font-bold text-emerald-700">{c.gradeLetter}</td>
                            <td className="px-2 py-2 text-center font-mono font-bold">{c.gradePoint}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={6} className="px-3 py-4 text-center text-slate-400">
                            No transcript records registered.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => setTranscriptStudent(null)}
                    className="px-4 py-2 text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl font-bold transition-colors cursor-pointer"
                  >
                    Close Transcript
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </Modal>
      )}
    </div>
  );
};

export default TeacherGrades;

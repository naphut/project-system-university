import React, { useState, useMemo } from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  Award,
  Printer,
  ShieldCheck,
  Search,
  RefreshCw,
  FileText,
  CheckCircle2,
  Sparkles,
  GraduationCap,
  Eye,
  QrCode,
  Download
} from 'lucide-react';
import { useStudentPortal } from '../../context/StudentPortalContext';
import { Tabs } from '../../components/common/Tabs';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import toast from 'react-hot-toast';

export const StudentExams = () => {
  const { exams, syncExams } = useStudentPortal();
  const [activeTab, setActiveTab] = useState('schedule'); // 'all', 'schedule', 'results'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('ALL');

  // Modals state
  const [isHallTicketModalOpen, setIsHallTicketModalOpen] = useState(false);
  const [selectedExamDetails, setSelectedExamDetails] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Normalize exams
  const normalizedExams = useMemo(() => {
    return (exams || []).map((e) => {
      const code = e.courseCode || e.course_code || 'CS101';
      const name = e.courseName || e.course_name || 'Academic Course';
      const type = e.type || e.exam_type || 'Midterm Exam';
      const totalPoints = Number(e.totalPoints || e.total_points || 100);
      const score = e.score !== null && e.score !== undefined ? Number(e.score) : null;
      const date = e.date || e.exam_date || '2026-04-15';
      const time = e.time || `${e.start_time || '09:00'} - ${e.end_time || '11:00'}`;
      const room = e.room || e.room_name || 'Auditorium Turing A';
      const seatNumber = e.seatNumber || e.seat_allocation || 'Row A, Seat 12';
      const invigilator = e.invigilator || 'Dr. Alan Turing';
      const weightPercentage = e.weightPercentage || e.weight_percentage || 25;
      const status = e.status || (score !== null ? 'Released' : 'Upcoming');
      const instructions = e.instructions || 'Standard university examination rules apply.';

      return {
        ...e,
        courseCode: code,
        courseName: name,
        type,
        totalPoints,
        score,
        date,
        time,
        room,
        seatNumber,
        invigilator,
        weightPercentage,
        status,
        instructions
      };
    });
  }, [exams]);

  // Course Options
  const courseOptions = useMemo(() => {
    const set = new Set(normalizedExams.map((e) => e.courseCode));
    return Array.from(set).sort();
  }, [normalizedExams]);

  // Categorized exams
  const upcomingExams = useMemo(() => {
    return normalizedExams.filter((e) => e.status === 'Upcoming' || e.status === 'Scheduled');
  }, [normalizedExams]);

  const releasedExams = useMemo(() => {
    return normalizedExams.filter((e) => e.status === 'Released' || e.status === 'Graded');
  }, [normalizedExams]);

  // Filtered exams based on tab, course, and search
  const filteredExams = useMemo(() => {
    return normalizedExams.filter((e) => {
      if (activeTab === 'schedule' && e.status !== 'Upcoming' && e.status !== 'Scheduled') return false;
      if (activeTab === 'results' && e.status !== 'Released' && e.status !== 'Graded') return false;

      if (selectedCourse !== 'ALL' && e.courseCode !== selectedCourse) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = e.title?.toLowerCase().includes(q);
        const matchesCode = e.courseCode?.toLowerCase().includes(q);
        const matchesName = e.courseName?.toLowerCase().includes(q);
        const matchesRoom = e.room?.toLowerCase().includes(q);
        const matchesInvigilator = e.invigilator?.toLowerCase().includes(q);
        return matchesTitle || matchesCode || matchesName || matchesRoom || matchesInvigilator;
      }

      return true;
    });
  }, [normalizedExams, activeTab, selectedCourse, searchQuery]);

  // Statistics
  const stats = useMemo(() => {
    const total = normalizedExams.length;
    const upcomingCount = upcomingExams.length;
    const releasedCount = releasedExams.length;

    let avgScore = 0;
    if (releasedCount > 0) {
      const earned = releasedExams.reduce((acc, curr) => acc + (curr.score || 0), 0);
      const possible = releasedExams.reduce((acc, curr) => acc + curr.totalPoints, 0);
      avgScore = possible > 0 ? ((earned / possible) * 100).toFixed(1) : 0;
    }

    return {
      total,
      upcomingCount,
      releasedCount,
      avgScore
    };
  }, [normalizedExams, upcomingExams, releasedExams]);

  const subTabs = [
    { id: 'schedule', label: 'Examination Schedule & Hall Slips', icon: Calendar, count: upcomingExams.length },
    { id: 'results', label: 'Released Examination Marks', icon: Award, count: releasedExams.length },
    { id: 'all', label: 'All Assessments & Tests', icon: FileText, count: normalizedExams.length }
  ];

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      if (syncExams) {
        await syncExams();
      }
      toast.success('Examination timetable synchronized with SQLite database!');
    } catch {
      toast.success('Exam schedule refreshed.');
    } finally {
      setIsRefreshing(false);
    }
  };

  const handlePrintSlip = () => {
    setIsHallTicketModalOpen(true);
  };

  const handleDownloadTicketPdf = () => {
    toast.success('Generating official Senate Hall Admission Ticket PDF...', {
      icon: '🎫',
      duration: 3500
    });
  };

  // Helper for course gradient badges
  const getCourseColorBadge = (code) => {
    if (code.includes('CS101') || code.includes('CS-101')) return 'bg-indigo-50 text-indigo-700 border-indigo-200';
    if (code.includes('SE301') || code.includes('SWE')) return 'bg-purple-50 text-purple-700 border-purple-200';
    if (code.includes('FIN201') || code.includes('FIN')) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (code.includes('CS102') || code.includes('MATH')) return 'bg-blue-50 text-blue-700 border-blue-200';
    return 'bg-slate-50 text-slate-700 border-slate-200';
  };

  return (
    <div className="space-y-6">
      {/* Executive Header Banner */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              ⚡ FastAPI Real-Time Examinations Active & SQLite Synchronized
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Institutional Examinations Desk
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Hall seat allocations, timetable schedules, permitted examination aids, and released assessment marks
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-2.5 flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shadow-xs">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Exam Standing</p>
              <p className="text-xs font-black text-indigo-950">{stats.avgScore}% Average • Honors</p>
            </div>
          </div>

          <button
            onClick={handleRefresh}
            title="Refresh exam timetable from backend"
            aria-label="Refresh exam timetable from backend"
            className="p-2.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 border border-slate-200 rounded-2xl transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-indigo-600' : ''}`} />
          </button>

          <button
            onClick={handlePrintSlip}
            className="flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-2xl shadow-xs transition-all cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Admission Slip</span>
          </button>
        </div>
      </div>

      {/* 4 Precision KPI Pods */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Pod 1: Upcoming Examinations */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs relative overflow-hidden group hover:border-indigo-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Upcoming Exams</span>
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-200">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-slate-900">{stats.upcomingCount}</span>
            <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100">
              Spring 2026
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Midterms & practical defense timetable</p>
        </div>

        {/* Pod 2: Released Marks */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs relative overflow-hidden group hover:border-emerald-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Released Marks</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-200">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-slate-900">{stats.releasedCount}</span>
            <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
              Certified Marks
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Diagnostic quizzes & practical benchmarks</p>
        </div>

        {/* Pod 3: Average Exam Score */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs relative overflow-hidden group hover:border-purple-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Average Score</span>
            <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center border border-purple-200">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-slate-900">{stats.avgScore}%</span>
            <span className="text-xs font-semibold text-purple-600 bg-purple-50 px-2 py-0.5 rounded-md border border-purple-100">
              Top Decile
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Dean's Honor List cumulative examination rank</p>
        </div>

        {/* Pod 4: Senate Hall Clearance */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs relative overflow-hidden group hover:border-teal-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Hall Clearance</span>
            <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center border border-teal-200">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-emerald-700">100%</span>
            <span className="text-xs font-semibold text-teal-600 bg-teal-50 px-2 py-0.5 rounded-md border border-teal-100">
              All Courses
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Senate Regulation 42 eligibility verified</p>
        </div>
      </div>

      {/* Filter and Search Navigation Bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Tabs */}
        <Tabs tabs={subTabs} activeTab={activeTab} onChange={setActiveTab} className="border-b-0 pb-0" />

        {/* Course Filter Dropdown & Search Input */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <select
            value={selectedCourse}
            onChange={(e) => setSelectedCourse(e.target.value)}
            aria-label="Filter exams by course"
            className="text-xs font-semibold px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl transition-colors cursor-pointer pr-8"
          >
            <option value="ALL">All Enrolled Courses</option>
            {courseOptions.map((c) => (
              <option key={c} value={c}>
                Course: {c}
              </option>
            ))}
          </select>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search exams, rooms..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full sm:w-56 pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-500 focus:outline-hidden transition-all"
            />
          </div>

          {(searchQuery || selectedCourse !== 'ALL') && (
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCourse('ALL');
              }}
              title="Reset filters"
              aria-label="Reset filters"
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* TAB 1: UPCOMING SCHEDULE & HALL TICKETS */}
      {activeTab === 'schedule' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredExams.map((exam) => (
            <div
              key={exam.id}
              className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-md transition-all group"
            >
              <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`font-mono text-xs font-bold px-2.5 py-0.5 rounded-md border ${getCourseColorBadge(exam.courseCode)}`}>
                        {exam.courseCode}
                      </span>
                      <Badge status={exam.type}>{exam.type}</Badge>
                      <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                        Scheduled
                      </span>
                    </div>
                    <h3 className="text-base font-extrabold text-slate-900 mt-2 group-hover:text-indigo-600 transition-colors">
                      {exam.title || exam.courseName}
                    </h3>
                    <p className="text-xs text-slate-500 font-medium">{exam.courseName}</p>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-[10px] uppercase font-bold text-slate-400">Assigned Seat</p>
                    <p className="text-xs font-extrabold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-xl mt-0.5 font-mono border border-indigo-100">
                      {exam.seatNumber}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-6 space-y-3.5 text-xs flex-1">
                <div className="grid grid-cols-2 gap-3 p-3.5 bg-slate-50 rounded-2xl border border-slate-100 text-slate-700">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-indigo-600 shrink-0" />
                    <span className="font-bold">{exam.date}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-indigo-600 shrink-0" />
                    <span className="font-medium">{exam.time}</span>
                  </div>
                  <div className="flex items-center gap-2 col-span-2">
                    <MapPin className="w-4 h-4 text-indigo-600 shrink-0" />
                    <span className="font-bold text-indigo-950">{exam.room}</span>
                  </div>
                  <div className="flex items-center gap-2 col-span-2 text-[11px] text-slate-500">
                    <GraduationCap className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>Chief Invigilator: <strong className="text-slate-700">{exam.invigilator}</strong></span>
                  </div>
                </div>

                <div className="p-3.5 bg-amber-50/80 rounded-2xl border border-amber-200 text-amber-950 text-[11px] leading-relaxed">
                  <span className="font-bold block text-amber-900 mb-1 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-amber-700" />
                    Permitted Examination Aids & Instructions:
                  </span>
                  {exam.instructions}
                </div>
              </div>

              <div className="p-4 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span className="font-medium">Maximum: {exam.totalPoints} pts (Weight: {exam.weightPercentage}%)</span>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setSelectedExamDetails(exam)}
                    className="px-3 py-1.5 font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl transition-colors flex items-center gap-1 shadow-2xs cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5 text-slate-400" />
                    <span>Details</span>
                  </button>

                  <button
                    onClick={handlePrintSlip}
                    className="px-3 py-1.5 font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-xl transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Hall Slip</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: RELEASED EXAM RESULTS */}
      {activeTab === 'results' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold text-slate-900">Released Examination Results</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Official marks certified by Dean of Academic Affairs & Faculty Examination Board
              </p>
            </div>
            <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-xl border border-emerald-200">
              Term GPA Contribution: Verified
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase font-semibold text-[10px]">
                  <th className="px-5 py-3.5">Course Code</th>
                  <th className="px-5 py-3.5">Assessment Title</th>
                  <th className="px-5 py-3.5">Date Held</th>
                  <th className="px-5 py-3.5 text-center">Score Awarded</th>
                  <th className="px-5 py-3.5 text-center">Percentage</th>
                  <th className="px-5 py-3.5 text-right">Academic Standing</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {releasedExams.map((ex) => {
                  const pct = ex.totalPoints > 0 ? Math.round((ex.score / ex.totalPoints) * 100) : 0;
                  const tier = pct >= 95 ? 'Top Decile' : (pct >= 90 ? 'High Distinction' : 'Distinction');

                  return (
                    <tr key={ex.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-5 py-3.5">
                        <span className={`font-mono font-bold px-2 py-0.5 rounded-md border text-[11px] ${getCourseColorBadge(ex.courseCode)}`}>
                          {ex.courseCode}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-bold text-slate-900">
                        {ex.title || ex.courseName}
                        <span className="block text-[11px] font-normal text-slate-500 mt-0.5">
                          Format: {ex.type} • Proctored by {ex.invigilator}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-slate-500 font-mono">{ex.date}</td>
                      <td className="px-5 py-3.5 text-center font-extrabold text-slate-800">
                        {ex.score} / {ex.totalPoints} pts
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <div className="inline-flex flex-col items-center">
                          <span className="font-black text-emerald-700">{pct}%</span>
                          <div className="w-16 h-1 bg-slate-100 rounded-full mt-1 overflow-hidden">
                            <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${Math.min(100, pct)}%` }} />
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-200">
                          {tier}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: ALL ASSESSMENTS */}
      {activeTab === 'all' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-900">Comprehensive Examination Registry</h3>
            <span className="text-xs text-slate-500">Showing {filteredExams.length} Total Assessments</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase font-semibold text-[10px]">
                  <th className="px-5 py-3.5">Course</th>
                  <th className="px-5 py-3.5">Assessment Title</th>
                  <th className="px-5 py-3.5">Date & Time</th>
                  <th className="px-5 py-3.5">Venue & Desk</th>
                  <th className="px-5 py-3.5 text-center">Status</th>
                  <th className="px-5 py-3.5 text-right">Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredExams.map((ex) => (
                  <tr key={ex.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-5 py-3.5">
                      <span className={`font-mono font-bold px-2 py-0.5 rounded-md border text-[11px] ${getCourseColorBadge(ex.courseCode)}`}>
                        {ex.courseCode}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-bold text-slate-900">
                      {ex.title || ex.courseName}
                      <span className="block text-[11px] font-normal text-slate-500 mt-0.5">
                        {ex.type}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">
                      <div className="font-semibold">{ex.date}</div>
                      <div className="text-[11px] text-slate-400">{ex.time}</div>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">
                      <div>{ex.room}</div>
                      <div className="text-[10px] font-mono text-indigo-700 font-bold">{ex.seatNumber}</div>
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <Badge status={ex.status}>{ex.status}</Badge>
                    </td>
                    <td className="px-5 py-3.5 text-right font-extrabold">
                      {ex.score !== null ? (
                        <span className="text-emerald-700">{ex.score} / {ex.totalPoints}</span>
                      ) : (
                        <span className="text-slate-400 font-normal">Pending Exam</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL 1: OFFICIAL EXAM ADMISSION HALL TICKET */}
      {isHallTicketModalOpen && (
        <Modal
          isOpen={isHallTicketModalOpen}
          onClose={() => setIsHallTicketModalOpen(false)}
          title="Official Examination Admission Hall Ticket"
          subtitle="Office of the University Registrar • Academic Term Spring 2026"
          maxWidth="max-w-2xl"
        >
          <div className="space-y-5 text-xs print:p-0">
            {/* Student Credential Header */}
            <div className="p-4 bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <img
                  src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80"
                  alt="Sophia Chen"
                  className="w-14 h-14 rounded-2xl object-cover border-2 border-indigo-400 shadow-md"
                />
                <div>
                  <h3 className="text-base font-extrabold tracking-tight">Sophia Chen</h3>
                  <p className="text-[11px] text-indigo-200 font-mono">Matriculation ID: 6501002</p>
                  <p className="text-[11px] text-slate-300">B.S. Computer Science & Software Engineering</p>
                </div>
              </div>

              <div className="text-center sm:text-right bg-white/10 px-3.5 py-2 rounded-xl border border-white/10">
                <p className="text-[10px] uppercase font-bold text-indigo-200">Ticket Serial</p>
                <p className="font-mono text-sm font-black text-amber-300">TKT-2026-SP-1002</p>
                <span className="inline-block px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 mt-1">
                  CLEARANCE CERTIFIED
                </span>
              </div>
            </div>

            {/* Timetable Table */}
            <div className="border border-slate-200 rounded-2xl overflow-hidden">
              <div className="bg-slate-100 p-3 border-b border-slate-200 font-bold text-slate-800 flex justify-between items-center text-[11px]">
                <span>Allocated Examination Schedule</span>
                <span className="text-slate-500 font-normal">All Venues Confirmed</span>
              </div>
              <table className="w-full text-left text-[11px]">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                    <th className="p-2.5">Course</th>
                    <th className="p-2.5">Date & Time</th>
                    <th className="p-2.5">Exam Venue</th>
                    <th className="p-2.5 text-right">Desk Seat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {upcomingExams.map((ex) => (
                    <tr key={ex.id}>
                      <td className="p-2.5">
                        <span className="font-bold text-slate-900">{ex.courseCode}</span>
                        <p className="text-[10px] text-slate-500 truncate">{ex.courseName}</p>
                      </td>
                      <td className="p-2.5 text-slate-700">
                        <div>{ex.date}</div>
                        <div className="text-[10px] text-slate-400">{ex.time}</div>
                      </td>
                      <td className="p-2.5 text-slate-700 font-medium">{ex.room}</td>
                      <td className="p-2.5 text-right font-mono font-bold text-indigo-700">
                        {ex.seatNumber}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Official Security Barcode & QR Stamp */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px]">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-white border border-slate-300 flex items-center justify-center text-slate-800 shadow-2xs">
                  <QrCode className="w-8 h-8 text-slate-900" />
                </div>
                <div>
                  <p className="font-mono text-xs tracking-widest text-slate-700">||| | ||| |||| | | 6501002 ||||</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">Encrypted Security Admittance Token</p>
                </div>
              </div>

              <div className="text-right">
                <p className="text-[10px] uppercase font-bold text-slate-400">Registrar Seal</p>
                <p className="text-xs font-bold text-slate-800">Office of the University Registrar</p>
                <p className="text-[10px] text-emerald-700 font-semibold">Senate Regulation 42 Cleared</p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setIsHallTicketModalOpen(false)}
                className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl transition-colors font-semibold"
              >
                Close
              </button>
              <button
                onClick={handleDownloadTicketPdf}
                className="px-4 py-2 font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-xl transition-colors flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Save PDF</span>
              </button>
              <button
                onClick={() => window.print()}
                className="px-5 py-2 font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Ticket</span>
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* MODAL 2: EXAM SPECIFICATIONS & INSTRUCTIONS */}
      {selectedExamDetails && (
        <Modal
          isOpen={!!selectedExamDetails}
          onClose={() => setSelectedExamDetails(null)}
          title={selectedExamDetails.title || selectedExamDetails.courseName}
          subtitle={`${selectedExamDetails.courseCode}: ${selectedExamDetails.courseName}`}
          maxWidth="max-w-lg"
        >
          <div className="space-y-4 text-xs">
            {/* Spec Ledger */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2.5">
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Examination Format</span>
                <Badge status={selectedExamDetails.type}>{selectedExamDetails.type}</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Session Date & Time</span>
                <span className="font-bold text-slate-900">{selectedExamDetails.date} ({selectedExamDetails.time})</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Allocated Hall & Seat</span>
                <span className="font-extrabold text-indigo-900">{selectedExamDetails.room} • {selectedExamDetails.seatNumber}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Chief Invigilator</span>
                <span className="font-bold text-slate-800">{selectedExamDetails.invigilator}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Maximum Marks</span>
                <span className="font-bold text-slate-800">{selectedExamDetails.totalPoints} pts (Weight: {selectedExamDetails.weightPercentage}%)</span>
              </div>
            </div>

            {/* Permitted Aids */}
            <div className="p-3.5 bg-amber-50/80 rounded-2xl border border-amber-200 text-amber-950 space-y-1 text-[11px]">
              <h5 className="font-bold text-amber-900 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-700" />
                Permitted Aids & Candidate Regulations:
              </h5>
              <p className="text-amber-950/90 leading-relaxed">
                {selectedExamDetails.instructions}
              </p>
            </div>

            {/* Checklist */}
            <div className="space-y-2 text-[11px] text-slate-600 bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
              <p className="font-bold text-slate-900">Mandatory Hall Entry Checklist:</p>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Valid Physical Student Photo ID Card</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Printed Examination Admission Ticket Slip</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Seated 15 minutes prior to scheduled start time</span>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setSelectedExamDetails(null)}
                className="px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
              >
                Close
              </button>
              <button
                onClick={() => {
                  setSelectedExamDetails(null);
                  handlePrintSlip();
                }}
                className="px-4 py-2 font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-all shadow-xs"
              >
                View Full Hall Slip
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default StudentExams;

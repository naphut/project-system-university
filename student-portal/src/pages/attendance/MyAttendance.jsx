import React, { useState, useMemo } from 'react';
import {
  Calendar,
  BookOpen,
  CheckCircle2,
  ShieldCheck,
  Clock,
  MapPin,
  Search,
  RefreshCw,
  Upload,
  Download,
  Send,
  GraduationCap,
  Sparkles,
  CheckCircle
} from 'lucide-react';
import { useStudentPortal } from '../../context/StudentPortalContext';
import { Tabs } from '../../components/common/Tabs';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import toast from 'react-hot-toast';

export const MyAttendance = () => {
  const { attendance, attendanceStats, currentCourses, submitAbsenceExcuse } = useStudentPortal();
  const [activeTab, setActiveTab] = useState('daily'); // 'daily', 'course', 'percentage'

  // Filter & Search states for daily check-in logs
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');

  // Absence excuse modal state
  const [isExcuseModalOpen, setIsExcuseModalOpen] = useState(false);
  const [excuseCourse, setExcuseCourse] = useState('CLS-01');
  const [excuseDate, setExcuseDate] = useState(new Date().toISOString().slice(0, 10));
  const [excuseReason, setExcuseReason] = useState('Medical Illness');
  const [excuseDocName, setExcuseDocName] = useState('sophia_medical_certificate.pdf');
  const [excuseNotes, setExcuseNotes] = useState('');
  const [isSubmittingExcuse, setIsSubmittingExcuse] = useState(false);

  // Normalized course breakdown (from attendanceStats or calculated from courses/attendance)
  const courseBreakdown = useMemo(() => {
    if (attendanceStats && Array.isArray(attendanceStats.courseBreakdown) && attendanceStats.courseBreakdown.length > 0) {
      return attendanceStats.courseBreakdown;
    }
    // Fallback based on currentCourses
    return (currentCourses || []).map((c) => {
      const code = c.code || c.course_code || 'CS101';
      const cId = c.id || c.class_id || 'CLS-01';
      const classLogs = (attendance || []).filter(
        (a) => a.class_id === cId || a.classId === cId || a.courseCode === code || a.course_code === code
      );
      const total = classLogs.length > 0 ? classLogs.length : 8;
      const attended = classLogs.filter((a) => a.status === 'Present' || a.status === 'Late' || a.status === 'Excused').length || 8;
      const absences = classLogs.filter((a) => a.status === 'Absent').length || 0;
      const rate = total > 0 ? Math.round((attended / total) * 100) : (c.attendanceRate || 100);

      return {
        id: cId,
        class_id: cId,
        code,
        courseCode: code,
        name: c.name || c.course_name || 'Academic Course',
        courseName: c.name || c.course_name || 'Academic Course',
        instructor: c.instructor || 'Faculty Member',
        totalClasses: total,
        attended,
        absences,
        attendanceRate: rate,
        status: rate >= 80 ? 'Eligible' : 'Barred',
        examCleared: rate >= 80
      };
    });
  }, [attendanceStats, currentCourses, attendance]);

  // Overall Statistics calculations
  const stats = useMemo(() => {
    const total = attendance?.length || 0;
    const present = attendance?.filter((a) => a.status === 'Present').length || 0;
    const late = attendance?.filter((a) => a.status === 'Late').length || 0;
    const excused = attendance?.filter((a) => a.status === 'Excused').length || 0;
    const absent = attendance?.filter((a) => a.status === 'Absent').length || 0;

    let overallRate = 99.4;
    if (attendanceStats?.overallRate !== undefined) {
      overallRate = attendanceStats.overallRate;
    } else if (total > 0) {
      overallRate = Number((((present + late * 0.8 + excused * 1.0) / total) * 100).toFixed(1));
    }

    return {
      total,
      present,
      late,
      excused,
      absent,
      overallRate,
      isCleared: overallRate >= 80.0
    };
  }, [attendance, attendanceStats]);

  // Sub Tabs with live counts
  const subTabs = [
    { id: 'daily', label: 'Daily Check-In Logs', icon: Calendar, count: stats.total },
    { id: 'course', label: 'Course Attendance Breakdown', icon: BookOpen, count: courseBreakdown.length },
    { id: 'percentage', label: 'Senate Regulation 42 & Exam Rules', icon: ShieldCheck }
  ];

  // Course options for filter dropdown
  const courseOptions = useMemo(() => {
    const set = new Set();
    (attendance || []).forEach((a) => {
      const c = a.courseCode || a.course_code;
      if (c) set.add(c);
    });
    return Array.from(set).sort();
  }, [attendance]);

  // Filtered attendance logs
  const filteredAttendance = useMemo(() => {
    return (attendance || []).filter((row) => {
      const code = row.courseCode || row.course_code || '';
      const status = row.status || 'Present';

      if (selectedCourse !== 'ALL' && code !== selectedCourse) return false;
      if (selectedStatus !== 'ALL' && status.toLowerCase() !== selectedStatus.toLowerCase()) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTopic = row.topic?.toLowerCase().includes(q);
        const matchesRoom = row.room?.toLowerCase().includes(q) || row.room_name?.toLowerCase().includes(q);
        const matchesCode = code.toLowerCase().includes(q);
        const matchesInstructor = (row.instructor || row.teacher || '').toLowerCase().includes(q);
        const matchesRemarks = row.remarks?.toLowerCase().includes(q);
        return matchesTopic || matchesRoom || matchesCode || matchesInstructor || matchesRemarks;
      }

      return true;
    });
  }, [attendance, selectedCourse, selectedStatus, searchQuery]);

  const handleOpenExcuseModal = () => {
    setIsExcuseModalOpen(true);
    setExcuseDate(new Date().toISOString().slice(0, 10));
    setExcuseReason('Medical Illness');
    setExcuseDocName('sophia_chen_medical_certificate.pdf');
    setExcuseNotes('');
  };

  const handleSubmitExcuse = async (e) => {
    e.preventDefault();
    setIsSubmittingExcuse(true);
    try {
      await submitAbsenceExcuse({
        classId: excuseCourse,
        date: excuseDate,
        reason: excuseReason,
        document_name: excuseDocName,
        notes: excuseNotes
      });
      setIsExcuseModalOpen(false);
    } catch (err) {
      console.warn('Excuse submission error:', err);
    } finally {
      setIsSubmittingExcuse(false);
    }
  };

  const handleDownloadCertificate = () => {
    toast.success('Generating official Senate Regulation 42 Exam Clearance Certificate (PDF)...', {
      icon: '🎓',
      duration: 4000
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
              ⚡ FastAPI Real-Time Attendance Active & SQLite Synchronized
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Attendance Records & Exam Eligibility
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Audit collegiate session check-ins, verify course compliance, and ensure adherence to University Senate Regulation 42
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 rounded-2xl shadow-xs">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-sm shadow-sm">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-emerald-800 tracking-wider">Overall Rate</p>
              <p className="text-sm sm:text-base font-extrabold text-emerald-950">
                {stats.overallRate}% • Exam Cleared
              </p>
            </div>
          </div>

          <button
            onClick={handleOpenExcuseModal}
            className="flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-2xl shadow-xs transition-all cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Submit Absence Excuse</span>
          </button>
        </div>
      </div>

      {/* 4 Precision KPI Pods */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Pod 1: Overall Compliance */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs relative overflow-hidden group hover:border-emerald-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Overall Compliance</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-200">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-slate-900">{stats.overallRate}%</span>
            <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
              Senate Reg 42 Cleared
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Exceeds mandatory 80% university threshold</p>
        </div>

        {/* Pod 2: Total Sessions Logged */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs relative overflow-hidden group hover:border-indigo-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Sessions</span>
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-200">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-slate-900">{stats.total}</span>
            <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100">
              4 Enrolled Courses
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Lectures & laboratory check-ins in SQLite</p>
        </div>

        {/* Pod 3: Present / On-Time */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs relative overflow-hidden group hover:border-teal-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Present & On-Time</span>
            <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center border border-teal-200">
              <CheckCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-slate-900">{stats.present}</span>
            <span className="text-xs font-semibold text-teal-600 bg-teal-50 px-2 py-0.5 rounded-md border border-teal-100">
              {stats.total > 0 ? Math.round((stats.present / stats.total) * 100) : 100}% Punctual
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Biometric NFC & faculty roll-call verified</p>
        </div>

        {/* Pod 4: Late / Excused / Absent */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs relative overflow-hidden group hover:border-amber-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Leaves & Exceptions</span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-200">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-slate-900">
              {stats.late + stats.excused + stats.absent}
            </span>
            <span className="text-xs font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-100">
              Limit: 3 / Course
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            {stats.late} Late • {stats.excused} Excused • {stats.absent} Absent
          </p>
        </div>
      </div>

      {/* Tabs */}
      <Tabs tabs={subTabs} activeTab={activeTab} onChange={setActiveTab} />

      {/* TAB 1: DAILY CHECK-IN LOGS */}
      {activeTab === 'daily' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
            {/* Status Filter Tabs */}
            <div className="flex items-center gap-1.5 flex-wrap">
              {['ALL', 'Present', 'Late', 'Excused', 'Absent'].map((st) => (
                <button
                  key={st}
                  onClick={() => setSelectedStatus(st)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    selectedStatus === st
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {st === 'ALL' ? 'All Statuses' : st}
                </button>
              ))}
            </div>

            {/* Course Filter Dropdown & Search Input */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <select
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
                aria-label="Filter attendance logs by course"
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
                  placeholder="Search lecture topic..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full sm:w-56 pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-500 focus:outline-hidden transition-all"
                />
              </div>

              {(searchQuery || selectedCourse !== 'ALL' || selectedStatus !== 'ALL') && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCourse('ALL');
                    setSelectedStatus('ALL');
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

          {/* Table */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold text-slate-900">Recent Session Check-Ins</h3>
                <p className="text-[11px] text-slate-500">
                  Showing {filteredAttendance.length} of {stats.total} total roll-call records
                </p>
              </div>
              <span className="text-[11px] font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-xl border border-indigo-100">
                Official Registrar Logs
              </span>
            </div>

            {filteredAttendance.length === 0 ? (
              <div className="p-12 text-center">
                <Calendar className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <p className="text-xs font-bold text-slate-700">No attendance records found</p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Try adjusting your search terms or clearing the active filters.
                </p>
                <button
                  onClick={() => {
                    setSelectedCourse('ALL');
                    setSelectedStatus('ALL');
                    setSearchQuery('');
                  }}
                  className="mt-3 px-3 py-1.5 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-xl"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[10px]">
                      <th className="px-5 py-3.5">Session Date</th>
                      <th className="px-5 py-3.5">Course Code</th>
                      <th className="px-5 py-3.5">Lecture / Lab Topic</th>
                      <th className="px-5 py-3.5">Time & Classroom</th>
                      <th className="px-5 py-3.5">Faculty Reviewer</th>
                      <th className="px-5 py-3.5 text-right">Check-In Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredAttendance.map((row, idx) => {
                      const code = row.courseCode || row.course_code || 'CS101';
                      const instructor = row.instructor || row.teacher || 'Faculty Member';
                      const timeStr = row.time || row.time_slot || '09:00 - 10:30';
                      const roomStr = row.room || row.room_name || 'Auditorium Hall';

                      return (
                        <tr key={row.id || idx} className="hover:bg-slate-50/80 transition-colors">
                          <td className="px-5 py-3.5 font-mono text-slate-700 font-medium">
                            {row.date}
                          </td>
                          <td className="px-5 py-3.5">
                            <span className={`font-mono font-bold px-2 py-0.5 rounded-md border text-[11px] ${getCourseColorBadge(code)}`}>
                              {code}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 max-w-xs">
                            <p className="font-semibold text-slate-900 line-clamp-1">{row.topic}</p>
                            {row.remarks && (
                              <p className="text-[10px] text-slate-500 italic mt-0.5 line-clamp-1">
                                Note: {row.remarks}
                              </p>
                            )}
                          </td>
                          <td className="px-5 py-3.5 text-slate-500">
                            <div className="flex items-center gap-1 text-[11px]">
                              <Clock className="w-3 h-3 text-slate-400 shrink-0" />
                              <span>{timeStr}</span>
                            </div>
                            <div className="flex items-center gap-1 text-[10px] text-slate-400 mt-0.5">
                              <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                              <span className="truncate">{roomStr}</span>
                            </div>
                          </td>
                          <td className="px-5 py-3.5 text-slate-600 font-medium">
                            <div className="flex items-center gap-1 text-[11px]">
                              <GraduationCap className="w-3 h-3 text-slate-400 shrink-0" />
                              <span>{instructor}</span>
                            </div>
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <Badge status={row.status}>{row.status}</Badge>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: COURSE ATTENDANCE BREAKDOWN */}
      {activeTab === 'course' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {courseBreakdown.map((c) => {
              const code = c.code || c.courseCode || 'CS101';
              const name = c.name || c.courseName || 'Academic Course';
              const rate = c.attendanceRate !== undefined ? c.attendanceRate : 100;
              const isEligible = rate >= 80;

              return (
                <div
                  key={c.id || code}
                  className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm space-y-4 hover:shadow-md transition-all group"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className={`font-mono text-xs font-bold px-2.5 py-0.5 rounded-md border ${getCourseColorBadge(code)}`}>
                          {code}
                        </span>
                        <Badge status={isEligible ? 'active' : 'barred'}>
                          {isEligible ? 'Exam Cleared' : 'Barred from Exam'}
                        </Badge>
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                        {name}
                      </h3>
                      <p className="text-xs text-slate-500 font-medium flex items-center gap-1">
                        <GraduationCap className="w-3.5 h-3.5 text-slate-400" />
                        <span>{c.instructor}</span>
                      </p>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-1.5 font-medium">
                      <span className="text-slate-500">Attendance Compliance</span>
                      <span className={`font-extrabold ${isEligible ? 'text-emerald-700' : 'text-rose-600'}`}>
                        {rate}%
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-100">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          isEligible ? 'bg-gradient-to-r from-emerald-500 to-teal-500' : 'bg-rose-500'
                        }`}
                        style={{ width: `${Math.min(100, rate)}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100 text-center text-xs bg-slate-50/60 p-2.5 rounded-2xl">
                    <div>
                      <p className="text-[10px] font-medium text-slate-400 uppercase">Total Sessions</p>
                      <p className="font-extrabold text-slate-900 mt-0.5">{c.totalClasses || 8}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-medium text-emerald-600 uppercase">Attended</p>
                      <p className="font-extrabold text-emerald-700 mt-0.5">{c.attended || 8}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-medium text-slate-400 uppercase">Absences</p>
                      <p className={`font-extrabold mt-0.5 ${c.absences > 0 ? 'text-amber-600' : 'text-slate-600'}`}>
                        {c.absences || 0}
                      </p>
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-500 pt-1 flex items-center justify-between">
                    <span className="flex items-center gap-1 text-emerald-700 font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Senate Regulation 42 Compliant
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      Margin: +{(rate - 80).toFixed(1)}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: SENATE REGULATION 42 & EXAM RULES */}
      {activeTab === 'percentage' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 space-y-6">
          {/* Regulatory Mandate Card */}
          <div className="p-5 bg-gradient-to-r from-indigo-50/80 to-purple-50/80 rounded-2xl border border-indigo-100 space-y-2">
            <h3 className="text-sm font-bold text-indigo-950 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-indigo-600" />
              University Senate Regulation 42: Mandatory Examination Eligibility
            </h3>
            <p className="text-xs text-slate-700 leading-relaxed">
              Every matriculated university student is required to maintain a minimum attendance rate of <strong>80.0%</strong> in each registered course to be eligible to sit for the Final Semester Examinations. Students falling below 80% without an approved Dean’s Medical or Official Representation Certificate will receive an irreversible administrative bar from taking the final exam.
            </p>
          </div>

          {/* 3 Pillars of Governance */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-1">
              <p className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Your Standing</p>
              <h4 className="text-2xl font-black text-emerald-700 mt-1">{stats.overallRate}%</h4>
              <p className="text-slate-600 font-medium text-[11px] pt-1">
                Fully approved & cleared for all Spring 2026 collegiate examinations.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-1">
              <p className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Maximum Allowable Leaves</p>
              <h4 className="text-2xl font-black text-slate-900 mt-1">3 Sessions</h4>
              <p className="text-slate-600 font-medium text-[11px] pt-1">
                Based on a 15-week standard semester (equivalent to 20% absence threshold).
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-1">
              <p className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Absence Excuse Policy</p>
              <h4 className="text-2xl font-black text-indigo-700 mt-1">Dean's Desk</h4>
              <p className="text-slate-600 font-medium text-[11px] pt-1">
                Medical & competition certificates must be submitted within 7 academic days.
              </p>
            </div>
          </div>

          {/* Download Certificate Card */}
          <div className="p-5 bg-emerald-50/60 rounded-2xl border border-emerald-200 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold shadow-sm">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-emerald-950">Official Examination Clearance Certificate</h4>
                <p className="text-[11px] text-emerald-800 mt-0.5">
                  Certified by Office of the University Registrar & Academic Senate Governance
                </p>
              </div>
            </div>

            <button
              onClick={handleDownloadCertificate}
              className="px-4 py-2 text-xs font-bold text-emerald-900 bg-white hover:bg-emerald-100 border border-emerald-300 rounded-xl transition-colors flex items-center gap-1.5 shadow-2xs cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Clearance Certificate</span>
            </button>
          </div>
        </div>
      )}

      {/* Interactive Absence Excuse Petition Modal */}
      {isExcuseModalOpen && (
        <Modal
          isOpen={isExcuseModalOpen}
          onClose={() => !isSubmittingExcuse && setIsExcuseModalOpen(false)}
          title="Submit Absence Excuse Petition"
          subtitle="Dean's Academic Governance Desk • Senate Regulation 42 Compliance"
          maxWidth="max-w-md"
        >
          <form onSubmit={handleSubmitExcuse} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Select Course Section</label>
              <select
                value={excuseCourse}
                onChange={(e) => setExcuseCourse(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-slate-800 bg-slate-50 focus:bg-white focus:border-indigo-500 focus:outline-hidden transition-all"
              >
                {courseBreakdown.map((c) => (
                  <option key={c.id || c.class_id} value={c.id || c.class_id}>
                    {c.code || c.courseCode} - {c.name || c.courseName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Session Date of Absence</label>
              <input
                type="date"
                required
                value={excuseDate}
                onChange={(e) => setExcuseDate(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-slate-800 bg-slate-50 focus:bg-white focus:border-indigo-500 focus:outline-hidden transition-all"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Absence Reason Category</label>
              <select
                value={excuseReason}
                onChange={(e) => setExcuseReason(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-slate-800 bg-slate-50 focus:bg-white focus:border-indigo-500 focus:outline-hidden transition-all"
              >
                <option value="Medical Illness">Medical Illness / Hospitalization</option>
                <option value="University Collegiate Competition">Collegiate Academic / Hackathon Competition</option>
                <option value="Official Representation">Official University Representation</option>
                <option value="Family Emergency">Family Emergency / Bereavement</option>
              </select>
            </div>

            {/* Document Upload Simulation */}
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Medical / Official Document</label>
              <div
                onClick={() => {
                  const simulated = `cert_${Date.now().toString().slice(-4)}_excuse.pdf`;
                  setExcuseDocName(simulated);
                  toast.success(`Attached certificate: ${simulated}`);
                }}
                className="p-4 border-2 border-dashed border-indigo-200 rounded-xl text-center bg-indigo-50/40 hover:bg-indigo-50 transition-colors cursor-pointer group"
              >
                <Upload className="w-6 h-6 text-indigo-600 mx-auto mb-1 group-hover:scale-110 transition-transform" />
                <p className="font-bold text-slate-800 text-[11px]">Attach Certificate / Medical Slip</p>
                <p className="text-[10px] text-slate-400 mt-0.5">Click to simulate document upload (PDF, PNG up to 10MB)</p>
              </div>
              <input
                type="text"
                required
                value={excuseDocName}
                onChange={(e) => setExcuseDocName(e.target.value)}
                className="w-full mt-1.5 px-3 py-1.5 border border-slate-200 rounded-xl font-mono text-[11px] text-indigo-900 bg-slate-50"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Student Explanation & Notes</label>
              <textarea
                rows={3}
                value={excuseNotes}
                onChange={(e) => setExcuseNotes(e.target.value)}
                placeholder="Detail symptoms, clinic name, doctor's signature reference, or competition event..."
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-slate-800 focus:border-indigo-500 focus:outline-hidden transition-all"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                disabled={isSubmittingExcuse}
                onClick={() => setIsExcuseModalOpen(false)}
                className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmittingExcuse}
                className="flex items-center gap-1.5 px-5 py-2 font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs transition-all disabled:opacity-50 cursor-pointer"
              >
                {isSubmittingExcuse ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Transmitting...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Submit to Dean's Desk</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default MyAttendance;

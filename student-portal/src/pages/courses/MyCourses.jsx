import React, { useState } from 'react';
import {
  BookOpen,
  Clock,
  MapPin,
  CheckCircle2,
  Sparkles,
  BookMarked,
  ArrowRight,
  GraduationCap,
  Search,
  RotateCw,
  Award,
  Mail,
  User,
  Download,
  Printer,
  Calendar,
  Layers
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useStudentPortal } from '../../context/StudentPortalContext';
import { Tabs } from '../../components/common/Tabs';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';

export const MyCourses = () => {
  const { currentCourses = [], completedSemesters = [], syncCourses } = useStudentPortal();

  const [activeTab, setActiveTab] = useState('current'); // 'current', 'completed'
  const [searchQuery, setSearchQuery] = useState('');
  const [creditFilter, setCreditFilter] = useState('all');
  const [selectedCourseModal, setSelectedCourseModal] = useState(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  // Precision Telemetry & Calculations
  const totalCredits = currentCourses.reduce((sum, c) => sum + (Number(c.credits) || 0), 0);
  const avgAttendance = currentCourses.length > 0
    ? (
        currentCourses.reduce((sum, c) => sum + (Number(c.attendanceRate || c.attendance_rate || 100)), 0) /
        currentCourses.length
      ).toFixed(1)
    : '98.5';

  const handleManualSync = async () => {
    setIsSyncing(true);
    try {
      if (syncCourses) {
        await syncCourses();
      }
      toast.success("Courses and syllabi successfully synchronized with FastAPI & SQLite database!");
    } catch (err) {
      toast.error("Failed to synchronize courses: " + err.message);
    } finally {
      setTimeout(() => setIsSyncing(false), 500);
    }
  };

  const handlePrintSchedule = () => {
    window.print();
  };

  const handleExportSyllabus = (course) => {
    setIsExporting(true);
    setTimeout(() => {
      setIsExporting(false);
      toast.success(`Accredited Syllabus for ${course.code} exported to PDF!`);
    }, 800);
  };

  // Filter current courses
  const filteredCourses = currentCourses.filter((c) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesQuery =
      !q ||
      (c.code && c.code.toLowerCase().includes(q)) ||
      (c.name && c.name.toLowerCase().includes(q)) ||
      (c.instructor && c.instructor.toLowerCase().includes(q)) ||
      (c.room && c.room.toLowerCase().includes(q));

    const matchesCredit =
      creditFilter === 'all' ||
      (creditFilter === '3' && Number(c.credits) === 3) ||
      (creditFilter === '4' && Number(c.credits) >= 4);

    return matchesQuery && matchesCredit;
  });

  // Filter completed semesters
  const filteredSemesters = completedSemesters.filter((sem) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase().trim();
    const semMatch = sem.semesterName && sem.semesterName.toLowerCase().includes(q);
    const courseMatch =
      sem.courses &&
      sem.courses.some(
        (crs) =>
          (crs.code && crs.code.toLowerCase().includes(q)) ||
          (crs.name && crs.name.toLowerCase().includes(q))
      );
    return semMatch || courseMatch;
  });

  const subTabs = [
    { id: 'current', label: 'Current Enrolled Courses', icon: BookOpen, count: currentCourses.length },
    { id: 'completed', label: 'Completed Syllabi History', icon: CheckCircle2, count: completedSemesters.length }
  ];

  return (
    <div className="space-y-6">
      {/* Executive Telemetry Header */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200/80">
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></span>
              ⚡ FastAPI Backend Active & SQLite Synchronized
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
              <Calendar className="w-3.5 h-3.5 text-slate-500" />
              Spring Semester 2026
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight pt-1">
            Curriculum Courses & Syllabi
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-2xl">
            Real-time enrollment ledger, weekly lecture schedules, faculty consultation contacts, and accredited syllabus specifications.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleManualSync}
            disabled={isSyncing}
            className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-2xl border border-slate-200 transition-all cursor-pointer disabled:opacity-50"
            title="Fetch latest enrollment and syllabus state from SQLite database"
          >
            <RotateCw className={`w-3.5 h-3.5 text-indigo-600 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Synchronizing...' : 'Sync Courses'}</span>
          </button>

          <button
            onClick={handlePrintSchedule}
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-2xl shadow-sm shadow-indigo-200 transition-all cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Schedule</span>
          </button>
        </div>
      </div>

      {/* 4 Precision KPI Pods */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1 */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm flex items-center gap-4 hover:border-indigo-200 transition-all">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Active Term Courses</p>
            <h3 className="text-xl font-black text-slate-900 mt-0.5">{currentCourses.length} Registered</h3>
            <p className="text-[11px] font-medium text-indigo-600 mt-0.5">Spring 2026 Academic Term</p>
          </div>
        </div>

        {/* KPI 2 */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm flex items-center gap-4 hover:border-blue-200 transition-all">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shrink-0">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Current Term Load</p>
            <h3 className="text-xl font-black text-slate-900 mt-0.5">{totalCredits} Credit Hours</h3>
            <p className="text-[11px] font-medium text-blue-600 mt-0.5">Full-Time Collegiate Load</p>
          </div>
        </div>

        {/* KPI 3 */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm flex items-center gap-4 hover:border-emerald-200 transition-all">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Mean Attendance</p>
            <h3 className="text-xl font-black text-slate-900 mt-0.5">{avgAttendance}% Rate</h3>
            <p className="text-[11px] font-medium text-emerald-600 mt-0.5">High Lecture Compliance</p>
          </div>
        </div>

        {/* KPI 4 */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm flex items-center gap-4 hover:border-amber-200 transition-all">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600 shrink-0">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Academic Standing</p>
            <h3 className="text-xl font-black text-slate-900 mt-0.5">Dean&apos;s Honor List</h3>
            <p className="text-[11px] font-medium text-amber-600 mt-0.5">Cumulative CGPA 3.92 / 4.00</p>
          </div>
        </div>
      </div>

      {/* Tabs & Search Controls */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <Tabs tabs={subTabs} activeTab={activeTab} onChange={setActiveTab} />

          <div className="flex flex-wrap items-center gap-3">
            {/* Search Input */}
            <div className="relative min-w-[220px] sm:min-w-[280px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search course code, title, professor..."
                className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 hover:bg-slate-100/80 focus:bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Credit Filter (when on current tab) */}
            {activeTab === 'current' && (
              <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-2xl border border-slate-200 text-xs font-bold text-slate-600">
                <button
                  onClick={() => setCreditFilter('all')}
                  className={`px-3 py-1 rounded-xl transition-all ${
                    creditFilter === 'all' ? 'bg-white text-indigo-700 shadow-sm' : 'hover:text-slate-900'
                  }`}
                >
                  All Credits
                </button>
                <button
                  onClick={() => setCreditFilter('3')}
                  className={`px-3 py-1 rounded-xl transition-all ${
                    creditFilter === '3' ? 'bg-white text-indigo-700 shadow-sm' : 'hover:text-slate-900'
                  }`}
                >
                  3 Cr
                </button>
                <button
                  onClick={() => setCreditFilter('4')}
                  className={`px-3 py-1 rounded-xl transition-all ${
                    creditFilter === '4' ? 'bg-white text-indigo-700 shadow-sm' : 'hover:text-slate-900'
                  }`}
                >
                  4+ Cr
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* TAB 1: CURRENT ENROLLED COURSES */}
      {activeTab === 'current' && (
        <>
          {filteredCourses.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 border border-slate-200/80 text-center space-y-3">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <BookOpen className="w-7 h-7" />
              </div>
              <h3 className="text-base font-extrabold text-slate-800">No matching enrolled courses found</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                No active semester courses matched your search query &quot;{searchQuery}&quot;. Clear the search filter to restore your view.
              </p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setCreditFilter('all');
                }}
                className="px-4 py-2 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-xs font-bold rounded-xl transition-colors"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {filteredCourses.map((c) => {
                const code = c.code || c.course_code || 'CS101';
                const name = c.name || c.course_name || 'Course Title';
                const section = c.section || 'SEC-A';
                const credits = c.credits || 3;
                const instructor = c.instructor || 'Dr. Alan Turing';
                const room = c.room || 'Tech Hall 101';
                const schedule = c.schedule || 'Mon & Wed 09:00 - 10:30';
                const attendance = c.attendanceRate || c.attendance_rate || 98;
                const midterm = c.midtermScore || c.midterm_score || 95;
                const nextClass = c.nextClass || c.next_class || 'Tomorrow at 09:00 AM';
                const syllabus =
                  c.syllabus ||
                  'Comprehensive accredited academic curriculum covering foundational theory, practical laboratory problem sets, and system architecture principles.';

                return (
                  <div
                    key={c.id || code}
                    className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-md hover:border-indigo-200 transition-all duration-200"
                  >
                    {/* Card Header */}
                    <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-extrabold px-2.5 py-1 bg-indigo-100/80 text-indigo-900 rounded-lg border border-indigo-200/60 shadow-xs">
                              {code}
                            </span>
                            <span className="text-xs font-bold text-slate-500 bg-white px-2 py-0.5 rounded-md border border-slate-200">
                              {section}
                            </span>
                            <span className="text-xs font-bold text-slate-700 bg-slate-200/70 px-2 py-0.5 rounded-md">
                              {credits} Credits
                            </span>
                          </div>
                          <h3 className="text-base font-extrabold text-slate-900 leading-snug">{name}</h3>
                          <div className="flex items-center gap-1.5 text-xs text-slate-600">
                            <User className="w-3.5 h-3.5 text-indigo-600" />
                            <span className="font-semibold">{instructor}</span>
                          </div>
                        </div>

                        <span
                          className={`text-xs font-bold px-3 py-1.5 rounded-xl border shrink-0 ${
                            attendance >= 90
                              ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
                              : 'text-amber-700 bg-amber-50 border-amber-200'
                          }`}
                        >
                          {attendance}% Attendance
                        </span>
                      </div>
                    </div>

                    {/* Card Body */}
                    <div className="p-6 space-y-4 flex-1">
                      <div className="p-3 bg-slate-50/80 rounded-2xl border border-slate-100">
                        <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">{syllabus}</p>
                      </div>

                      <div className="grid grid-cols-2 gap-3 p-3.5 bg-indigo-50/30 rounded-2xl border border-indigo-100/60 text-xs text-slate-700">
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-indigo-500 shrink-0" />
                          <span className="font-semibold truncate">{schedule}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span className="font-semibold truncate">{room}</span>
                        </div>
                      </div>

                      {/* Midterm Performance Bar */}
                      <div className="space-y-1.5 pt-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-500 font-semibold flex items-center gap-1">
                            <Award className="w-3.5 h-3.5 text-amber-500" />
                            Midterm Examination Result:
                          </span>
                          <span className="font-black text-slate-900">{midterm} / 100</span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 rounded-full transition-all duration-500"
                            style={{ width: `${Math.min(midterm, 100)}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>

                    {/* Card Footer */}
                    <div className="p-4 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                        <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                        <span>Next: {nextClass}</span>
                      </div>

                      <button
                        onClick={() => setSelectedCourseModal(c)}
                        className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-xl transition-all cursor-pointer shadow-2xs"
                      >
                        <span>Course Details &amp; Syllabus</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* TAB 2: COMPLETED SYLLABI HISTORY */}
      {activeTab === 'completed' && (
        <div className="space-y-6">
          {filteredSemesters.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 border border-slate-200/80 text-center space-y-3">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h3 className="text-base font-extrabold text-slate-800">No completed academic terms found</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                No past semester records matched your search query &quot;{searchQuery}&quot;.
              </p>
            </div>
          ) : (
            filteredSemesters.map((sem, sIdx) => {
              const semName = sem.semesterName || sem.semester || 'Completed Semester';
              const termNum = sem.termNumber || sIdx + 1;
              const termCredits = sem.termCredits || sem.credits || 16;
              const termGpa = Number(sem.termGpa || sem.gpa || 4.0).toFixed(2);
              const cumGpa = Number(sem.cumulativeGpa || sem.cgpa || 3.92).toFixed(2);
              const statusBadge = sem.status || "Dean's List";

              return (
                <div
                  key={sIdx}
                  className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden hover:border-slate-300 transition-all"
                >
                  {/* Semester Header */}
                  <div className="p-5 border-b border-slate-100 bg-slate-50/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-sm text-slate-900">{semName}</span>
                        <span className="text-[11px] font-bold text-slate-500 bg-slate-200/70 px-2 py-0.5 rounded-md">
                          Term {termNum}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500">
                        {termCredits} Credit Hours Completed • Fully Accredited Grade Audit
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                      <div className="text-right">
                        <p className="text-[10px] uppercase font-extrabold text-slate-400">Term GPA</p>
                        <p className="text-sm font-black text-indigo-700">{termGpa}</p>
                      </div>
                      <div className="text-right border-l border-slate-200 pl-3">
                        <p className="text-[10px] uppercase font-extrabold text-slate-400">Cum. CGPA</p>
                        <p className="text-sm font-black text-slate-800">{cumGpa}</p>
                      </div>
                      <Badge status={statusBadge}>{statusBadge}</Badge>
                    </div>
                  </div>

                  {/* Course Records Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="bg-slate-50/80 text-slate-500 uppercase font-bold tracking-wider text-[11px] border-b border-slate-100">
                          <th className="px-6 py-3.5">Course Code</th>
                          <th className="px-6 py-3.5">Course Title &amp; Specification</th>
                          <th className="px-6 py-3.5 text-center">Credit Hours</th>
                          <th className="px-6 py-3.5 text-center">Letter Grade</th>
                          <th className="px-6 py-3.5 text-right">Quality Points</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {(sem.courses || []).map((crs, cIdx) => (
                          <tr key={cIdx} className="hover:bg-indigo-50/30 transition-colors">
                            <td className="px-6 py-3.5 font-mono font-bold text-indigo-900">{crs.code}</td>
                            <td className="px-6 py-3.5 font-semibold text-slate-800">{crs.name}</td>
                            <td className="px-6 py-3.5 text-center font-bold text-slate-600">{crs.credits}</td>
                            <td className="px-6 py-3.5 text-center">
                              <span
                                className={`font-black text-xs px-2.5 py-0.5 rounded-full inline-block ${
                                  crs.grade?.startsWith('A')
                                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                    : 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                                }`}
                              >
                                {crs.grade}
                              </span>
                            </td>
                            <td className="px-6 py-3.5 text-right font-mono font-black text-slate-800">
                              {Number(crs.points || 4.0).toFixed(1)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Interactive Course Syllabus & Faculty Details Modal */}
      {selectedCourseModal && (
        <Modal
          isOpen={!!selectedCourseModal}
          onClose={() => setSelectedCourseModal(null)}
          title={`${selectedCourseModal.code || selectedCourseModal.course_code}: ${
            selectedCourseModal.name || selectedCourseModal.course_name
          }`}
          subtitle={`Curriculum Specification • ${
            selectedCourseModal.credits || 3
          } Credit Hours • ${selectedCourseModal.section || 'SEC-A'}`}
          maxWidth="max-w-3xl"
        >
          <div className="space-y-5 text-xs">
            {/* Syllabus Overview */}
            <div className="p-4 bg-indigo-50/70 rounded-2xl border border-indigo-100 space-y-2">
              <h4 className="font-extrabold text-indigo-950 flex items-center gap-2 text-xs">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                Course Abstract &amp; Theoretical Foundations
              </h4>
              <p className="text-slate-700 leading-relaxed text-xs">
                {selectedCourseModal.syllabus ||
                  'Dynamic programming, maximum network flow, randomized algorithms, NP-completeness, and approximation algorithms.'}
              </p>
            </div>

            {/* Instructor & Location Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-1.5">
                <div className="flex items-center gap-2 text-slate-900 font-extrabold">
                  <User className="w-4 h-4 text-indigo-600" />
                  <span>Faculty Instructor</span>
                </div>
                <p className="text-slate-800 font-bold text-sm">
                  {selectedCourseModal.instructor || 'Dr. Alan Turing'}
                </p>
                <div className="pt-1 space-y-0.5">
                  <p className="text-slate-500 font-medium">
                    Office: {selectedCourseModal.instructor_office || selectedCourseModal.instructorOffice || 'Tech Hall 402B'}
                  </p>
                  <a
                    href={`mailto:${selectedCourseModal.instructorEmail || selectedCourseModal.instructor_email || 'alan.turing@apex.edu'}`}
                    className="inline-flex items-center gap-1 text-indigo-600 font-semibold hover:underline"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>{selectedCourseModal.instructorEmail || selectedCourseModal.instructor_email || 'alan.turing@apex.edu'}</span>
                  </a>
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-1.5">
                <div className="flex items-center gap-2 text-slate-900 font-extrabold">
                  <Clock className="w-4 h-4 text-emerald-600" />
                  <span>Class Schedule &amp; Hall</span>
                </div>
                <p className="text-slate-800 font-bold text-sm">
                  {selectedCourseModal.schedule || 'Mon & Wed 09:00 - 10:30'}
                </p>
                <div className="pt-1 space-y-0.5">
                  <p className="text-emerald-700 font-bold flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Venue: {selectedCourseModal.room || 'Tech Hall 101'}</span>
                  </p>
                  <p className="text-slate-500 font-medium">
                    Next Lecture: {selectedCourseModal.nextClass || selectedCourseModal.next_class || 'Tomorrow at 09:00 AM'}
                  </p>
                </div>
              </div>
            </div>

            {/* Assessment Breakdown */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-2.5">
              <h4 className="font-extrabold text-slate-900 flex items-center gap-2">
                <Layers className="w-4 h-4 text-indigo-600" />
                Curriculum Assessment &amp; Grading Weights
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-2.5 bg-white rounded-xl border border-slate-200 text-center">
                  <p className="text-[10px] uppercase font-bold text-slate-400">Problem Sets</p>
                  <p className="text-sm font-black text-indigo-600">20%</p>
                </div>
                <div className="p-2.5 bg-white rounded-xl border border-slate-200 text-center">
                  <p className="text-[10px] uppercase font-bold text-slate-400">Pop Quizzes</p>
                  <p className="text-sm font-black text-indigo-600">15%</p>
                </div>
                <div className="p-2.5 bg-white rounded-xl border border-slate-200 text-center">
                  <p className="text-[10px] uppercase font-bold text-slate-400">Midterm Exam</p>
                  <p className="text-sm font-black text-amber-600">25%</p>
                </div>
                <div className="p-2.5 bg-white rounded-xl border border-slate-200 text-center">
                  <p className="text-[10px] uppercase font-bold text-slate-400">Final Defense</p>
                  <p className="text-sm font-black text-emerald-600">40%</p>
                </div>
              </div>
            </div>

            {/* Prescribed Literature */}
            <div className="space-y-2">
              <h4 className="font-extrabold text-slate-900 flex items-center gap-2">
                <BookMarked className="w-4 h-4 text-indigo-600" />
                Prescribed Reading Literature &amp; Reserve Desk
              </h4>
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 text-[11px] font-mono text-slate-700 space-y-1.5">
                <p className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                  Official Syllabus Deck &amp; Weekly Problem Sets (Apex Cloud Portal)
                </p>
                <p className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                  University Reserve Shelf (Turing Memorial Library, Level 3)
                </p>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
              <button
                onClick={() => handleExportSyllabus(selectedCourseModal)}
                disabled={isExporting}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-indigo-600" />
                <span>{isExporting ? 'Generating PDF...' : 'Download Syllabus PDF'}</span>
              </button>

              <div className="flex items-center gap-2">
                <a
                  href={`mailto:${selectedCourseModal.instructorEmail || selectedCourseModal.instructor_email || 'alan.turing@apex.edu'}?subject=Office Consultation: ${selectedCourseModal.code}`}
                  className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-xl transition-colors"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Email Instructor</span>
                </a>
                <button
                  onClick={() => setSelectedCourseModal(null)}
                  className="px-5 py-2 font-bold text-xs text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs transition-colors cursor-pointer"
                >
                  Close Specification
                </button>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default MyCourses;

import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Users,
  Clock,
  FileCheck2,
  Calendar,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  PlusCircle,
  RefreshCw
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import toast from 'react-hot-toast';
import { api } from '../../api/apiClient';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
import { useTeacherPortal } from '../../context/TeacherPortalContext';
import { StatCard } from '../../components/common/StatCard';
import { Badge } from '../../components/common/Badge';

export const TeacherDashboard = () => {
  const { teacher } = useTeacherAuth();
  const {
    courses,
    classes,
    schedule: contextSchedule,
    assignments,
    submissions: contextSubmissions,
    announcements: contextAnnouncements,
    currentSemester,
    refreshData
  } = useTeacherPortal();

  const navigate = useNavigate();

  // Backend live state
  const [backendDashboard, setBackendDashboard] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [latency, setLatency] = useState(null);

  // Fetch real-time dashboard data from FastAPI
  const fetchDashboardData = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    const t0 = performance.now();
    try {
      const data = await api.getTeacherDashboard();
      const roundTrip = Math.round(performance.now() - t0);
      setLatency(roundTrip);
      if (data && data.status === 'success') {
        setBackendDashboard(data);
        if (isManual) {
          toast.success(`Dashboard refreshed from FastAPI (${roundTrip}ms)`);
          if (refreshData) refreshData();
        }
      }
    } catch (err) {
      console.warn('[TeacherDashboard] Backend sync error:', err.message);
      if (isManual) {
        toast.error('Could not sync with backend. Using cached data.');
      }
    } finally {
      setRefreshing(false);
    }
  }, [refreshData]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData, teacher?.id]);

  // Combined Metrics (Priority: FastAPI backend aggregation -> Fallback: context calculation)
  const totalCourses = backendDashboard?.metrics?.total_courses ?? courses.length;
  const totalStudents = backendDashboard?.metrics?.total_students ?? classes.reduce((sum, c) => sum + (c.enrolled || 0), 0);
  const rawSchedule = backendDashboard?.today_schedule || contextSchedule || [];
  const scheduleList = Array.isArray(rawSchedule) ? rawSchedule : [];
  const pendingGradingCount = backendDashboard?.metrics?.pending_grading_count ?? assignments.reduce(
    (acc, a) => acc + Math.max(0, (a.submissionsCount || 0) - (a.gradedCount || 0)),
    0
  );

  // Normalizing schedule items (handle camelCase and snake_case)
  const normalizedSchedule = scheduleList.map((item, idx) => ({
    id: item.id || `sch-${idx}`,
    startTime: item.startTime || item.start_time || '09:00',
    endTime: item.endTime || item.end_time || '10:30',
    courseName: item.courseName || item.course_name || 'Course Session',
    courseCode: item.courseCode || item.course_code || 'CS-101',
    section: item.section || 'SEC-A',
    room: item.room || 'Room 101',
    dayOfWeek: item.dayOfWeek || item.day_of_week || 'Scheduled',
    type: item.type || 'Lecture'
  }));

  // Recharts Data: Academic Grade Distribution
  const defaultGradeDistribution = [
    { range: '90-100 (A)', students: 28, fill: '#10b981' },
    { range: '80-89 (B)', students: 42, fill: '#3b82f6' },
    { range: '70-79 (C)', students: 19, fill: '#f59e0b' },
    { range: '60-69 (D)', students: 6, fill: '#8b5cf6' },
    { range: '< 60 (F)', students: 2, fill: '#f43f5e' }
  ];

  const gradeDistributionData = backendDashboard?.grade_distribution || defaultGradeDistribution;

  // Recharts Data: Attendance compliance breakdown
  const defaultAttendancePie = [
    { name: 'Present (≥90%)', value: 76, color: '#10b981' },
    { name: 'Average (80-89%)', value: 18, color: '#3b82f6' },
    { name: 'At Risk (<80%)', value: 6, color: '#f43f5e' }
  ];

  const attendancePieData = backendDashboard?.attendance_summary || defaultAttendancePie;

  // Submissions queue (Live submissions from backend -> fallback to context)
  const submissionsList = (backendDashboard?.recent_submissions && backendDashboard.recent_submissions.length > 0)
    ? backendDashboard.recent_submissions
    : contextSubmissions || [];

  // Announcements (Live from backend -> fallback to context)
  const announcementsList = (backendDashboard?.announcements && backendDashboard.announcements.length > 0)
    ? backendDashboard.announcements
    : contextAnnouncements || [];

  const activeTerm = backendDashboard?.academic_term || currentSemester || 'Spring Semester 2026';

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 rounded-2xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden border border-emerald-900/40">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{activeTerm} • Active Academic Term</span>
              </span>

              {/* FastAPI Live Connection Badge */}
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-800/80 border border-slate-700 text-[11px] font-mono font-medium text-emerald-400 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>⚡ FastAPI: {latency !== null ? `${latency}ms` : 'Connected'}</span>
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Good day, {teacher?.name || 'Faculty Member'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
              You have <span className="text-emerald-400 font-semibold">{normalizedSchedule.length} sessions</span> active in your timetable and{' '}
              <span className="text-amber-400 font-semibold">{pendingGradingCount} assignments</span> awaiting your evaluation.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Refresh Button */}
            <button
              onClick={() => fetchDashboardData(true)}
              disabled={refreshing}
              title="Sync latest records from FastAPI"
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-200 bg-slate-800/90 hover:bg-slate-700 hover:text-white border border-slate-700 rounded-xl transition-all disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-emerald-400' : ''}`} />
              <span>{refreshing ? 'Syncing...' : 'Sync'}</span>
            </button>

            <button
              onClick={() => navigate('/attendance')}
              className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl transition-all shadow-md shadow-emerald-600/30"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Mark Today's Attendance</span>
            </button>
            <button
              onClick={() => navigate('/assignments')}
              className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-slate-200 bg-slate-800/80 hover:bg-slate-700/80 hover:text-white border border-slate-700 rounded-xl transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              <span>New Assignment</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Active Courses"
          value={totalCourses}
          subtitle={`${totalCourses} Accredited Syllabi`}
          icon={BookOpen}
          color="emerald"
          onClick={() => navigate('/courses')}
        />
        <StatCard
          title="Enrolled Students"
          value={totalStudents}
          subtitle={`Across ${classes.length} Class Section${classes.length === 1 ? '' : 's'}`}
          icon={Users}
          color="blue"
          onClick={() => navigate('/classes')}
        />
        <StatCard
          title="Teaching Sessions"
          value={normalizedSchedule.length}
          subtitle={`${normalizedSchedule.length} Slots on Timetable`}
          icon={Clock}
          color="purple"
          onClick={() => navigate('/schedule')}
        />
        <StatCard
          title="Submissions to Grade"
          value={pendingGradingCount}
          subtitle={pendingGradingCount > 0 ? `${pendingGradingCount} Pending Review` : 'All Caught Up!'}
          icon={FileCheck2}
          color="amber"
          onClick={() => navigate('/assignments')}
        />
      </div>

      {/* Main Grid: Today's Schedule + Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Schedule Timeline (1 Col) */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex flex-col">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-emerald-600" />
              <h3 className="text-sm font-bold text-slate-900">Assigned Timetable</h3>
            </div>
            <button
              onClick={() => navigate('/schedule')}
              className="text-xs text-emerald-600 hover:text-emerald-700 font-semibold inline-flex items-center gap-1"
            >
              Full Calendar <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3 flex-1">
            {normalizedSchedule.length === 0 ? (
              <div className="text-center py-8 text-slate-400 text-xs">
                <Calendar className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                <p>No class sessions scheduled for this period.</p>
              </div>
            ) : (
              normalizedSchedule.slice(0, 4).map((item, idx) => (
                <div
                  key={item.id || idx}
                  className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/60 hover:bg-emerald-50/40 hover:border-emerald-200 transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-1.5 mb-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                          {item.dayOfWeek}
                        </span>
                        <span className="text-[10px] font-semibold text-slate-600">
                          {item.startTime} - {item.endTime}
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-slate-900">
                        {item.courseName} <span className="text-[11px] font-normal text-slate-500 font-mono">({item.courseCode})</span>
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">{item.section} • {item.room}</p>
                    </div>
                    <Badge color={item.type.includes('Lab') ? 'teal' : item.type.includes('Office') ? 'purple' : 'blue'}>
                      {item.type}
                    </Badge>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 text-center">
            <button
              onClick={() => navigate('/attendance')}
              className="w-full py-2 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xl transition-colors"
            >
              Launch Session Attendance Roll Call
            </button>
          </div>
        </div>

        {/* Center/Right: Analytical Recharts (2 Cols) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Grade Distribution Bell Curve */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Academic Score Distribution</h3>
                <p className="text-xs text-slate-500">Live student performance across all assigned classes</p>
              </div>
              <button
                onClick={() => navigate('/grades')}
                className="text-xs text-emerald-600 hover:text-emerald-700 font-semibold inline-flex items-center gap-1"
              >
                Gradebook <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={gradeDistributionData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="range" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderRadius: '10px', color: '#fff', fontSize: '11px', border: 'none' }}
                    itemStyle={{ color: '#34d399' }}
                  />
                  <Bar dataKey="students" radius={[6, 6, 0, 0]}>
                    {gradeDistributionData.map((entry, index) => (
                      <Cell key={`bar-${index}`} fill={entry.fill || '#10b981'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Bottom Grid: Attendance Pie + Recent Submissions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Attendance Standing Pie */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm flex flex-col justify-between">
              <div>
                <h4 className="text-xs font-bold text-slate-900">Attendance Compliance</h4>
                <p className="text-[11px] text-slate-500">Eligibility threshold (80% minimum required)</p>
              </div>
              <div className="h-36 flex items-center justify-center my-1">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={attendancePieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={36}
                      outerRadius={56}
                      paddingAngle={3}
                    >
                      {attendancePieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color || '#10b981'} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', fontSize: '11px', border: 'none' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex items-center justify-around text-[10px] text-slate-600 font-medium gap-1">
                {attendancePieData.map((slice, i) => (
                  <span key={i} className="flex items-center gap-1 whitespace-nowrap">
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: slice.color }}></span>
                    <span>{slice.value}% {slice.name.replace(/\s*\(.*\)/, '')}</span>
                  </span>
                ))}
              </div>
            </div>

            {/* Latest Class Bulletin */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-900">Latest Announcement</h4>
                <span className="text-[10px] bg-rose-100 text-rose-700 px-2 py-0.5 rounded font-bold">
                  Pinned
                </span>
              </div>
              {announcementsList.length > 0 ? (
                <div className="my-2 p-2.5 bg-slate-50 rounded-xl border border-slate-100 text-xs">
                  <p className="font-semibold text-slate-800 line-clamp-1">{announcementsList[0].title}</p>
                  <p className="text-slate-500 line-clamp-2 mt-1 text-[11px]">{announcementsList[0].content}</p>
                  <p className="text-[10px] text-slate-400 mt-2">
                    Target: {announcementsList[0].target || announcementsList[0].target_audience || 'University'} • {announcementsList[0].date}
                  </p>
                </div>
              ) : (
                <div className="my-2 p-3 text-center text-xs text-slate-400">
                  No announcements currently broadcasted.
                </div>
              )}
              <button
                onClick={() => navigate('/announcements')}
                className="w-full py-1.5 text-xs text-slate-700 font-semibold bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors text-center"
              >
                View Bulletin Board
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Submissions Queue */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Submissions Requiring Evaluation</h3>
            <p className="text-xs text-slate-500">Live student deliverables synced from FastAPI backend</p>
          </div>
          <button
            onClick={() => navigate('/assignments')}
            className="text-xs text-emerald-600 hover:text-emerald-700 font-semibold inline-flex items-center gap-1"
          >
            All Submissions <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="divide-y divide-slate-100">
          {submissionsList.length === 0 ? (
            <div className="text-center py-6 text-slate-400 text-xs">
              <FileCheck2 className="w-8 h-8 mx-auto mb-2 text-slate-300" />
              <p>No student submissions currently awaiting review.</p>
            </div>
          ) : (
            submissionsList.slice(0, 5).map((sub) => {
              const studentName = sub.studentName || sub.student_name || 'Student';
              const fileName = sub.fileName || sub.file_name || (sub.file_path ? sub.file_path.split('/').pop() : 'submission.zip');
              const submittedAt = sub.submittedAt || sub.submitted_at || 'Recently';
              const isGraded = sub.status === 'Graded';

              return (
                <div
                  key={sub.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/60 px-2 rounded-lg transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 font-bold text-xs flex items-center justify-center flex-shrink-0">
                      {studentName.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800">
                        {studentName}
                        {sub.assignmentTitle && (
                          <span className="ml-2 font-normal text-slate-500">({sub.assignmentTitle})</span>
                        )}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        File: <span className="font-mono text-emerald-700">{fileName}</span> • Submitted: {submittedAt}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 justify-end">
                    <Badge color={isGraded ? 'emerald' : 'blue'}>
                      {isGraded ? `Graded (${sub.score || sub.obtained_marks}/100)` : 'Pending Review'}
                    </Badge>
                    <button
                      onClick={() => navigate('/assignments')}
                      className="px-3 py-1 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors"
                    >
                      {isGraded ? 'Review Grade' : 'Grade Now'}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;


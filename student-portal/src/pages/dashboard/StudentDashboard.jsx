import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Award,
  Clock,
  CheckCircle2,
  Calendar,
  ArrowRight,
  Sparkles,
  CreditCard,
  DollarSign,
  GraduationCap
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { initialStudent } from '../../data/studentMockData';
import { useStudentAuth } from '../../context/StudentAuthContext';
import { useStudentPortal } from '../../context/StudentPortalContext';
import { StatCard } from '../../components/common/StatCard';
import { Badge } from '../../components/common/Badge';

export const StudentDashboard = () => {
  const { student } = useStudentAuth();
  const currentStudent = student || initialStudent;
  const {
    currentCourses,
    schedule,
    assignments,
    completedSemesters,
    finance
  } = useStudentPortal();

  const navigate = useNavigate();

  // Semester GPA Trend Data
  const gpaTrendData = [
    ...completedSemesters.map((sem) => ({
      name: sem.semesterName.replace(' Semester', ''),
      termGpa: sem.termGpa,
      cumGpa: sem.cumulativeGpa
    })),
    { name: 'Fall 2025 (Cur)', termGpa: 3.96, cumGpa: 3.92 }
  ];

  // Today's classes
  const todayClasses = schedule.slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden border border-indigo-900/40">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-72 h-72 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <img
              src={currentStudent.avatar || initialStudent.avatar}
              alt={currentStudent.name || initialStudent.name}
              className="w-16 h-16 rounded-2xl object-cover ring-2 ring-indigo-400/40 shadow-md hidden sm:block"
            />
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-xs font-semibold mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{currentStudent.academicStatus || 'Good Standing'}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Welcome back, {currentStudent.firstName || currentStudent.name}!
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
                {currentStudent.program || 'Computer Science & Software Engineering'} • Matriculation ID: <span className="font-mono text-indigo-300">{currentStudent.studentId || '6501002'}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => navigate('/student-id')}
              className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl transition-all shadow-md shadow-indigo-600/30 cursor-pointer"
            >
              <CreditCard className="w-4 h-4" />
              <span>View Student ID</span>
            </button>
            <button
              onClick={() => navigate('/registration')}
              className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-slate-200 bg-slate-800/80 hover:bg-slate-700 hover:text-white border border-slate-700 rounded-xl transition-all cursor-pointer"
            >
              <GraduationCap className="w-4 h-4" />
              <span>Spring Course Reg</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Cumulative CGPA"
          value={student.academicProgress.cgpa.toFixed(2)}
          subtitle="Top 5% Faculty Cohort"
          icon={Award}
          color="indigo"
          trend="+0.04"
          trendPositive={true}
          onClick={() => navigate('/grades')}
        />
        <StatCard
          title="Earned Credits"
          value={`${student.academicProgress.creditsEarned} / ${student.academicProgress.totalRequiredCredits}`}
          subtitle={`${student.academicProgress.completionPercentage}% degree completed`}
          icon={BookOpen}
          color="emerald"
          onClick={() => navigate('/courses')}
        />
        <StatCard
          title="Attendance Rate"
          value={`${student.academicProgress.overallAttendanceRate}%`}
          subtitle="Exam Eligible (≥80% cutoff)"
          icon={CheckCircle2}
          color="blue"
          onClick={() => navigate('/attendance')}
        />
        <StatCard
          title="Tuition Balance"
          value={`$${finance.currentBalance.toFixed(2)}`}
          subtitle="Cleared for Fall 2025"
          icon={DollarSign}
          color="purple"
          onClick={() => navigate('/finance')}
        />
      </div>

      {/* Main Content Grid: Today's Schedule + GPA Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Schedule (1 Col) */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-indigo-600" />
                <h3 className="text-sm font-bold text-slate-900">Today's Lectures</h3>
              </div>
              <button
                onClick={() => navigate('/schedule')}
                className="text-xs text-indigo-600 hover:text-indigo-700 font-semibold inline-flex items-center gap-1"
              >
                Timetable <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {todayClasses.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-2xl border border-slate-100 bg-slate-50/70 hover:bg-indigo-50/50 hover:border-indigo-200 transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="font-mono text-[10px] font-bold text-indigo-700 bg-indigo-100 px-2 py-0.5 rounded">
                        {item.startTime} - {item.endTime}
                      </span>
                      <h4 className="text-xs font-bold text-slate-900 mt-1.5">{item.courseName}</h4>
                      <p className="text-[11px] text-slate-500">{item.room} • {item.instructor}</p>
                    </div>
                    <Badge status={item.type}>{item.type}</Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-slate-100 text-center">
            <button
              onClick={() => navigate('/attendance')}
              className="w-full py-2 text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-xl transition-colors"
            >
              Verify Attendance Check-In
            </button>
          </div>
        </div>

        {/* GPA Progression Chart (2 Cols) */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Academic Standing Progression</h3>
                <p className="text-xs text-slate-500">Term GPA vs. Cumulative CGPA evolution</p>
              </div>
              <button
                onClick={() => navigate('/grades')}
                className="text-xs text-indigo-600 hover:text-indigo-700 font-semibold inline-flex items-center gap-1"
              >
                Transcript <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={gpaTrendData} margin={{ top: 10, right: 20, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[3.5, 4.0]} tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', color: '#fff', fontSize: '11px' }}
                  />
                  <Line type="monotone" dataKey="termGpa" stroke="#6366f1" strokeWidth={3} dot={{ r: 4 }} name="Term GPA" />
                  <Line type="monotone" dataKey="cumGpa" stroke="#10b981" strokeWidth={2} strokeDasharray="3 3" name="Cumulative CGPA" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="flex items-center justify-around text-xs text-slate-600 font-medium pt-3 border-t border-slate-100">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-600"></span> Semester GPA
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Cumulative CGPA (3.92)
            </span>
            <span className="flex items-center gap-1.5 text-indigo-700 font-bold">
              <Award className="w-4 h-4 text-indigo-600" /> Dean's List Honor
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Grid: Upcoming Deadlines + Current Course Progress */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Assignment Deadlines */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-500" />
              <h3 className="text-sm font-bold text-slate-900">Upcoming Deliverables</h3>
            </div>
            <button
              onClick={() => navigate('/assignments')}
              className="text-xs text-indigo-600 font-semibold hover:underline"
            >
              All Tasks →
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {assignments.slice(0, 3).map((asg) => (
              <div key={asg.id} className="py-3 flex items-center justify-between gap-3">
                <div>
                  <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 bg-slate-100 text-slate-700 rounded">
                    {asg.courseCode}
                  </span>
                  <h4 className="text-xs font-bold text-slate-800 mt-1 line-clamp-1">{asg.title}</h4>
                  <p className="text-[11px] text-slate-400">Due: {new Date(asg.dueDate).toLocaleDateString()}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <Badge status={asg.status}>{asg.status}</Badge>
                  {asg.score !== null && (
                    <p className="text-[11px] font-bold text-emerald-600 mt-1">{asg.score}/100</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Current Enrolled Courses Quick View */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-indigo-600" />
              <h3 className="text-sm font-bold text-slate-900">Current Enrolled Courses</h3>
            </div>
            <button
              onClick={() => navigate('/courses')}
              className="text-xs text-indigo-600 font-semibold hover:underline"
            >
              Course Hub →
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {currentCourses.map((c) => (
              <div key={c.id} className="py-2.5 flex items-center justify-between gap-2">
                <div>
                  <h4 className="text-xs font-bold text-slate-800">{c.name}</h4>
                  <p className="text-[11px] text-slate-400 font-mono">
                    {c.code} • {c.credits} Credits • {c.instructor}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
                    {c.attendanceRate}% Attd
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;

import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  Calendar,
  ArrowRight,
  Sparkles,
  DollarSign,
  BookOpen,
  MapPin,
  Clock,
  Send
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
import { useParentPortal } from '../../context/ParentPortalContext';
import StatCard from '../../components/common/StatCard';
import Badge from '../../components/common/Badge';

export const ParentDashboard = () => {
  const { activeChild, announcements, universityInfo } = useParentPortal();
  const navigate = useNavigate();

  // Semester GPA trend data
  const gpaTrendData = (activeChild.academicHistory || []).map((sem) => ({
    name: sem.semester.replace(' Semester', '').replace(' (In Progress)', ''),
    termGpa: sem.termGpa,
    cumGpa: sem.cumulativeGpa
  }));

  return (
    <div className="space-y-6">
      {/* Active Child Overview Hero Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-teal-950/40 border border-slate-800 rounded-3xl p-6 sm:p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4 sm:gap-6">
            <div className="relative shrink-0">
              <img
                src={activeChild.avatar}
                alt={activeChild.name}
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover ring-4 ring-teal-500/30 shadow-xl"
              />
              <span className="absolute -bottom-1 -right-1 px-2 py-0.5 bg-emerald-600 text-white font-bold text-[10px] rounded-full border-2 border-slate-900">
                Active
              </span>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  {activeChild.name}
                </h1>
                <Badge variant="teal">{activeChild.yearLevel}</Badge>
                <Badge variant="emerald">{activeChild.academicStatus}</Badge>
              </div>

              <p className="text-xs sm:text-sm text-slate-300 font-medium">
                {activeChild.program} • {activeChild.faculty}
              </p>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-3 text-xs text-slate-400">
                <span>Matriculation: <strong className="text-white font-mono">{activeChild.studentId}</strong></span>
                <span>•</span>
                <span>Advisor: <strong className="text-teal-400">{activeChild.academicAdvisor?.name || 'Department Advisor'}</strong></span>
                <span>•</span>
                <span>Residence: <strong className="text-slate-300">{activeChild.dormitory?.residence || 'Phnom Penh Residence'}</strong></span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap md:flex-col gap-2 shrink-0">
            <button
              onClick={() => navigate('/children')}
              className="px-4 py-2 bg-slate-800/90 hover:bg-slate-700/90 text-white rounded-xl text-xs font-bold border border-slate-700 transition-colors shadow-sm inline-flex items-center gap-2"
            >
              <span>Switch Child View</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => navigate('/student-profile')}
              className="px-4 py-2 bg-teal-600/20 hover:bg-teal-600/30 text-teal-300 rounded-xl text-xs font-bold border border-teal-500/30 transition-colors inline-flex items-center gap-2"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Contact Advisor</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Cumulative CGPA"
          value={activeChild.cgpa.toFixed(2)}
          subtitle="Scale: 4.00 (Distinction)"
          icon={Award}
          color="teal"
          trend={{ label: 'Top 2% Class Standing', positive: true }}
        />
        <StatCard
          title="Attendance Rate"
          value={`${activeChild.attendanceRate}%`}
          subtitle="Mandatory rule: ≥ 80%"
          icon={CheckCircle2}
          color="emerald"
          trend={{ label: 'Exemplary Attendance', positive: true }}
        />
        <StatCard
          title="Enrolled Courses"
          value={`${activeChild.currentCourses.length} Courses`}
          subtitle={`Term Credits: ${activeChild.currentCourses.reduce((sum, c) => sum + c.credits, 0)} Units`}
          icon={BookOpen}
          color="indigo"
        />
        <StatCard
          title="Tuition Balance"
          value={`$${(activeChild.tuitionBalance || 0).toFixed(2)}`}
          subtitle={(activeChild.tuitionBalance || 0) <= 0 ? `${universityInfo?.term || 'Current Term'} Cleared` : 'Installment Balance Pending'}
          icon={DollarSign}
          color="cyan"
          trend={{ label: (activeChild.tuitionBalance || 0) <= 0 ? 'Zero Outstanding Dues' : 'Payment Available', positive: (activeChild.tuitionBalance || 0) <= 0 }}
        />
      </div>

      {/* Main Grid: GPA Progression Chart & Today's Timetable */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* GPA Progression Chart */}
        <div className="lg:col-span-2 bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-white tracking-wide flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-teal-400" />
                Academic Grade Progression (GPA Trend)
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Semester-by-semester scholastic grade point averages
              </p>
            </div>
            <button
              onClick={() => navigate('/academic-result')}
              className="text-xs text-teal-400 hover:text-teal-300 font-semibold inline-flex items-center gap-1"
            >
              <span>Full Transcript</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={gpaTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                <YAxis domain={[3.0, 4.0]} stroke="#94a3b8" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '0.75rem',
                    color: '#fff',
                    fontSize: '12px'
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="termGpa"
                  name="Term GPA"
                  stroke="#0d9488"
                  strokeWidth={3}
                  dot={{ r: 5, fill: '#0d9488' }}
                  activeDot={{ r: 7 }}
                />
                <Line
                  type="monotone"
                  dataKey="cumGpa"
                  name="Cumulative CGPA"
                  stroke="#38bdf8"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  dot={{ r: 4, fill: '#38bdf8' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-teal-600 inline-block" />
                Term GPA
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-cyan-400 inline-block" />
                Cumulative CGPA
              </span>
            </div>
            <span className="text-teal-400 font-semibold">Dean's List Threshold: ≥ 3.80</span>
          </div>
        </div>

        {/* Today's Schedule Timeline */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-white tracking-wide flex items-center gap-2">
                <Calendar className="w-4 h-4 text-teal-400" />
                Weekly Class Timetable
              </h3>
              <button
                onClick={() => navigate('/schedule')}
                className="text-xs text-teal-400 hover:text-teal-300 font-semibold"
              >
                View Grid
              </button>
            </div>

            <div className="space-y-3 overflow-y-auto max-h-72 pr-1">
              {(activeChild.schedule || []).slice(0, 4).map((slot) => (
                <div
                  key={slot.id}
                  className="p-3 bg-slate-950/60 border border-slate-800 rounded-xl hover:border-slate-700 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-bold text-teal-400">{slot.courseCode}</span>
                    <Badge variant="teal">{slot.day}</Badge>
                  </div>
                  <h4 className="text-xs font-bold text-white mt-1 line-clamp-1">{slot.courseName}</h4>
                  <div className="flex items-center gap-3 mt-2 text-[11px] text-slate-400">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-500" />
                      {slot.startTime} - {slot.endTime}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-slate-500" />
                      {slot.room}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 text-center">
            <button
              onClick={() => navigate('/schedule')}
              className="text-xs text-teal-400 hover:text-teal-300 font-semibold inline-flex items-center gap-1"
            >
              <span>Inspect Full Timetable & Rooms</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Grid: Current Course Roster & University Bulletins */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Course Performance Summary */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-white tracking-wide">
              {universityInfo?.term || 'Current Term'} Courses ({(activeChild.currentCourses || []).length})
            </h3>
            <button
              onClick={() => navigate('/courses')}
              className="text-xs text-teal-400 hover:text-teal-300 font-semibold"
            >
              Course Details
            </button>
          </div>

          <div className="space-y-3">
            {activeChild.currentCourses.map((c) => (
              <div
                key={c.id}
                className="p-3.5 bg-slate-950/60 border border-slate-800 rounded-xl flex items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-teal-400">{c.code}</span>
                    <span className="text-xs text-slate-400">({c.credits} Credits)</span>
                  </div>
                  <h4 className="text-xs font-semibold text-white mt-0.5">{c.name}</h4>
                  <p className="text-[11px] text-slate-400 mt-1">Instructor: {c.instructor} • {c.room}</p>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-xs font-extrabold text-emerald-400 block">
                    {c.midtermScore != null ? `${c.midtermScore}%` : 'In Progress'}
                  </span>
                  <span className="text-[10px] text-slate-400 font-medium">
                    {c.publishedGrade ? `Published: ${c.publishedGrade}` : 'Midterm Status'}
                  </span>
                  <div className="mt-1">
                    <Badge variant="emerald">{c.attendanceRate ?? 100}% Attn</Badge>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* University Announcements Preview */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-white tracking-wide">
                Campus Bulletins & Family Notices
              </h3>
              <button
                onClick={() => navigate('/announcements')}
                className="text-xs text-teal-400 hover:text-teal-300 font-semibold"
              >
                All Bulletins
              </button>
            </div>

            <div className="space-y-3">
              {announcements.slice(0, 3).map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 bg-slate-950/60 border border-slate-800 rounded-xl space-y-1 hover:border-slate-700 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant={item.priority === 'High' ? 'rose' : 'teal'}>
                      {item.category}
                    </Badge>
                    <span className="text-[10px] text-slate-400">{item.date}</span>
                  </div>
                  <h4 className="text-xs font-bold text-white mt-1">{item.title}</h4>
                  <p className="text-xs text-slate-400 line-clamp-2">{item.body}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 text-center">
            <button
              onClick={() => navigate('/announcements')}
              className="text-xs text-teal-400 hover:text-teal-300 font-semibold inline-flex items-center gap-1"
            >
              <span>Explore All Family Announcements</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ParentDashboard;

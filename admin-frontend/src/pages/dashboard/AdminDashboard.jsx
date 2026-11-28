import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  GraduationCap,
  BookOpen,
  Building2,
  AlertCircle,
  Clock,
  PlusCircle,
  FileCheck,
  Globe
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  AreaChart,
  Area,
  Legend,
  Cell
} from 'recharts';
import StatCard from '../../components/common/StatCard';
import Badge from '../../components/common/Badge';
import { useUniversity } from '../../context/UniversityContext';
import { useLanguage } from '../../context/LanguageContext';

export const AdminDashboard = () => {
  const navigate = useNavigate();
  const {
    university,
    students,
    teachers,
    courses,
    faculties,
    admissions,
    invoices,
    auditLogs,
    backendConnected,
    syncBackend
  } = useUniversity();
  const { toggleLanguage, setLanguage, isKhmer, t } = useLanguage();

  // Statistics Computations (100% live from SQLite backend)
  const totalStudents = students.length;
  const activeStudents = students.filter(s => {
    const st = (s.academicStatus || '').toLowerCase();
    return !st.includes('graduat') && !st.includes('suspend') && !st.includes('inactiv') && !st.includes('withdraw');
  }).length;
  const totalTeachers = teachers.length;
  const totalCourses = courses.length;
  const totalFaculties = faculties.length;

  const totalRevenue = invoices.reduce((acc, inv) => acc + Number(inv.totalAmount || 0), 0);
  const totalPaid = invoices.reduce((acc, inv) => acc + Number(inv.paidAmount || 0), 0);
  const collectionPct = totalRevenue > 0 ? ((totalPaid / totalRevenue) * 100).toFixed(1) : '0.0';
  const pendingAdmissionsCount = admissions.filter(a => a.status === 'Under Review' || a.status === 'Interview Scheduled').length;

  const meanCgpa = students.length > 0
    ? (students.reduce((acc, s) => acc + Number(s.cgpa || 0), 0) / students.length).toFixed(2)
    : '0.00';

  // Chart Data: Attendance Statistics (Weekly Mon-Fri)
  const attendanceData = [
    { day: isKhmer ? 'ច័ន្ទ' : 'Mon', students: 95.4, faculty: 98.2 },
    { day: isKhmer ? 'អង្គារ' : 'Tue', students: 93.8, faculty: 97.5 },
    { day: isKhmer ? 'ពុធ' : 'Wed', students: 96.1, faculty: 99.0 },
    { day: isKhmer ? 'ព្រហស្បតិ៍' : 'Thu', students: 91.5, faculty: 96.8 },
    { day: isKhmer ? 'សុក្រ' : 'Fri', students: 89.2, faculty: 95.0 }
  ];

  // Chart Data: Real GPA Statistics Distribution from live students
  const gpaData = [
    { bracket: isKhmer ? '< ២.០ (ព្រមាន)' : '< 2.0 (Probation)', count: students.filter(s => Number(s.cgpa || 0) < 2.0).length, fill: '#f43f5e' },
    { bracket: isKhmer ? '២.០ - ២.៥' : '2.0 - 2.5', count: students.filter(s => Number(s.cgpa || 0) >= 2.0 && Number(s.cgpa || 0) < 2.5).length, fill: '#fb923c' },
    { bracket: isKhmer ? '២.៥ - ៣.០' : '2.5 - 3.0', count: students.filter(s => Number(s.cgpa || 0) >= 2.5 && Number(s.cgpa || 0) < 3.0).length, fill: '#facc15' },
    { bracket: isKhmer ? '៣.០ - ៣.៥ (ល្អ)' : '3.0 - 3.5 (Good)', count: students.filter(s => Number(s.cgpa || 0) >= 3.0 && Number(s.cgpa || 0) < 3.5).length, fill: '#60a5fa' },
    { bracket: isKhmer ? '៣.៥ - ៤.០ (ឆ្នើម)' : '3.5 - 4.0 (Honors)', count: students.filter(s => Number(s.cgpa || 0) >= 3.5).length, fill: '#3b82f6' }
  ];

  // Chart Data: Finance Statistics (Monthly in thousands)
  const financeTrendData = [
    { month: isKhmer ? 'តុលា' : 'Oct', target: 240, collected: 235 },
    { month: isKhmer ? 'វិច្ឆិកា' : 'Nov', target: 260, collected: 250 },
    { month: isKhmer ? 'ធ្នូ' : 'Dec', target: 290, collected: 282 },
    { month: isKhmer ? 'មករា' : 'Jan', target: 350, collected: 340 },
    { month: isKhmer ? 'កុម្ភៈ' : 'Feb', target: 380, collected: 365 },
    { month: isKhmer ? 'មីនា' : 'Mar', target: 410, collected: 395 }
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner / Welcome */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 p-6 sm:p-8 text-white shadow-xl">
        <div className="relative z-10 max-w-4xl">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-semibold border border-blue-400/30">
              {t('dashboard.sessionLive', 'Spring Semester 2026 • Academic Session Live')}
            </span>

            {/* Language Switcher Quick Pill inside Banner */}
            <button
              onClick={() => toggleLanguage()}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-semibold border border-white/30 backdrop-blur-md transition-all cursor-pointer"
              title={isKhmer ? 'Switch to English' : 'ប្តូរទៅភាសាខ្មែរ'}
            >
              <Globe className="w-3.5 h-3.5 text-sky-300" />
              <span>{isKhmer ? 'ភាសាខ្មែរ (ចុចប្តូរ EN)' : 'English (Switch to ខ្មែរ)'}</span>
              <span className="text-[10px] bg-blue-600/60 px-1.5 py-0.2 rounded font-mono">
                {isKhmer ? '🇰🇭 KM' : '🇬🇧 EN'}
              </span>
            </button>

            {!backendConnected ? (
              <button
                onClick={() => syncBackend()}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border bg-amber-500/20 text-amber-300 border-amber-400/40 hover:bg-amber-500/30"
              >
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                {t('dashboard.backendDisconnected', 'Backend: Disconnected')}
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold border border-emerald-400/30">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                {t('dashboard.backendConnected', 'FastAPI Backend Online')}
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            {isKhmer
              ? `មជ្ឈមណ្ឌលគ្រប់គ្រងរដ្ឋបាល — ${university?.name || 'BELTEI International University'}`
              : `${university?.name || 'BELTEI International University'} — Administrative Control Hub`}
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-slate-300 leading-relaxed">
            {isKhmer
              ? `ទិដ្ឋភាពទូទៅជាក់ស្តែងនៃនិស្សិត ${totalStudents} នាក់ សាស្ត្រាចារ្យ ${totalTeachers} នាក់ និងមហាវិទ្យាល័យ ${totalFaculties} កាលវិភាគប្រឡង ហិរញ្ញវត្ថុ និងសូចនាករលទ្ធផលសិក្សា។`
              : `Real-time overview of ${totalStudents} enrolled students, ${totalTeachers} faculty members, ${totalFaculties} faculties, examination schedules, and financial reconciliations.`}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              onClick={() => navigate('/students')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-md shadow-blue-600/30 transition-all cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{t('dashboard.registerStudent', 'Register New Student')}</span>
            </button>
            <button
              onClick={() => navigate('/admission')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/20 backdrop-blur-md transition-all cursor-pointer"
            >
              <FileCheck className="w-4 h-4" />
              <span>{t('dashboard.reviewAdmissions', 'Review Admissions')} ({pendingAdmissionsCount})</span>
            </button>
            
            {/* Direct Language Switch Button */}
            <div className="inline-flex items-center rounded-xl bg-slate-950/40 p-1 border border-white/15">
              <button
                onClick={() => setLanguage('km')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  isKhmer
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                🇰🇭 ភាសាខ្មែរ
              </button>
              <button
                onClick={() => setLanguage('en')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  !isKhmer
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                🇬🇧 English
              </button>
            </div>
          </div>
        </div>

        {/* Ambient glow */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 rounded-full bg-blue-500/10 blur-3xl pointer-events-none" />
      </div>

      {/* 4 Core Summary Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title={t('dashboard.totalStudents', 'Total Students')}
          value={totalStudents.toLocaleString()}
          subtitle={`${activeStudents} ${t('dashboard.activeStudentsSub', 'currently enrolled and active')}`}
          change={t('dashboard.studentsChange', '+8.4% vs last term')}
          isPositive={true}
          icon={GraduationCap}
          gradient="from-blue-600 to-sky-400"
          iconBg="bg-blue-50 text-blue-600"
          onClick={() => navigate('/students')}
        />
        <StatCard
          title={t('dashboard.totalTeachers', 'Total Teachers')}
          value={totalTeachers.toLocaleString()}
          subtitle={t('dashboard.teachersSub', 'Tenured professors & PhD fellows')}
          change={t('dashboard.teachersChange', '+4 new faculty')}
          isPositive={true}
          icon={Users}
          gradient="from-indigo-600 to-purple-400"
          iconBg="bg-indigo-50 text-indigo-600"
          onClick={() => navigate('/teachers')}
        />
        <StatCard
          title={t('dashboard.totalCourses', 'Active Courses')}
          value={totalCourses.toLocaleString()}
          subtitle={t('dashboard.coursesSub', 'Across 4 accredited faculties')}
          change={t('dashboard.coursesChange', '12 new electives')}
          isPositive={true}
          icon={BookOpen}
          gradient="from-emerald-600 to-teal-400"
          iconBg="bg-emerald-50 text-emerald-600"
          onClick={() => navigate('/academic')}
        />
        <StatCard
          title={t('dashboard.totalFaculties', 'Academic Faculties')}
          value={totalFaculties.toLocaleString()}
          subtitle={t('dashboard.facultiesSub', 'Science, Eng, Business, Arts')}
          change={t('dashboard.facultiesChange', 'All operational')}
          isPositive={true}
          icon={Building2}
          gradient="from-amber-600 to-orange-400"
          iconBg="bg-amber-50 text-amber-600"
          onClick={() => navigate('/university')}
        />
      </div>

      {/* 3 Core Statistical Panels (Attendance, GPA, Finance) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Attendance Statistics */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 tracking-tight">
                {t('dashboard.attendanceChartTitle', 'Attendance Statistics')}
              </h3>
              <p className="text-xs text-slate-500">
                {t('dashboard.attendanceChartDesc', 'Weekly attendance rates (%)')}
              </p>
            </div>
            <span className="px-2.5 py-1 text-[11px] font-bold bg-emerald-50 text-emerald-700 rounded-lg">
              {isKhmer ? 'មធ្យម៖ ៩៣.២%' : 'Avg: 93.2%'}
            </span>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={attendanceData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis domain={[80, 100]} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Bar dataKey="students" name={t('dashboard.studentsLegend', 'Students %')} fill="#3b82f6" radius={[6, 6, 0, 0]} />
                <Bar dataKey="faculty" name={t('dashboard.facultyLegend', 'Faculty %')} fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* GPA Distribution Statistics */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 tracking-tight">
                {t('dashboard.gpaChartTitle', 'GPA Grade Distribution')}
              </h3>
              <p className="text-xs text-slate-500">
                {t('dashboard.gpaChartDesc', 'Cumulative GPA dispersion')}
              </p>
            </div>
            <span className="px-2.5 py-1 text-[11px] font-bold bg-blue-50 text-blue-700 rounded-lg">
              {isKhmer ? `មធ្យម CGPA: ${meanCgpa}` : `Mean CGPA: ${meanCgpa}`}
            </span>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={gpaData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="bracket" tick={{ fontSize: 9, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
                />
                <Bar dataKey="count" name={t('dashboard.studentsCount', 'Students')} radius={[6, 6, 0, 0]}>
                  {gpaData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Finance Statistics */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 tracking-tight">
                {t('dashboard.financeChartTitle', 'Finance & Revenue')}
              </h3>
              <p className="text-xs text-slate-500">
                {t('dashboard.financeChartDesc', 'Tuition target vs reconciled ($k)')}
              </p>
            </div>
            <span className="px-2.5 py-1 text-[11px] font-bold bg-emerald-50 text-emerald-700 rounded-lg">
              {isKhmer ? `ប្រមូលបាន ${collectionPct}%` : `${collectionPct}% Collected`}
            </span>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={financeTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorTarget" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorCollected" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Area type="monotone" dataKey="target" name={t('dashboard.targetLegend', 'Target ($k)')} stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#colorTarget)" />
                <Area type="monotone" dataKey="collected" name={t('dashboard.collectedLegend', 'Collected ($k)')} stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorCollected)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Audit Activities & Key Pending Approvals */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Audit Activities (2 cols) */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900 tracking-tight">
                {t('dashboard.recentActivities', 'Recent University Audit Trail')}
              </h3>
              <p className="text-xs text-slate-500">
                {t('dashboard.activitiesDesc', 'Live operational events logged across faculties')}
              </p>
            </div>
            <button
              onClick={() => navigate('/users')}
              className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>{t('dashboard.viewAuditTrail', 'View Complete Audit Trail →')}</span>
            </button>
          </div>

          <div className="space-y-3">
            {auditLogs && auditLogs.length > 0 ? (
              auditLogs.slice(0, 4).map((log) => (
                <div
                  key={log.id}
                  className="flex items-start justify-between p-3 rounded-xl bg-slate-50/60 border border-slate-100 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 mt-0.5">
                      <Clock className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-800">{log.action}</span>
                        <span className="text-[11px] font-mono text-slate-400">by {log.user}</span>
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5">{log.details}</p>
                      <span className="text-[10px] text-slate-400 font-mono mt-1 block">{log.target}</span>
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono whitespace-nowrap">{log.timestamp}</span>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400 py-4 text-center">{t('dashboard.noActivities', 'No recent activity records found.')}</p>
            )}
          </div>
        </div>

        {/* Action Priority Callouts (1 col) */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100">
              <AlertCircle className="w-4 h-4 text-amber-500" />
              <h3 className="text-sm font-bold text-slate-900 tracking-tight">
                {isKhmer ? 'កិច្ចការបន្ទាន់ និងកាលបរិច្ឆេទកំណត់' : 'Action Items & Deadlines'}
              </h3>
            </div>

            <div className="space-y-3">
              <div
                onClick={() => navigate('/admission')}
                className="p-3 rounded-xl bg-amber-50/60 border border-amber-200/80 cursor-pointer hover:bg-amber-50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-900">
                    {isKhmer ? 'ពាក្យសុំកំពុងរង់ចាំពិនិត្យ' : 'Admissions Under Review'}
                  </span>
                  <Badge status="Pending" size="sm">{isKhmer ? 'ត្រូវពិនិត្យ' : 'Action Req'}</Badge>
                </div>
                <p className="text-xs text-amber-700 mt-1">
                  {isKhmer
                    ? `និស្សិតសក្តានុពលចំនួន ${pendingAdmissionsCount} នាក់កំពុងរង់ចាំការសម្ភាសន៍ និងការវាយតម្លៃពិន្ទុប្រឡង។`
                    : `${pendingAdmissionsCount} prospective students awaiting committee review & exam evaluation.`}
                </p>
              </div>

              <div
                onClick={() => navigate('/finance')}
                className="p-3 rounded-xl bg-blue-50/60 border border-blue-200/80 cursor-pointer hover:bg-blue-50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-blue-900">
                    {isKhmer ? 'ការទូទាត់ថ្លៃសិក្សា (Bursar)' : 'Bursar Settlement'}
                  </span>
                  <Badge status="Active" size="sm">{isKhmer ? 'ល្អ' : 'Good'}</Badge>
                </div>
                <p className="text-xs text-blue-700 mt-1">
                  {isKhmer
                    ? `ប្រមូលបាន $${totalPaid.toLocaleString()} នៃទំហំវិក្កយបត្រសរុប $${totalRevenue.toLocaleString()}។`
                    : `$${totalPaid.toLocaleString()} collected of $${totalRevenue.toLocaleString()} total invoiced fees.`}
                </p>
              </div>

              <div
                onClick={() => navigate('/examination')}
                className="p-3 rounded-xl bg-indigo-50/60 border border-indigo-200/80 cursor-pointer hover:bg-indigo-50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-indigo-900">
                    {isKhmer ? 'កាលវិភាគប្រឡងពាក់កណ្តាលឆមាស' : 'Spring Midterm Schedule'}
                  </span>
                  <span className="text-[11px] font-bold text-indigo-600">{isKhmer ? 'មេសា ២០២៦' : 'April 2026'}</span>
                </div>
                <p className="text-xs text-indigo-700 mt-1">
                  {isKhmer
                    ? 'ការចាត់តាំងបន្ទប់ និងអនុរក្សប្រឡងត្រូវបានរៀបចំសម្រាប់សាខាទួលស្លែង និងសាខាចោមចៅ។'
                    : 'Invigilator room assignments scheduled across Tuol Sleng & Chaom Chau campuses.'}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
            <span>{isKhmer ? 'ប្រព័ន្ធទាំងអស់ដំណើរការធម្មតា' : 'All systems operational'}</span>
            <span className="font-mono">{isKhmer ? 'សមកាលកម្ម៖ ផ្ទាល់' : 'Live Synced'}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;

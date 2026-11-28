import React, { useState } from 'react';
import {
  BarChart2,
  Award,
  Printer,
  Sparkles,
  Building,
  CheckCircle2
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
import Badge from '../../components/common/Badge';
import Tabs from '../../components/common/Tabs';

export const AcademicResult = () => {
  const { activeChild, universityInfo } = useParentPortal();
  const [activeTab, setActiveTab] = useState('grades'); // 'grades', 'gpa', 'transcript'

  const currentCourses = activeChild?.currentCourses || [];
  const publishedMidterms = currentCourses.filter((c) => typeof c.midtermScore === 'number' && !Number.isNaN(c.midtermScore));
  const midtermAvgDisplay = publishedMidterms.length > 0
    ? `${(publishedMidterms.reduce((sum, c) => sum + c.midtermScore, 0) / publishedMidterms.length).toFixed(1)}%`
    : 'Pending';

  const subTabs = [
    { id: 'grades', label: 'Current Semester Grades', icon: BarChart2 },
    { id: 'gpa', label: 'GPA & CGPA Progression', icon: Award },
    { id: 'transcript', label: 'Official Grade Sheet / Transcript', icon: Printer }
  ];

  const gpaTrendData = (activeChild.academicHistory || []).map((sem) => ({
    name: sem.semester.replace(' Semester', '').replace(' (In Progress)', ''),
    termGpa: sem.termGpa,
    cumGpa: sem.cumulativeGpa
  }));

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Academic Performance & Results: {activeChild.name}
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Institutional examination results, cumulative GPA metrics, and official transcript record.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="teal" className="px-3 py-1.5 text-xs font-semibold">
            Cumulative CGPA: {activeChild.cgpa.toFixed(2)} / 4.00
          </Badge>
          <Badge variant="emerald" className="px-3 py-1.5 text-xs font-semibold">
            {activeChild.academicStatus}
          </Badge>
        </div>
      </div>

      {/* Tabs */}
      <Tabs tabs={subTabs} activeTab={activeTab} onChange={setActiveTab} />

      {/* TAB 1: CURRENT SEMESTER GRADES */}
      {activeTab === 'grades' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
              <span className="text-xs text-slate-400 uppercase font-semibold">Enrolled Term Units</span>
              <h3 className="text-2xl font-extrabold text-white mt-1">
                {currentCourses.reduce((sum, c) => sum + (Number(c.credits) || 0), 0)} Credits
              </h3>
              <p className="text-xs text-slate-400 mt-1">{universityInfo?.term || 'Semester 2 (2025-2026)'}</p>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
              <span className="text-xs text-slate-400 uppercase font-semibold">Published Midterm Avg</span>
              <h3 className="text-2xl font-extrabold text-emerald-400 mt-1">
                {midtermAvgDisplay}
              </h3>
              <p className="text-xs text-slate-400 mt-1">{publishedMidterms.length} of {currentCourses.length} courses published</p>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
              <span className="text-xs text-slate-400 uppercase font-semibold">Academic Standing</span>
              <h3 className="text-2xl font-extrabold text-teal-400 mt-1">{activeChild.academicStatus || 'Good Standing'}</h3>
              <p className="text-xs text-slate-400 mt-1">Cumulative CGPA: {(activeChild.cgpa || 0).toFixed(2)} / 4.00</p>
            </div>
          </div>

          {/* Current Courses Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-white">Continuous Assessment & Midterm Ledger</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/60 text-slate-400 uppercase font-semibold border-b border-slate-800">
                  <tr>
                    <th className="px-4 py-3">Course Code</th>
                    <th className="px-4 py-3">Course Title</th>
                    <th className="px-4 py-3">Faculty Instructor</th>
                    <th className="px-4 py-3 text-center">Units</th>
                    <th className="px-4 py-3 text-center">Midterm Mark</th>
                    <th className="px-4 py-3 text-center">Projected Grade</th>
                    <th className="px-4 py-3 text-center">Attendance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {activeChild.currentCourses.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="px-4 py-3 font-mono font-bold text-teal-400">{c.code}</td>
                      <td className="px-4 py-3 font-medium text-white">{c.name}</td>
                      <td className="px-4 py-3 text-slate-400">{c.instructor}</td>
                      <td className="px-4 py-3 text-center font-semibold">{c.credits}</td>
                      <td className="px-4 py-3 text-center font-bold text-emerald-400 text-sm">
                        {typeof c.midtermScore === 'number' ? `${c.midtermScore}%` : '—'}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-teal-950 text-teal-300 border border-teal-800">
                          {c.publishedGrade || 'Pending Publish'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center font-medium text-emerald-400">
                        {c.attendanceRate}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: GPA & CGPA PROGRESSION */}
      {activeTab === 'gpa' && (
        <div className="space-y-6">
          {/* Chart */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-teal-400" />
                  <span>Cumulative GPA & Term Progression</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Visual representation of academic grade point averages across completed terms.
                </p>
              </div>
              <span className="text-xs text-teal-400 bg-teal-950 px-3 py-1 rounded-full font-bold border border-teal-800">
                CGPA: {activeChild.cgpa.toFixed(2)}
              </span>
            </div>

            <div className="h-72 w-full pt-4">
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
          </div>

          {/* Historical Semesters Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-white">Historical Term Grade Breakdown</h3>
            <div className="space-y-4">
              {activeChild.academicHistory.map((sem, sIdx) => (
                <div key={sIdx} className="p-4 bg-slate-950/60 border border-slate-800 rounded-2xl">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-800">
                    <span className="font-bold text-white text-sm">{sem.semester}</span>
                    <div className="flex items-center gap-3 text-xs">
                      <span className="text-slate-400">Credits: <strong className="text-slate-200">{sem.credits}</strong></span>
                      <span className="text-teal-400 font-bold">Term GPA: {sem.termGpa.toFixed(2)}</span>
                      <Badge variant="emerald">{sem.status}</Badge>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mt-3 text-xs">
                    {sem.courses.map((c, cIdx) => (
                      <div key={cIdx} className="p-2 bg-slate-900 rounded-lg border border-slate-800">
                        <span className="font-mono text-teal-400 font-semibold block">{c.code}</span>
                        <span className="font-bold text-white text-sm block mt-0.5">{c.grade}</span>
                        <span className="text-[10px] text-slate-500">{c.credits} Credits</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: OFFICIAL TRANSCRIPT VIEWER */}
      {activeTab === 'transcript' && (
        <div className="space-y-6">
          <div className="flex justify-end no-print">
            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-xs font-bold inline-flex items-center gap-2 shadow-sm transition-colors"
            >
              <Printer className="w-4 h-4" />
              <span>Print Official Grade Sheet</span>
            </button>
          </div>

          {/* Printable Document Box */}
          <div className="bg-white text-slate-900 rounded-3xl p-8 sm:p-12 shadow-2xl border border-slate-200 max-w-4xl mx-auto font-sans relative">
            {/* Watermark */}
            <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none select-none">
              <Building className="w-96 h-96 text-slate-900" />
            </div>

            {/* University Letterhead */}
            <div className="text-center pb-6 border-b-2 border-slate-900">
              <div className="w-12 h-12 rounded-xl bg-slate-900 text-white flex items-center justify-center mx-auto mb-2">
                <Building className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-bold uppercase tracking-wider text-slate-900">
                {universityInfo?.name || 'BELTEI International University'}
              </h2>
              <p className="text-xs uppercase font-bold text-slate-600 tracking-widest mt-0.5">
                Office of the University Registrar • Parent Academic Record Release
              </p>
              <div className="mt-3 inline-block bg-slate-100 text-slate-800 text-xs font-bold uppercase px-4 py-1 rounded tracking-wider">
                Official Student Academic Achievement Ledger
              </div>
            </div>

            {/* Student Metadata Card */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-5 border-b border-slate-200 text-xs">
              <div>
                <span className="text-slate-400 block font-semibold uppercase text-[10px]">Student Full Name</span>
                <span className="font-bold text-slate-900">{activeChild.name}</span>
              </div>
              <div>
                <span className="text-slate-400 block font-semibold uppercase text-[10px]">Student ID / Matric</span>
                <span className="font-mono font-bold text-slate-900">{activeChild.studentId}</span>
              </div>
              <div>
                <span className="text-slate-400 block font-semibold uppercase text-[10px]">Degree / Major</span>
                <span className="font-bold text-slate-900">{activeChild.program.split('(')[0]}</span>
              </div>
              <div>
                <span className="text-slate-400 block font-semibold uppercase text-[10px]">Cumulative GPA</span>
                <span className="font-bold text-teal-700 text-sm">{activeChild.cgpa.toFixed(2)} / 4.00</span>
              </div>
            </div>

            {/* Terms List */}
            <div className="py-6 space-y-5 text-xs">
              {activeChild.academicHistory.map((sem, sIdx) => (
                <div key={sIdx} className="border border-slate-200 rounded-lg overflow-hidden">
                  <div className="bg-slate-100 px-4 py-2 flex justify-between items-center font-bold text-slate-800">
                    <span>{sem.semester}</span>
                    <span className="text-slate-600 font-medium">Term GPA: {sem.termGpa.toFixed(2)} | Credits: {sem.credits}</span>
                  </div>
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-2">Code</th>
                        <th className="px-4 py-2">Course Name</th>
                        <th className="px-4 py-2 text-center">Credits</th>
                        <th className="px-4 py-2 text-center">Grade</th>
                        <th className="px-4 py-2 text-center">Points</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {sem.courses.map((c, cIdx) => (
                        <tr key={cIdx}>
                          <td className="px-4 py-1.5 font-mono font-semibold text-slate-700">{c.code}</td>
                          <td className="px-4 py-1.5 text-slate-800">{c.name}</td>
                          <td className="px-4 py-1.5 text-center">{c.credits}</td>
                          <td className="px-4 py-1.5 text-center font-bold text-slate-900">{c.grade}</td>
                          <td className="px-4 py-1.5 text-center font-mono">{c.points.toFixed(1)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>

            {/* Footer / Verification */}
            <div className="pt-6 border-t-2 border-slate-900 flex justify-between items-end text-xs text-slate-600">
              <div>
                <p className="font-mono text-[10px] text-slate-400">Electronic Verification Hash:</p>
                <p className="font-mono text-[10px] font-semibold text-slate-700">BIU-PAR-{activeChild.studentId || 'VERIFIED'}-OFFICIAL</p>
                <span className="inline-flex items-center gap-1 text-emerald-700 font-bold mt-1 text-[11px]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Authenticated by Office of the Registrar
                </span>
              </div>
              <div className="text-center">
                <div className="w-40 border-b border-slate-800 pb-1 mb-1 italic font-serif text-sm font-semibold text-slate-800">
                  Mr. Sovannarith Keo
                </div>
                <span className="text-[10px] uppercase font-bold text-slate-600 block">Chief Academic Registrar</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AcademicResult;

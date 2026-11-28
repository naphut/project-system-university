import React, { useState } from 'react';
import {
  CheckSquare,
  CheckCircle2,
  Calendar,
  Clock,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { useParentPortal } from '../../context/ParentPortalContext';
import Badge from '../../components/common/Badge';
import Tabs from '../../components/common/Tabs';

export const ParentAttendance = () => {
  const { activeChild } = useParentPortal();
  const [activeTab, setActiveTab] = useState('summary'); // 'summary', 'course', 'daily'

  const subTabs = [
    { id: 'summary', label: `Attendance % Overview (${activeChild.attendanceRate}%)`, icon: CheckSquare },
    { id: 'course', label: `Course-by-Course Audit (${activeChild.currentCourses.length} Courses)`, icon: ShieldCheck },
    { id: 'daily', label: `Daily Sign-In Logs (${activeChild.attendanceLogs.length} Records)`, icon: Calendar }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Attendance Monitoring: {activeChild.name}
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Institutional attendance tracking and final examination eligibility status.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="emerald" className="px-3 py-1.5 text-xs font-semibold">
            <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
            Exam Eligible (≥ 80% Requirement)
          </Badge>
        </div>
      </div>

      {/* Tabs */}
      <Tabs tabs={subTabs} activeTab={activeTab} onChange={setActiveTab} />

      {/* TAB 1: ATTENDANCE SUMMARY & PERCENTAGE GAUGE */}
      {activeTab === 'summary' && (
        <div className="space-y-6">
          {/* Top Gauge Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between">
              <div>
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Overall Compliance Rate
                </span>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-4xl font-extrabold text-emerald-400">{activeChild.attendanceRate}%</span>
                  <span className="text-xs text-slate-400">Total Enrolled Hours</span>
                </div>
                <p className="text-xs text-slate-400 mt-2">
                  Maintains full exam eligibility across all registered course sections.
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800">
                <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-teal-500 to-emerald-400 rounded-full"
                    style={{ width: `${activeChild.attendanceRate}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between">
              <div>
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Mandatory University Rule
                </span>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-4xl font-extrabold text-teal-400">80.0%</span>
                  <span className="text-xs text-slate-400">Minimum Cutoff</span>
                </div>
                <p className="text-xs text-slate-400 mt-2">
                  Students falling below 80% are automatically barred from sitting final examinations.
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                <span className="text-slate-400">Safety Buffer:</span>
                <span className="font-bold text-emerald-400">
                  +{(activeChild.attendanceRate - 80).toFixed(1)}% above cutoff
                </span>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between">
              <div>
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Unexcused Absences
                </span>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-4xl font-extrabold text-white">0</span>
                  <span className="text-xs text-slate-400">Missed Sessions</span>
                </div>
                <p className="text-xs text-slate-400 mt-2">
                  Exemplary record. Zero unexcused absences logged for Fall 2025.
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                <span className="text-slate-400">Status:</span>
                <span className="font-bold text-emerald-400">Zero Academic Penalties</span>
              </div>
            </div>
          </div>

          {/* Institutional Policy Notice */}
          <div className="p-4 bg-teal-950/30 border border-teal-800/60 rounded-2xl flex items-start gap-3 text-xs text-slate-300">
            <AlertCircle className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-white text-sm">Official University Attendance Policy</h4>
              <p className="mt-1 leading-relaxed">
                Roll call is performed digitally at the beginning of each scheduled lecture and laboratory period. If a student must be absent for medical or compassionate reasons, guardians can transmit an excused leave petition through this portal accompanied by certified clinical documentation.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: COURSE-BY-COURSE AUDIT */}
      {activeTab === 'course' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <h3 className="text-base font-bold text-white">Course Roll Call Breakdown</h3>
          <div className="divide-y divide-slate-800">
            {activeChild.currentCourses.map((c) => (
              <div key={c.id} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-teal-400">{c.code}</span>
                    <Badge variant="teal">{c.credits} Credits</Badge>
                  </div>
                  <h4 className="text-sm font-bold text-white mt-1">{c.name}</h4>
                  <p className="text-xs text-slate-400 mt-0.5">Instructor: {c.instructor} • Room: {c.room}</p>
                </div>

                <div className="flex items-center gap-6 sm:self-center">
                  <div className="text-left sm:text-right">
                    <span className="text-xs font-bold text-emerald-400">{c.attendanceRate}% Logged</span>
                    <span className="text-[10px] text-slate-500 block">Required: ≥ 80%</span>
                  </div>

                  <div className="w-32 h-2.5 bg-slate-800 rounded-full overflow-hidden hidden sm:block">
                    <div
                      className="h-full bg-emerald-500 rounded-full"
                      style={{ width: `${c.attendanceRate}%` }}
                    />
                  </div>

                  <Badge variant="emerald">Compliant</Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: DAILY SIGN-IN LOGS */}
      {activeTab === 'daily' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white">Classroom Daily Sign-In Audit</h3>
            <span className="text-xs text-slate-400">Showing recent session check-ins</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/60 text-slate-400 uppercase font-semibold border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Course & Subject</th>
                  <th className="px-4 py-3">Time Slot</th>
                  <th className="px-4 py-3">Lecture Discussion Topic</th>
                  <th className="px-4 py-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {activeChild.attendanceLogs.map((log, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-4 py-3 font-mono font-medium text-slate-400">{log.date}</td>
                    <td className="px-4 py-3 font-bold text-white">{log.course}</td>
                    <td className="px-4 py-3 text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-500" />
                      {log.time}
                    </td>
                    <td className="px-4 py-3 text-slate-300">{log.topic}</td>
                    <td className="px-4 py-3 text-center">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                        {log.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default ParentAttendance;

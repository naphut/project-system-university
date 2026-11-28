import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  CheckCircle2,
  Calendar,
  BarChart2,
  Mail,
  ShieldCheck,
  Check,
  Building,
  DollarSign
} from 'lucide-react';
import { useParentPortal } from '../../context/ParentPortalContext';
import { useParentAuth } from '../../context/ParentAuthContext';
import Badge from '../../components/common/Badge';

export const MyChildren = () => {
  const { parent } = useParentAuth();
  const { childrenList, activeChildId, switchActiveChild } = useParentPortal();
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Family Children Management</h1>
          <p className="text-slate-400 text-sm mt-1">
            Institutional guardian authority for all enrolled students linked to {parent?.name || 'your guardian account'}.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="teal" className="px-3 py-1.5 text-xs font-semibold">
            <ShieldCheck className="w-3.5 h-3.5 mr-1" />
            {childrenList.length} Verified University {childrenList.length === 1 ? 'Student' : 'Students'}
          </Badge>
        </div>
      </div>

      {/* Children Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {childrenList.map((child) => {
          const isActive = child.id === activeChildId;
          return (
            <div
              key={child.id}
              className={`bg-slate-900 border rounded-3xl p-6 sm:p-7 shadow-xl flex flex-col justify-between transition-all ${
                isActive
                  ? 'border-teal-500/80 ring-2 ring-teal-500/20 bg-gradient-to-b from-slate-900 to-teal-950/20'
                  : 'border-slate-800 hover:border-slate-700'
              }`}
            >
              <div>
                {/* Card Top */}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="relative">
                      <img
                        src={child.avatar}
                        alt={child.name}
                        className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover ring-2 ring-slate-700 shadow-md"
                      />
                      {isActive && (
                        <span className="absolute -bottom-1 -right-1 w-5 h-5 bg-teal-500 text-white rounded-full flex items-center justify-center border-2 border-slate-900 shadow">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </span>
                      )}
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-xl font-bold text-white">{child.name}</h2>
                        <Badge variant={isActive ? 'teal' : 'default'}>{child.yearLevel}</Badge>
                      </div>
                      <p className="text-xs text-slate-400 mt-1 font-mono">
                        Matriculation ID: <strong className="text-slate-200">{child.studentId}</strong>
                      </p>
                      <p className="text-xs text-teal-400 font-medium mt-0.5">
                        {child.program}
                      </p>
                    </div>
                  </div>

                  {isActive ? (
                    <span className="text-[10px] font-bold text-teal-300 bg-teal-950 px-2.5 py-1 rounded-full border border-teal-800 shrink-0">
                      Active Child View
                    </span>
                  ) : (
                    <button
                      onClick={() => switchActiveChild(child.id)}
                      className="text-xs font-bold text-white bg-slate-800 hover:bg-teal-600 px-3 py-1.5 rounded-xl border border-slate-700 transition-colors shadow-sm shrink-0"
                    >
                      Select Child
                    </button>
                  )}
                </div>

                {/* Academic Metrics Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 p-4 bg-slate-950/60 border border-slate-800/80 rounded-2xl">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-semibold block">Cumulative CGPA</span>
                    <span className="text-lg font-extrabold text-white mt-0.5 block">{child.cgpa.toFixed(2)}</span>
                    <span className="text-[9px] text-teal-400">Scale: 4.00</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-semibold block">Attendance Rate</span>
                    <span className="text-lg font-extrabold text-emerald-400 mt-0.5 block">{child.attendanceRate}%</span>
                    <span className="text-[9px] text-emerald-400">Compliant</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-semibold block">Credits Earned</span>
                    <span className="text-lg font-extrabold text-white mt-0.5 block">{child.creditsEarned}</span>
                    <span className="text-[9px] text-slate-400">of {child.totalRequiredCredits} req</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-semibold block">Tuition Status</span>
                    <span className={`text-lg font-extrabold mt-0.5 block ${(child.tuitionBalance || 0) <= 0 ? 'text-emerald-400' : 'text-amber-400'}`}>
                      ${(child.tuitionBalance || 0).toFixed(2)}
                    </span>
                    <span className={`text-[9px] ${(child.tuitionBalance || 0) <= 0 ? 'text-emerald-400' : 'text-amber-400'}`}>
                      {(child.tuitionBalance || 0) <= 0 ? 'Cleared & Settled' : 'Balance Pending'}
                    </span>
                  </div>
                </div>

                {/* Details list */}
                <div className="mt-5 space-y-2 text-xs text-slate-400">
                  <div className="flex items-center justify-between py-1 border-b border-slate-800/60">
                    <span className="flex items-center gap-1.5">
                      <Building className="w-3.5 h-3.5 text-slate-500" />
                      Academic Faculty:
                    </span>
                    <span className="font-semibold text-slate-200">{child.faculty || '—'}</span>
                  </div>
                  <div className="flex items-center justify-between py-1 border-b border-slate-800/60">
                    <span className="flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-slate-500" />
                      Faculty Advisor:
                    </span>
                    <span className="font-semibold text-teal-400">{child.academicAdvisor?.name || 'Department Advisor'}</span>
                  </div>
                  <div className="flex items-center justify-between py-1 border-b border-slate-800/60">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-slate-500" />
                      Academic Standing:
                    </span>
                    <span className="font-semibold text-emerald-400">{child.academicStatus}</span>
                  </div>
                  <div className="flex items-center justify-between py-1">
                    <span className="flex items-center gap-1.5">
                      <Building className="w-3.5 h-3.5 text-slate-500" />
                      Campus Residence:
                    </span>
                    <span className="font-semibold text-slate-200">
                      {child.dormitory?.residence || 'Phnom Penh Residence'}{child.dormitory?.room ? `, ${child.dormitory.room}` : ''}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-6 pt-4 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button
                  onClick={() => {
                    switchActiveChild(child.id);
                    navigate('/schedule');
                  }}
                  className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Calendar className="w-3.5 h-3.5 text-teal-400" />
                  <span>Timetable</span>
                </button>
                <button
                  onClick={() => {
                    switchActiveChild(child.id);
                    navigate('/academic-result');
                  }}
                  className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <BarChart2 className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Grades</span>
                </button>
                <button
                  onClick={() => {
                    switchActiveChild(child.id);
                    navigate('/finance');
                  }}
                  className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Bursar</span>
                </button>
                <button
                  onClick={() => {
                    switchActiveChild(child.id);
                    navigate('/student-profile');
                  }}
                  className="px-3 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-sm"
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>Full Profile</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MyChildren;

import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  MapPin,
  User
} from 'lucide-react';
import { useParentPortal } from '../../context/ParentPortalContext';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import Tabs from '../../components/common/Tabs';

export const ParentCourses = () => {
  const { activeChild } = useParentPortal();
  const [activeTab, setActiveTab] = useState('current'); // 'current', 'completed'
  const [selectedCourseModal, setSelectedCourseModal] = useState(null);

  const subTabs = [
    { id: 'current', label: `Current Courses (${activeChild.currentCourses.length})`, icon: BookOpen },
    { id: 'completed', label: `Completed Courses Archive (${activeChild.academicHistory.length} Terms)`, icon: CheckCircle2 }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Academic Courses & Syllabi: {activeChild.name}
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Review active curriculum, classroom locations, instructor contacts, and historical passed courses.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="teal" className="px-3 py-1.5 text-xs font-semibold">
            {activeChild.program}
          </Badge>
        </div>
      </div>

      {/* Tabs */}
      <Tabs tabs={subTabs} activeTab={activeTab} onChange={setActiveTab} />

      {/* CURRENT SEMESTER COURSES */}
      {activeTab === 'current' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {activeChild.currentCourses.map((c) => (
              <div
                key={c.id}
                className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between hover:border-teal-500/60 transition-all"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-bold text-teal-400">{c.code}</span>
                      <Badge variant="teal">{c.credits} Credits</Badge>
                    </div>
                    <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                      Midterm: {c.midtermScore}%
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-white leading-snug">{c.name}</h3>

                  <div className="mt-4 space-y-2 text-xs text-slate-400">
                    <div className="flex items-center gap-2">
                      <User className="w-3.5 h-3.5 text-teal-400" />
                      <span>Instructor: <strong className="text-slate-200">{c.instructor}</strong></span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-slate-500" />
                      <span>Schedule: {c.schedule}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-slate-500" />
                      <span>Classroom: {c.room}</span>
                    </div>
                  </div>

                  {/* Attendance & Performance bar */}
                  <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                    <span className="text-slate-400">Attendance Compliance:</span>
                    <span className="font-bold text-emerald-400 font-mono">{c.attendanceRate}% Logged</span>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-800/80 flex items-center justify-between">
                  <span className="text-[11px] text-slate-500">Status: Enrolled (Fall 2025)</span>
                  <button
                    onClick={() => setSelectedCourseModal(c)}
                    className="px-3.5 py-1.5 bg-slate-800 hover:bg-teal-600 text-white rounded-xl text-xs font-semibold transition-colors shadow-sm"
                  >
                    View Syllabus
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* COMPLETED TERMS ARCHIVE */}
      {activeTab === 'completed' && (
        <div className="space-y-6">
          {activeChild.academicHistory.map((sem, sIdx) => (
            <div
              key={sIdx}
              className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
                <div>
                  <h3 className="text-base font-bold text-white">{sem.semester}</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Term Credits Earned: <strong className="text-slate-200">{sem.credits} Units</strong>
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-teal-400 bg-teal-950 px-3 py-1 rounded-full font-bold border border-teal-800">
                    Term GPA: {sem.termGpa.toFixed(2)}
                  </span>
                  <Badge variant="emerald">{sem.status}</Badge>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950/60 text-slate-400 uppercase font-semibold border-b border-slate-800">
                    <tr>
                      <th className="px-4 py-2.5">Course Code</th>
                      <th className="px-4 py-2.5">Course Title</th>
                      <th className="px-4 py-2.5 text-center">Credits</th>
                      <th className="px-4 py-2.5 text-center">Earned Grade</th>
                      <th className="px-4 py-2.5 text-center">Quality Points</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-slate-300">
                    {sem.courses.map((crs, cIdx) => (
                      <tr key={cIdx} className="hover:bg-slate-800/40 transition-colors">
                        <td className="px-4 py-2.5 font-mono font-bold text-teal-400">{crs.code}</td>
                        <td className="px-4 py-2.5 font-medium text-white">{crs.name}</td>
                        <td className="px-4 py-2.5 text-center">{crs.credits}</td>
                        <td className="px-4 py-2.5 text-center font-bold text-emerald-400">{crs.grade}</td>
                        <td className="px-4 py-2.5 text-center font-mono font-bold text-slate-200">
                          {crs.points.toFixed(1)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Course Details / Syllabus Modal */}
      {selectedCourseModal && (
        <Modal
          isOpen={Boolean(selectedCourseModal)}
          onClose={() => setSelectedCourseModal(null)}
          title={`Syllabus: ${selectedCourseModal.code}`}
          subtitle={selectedCourseModal.name}
          maxWidth="max-w-lg"
        >
          <div className="space-y-4 text-xs">
            <div className="p-4 bg-slate-950/60 border border-slate-800 rounded-2xl space-y-2">
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">Course Syllabus & Description</span>
              <p className="text-slate-300 leading-relaxed">{selectedCourseModal.syllabus}</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-slate-950/60 border border-slate-800 rounded-xl">
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Instructor</span>
                <span className="text-slate-200 font-bold mt-0.5 block">{selectedCourseModal.instructor}</span>
              </div>
              <div className="p-3 bg-slate-950/60 border border-slate-800 rounded-xl">
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Credits</span>
                <span className="text-slate-200 font-bold mt-0.5 block">{selectedCourseModal.credits} Credit Hours</span>
              </div>
              <div className="p-3 bg-slate-950/60 border border-slate-800 rounded-xl">
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Meeting Schedule</span>
                <span className="text-slate-200 font-bold mt-0.5 block">{selectedCourseModal.schedule}</span>
              </div>
              <div className="p-3 bg-slate-950/60 border border-slate-800 rounded-xl">
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Classroom Hall</span>
                <span className="text-slate-200 font-bold mt-0.5 block">{selectedCourseModal.room}</span>
              </div>
            </div>

            <div className="pt-3 flex justify-end">
              <button
                onClick={() => setSelectedCourseModal(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold"
              >
                Close Syllabus
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default ParentCourses;

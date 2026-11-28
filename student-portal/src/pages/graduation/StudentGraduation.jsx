import React, { useState } from 'react';
import {
  GraduationCap,
  CheckCircle2,
  Printer,
  Scroll,
  Clock
} from 'lucide-react';
import { useStudentAuth } from '../../context/StudentAuthContext';
import { useStudentPortal } from '../../context/StudentPortalContext';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common/Badge';

export const StudentGraduation = () => {
  const { student } = useStudentAuth();
  const { graduation, applyForGraduation } = useStudentPortal();

  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [diplomaName, setDiplomaName] = useState(student.name);
  const [attendingCeremony, setAttendingCeremony] = useState(true);
  const [isCertificatePreviewOpen, setIsCertificatePreviewOpen] = useState(false);

  const handleApplySubmit = (e) => {
    e.preventDefault();
    applyForGraduation();
    setIsApplyModalOpen(false);
  };

  const handlePrintCertificate = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Graduation & Degree Clearance Audit
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Monitor curriculum completion benchmarks, apply for senior graduation, and preview your degree diploma
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setIsCertificatePreviewOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-colors shadow-2xs"
          >
            <Scroll className="w-4 h-4 text-indigo-600" />
            <span>Preview Degree Diploma</span>
          </button>

          <button
            disabled={graduation.applicationSubmitted}
            onClick={() => setIsApplyModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed rounded-xl shadow-sm transition-all"
          >
            <GraduationCap className="w-4 h-4" />
            <span>{graduation.applicationSubmitted ? 'Petition Submitted' : 'Apply for Graduation'}</span>
          </button>
        </div>
      </div>

      {/* Degree Overview Card */}
      <div className="bg-gradient-to-tr from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 shadow-xl border border-indigo-900/40 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-300">
              Conferring Degree Candidate
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white mt-1">
              {graduation.degreeName}
            </h2>
            <p className="text-xs text-slate-300 mt-1">
              {graduation.faculty} • Expected Term: <span className="text-indigo-200 font-bold">{graduation.expectedTerm}</span>
            </p>
          </div>

          <div className="p-3 bg-white/10 rounded-2xl border border-white/20 text-center text-xs">
            <p className="text-indigo-200 text-[10px] uppercase font-bold">Projected Honors</p>
            <p className="text-sm font-extrabold text-white mt-0.5">Summa Cum Laude</p>
            <p className="text-[10px] text-slate-400">CGPA ≥ 3.90 required</p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-6 pt-4 border-t border-white/10 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-300 font-medium">Curriculum Credit Progress</span>
            <span className="text-indigo-300 font-bold">
              {student.academicProgress.creditsEarned} / {student.academicProgress.totalRequiredCredits} Credits ({student.academicProgress.completionPercentage}%)
            </span>
          </div>
          <div className="w-full h-3 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-500 rounded-full transition-all duration-500"
              style={{ width: `${student.academicProgress.completionPercentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* 4-Pillar Clearance Matrix */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 bg-slate-50/50">
          <h3 className="text-xs font-bold text-slate-900">
            Institutional 4-Pillar Degree Clearance Audit
          </h3>
          <p className="text-[11px] text-slate-500">
            All pillars must be cleared before graduation conferring and gown issuance
          </p>
        </div>

        <div className="divide-y divide-slate-100">
          {graduation.clearanceChecks.map((chk, idx) => (
            <div
              key={idx}
              className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50 transition-colors"
            >
              <div className="flex items-start gap-3.5">
                <div
                  className={`p-2 rounded-xl mt-0.5 ${
                    chk.passed ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                  }`}
                >
                  {chk.passed ? <CheckCircle2 className="w-5 h-5" /> : <Clock className="w-5 h-5" />}
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">{chk.name}</h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Requirement: <span className="font-semibold text-slate-700">{chk.required}</span>
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Current Standing: {chk.current}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Badge color={chk.passed ? 'emerald' : 'amber'}>
                  {chk.status}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Apply For Graduation Modal */}
      <Modal
        isOpen={isApplyModalOpen}
        onClose={() => setIsApplyModalOpen(false)}
        title="Apply for Senior Graduation"
        subtitle="Submit your degree candidate application to the Office of the Registrar"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleApplySubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Full Legal Name as Printed on Diploma
            </label>
            <input
              type="text"
              required
              value={diplomaName}
              onChange={(e) => setDiplomaName(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
            <p className="font-semibold text-slate-800">Conferring Degree:</p>
            <p className="text-indigo-900 font-bold">{graduation.degreeName}</p>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="attendingCeremony"
              checked={attendingCeremony}
              onChange={(e) => setAttendingCeremony(e.target.checked)}
              className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
            />
            <label htmlFor="attendingCeremony" className="font-semibold text-slate-700 cursor-pointer">
              I intend to participate in person in the Commencement Ceremony
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsApplyModalOpen(false)}
              className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm"
            >
              Submit Graduation Petition
            </button>
          </div>
        </form>
      </Modal>

      {/* Ceremonial Degree Diploma Preview Modal */}
      {isCertificatePreviewOpen && (
        <Modal
          isOpen={isCertificatePreviewOpen}
          onClose={() => setIsCertificatePreviewOpen(false)}
          title="Degree Diploma Preview"
          subtitle="Official ceremonial parchment formatting"
          maxWidth="max-w-3xl"
        >
          <div className="p-8 bg-amber-50/40 border-4 border-amber-300/80 rounded-2xl text-center space-y-6 print-container text-slate-900 shadow-inner">
            <div className="space-y-1">
              <h3 className="font-serif text-2xl font-extrabold tracking-widest uppercase text-slate-900">
                Cambridge University of Technology
              </h3>
              <p className="font-serif italic text-xs text-slate-600">
                Upon the recommendation of the Faculty Senate, hereby confers upon
              </p>
            </div>

            <div className="py-2">
              <h2 className="font-serif text-3xl font-extrabold text-indigo-950 underline decoration-amber-400">
                {diplomaName}
              </h2>
              <p className="text-xs text-slate-500 mt-1 font-mono">Matriculation: {student.studentId}</p>
            </div>

            <div className="space-y-1">
              <p className="text-xs text-slate-600">the degree of</p>
              <h3 className="font-serif text-xl font-bold text-slate-900">
                Bachelor of Science in Software Engineering
              </h3>
              <p className="text-xs font-bold text-amber-800 tracking-wider">
                WITH HIGHEST HONORS • SUMMA CUM LAUDE
              </p>
            </div>

            <p className="text-[11px] text-slate-500 max-w-lg mx-auto leading-relaxed italic">
              With all the rights, privileges, and honors thereunto appertaining. Given under the seal of the University this June 2027.
            </p>

            <div className="pt-8 border-t border-amber-200 flex items-center justify-around text-xs">
              <div className="text-center">
                <p className="font-serif italic text-sm">Office of the Chancellor</p>
                <p className="text-[10px] text-slate-500 mt-0.5">President & Chancellor</p>
              </div>
              <div className="w-16 h-16 rounded-full border-2 border-amber-400 flex items-center justify-center text-[9px] font-bold text-amber-800 uppercase tracking-widest">
                Official Seal
              </div>
              <div className="text-center">
                <p className="font-serif italic text-sm">Dean of Computer Science</p>
                <p className="text-[10px] text-slate-500 mt-0.5">Academic Dean</p>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t border-amber-200 no-print">
              <button
                onClick={() => setIsCertificatePreviewOpen(false)}
                className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Close
              </button>
              <button
                onClick={handlePrintCertificate}
                className="flex items-center gap-1.5 px-4 py-2 font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm"
              >
                <Printer className="w-4 h-4" />
                <span>Print Certificate</span>
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default StudentGraduation;

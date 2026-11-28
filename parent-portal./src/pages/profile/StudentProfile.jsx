import React, { useState } from 'react';
import {
  User,
  GraduationCap,
  Building,
  Mail,
  MapPin,
  HeartHandshake,
  Send,
  Clock
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useParentPortal } from '../../context/ParentPortalContext';
import { useParentAuth } from '../../context/ParentAuthContext';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';

export const StudentProfile = () => {
  const { activeChild, sendAdvisorMessage } = useParentPortal();
  const { parent } = useParentAuth();

  const [isAdvisorModalOpen, setIsAdvisorModalOpen] = useState(false);
  const [advisorSubject, setAdvisorSubject] = useState('');
  const [advisorNote, setAdvisorNote] = useState('');

  const [isUpdateContactModalOpen, setIsUpdateContactModalOpen] = useState(false);
  const [updatedPhone, setUpdatedPhone] = useState(parent?.phone || '');
  const [updatedAddress, setUpdatedAddress] = useState(parent?.address || '');

  const handleAdvisorSubmit = (e) => {
    e.preventDefault();
    if (!advisorSubject || !advisorNote) {
      toast.error('Please complete the subject and message');
      return;
    }
    sendAdvisorMessage(activeChild.academicAdvisor.email, advisorSubject, advisorNote);
    setIsAdvisorModalOpen(false);
    setAdvisorSubject('');
    setAdvisorNote('');
  };

  const handleUpdateContactSubmit = (e) => {
    e.preventDefault();
    toast.success('Guardian contact modification submitted to University Registrar for verification.');
    setIsUpdateContactModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Student Institutional Record: {activeChild.name}
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Official student dossier and verified parent/guardian liaison records.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsAdvisorModalOpen(true)}
            className="px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-xs font-bold transition-colors shadow-sm inline-flex items-center gap-2"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Consult Academic Advisor</span>
          </button>
        </div>
      </div>

      {/* Main Profile Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: ID Snapshot */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
          <div className="text-center">
            <div className="relative inline-block">
              <img
                src={activeChild.avatar}
                alt={activeChild.name}
                className="w-28 h-28 rounded-3xl object-cover ring-4 ring-teal-500/30 mx-auto shadow-xl"
              />
              <span className="absolute bottom-1 right-1 w-5 h-5 bg-emerald-500 rounded-full border-2 border-slate-900" />
            </div>

            <h2 className="text-lg font-bold text-white mt-3">{activeChild.name}</h2>
            <p className="text-xs text-teal-400 font-mono mt-0.5">Matriculation ID: {activeChild.studentId}</p>
            <div className="mt-2 flex items-center justify-center gap-2">
              <Badge variant="teal">{activeChild.yearLevel}</Badge>
              <Badge variant="emerald">Good Standing</Badge>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 space-y-3 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">Date of Birth:</span>
              <span className="font-semibold text-slate-200">{activeChild.dob}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Gender:</span>
              <span className="font-semibold text-slate-200">{activeChild.gender}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Admission Date:</span>
              <span className="font-semibold text-slate-200">{activeChild.admissionDate}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Anticipated Degree:</span>
              <span className="font-semibold text-slate-200">{activeChild.expectedGraduation}</span>
            </div>
          </div>

          {/* Residence card */}
          <div className="p-4 bg-slate-950/60 border border-slate-800 rounded-2xl space-y-2 text-xs">
            <h4 className="font-bold text-white flex items-center gap-1.5">
              <Building className="w-4 h-4 text-teal-400" />
              <span>Campus Residence</span>
            </h4>
            <p className="text-slate-300 font-medium">{activeChild.dormitory.residence}</p>
            <p className="text-slate-400">{activeChild.dormitory.room}</p>
            <p className="text-slate-500 font-mono text-[11px]">Room Hotline: {activeChild.dormitory.phone}</p>
          </div>
        </div>

        {/* Right Column (2 cols): Academic Program & Advisor */}
        <div className="lg:col-span-2 space-y-6">
          {/* Academic Dossier */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xl space-y-5">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-teal-400" />
              <span>Academic Curriculum & Degree Status</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 bg-slate-950/60 border border-slate-800 rounded-xl">
                <span className="text-slate-400 uppercase font-semibold text-[10px] block">Academic Faculty</span>
                <span className="text-sm font-bold text-white mt-1 block">{activeChild.faculty}</span>
              </div>
              <div className="p-3.5 bg-slate-950/60 border border-slate-800 rounded-xl">
                <span className="text-slate-400 uppercase font-semibold text-[10px] block">Academic Department</span>
                <span className="text-sm font-bold text-white mt-1 block">{activeChild.department}</span>
              </div>
              <div className="p-3.5 bg-slate-950/60 border border-slate-800 rounded-xl">
                <span className="text-slate-400 uppercase font-semibold text-[10px] block">Degree Major</span>
                <span className="text-sm font-bold text-teal-400 mt-1 block">{activeChild.program}</span>
              </div>
              <div className="p-3.5 bg-slate-950/60 border border-slate-800 rounded-xl">
                <span className="text-slate-400 uppercase font-semibold text-[10px] block">Academic Standing</span>
                <span className="text-sm font-bold text-emerald-400 mt-1 block">{activeChild.academicStatus}</span>
              </div>
            </div>

            {/* Academic Progress Meter */}
            <div className="p-4 bg-slate-950/40 border border-slate-800/80 rounded-2xl space-y-2">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-slate-300">Degree Credits Completion:</span>
                <span className="font-bold text-teal-400 font-mono">
                  {activeChild.creditsEarned} / {activeChild.totalRequiredCredits} Credits ({activeChild.completionPercentage}%)
                </span>
              </div>
              <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-teal-500 to-cyan-400 rounded-full transition-all duration-500"
                  style={{ width: `${activeChild.completionPercentage}%` }}
                />
              </div>
            </div>
          </div>

          {/* Academic Advisor Dossier */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <User className="w-5 h-5 text-teal-400" />
                <span>Assigned Academic Advisor</span>
              </h3>
              <button
                onClick={() => setIsAdvisorModalOpen(true)}
                className="text-xs text-teal-400 hover:text-teal-300 font-bold"
              >
                Send Direct Message
              </button>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 bg-slate-950/60 border border-slate-800 rounded-2xl">
              <div>
                <h4 className="text-sm font-bold text-white">{activeChild.academicAdvisor.name}</h4>
                <p className="text-xs text-slate-400 mt-0.5">{activeChild.academicAdvisor.title}</p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs text-slate-400">
                  <span className="flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5 text-teal-400" />
                    {activeChild.academicAdvisor.email}
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-500" />
                    {activeChild.academicAdvisor.office}
                  </span>
                </div>
              </div>

              <div className="text-left sm:text-right text-xs">
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Office Consultation Hours</span>
                <span className="text-slate-300 font-medium mt-1 flex items-center sm:justify-end gap-1">
                  <Clock className="w-3 h-3 text-teal-400" />
                  {activeChild.academicAdvisor.officeHours}
                </span>
              </div>
            </div>
          </div>

          {/* Guardian Contact Record on File */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <HeartHandshake className="w-5 h-5 text-teal-400" />
                <span>Official Guardian Record On File</span>
              </h3>
              <button
                onClick={() => setIsUpdateContactModalOpen(true)}
                className="text-xs text-teal-400 hover:text-teal-300 font-bold"
              >
                Request Record Update
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-950/60 p-4 rounded-2xl border border-slate-800">
              <div>
                <span className="text-slate-400 block">Primary Legal Guardians:</span>
                <span className="font-bold text-white mt-0.5 block">{parent?.name}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Guardian Authority ID:</span>
                <span className="font-mono font-bold text-teal-400 mt-0.5 block">{parent?.guardianId}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Registered Emergency Phone:</span>
                <span className="font-semibold text-slate-200 mt-0.5 block">{parent?.phone}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Guardian Email Address:</span>
                <span className="font-semibold text-slate-200 mt-0.5 block">{parent?.email}</span>
              </div>
              <div className="sm:col-span-2 pt-2 border-t border-slate-800/80">
                <span className="text-slate-400 block">Residential Address:</span>
                <span className="font-semibold text-slate-200 mt-0.5 block">{parent?.address}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal: Message Academic Advisor */}
      <Modal
        isOpen={isAdvisorModalOpen}
        onClose={() => setIsAdvisorModalOpen(false)}
        title={`Message Advisor: ${activeChild.academicAdvisor.name}`}
        subtitle={`Concerning ${activeChild.name} (${activeChild.studentId})`}
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleAdvisorSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Subject of Consultation
            </label>
            <input
              type="text"
              required
              value={advisorSubject}
              onChange={(e) => setAdvisorSubject(e.target.value)}
              placeholder="e.g. Inquiry regarding honors thesis or academic course sequencing"
              className="w-full px-3.5 py-2 text-xs bg-slate-950/60 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Guardian Message / Notes
            </label>
            <textarea
              rows={4}
              required
              value={advisorNote}
              onChange={(e) => setAdvisorNote(e.target.value)}
              placeholder="Provide context or request appointment availability during faculty advising hours..."
              className="w-full px-3.5 py-2 text-xs bg-slate-950/60 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-teal-500 resize-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsAdvisorModalOpen(false)}
              className="px-3.5 py-2 text-xs text-slate-400 hover:bg-slate-800 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-bold text-white bg-teal-600 hover:bg-teal-500 rounded-xl shadow-sm inline-flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send Message</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Update Guardian Contact */}
      <Modal
        isOpen={isUpdateContactModalOpen}
        onClose={() => setIsUpdateContactModalOpen(false)}
        title="Request Guardian Contact Update"
        subtitle="Modifications will be submitted to the University Registrar."
        maxWidth="max-w-md"
      >
        <form onSubmit={handleUpdateContactSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Primary Phone Number
            </label>
            <input
              type="text"
              required
              value={updatedPhone}
              onChange={(e) => setUpdatedPhone(e.target.value)}
              className="w-full px-3.5 py-2 text-xs bg-slate-950/60 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Home Residential Address
            </label>
            <textarea
              rows={3}
              required
              value={updatedAddress}
              onChange={(e) => setUpdatedAddress(e.target.value)}
              className="w-full px-3.5 py-2 text-xs bg-slate-950/60 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-teal-500 resize-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsUpdateContactModalOpen(false)}
              className="px-3.5 py-2 text-xs text-slate-400 hover:bg-slate-800 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-bold text-white bg-teal-600 hover:bg-teal-500 rounded-xl shadow-sm"
            >
              Submit Update
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default StudentProfile;

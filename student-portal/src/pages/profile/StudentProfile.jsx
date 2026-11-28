import React, { useState } from 'react';
import {
  User,
  GraduationCap,
  HeartHandshake,
  KeyRound,
  Edit3,
  Shield,
  Save,
  CheckCircle2,
  RefreshCw,
  Sparkles,
  Award,
  BookOpen,
  Calendar,
  MapPin,
  Phone,
  Mail,
  Lock
} from 'lucide-react';
import toast from 'react-hot-toast';
import { initialStudent } from '../../data/studentMockData';
import { useStudentAuth } from '../../context/StudentAuthContext';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common/Badge';

export const StudentProfile = () => {
  const { student, updateProfile, changePassword, syncProfile } = useStudentAuth();
  const currentStudent = student || initialStudent;

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  // Edit details form state
  const [phone, setPhone] = useState(currentStudent?.phone || '+1 (555) 201-9982');
  const [dormitory, setDormitory] = useState(currentStudent?.dormitory || 'Cambridge Residential College, Suite 408');
  const [bloodGroup, setBloodGroup] = useState(currentStudent?.bloodGroup || 'O+');
  const [guardianName, setGuardianName] = useState(currentStudent?.emergencyContact?.name || 'Robert & Grace Chen');
  const [guardianPhone, setGuardianPhone] = useState(currentStudent?.emergencyContact?.phone || '+1 (555) 882-9901');
  const [guardianAddress, setGuardianAddress] = useState(currentStudent?.emergencyContact?.address || '742 Evergreen Terrace, Palo Alto, CA');

  // Password form state
  const [curPass, setCurPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [isSubmittingPass, setIsSubmittingPass] = useState(false);

  // Handle Manual Sync with Backend
  const handleSync = async () => {
    setIsSyncing(true);
    try {
      if (syncProfile) {
        await syncProfile();
      }
    } finally {
      setIsSyncing(false);
    }
  };

  // Open Edit Modal with refreshed state
  const handleOpenEdit = () => {
    setPhone(student.phone || '+1 (555) 201-9982');
    setDormitory(student.dormitory || 'Cambridge Residential College, Suite 408');
    setBloodGroup(student.bloodGroup || 'O+');
    setGuardianName(student.emergencyContact?.name || 'Robert & Grace Chen');
    setGuardianPhone(student.emergencyContact?.phone || '+1 (555) 882-9901');
    setGuardianAddress(student.emergencyContact?.address || '742 Evergreen Terrace, Palo Alto, CA');
    setIsEditModalOpen(true);
  };

  // Handle Profile Save
  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (updateProfile) {
      await updateProfile({
        phone: phone.trim(),
        dormitory: dormitory.trim(),
        bloodGroup: bloodGroup.trim(),
        emergencyContact: {
          ...(student.emergencyContact || {}),
          name: guardianName.trim(),
          phone: guardianPhone.trim(),
          address: guardianAddress.trim()
        }
      });
    }
    setIsEditModalOpen(false);
  };

  // Handle Password Submit
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (newPass.length < 6) {
      toast.error('New password must be at least 6 characters long');
      return;
    }
    if (newPass !== confirmPass) {
      toast.error('Passwords do not match');
      return;
    }

    setIsSubmittingPass(true);
    try {
      if (changePassword) {
        await changePassword(curPass, newPass);
      }
      setIsPasswordModalOpen(false);
      setCurPass('');
      setNewPass('');
      setConfirmPass('');
    } finally {
      setIsSubmittingPass(false);
    }
  };

  const completionPct = student.academicProgress?.completionPercentage || 72.1;
  const creditsEarned = student.creditsEarned || student.creditsCompleted || 98;
  const totalRequired = student.academicProgress?.totalRequiredCredits || 136;
  const cgpa = student.cgpa || 3.92;
  const attendanceRate = student.attendanceRate || 98.2;

  return (
    <div className="space-y-6">
      {/* Executive Telemetry Header */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-7 text-white shadow-xl border border-slate-700/60 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <div className="relative group">
              <img
                src={student.avatar || "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&auto=format&fit=crop&q=80"}
                alt={student.name}
                className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl object-cover ring-4 ring-indigo-500/30 shadow-2xl transition-transform group-hover:scale-105"
              />
              <span className="absolute bottom-1 right-1 w-4 h-4 rounded-full bg-emerald-500 ring-2 ring-slate-900" title="Active Matriculated Student"></span>
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">{student.name}</h1>
                <Badge status="Active">{student.academicStatus || "Dean's Honor List (Good Standing)"}</Badge>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-full text-[11px] font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  ⚡ FastAPI Backend &amp; SQLite Synchronized
                </span>
              </div>

              <p className="text-sm font-semibold text-indigo-300">
                {student.program || "Bachelor of Science in Software Engineering (B.Sc. Hons)"}
              </p>

              <p className="text-xs text-slate-300">
                {student.department || "Department of Artificial Intelligence & Data Science"} • {student.faculty || "Faculty of Computer Science & Engineering"}
              </p>

              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 pt-1 font-mono">
                <span>Matriculation ID: <span className="font-bold text-white">{student.studentId || "6501002"}</span></span>
                <span>•</span>
                <span>National ID: <span className="text-slate-300">{student.nationalId || "ID-9048-2849102"}</span></span>
                <span>•</span>
                <span>Term: <span className="text-emerald-400">{student.currentSemester || "Fall Semester 2025"}</span></span>
              </div>
            </div>
          </div>

          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto self-stretch md:self-center">
            <button
              onClick={handleSync}
              disabled={isSyncing}
              className="flex-1 md:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-200 bg-white/10 hover:bg-white/20 border border-white/10 rounded-xl transition-all disabled:opacity-50 cursor-pointer"
              title="Pull latest student profile from SQLite database"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-emerald-400' : ''}`} />
              <span>{isSyncing ? 'Syncing...' : 'Sync Profile'}</span>
            </button>

            <button
              onClick={handleOpenEdit}
              className="flex-1 md:flex-initial flex items-center justify-center gap-2 px-4 py-2 text-xs font-bold text-slate-900 bg-emerald-400 hover:bg-emerald-300 rounded-xl transition-all shadow-md cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Contacts</span>
            </button>

            <button
              onClick={() => setIsPasswordModalOpen(true)}
              className="flex-1 md:flex-initial flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl transition-all shadow-md cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Update Password</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4 Precision KPI Telemetry Pods */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Pod 1: Cumulative CGPA */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500">Cumulative GPA (CGPA)</p>
            <p className="text-2xl font-black text-indigo-600">{Number(cgpa).toFixed(2)}</p>
            <p className="text-[11px] text-emerald-600 font-medium flex items-center gap-1">
              <Award className="w-3 h-3" />
              Dean&apos;s Honor Roll (Top 3%)
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
            <Sparkles className="w-6 h-6" />
          </div>
        </div>

        {/* Pod 2: Credits Earned */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div className="space-y-1 flex-1 mr-3">
            <p className="text-xs font-medium text-slate-500">Degree Progress</p>
            <p className="text-2xl font-black text-slate-900">{creditsEarned} <span className="text-xs text-slate-400 font-normal">/ {totalRequired} cr</span></p>
            {/* Progress Bar */}
            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mt-1">
              <div
                className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${completionPct}%` }}
              ></div>
            </div>
            <p className="text-[10px] text-slate-500 pt-0.5">{completionPct}% Degree Completed</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 flex-shrink-0">
            <BookOpen className="w-6 h-6" />
          </div>
        </div>

        {/* Pod 3: Attendance Telemetry */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500">Class Attendance Rate</p>
            <p className="text-2xl font-black text-purple-600">{Number(attendanceRate).toFixed(1)}%</p>
            <p className="text-[11px] text-purple-600 font-medium flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" />
              Exemplary Attendance Record
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600">
            <Calendar className="w-6 h-6" />
          </div>
        </div>

        {/* Pod 4: Financial Clearance */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500">Financial Clearance</p>
            <p className="text-2xl font-black text-emerald-700">Good Standing</p>
            <p className="text-[11px] text-slate-500 font-medium">
              Tuition Cleared • $0.00 Outstanding
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
            <Shield className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Grid: Academic Standing + Personal Contacts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Academic Advisor & Degree Standing */}
        <div className="space-y-6">
          {/* Academic Advisor Card */}
          <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-indigo-600" />
              <span>Assigned Academic Advisor</span>
            </h3>

            <div className="p-4 bg-indigo-50/70 rounded-2xl border border-indigo-100 space-y-2 text-xs">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-sm shadow-sm">
                  AT
                </div>
                <div>
                  <p className="font-bold text-slate-900 text-sm">{student.academicAdvisor || 'Dr. Alan Turing'}</p>
                  <p className="text-slate-500 text-xs">Principal Academic Mentor</p>
                </div>
              </div>

              <div className="space-y-1 pt-1 border-t border-indigo-100/80 text-[11px] text-slate-600">
                <p className="flex items-center gap-1.5">
                  <Mail className="w-3 h-3 text-indigo-500" />
                  <span>{student.advisorEmail || 'alan.turing@university.edu'}</span>
                </p>
                <p className="flex items-center gap-1.5">
                  <MapPin className="w-3 h-3 text-indigo-500" />
                  <span>Office: {student.advisorOffice || 'Tech Hall 402B'}</span>
                </p>
              </div>
            </div>

            <div className="space-y-2.5 pt-1 border-t border-slate-100 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Degree Level</span>
                <span className="font-semibold text-slate-800">Undergraduate (Honors)</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Admission Term</span>
                <span className="font-semibold text-slate-800">{student.admissionDate || 'August 15, 2023'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Expected Graduation</span>
                <span className="font-semibold text-emerald-700">{student.expectedGraduation || 'June 2027'}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500">Academic Standing</span>
                <span className="font-semibold text-indigo-700">{student.academicStatus || 'Dean&apos;s Honor List'}</span>
              </div>
            </div>
          </div>

          {/* Emergency Guardian Details Card */}
          <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <HeartHandshake className="w-4 h-4 text-rose-500" />
              <span>Emergency Guardian / Family</span>
            </h3>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2.5 text-xs">
              <div>
                <p className="text-slate-400 text-[10px] uppercase font-semibold">Guardian Name &amp; Relationship</p>
                <p className="font-bold text-slate-900 text-sm mt-0.5">
                  {student.emergencyContact?.name || 'Robert & Grace Chen'}
                </p>
                <p className="text-slate-500 text-[11px]">{student.emergencyContact?.relationship || 'Parents'}</p>
              </div>

              <div>
                <p className="text-slate-400 text-[10px] uppercase font-semibold">Emergency Telephone</p>
                <p className="font-semibold text-slate-800 flex items-center gap-1.5 mt-0.5">
                  <Phone className="w-3 h-3 text-rose-500" />
                  {student.emergencyContact?.phone || '+1 (555) 882-9901'}
                </p>
              </div>

              <div>
                <p className="text-slate-400 text-[10px] uppercase font-semibold">Home Postal Address</p>
                <p className="text-slate-600 flex items-start gap-1.5 mt-0.5 leading-relaxed">
                  <MapPin className="w-3 h-3 text-slate-400 mt-0.5 flex-shrink-0" />
                  {student.emergencyContact?.address || '742 Evergreen Terrace, Palo Alto, CA 94301'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right 2 Columns: Biodata Details & Official Identity Strip */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <User className="w-4 h-4 text-indigo-600" />
                <span>Personal Biodata &amp; Campus Information</span>
              </h3>
              <span className="text-[11px] font-mono text-slate-400">
                Synced with SQLite DB
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 bg-slate-50/80 rounded-2xl border border-slate-100 space-y-0.5">
                <p className="text-slate-400 font-medium text-[11px]">Full Legal Name</p>
                <p className="font-bold text-slate-900 text-sm">{student.lastName || 'Chen'}, {student.firstName || 'Sophia'}</p>
              </div>

              <div className="p-3.5 bg-slate-50/80 rounded-2xl border border-slate-100 space-y-0.5">
                <p className="text-slate-400 font-medium text-[11px]">Date of Birth &amp; Gender</p>
                <p className="font-bold text-slate-900 text-sm">{student.dob || '2004-03-15'} ({student.gender || 'Female'})</p>
              </div>

              <div className="p-3.5 bg-slate-50/80 rounded-2xl border border-slate-100 space-y-0.5">
                <p className="text-slate-400 font-medium text-[11px]">Institutional Email</p>
                <p className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-indigo-500" />
                  {student.email || 'sophia.chen@student.univ.edu'}
                </p>
              </div>

              <div className="p-3.5 bg-slate-50/80 rounded-2xl border border-slate-100 space-y-0.5">
                <p className="text-slate-400 font-medium text-[11px]">Mobile Phone Number</p>
                <p className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-emerald-600" />
                  {student.phone || '+1 (555) 201-9982'}
                </p>
              </div>

              <div className="p-3.5 bg-slate-50/80 rounded-2xl border border-slate-100 space-y-0.5">
                <p className="text-slate-400 font-medium text-[11px]">Blood Group</p>
                <p className="font-bold text-rose-600 text-sm">{student.bloodGroup || 'O+'}</p>
              </div>

              <div className="p-3.5 bg-slate-50/80 rounded-2xl border border-slate-100 space-y-0.5">
                <p className="text-slate-400 font-medium text-[11px]">Campus Housing / Dormitory</p>
                <p className="font-bold text-slate-900 text-sm">{student.dormitory || 'Cambridge Residential College, Suite 408'}</p>
              </div>
            </div>

            {/* Official Certification Card */}
            <div className="p-4 bg-emerald-50/80 border border-emerald-200/80 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center flex-shrink-0">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-bold text-emerald-950 text-sm">Registrar Student Certification: Verified</p>
                  <p className="text-[11px] text-emerald-800">Biometric enrollment and national identity documents authenticated for academic year 2026-2027.</p>
                </div>
              </div>
              <span className="font-mono text-xs font-bold text-emerald-800 bg-white px-3 py-1.5 rounded-xl border border-emerald-200 self-start sm:self-center shadow-xs">
                VALID 2027
              </span>
            </div>

            {/* Official Barcode Strip */}
            <div className="p-4 bg-slate-900 text-white rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3">
              <div>
                <p className="text-[10px] uppercase font-mono tracking-wider text-slate-400">Official Student Identification Barcode</p>
                <p className="font-mono font-bold text-emerald-400 tracking-widest text-base sm:text-lg mt-0.5">
                  *{student.studentId || '6501002'}-U-CS*
                </p>
              </div>
              <span className="text-[11px] font-medium text-slate-400 bg-white/10 px-3 py-1 rounded-lg">
                Universal Campus Access
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Contacts & Residential Information Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Contact &amp; Residential Information"
        subtitle="Update mobile phone, dormitory suite, blood group, and emergency contact details in SQLite database"
      >
        <form onSubmit={handleProfileSave} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Mobile Phone *</label>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Blood Group</label>
              <select
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              >
                <option value="O+">O+</option>
                <option value="O-">O-</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Campus Residence / Dormitory Suite *</label>
            <input
              type="text"
              required
              value={dormitory}
              onChange={(e) => setDormitory(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>

          <div className="pt-2 border-t border-slate-100">
            <h4 className="font-bold text-slate-800 mb-2 flex items-center gap-1.5">
              <HeartHandshake className="w-3.5 h-3.5 text-rose-500" />
              <span>Emergency Contact / Guardian Details</span>
            </h4>

            <div className="space-y-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Guardian Name</label>
                <input
                  type="text"
                  required
                  value={guardianName}
                  onChange={(e) => setGuardianName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Guardian Emergency Phone</label>
                <input
                  type="text"
                  required
                  value={guardianPhone}
                  onChange={(e) => setGuardianPhone(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Home Postal Address</label>
                <input
                  type="text"
                  required
                  value={guardianAddress}
                  onChange={(e) => setGuardianAddress(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3">
            <button
              type="button"
              onClick={() => setIsEditModalOpen(false)}
              className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-5 py-2 font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm transition-all"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Changes to Database</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Update Password Modal */}
      <Modal
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
        title="Update Student Password"
        subtitle="Manage access credentials for the student portal and campus Wi-Fi (Saved to SQLite)"
        maxWidth="max-w-md"
      >
        <form onSubmit={handlePasswordSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Current Password</label>
            <div className="relative">
              <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={curPass}
                onChange={(e) => setCurPass(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-8 pr-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">New Password (Minimum 6 characters)</label>
            <div className="relative">
              <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full pl-8 pr-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Confirm New Password</label>
            <div className="relative">
              <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={confirmPass}
                onChange={(e) => setConfirmPass(e.target.value)}
                placeholder="Re-enter new password"
                className="w-full pl-8 pr-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsPasswordModalOpen(false)}
              className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmittingPass}
              className="flex items-center gap-1.5 px-5 py-2 font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm transition-all disabled:opacity-50"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>{isSubmittingPass ? 'Encrypting...' : 'Update Password'}</span>
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default StudentProfile;

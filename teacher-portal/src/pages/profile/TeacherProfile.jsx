import React, { useState } from 'react';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Clock,
  Briefcase,
  GraduationCap,
  Award,
  BookMarked,
  Edit3,
  KeyRound,
  Shield,
  Save,
  RefreshCw,
  Sparkles,
  Layers,
  BookOpen
} from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../../api/apiClient';
import { initialTeacher } from '../../data/teacherMockData';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
import { Modal } from '../../components/common/Modal';

export const TeacherProfile = () => {
  const { teacher, updateProfile, reloadProfile, backendStatus } = useTeacherAuth();
  const currentTeacher = teacher || initialTeacher;

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [isReloading, setIsReloading] = useState(false);

  // Edit form state
  const [editName, setEditName] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editOffice, setEditOffice] = useState('');
  const [editOfficeHours, setEditOfficeHours] = useState('');
  const [editSpecialization, setEditSpecialization] = useState('');
  const [editBio, setEditBio] = useState('');

  // Password form state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const openEditModal = () => {
    setEditName(currentTeacher.name || '');
    setEditTitle(currentTeacher.title || currentTeacher.designation || '');
    setEditEmail(currentTeacher.email || '');
    setEditPhone(currentTeacher.phone || '');
    setEditOffice(currentTeacher.office || currentTeacher.officeLocation || '');
    setEditOfficeHours(currentTeacher.officeHours || '');
    setEditSpecialization(currentTeacher.specialization || (Array.isArray(currentTeacher.researchInterests) ? currentTeacher.researchInterests.join(', ') : ''));
    setEditBio(currentTeacher.bio || '');
    setIsEditModalOpen(true);
  };

  const handleReload = async () => {
    setIsReloading(true);
    try {
      if (reloadProfile) {
        await reloadProfile();
        toast.success('Faculty profile refreshed from FastAPI backend!');
      }
    } catch {
      toast.error('Could not refresh profile from backend.');
    } finally {
      setIsReloading(false);
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await updateProfile({
        name: editName,
        title: editTitle,
        email: editEmail,
        phone: editPhone,
        office: editOffice,
        office_room: editOffice,
        officeLocation: editOffice,
        officeHours: editOfficeHours,
        office_hours: editOfficeHours,
        specialization: editSpecialization,
        bio: editBio
      });
      if (res && res.success !== false) {
        setIsEditModalOpen(false);
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      toast.error('New password must be at least 6 characters long');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    setIsChangingPassword(true);
    try {
      await api.changePassword(currentPassword, newPassword);
      toast.success('Security password updated and hashed in SQLite database!');
      setIsPasswordModalOpen(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      toast.error(err.message || 'Failed to update password. Check current password.');
    } finally {
      setIsChangingPassword(false);
    }
  };

  // Specialization tags
  const specializations = Array.isArray(currentTeacher.researchInterests) && currentTeacher.researchInterests.length > 0
    ? currentTeacher.researchInterests
    : (currentTeacher.specialization ? currentTeacher.specialization.split(',').map(s => s.trim()).filter(Boolean) : ['Computer Science', 'Distributed Systems']);

  const assignedCoursesList = Array.isArray(currentTeacher.assignedCourses) ? currentTeacher.assignedCourses : [];
  const assignedClassesList = Array.isArray(currentTeacher.assignedClasses) ? currentTeacher.assignedClasses : [];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <img
              src={currentTeacher.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'}
              alt={currentTeacher.name}
              className="w-24 h-24 rounded-2xl object-cover ring-4 ring-emerald-500/20 shadow-md flex-shrink-0"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-extrabold text-slate-900">{currentTeacher.name}</h1>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                  {currentTeacher.employmentStatus || 'Active Faculty'}
                </span>
                {/* Live Backend Badge */}
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-[11px] font-mono text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span>⚡ FastAPI: {backendStatus?.latency ? `${backendStatus.latency}ms` : 'Connected'}</span>
                </span>
              </div>
              <p className="text-sm font-semibold text-emerald-700 mt-0.5">{currentTeacher.title || currentTeacher.designation}</p>
              <p className="text-xs text-slate-500 mt-1">
                {currentTeacher.department || 'Department of Computer Science'} • {currentTeacher.faculty || 'Faculty of Engineering'}
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                Faculty ID: <span className="font-mono text-slate-700 font-semibold">{currentTeacher.employeeNumber || currentTeacher.employeeId || 'FAC-2018-042'}</span> • Appointed {currentTeacher.joinedYear || '2015'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
            <button
              onClick={handleReload}
              disabled={isReloading}
              title="Sync latest profile from FastAPI backend"
              className="flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-xl transition-all disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isReloading ? 'animate-spin text-emerald-600' : ''}`} />
              <span>{isReloading ? 'Syncing...' : 'Sync'}</span>
            </button>
            <button
              onClick={openEditModal}
              className="flex-1 md:flex-initial flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-colors shadow-xs"
            >
              <Edit3 className="w-3.5 h-3.5 text-slate-500" />
              <span>Edit Details</span>
            </button>
            <button
              onClick={() => setIsPasswordModalOpen(true)}
              className="flex-1 md:flex-initial flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-all shadow-xs"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Security & Password</span>
            </button>
          </div>
        </div>
      </div>

      {/* Grid: Biodata & Office Details */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Contact & Office Info (1 Col) */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-emerald-600" />
              <span>Contact & Office</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-slate-400 font-medium">University Email</p>
                  <p className="font-semibold text-slate-800">{currentTeacher.email}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-slate-400 font-medium">Campus Extension / Phone</p>
                  <p className="font-semibold text-slate-800">{currentTeacher.phone || '+1 (555) 349-8812'}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-slate-400 font-medium">Office Location</p>
                  <p className="font-semibold text-slate-800">{currentTeacher.office || 'Turing Hall, Room 418'}</p>
                  <p className="text-slate-500">{currentTeacher.campus || 'Main Academic Campus'}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-slate-400 font-medium">Advising & Office Hours</p>
                  <p className="font-semibold text-emerald-800 bg-emerald-50 p-1.5 rounded-md mt-0.5">
                    {currentTeacher.officeHours || 'Mon, Wed 10:00 - 12:00'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Research & Specialization Interests */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 mb-3 flex items-center gap-2">
              <Award className="w-4 h-4 text-emerald-600" />
              <span>Specializations & Fields</span>
            </h3>
            <div className="flex flex-wrap gap-2">
              {specializations.map((interest, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 rounded-lg text-xs font-medium bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 transition-colors"
                >
                  {interest}
                </span>
              ))}
            </div>
          </div>

          {/* Assigned Teaching Load */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-3">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-600" />
              <span>Teaching Workload</span>
            </h3>
            <div className="space-y-2 text-xs">
              <div>
                <p className="text-[11px] font-semibold text-slate-500 mb-1 flex items-center gap-1">
                  <BookOpen className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Assigned Courses:</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {assignedCoursesList.length > 0 ? (
                    assignedCoursesList.map((c, i) => (
                      <span key={i} className="px-2 py-0.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded font-mono font-bold text-[11px]">
                        {c}
                      </span>
                    ))
                  ) : (
                    <span className="text-slate-400">CS101, SE301</span>
                  )}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100">
                <p className="text-[11px] font-semibold text-slate-500 mb-1 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                  <span>Assigned Class Sections:</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {assignedClassesList.length > 0 ? (
                    assignedClassesList.map((cls, i) => (
                      <span key={i} className="px-2 py-0.5 bg-blue-50 border border-blue-200 text-blue-800 rounded font-mono font-bold text-[11px]">
                        {cls}
                      </span>
                    ))
                  ) : (
                    <span className="text-slate-400">CLS-01, CLS-04</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Biography, Qualifications & Publications (2 Cols) */}
        <div className="md:col-span-2 space-y-6">
          {/* Faculty Biography */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 mb-3 flex items-center gap-2">
              <User className="w-4 h-4 text-emerald-600" />
              <span>Faculty Biography</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {currentTeacher.bio || `${currentTeacher.name} is a faculty member in the ${currentTeacher.department || 'Department of Computer Science'}, leading academic lectures, advanced algorithm instruction, and systems design research.`}
            </p>
          </div>

          {/* Academic Qualifications */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 mb-4 flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-emerald-600" />
              <span>Academic Degrees & Credentials</span>
            </h3>
            <div className="space-y-3">
              {(currentTeacher.qualifications || [
                { degree: 'Ph.D. in Computer Science', institution: 'MIT / Cambridge', distinction: 'Summa Cum Laude', year: '2012' },
                { degree: 'M.S. in Computer Systems', institution: 'Carnegie Mellon', distinction: 'Dean’s Honor List', year: '2008' }
              ]).map((q, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/70 flex items-start justify-between"
                >
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">{q.degree}</h4>
                    <p className="text-xs text-slate-600">{q.institution}</p>
                    {q.distinction && (
                      <span className="inline-block mt-1 text-[11px] font-semibold text-emerald-700">
                        Distinction: {q.distinction}
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-700">
                    {q.year}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Scholarly Publications */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 mb-4 flex items-center gap-2">
              <BookMarked className="w-4 h-4 text-emerald-600" />
              <span>Selected Publications & Research</span>
            </h3>
            <div className="space-y-3">
              {(currentTeacher.publications || [
                { title: 'Scalable Consensus and Partition Tolerance in Modern Cloud Fabrics', journal: 'IEEE Transactions on Computers', year: '2024', doi: '10.1109/TC.2024.9928371' },
                { title: 'Asynchronous Stream Processing via Distributed Queue Architectures', journal: 'ACM Computing Surveys', year: '2022', doi: '10.1145/3412891.3412902' }
              ]).map((pub, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/70 hover:bg-white hover:border-emerald-200 transition-all"
                >
                  <p className="text-xs font-bold text-slate-900">"{pub.title}"</p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    {pub.journal} • <span className="font-semibold text-slate-700">{pub.year}</span>
                  </p>
                  <p className="text-[10px] text-emerald-600 font-mono mt-1">DOI: {pub.doi}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Faculty Details"
        subtitle="Update office location, advising hours, and contact information synced to FastAPI"
      >
        <form onSubmit={handleProfileSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Academic Title</label>
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">University Email</label>
              <input
                type="email"
                value={editEmail}
                onChange={(e) => setEditEmail(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
              <input
                type="text"
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Office Location</label>
              <input
                type="text"
                value={editOffice}
                onChange={(e) => setEditOffice(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Advising & Office Hours</label>
              <input
                type="text"
                value={editOfficeHours}
                onChange={(e) => setEditOfficeHours(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Specializations (comma separated)</label>
            <input
              type="text"
              value={editSpecialization}
              onChange={(e) => setEditSpecialization(e.target.value)}
              placeholder="Distributed Systems, Cloud Architecture, Algorithms"
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Academic Biography</label>
            <textarea
              rows={3}
              value={editBio}
              onChange={(e) => setEditBio(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsEditModalOpen(false)}
              className="px-4 py-2 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isSaving ? 'Saving to Backend...' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Change Password Modal */}
      <Modal
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
        title="Update Security Password"
        subtitle="Manage your faculty access password hashed in SQLite via FastAPI"
        maxWidth="max-w-md"
      >
        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Current Password</label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">New Password</label>
            <input
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Confirm New Password</label>
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password"
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsPasswordModalOpen(false)}
              className="px-4 py-2 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isChangingPassword}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm disabled:opacity-50"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>{isChangingPassword ? 'Updating...' : 'Update Password'}</span>
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default TeacherProfile;


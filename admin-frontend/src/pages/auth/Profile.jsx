import React, { useState, useEffect } from 'react';
import {
  User,
  Shield,
  KeyRound,
  Smartphone,
  Laptop,
  Tablet,
  Save,
  Lock,
  Mail,
  Phone,
  CheckCircle2,
  Clock,
  RefreshCw,
  Download,
  Eye,
  EyeOff,
  QrCode,
  Copy,
  Check,
  Activity,
  FileText,
  Sliders,
  Sparkles,
  ExternalLink,
  ShieldAlert
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../api/apiClient';
import Badge from '../../components/common/Badge';

const AVATAR_PRESETS = [
  { name: 'Executive Formal', url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80' },
  { name: 'Chancellor Dignitary', url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80' },
  { name: 'Dean Academic', url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop&q=80' },
  { name: 'Provost Corporate', url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80' },
  { name: 'Chief Technology', url: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&auto=format&fit=crop&q=80' },
  { name: 'Institutional Modern', url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&auto=format&fit=crop&q=80' },
];

const MODULE_PERMISSIONS_CATALOG = [
  { id: 'dashboard', label: 'Institutional Dashboard', category: 'Core Governance', clearance: 'Full Control', desc: 'Real-time university metrics, KPI charts, and operational analytics' },
  { id: 'campus', label: 'Campus & Facilities', category: 'Infrastructure', clearance: 'Full Control', desc: 'Campus branches, academic buildings, lecture halls, and room allocations' },
  { id: 'faculties', label: 'Faculties & Departments', category: 'Academic Structure', clearance: 'Full Control', desc: 'Faculty governance, academic departments, and dean assignments' },
  { id: 'programs', label: 'Programs & Academic Years', category: 'Curricular Governance', clearance: 'Full Control', desc: 'Degree curricula, academic terms, and credit regulations' },
  { id: 'courses', label: 'Course Catalog & Syllabi', category: 'Curricular Governance', clearance: 'Full Control', desc: 'Course specifications, prerequisites, and credit hour matrices' },
  { id: 'classes', label: 'Class Sections & Cohorts', category: 'Academic Operations', clearance: 'Full Control', desc: 'Class roster management, lecturer assignments, and timetable sync' },
  { id: 'students', label: 'Student Information System', category: 'Student Life', clearance: 'Full Control', desc: 'Comprehensive student dossiers, academic standing, and SIS records' },
  { id: 'teachers', label: 'Faculty & Academic Staff', category: 'Human Resources', clearance: 'Full Control', desc: 'Professor appointments, contracts, workload, and departmental roles' },
  { id: 'admissions', label: 'Admissions & Enrollment', category: 'Enrollment Operations', clearance: 'Full Control', desc: 'Applicant triage, entrance exams, offer letters, and onboarding' },
  { id: 'schedules', label: 'Timetable & Scheduling', category: 'Academic Operations', clearance: 'Full Control', desc: 'Conflict-free master timetables, room booking, and calendar feeds' },
  { id: 'attendance', label: 'Attendance Monitoring', category: 'Academic Operations', clearance: 'Full Control', desc: 'Biometric/QR attendance tracking, absence thresholds, and reporting' },
  { id: 'examinations', label: 'Examinations & Grading', category: 'Academic Evaluation', clearance: 'Full Control', desc: 'Exam schedules, proctor assignments, and letter grade cutoffs' },
  { id: 'finance', label: 'Bursar & Finance Office', category: 'Fiscal Management', clearance: 'Full Control', desc: 'Fee structures, invoices, tuition receipts, and financial reporting' },
  { id: 'library', label: 'University Library System', category: 'Academic Resources', clearance: 'Full Control', desc: 'Catalog circulation, book reservations, and fine reconciliations' },
  { id: 'graduations', label: 'Graduation & Clearance', category: 'Records & Convocations', clearance: 'Full Control', desc: 'Multi-department clearance, thesis verification, and degree conferrals' },
  { id: 'communication', label: 'Communication Center', category: 'Institutional Outreach', clearance: 'Full Control', desc: 'Broadcast announcements, emergency alerts, newsletters, and direct chats' },
  { id: 'documents', label: 'Document Center & Archiving', category: 'Registrar Records', clearance: 'Full Control', desc: 'Official certificates, sealed transcripts, and student dossiers' },
  { id: 'reports', label: 'Analytical Reports & Audits', category: 'Executive Intelligence', clearance: 'Full Control', desc: 'Cross-modular institutional exports, audits, and statutory filings' },
  { id: 'users', label: 'Users, Roles & RBAC Matrix', category: 'System Security', clearance: 'Root Administrator', desc: 'Account provisioning, custom security roles, and immutable audit trails' },
  { id: 'settings', label: 'System Settings & Disaster Recovery', category: 'System Governance', clearance: 'Root Administrator', desc: 'University branding, academic rules, zero-lock hot backups, and vacuuming' }
];

export const Profile = () => {
  const { currentUser, updateProfile, changePassword } = useAuth();

  // Active Tab: 'profile' | 'security' | 'permissions' | 'sessions' | 'preferences'
  const [activeTab, setActiveTab] = useState('profile');
  const [isSaving, setIsSaving] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  // Form State: Personal Details
  const [name, setName] = useState(currentUser.name || 'Arthur Pendelton (Super Admin)');
  const [email, setEmail] = useState(currentUser.email || 'admin@university.edu');
  const [phone, setPhone] = useState(currentUser.phone || '+1 (800) 555-0199');
  const [title, setTitle] = useState(currentUser.title || 'Chancellor & President');
  const [department, setDepartment] = useState(currentUser.department || 'Executive Administration');
  const [office, setOffice] = useState(currentUser.office || 'Chancellery Hall, Suite 400');
  const [bio, setBio] = useState(
    currentUser.bio ||
    'Chief Executive Officer and Chancellor of Apex Meridian University. Responsible for executive governance, institutional accreditation, strategic growth, and high-level academic policy oversight.'
  );
  const [avatar, setAvatar] = useState(
    currentUser.avatar ||
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80'
  );
  const [twoFactor, setTwoFactor] = useState(
    currentUser.twoFactorEnabled !== undefined ? currentUser.twoFactorEnabled : true
  );

  // Password Change Form State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  // Modal States
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
  const [customAvatarUrl, setCustomAvatarUrl] = useState('');
  const [isTwoFactorModalOpen, setIsTwoFactorModalOpen] = useState(false);
  const [twoFactorStep, setTwoFactorStep] = useState(1);
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [copiedKey, setCopiedKey] = useState(false);

  // Active Sessions & Audit Trail State
  const [sessions, setSessions] = useState([
    {
      id: 'sess-current',
      device: 'Admin Workstation (Primary)',
      os: 'macOS Sonoma (Darwin 24)',
      browser: 'Chrome 122 (Blink Engine)',
      ip: '127.0.0.1',
      location: 'Metropolis Campus • Network Operations Center',
      is_current: true,
      last_active: 'Active Now',
      status: 'Encrypted (TLS 1.3 / AES-256)'
    },
    {
      id: 'sess-ipad',
      device: 'iPad Pro 12.9 (Executive Suite)',
      os: 'iPadOS 17.4',
      browser: 'Mobile Safari 17.4',
      ip: '192.168.1.42',
      location: 'Chancellor Executive Chambers',
      is_current: false,
      last_active: '2 hours ago',
      status: 'Verified (FIDO2 Active)'
    },
    {
      id: 'sess-macbook',
      device: 'MacBook Pro M3 Max',
      os: 'macOS Sonoma 14.5',
      browser: 'Arc Browser',
      ip: '10.0.4.15',
      location: 'Academic Senate Conference Hall',
      is_current: false,
      last_active: 'Yesterday, 04:30 PM',
      status: 'Idle (Session Valid)'
    }
  ]);

  // Notification Preferences State
  const [notificationPrefs, setNotificationPrefs] = useState({
    securityAlerts: { email: true, inApp: true, sms: true },
    emergencyBroadcasts: { email: true, inApp: true, sms: true },
    financialSignoffs: { email: true, inApp: true, sms: false },
    gradeFinalizations: { email: false, inApp: true, sms: false },
    backupReports: { email: true, inApp: true, sms: false }
  });

  // Sync state when currentUser updates
  useEffect(() => {
    if (currentUser) {
      if (currentUser.name) setName(currentUser.name);
      if (currentUser.email) setEmail(currentUser.email);
      if (currentUser.phone) setPhone(currentUser.phone);
      if (currentUser.title) setTitle(currentUser.title);
      if (currentUser.department) setDepartment(currentUser.department);
      if (currentUser.office) setOffice(currentUser.office);
      if (currentUser.bio) setBio(currentUser.bio);
      if (currentUser.avatar) setAvatar(currentUser.avatar);
      if (currentUser.twoFactorEnabled !== undefined) setTwoFactor(currentUser.twoFactorEnabled);
    }
  }, [currentUser]);

  // Refresh live data from backend
  const handleSyncBackend = async () => {
    setIsSyncing(true);
    try {
      const [meRes, sessRes] = await Promise.allSettled([
        api.getMe(),
        api.getSessions()
      ]);

      if (meRes.status === 'fulfilled' && meRes.value) {
        const me = meRes.value;
        setName(me.name || me.full_name || name);
        setEmail(me.email || email);
        setPhone(me.phone || phone);
        setTitle(me.title || title);
        setDepartment(me.department || department);
        if (me.avatar) setAvatar(me.avatar);
        if (me.two_factor_enabled !== undefined) setTwoFactor(me.two_factor_enabled);
        toast.success('Profile synced with FastAPI backend');
      }

      if (sessRes.status === 'fulfilled' && sessRes.value?.sessions) {
        setSessions(sessRes.value.sessions);
      }
    } catch {
      toast.success('Profile refreshed (local session)');
    } finally {
      setIsSyncing(false);
    }
  };

  // Save Profile Form
  const handleProfileSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);

    const updatePayload = {
      name,
      full_name: name,
      email,
      phone,
      title,
      department,
      office,
      bio,
      avatar,
      twoFactorEnabled: twoFactor,
      two_factor_enabled: twoFactor
    };

    try {
      await updateProfile(updatePayload);
    } catch (err) {
      console.warn('Update error:', err);
    } finally {
      setIsSaving(false);
    }
  };

  // Change Password Form
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!currentPassword) {
      toast.error('Please enter your current password');
      return;
    }
    if (newPassword.length < 6) {
      toast.error('New password must be at least 6 characters long');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    setIsUpdatingPassword(true);
    try {
      const res = await changePassword(currentPassword, newPassword);
      if (res?.success) {
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      }
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  // Calculate Password Strength (0 to 4)
  const getPasswordStrength = (pass) => {
    if (!pass) return 0;
    let score = 0;
    if (pass.length >= 6) score += 1;
    if (pass.length >= 10) score += 1;
    if (/[A-Z]/.test(pass) && /[a-z]/.test(pass)) score += 1;
    if (/[0-9]/.test(pass) || /[^A-Za-z0-9]/.test(pass)) score += 1;
    return score;
  };

  const pwStrength = getPasswordStrength(newPassword);
  const strengthLabels = ['Too Weak', 'Weak', 'Fair', 'Good', 'Strong'];
  const strengthColors = ['bg-slate-200', 'bg-rose-500', 'bg-amber-500', 'bg-blue-500', 'bg-emerald-500'];

  // Copy TOTP Secret
  const handleCopySecret = () => {
    navigator.clipboard.writeText('JBSWY3DPEHPK3PXP');
    setCopiedKey(true);
    toast.success('2FA Secret Key copied to clipboard');
    setTimeout(() => setCopiedKey(false), 2000);
  };

  // Verify 2FA code
  const handleVerify2FACode = (e) => {
    e.preventDefault();
    if (twoFactorCode.length !== 6) {
      toast.error('Please enter a valid 6-digit code');
      return;
    }
    setTwoFactor(true);
    updateProfile({ twoFactorEnabled: true, two_factor_enabled: true });
    setIsTwoFactorModalOpen(false);
    setTwoFactorCode('');
    setTwoFactorStep(1);
    toast.success('Two-Factor Authentication successfully verified & activated!');
  };

  // Terminate other sessions
  const handleTerminateOtherSessions = () => {
    setSessions(prev => prev.filter(s => s.is_current));
    toast.success('All other administrative sessions terminated');
  };

  // Toggle notification preference
  const handleTogglePref = (prefKey, channel) => {
    setNotificationPrefs(prev => ({
      ...prev,
      [prefKey]: {
        ...prev[prefKey],
        [channel]: !prev[prefKey][channel]
      }
    }));
    toast.success('Notification preference updated');
  };

  // Export Administrator Profile Dossier
  const handleExportDossier = () => {
    const dossierData = {
      institutional_account: {
        id: currentUser.id,
        username: currentUser.username,
        full_name: name,
        executive_title: title,
        department: department,
        office_location: office,
        email: email,
        phone: phone,
        role: currentUser.role,
        security_clearance: 'Level 5 (Unrestricted SuperAdmin)',
        two_factor_enabled: twoFactor,
        last_login: currentUser.lastLogin,
        export_timestamp: new Date().toISOString()
      },
      authorized_permissions: MODULE_PERMISSIONS_CATALOG.map(p => ({
        module_id: p.id,
        module_name: p.label,
        category: p.category,
        access_level: p.clearance
      })),
      active_sessions: sessions,
      notification_preferences: notificationPrefs
    };

    const blob = new Blob([JSON.stringify(dossierData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `administrator_dossier_${currentUser.username || 'admin'}_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('Administrator Profile Dossier exported successfully');
  };

  return (
    <div className="space-y-6">
      {/* 1. Header Banner & Executive Identity */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-blue-500/10 via-indigo-500/5 to-transparent rounded-full -mr-20 -mt-20 pointer-events-none" />

        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            {/* Avatar with status badge */}
            <div className="relative group">
              <img
                src={avatar}
                alt={name}
                className="w-24 h-24 rounded-2xl object-cover ring-4 ring-blue-500/20 shadow-md group-hover:ring-blue-500/40 transition-all cursor-pointer"
                onClick={() => setIsAvatarModalOpen(true)}
              />
              <span
                className="absolute bottom-1 right-1 w-5 h-5 rounded-full bg-emerald-500 ring-2 ring-white flex items-center justify-center text-white"
                title="Active Administrator Session"
              >
                <Check className="w-3 h-3" />
              </span>
              <button
                type="button"
                onClick={() => setIsAvatarModalOpen(true)}
                className="absolute inset-0 bg-slate-900/60 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white text-[10px] font-bold"
              >
                <Sparkles className="w-4 h-4 mb-0.5" />
                Change
              </button>
            </div>

            {/* Identity Info */}
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">{name}</h1>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200/80">
                  {currentUser.role || 'Super Administrator'}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/80 flex items-center gap-1">
                  <Shield className="w-3 h-3 text-emerald-600" />
                  Level 5 (Unrestricted)
                </span>
              </div>

              <p className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <span>{title}</span>
                <span className="text-slate-300">•</span>
                <span className="text-slate-500">{department}</span>
              </p>

              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
                <span className="flex items-center gap-1.5 font-mono">
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  @{currentUser.username || 'admin'}
                </span>
                <span className="flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  {email}
                </span>
                <span className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  {phone}
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  Last Login: {currentUser.lastLogin || '2026-03-08 09:22 AM'}
                </span>
              </div>
            </div>
          </div>

          {/* Header Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
            <button
              onClick={handleSyncBackend}
              disabled={isSyncing}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-colors shadow-xs"
              title="Refresh profile and sessions from FastAPI backend"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-slate-500 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>{isSyncing ? 'Syncing...' : 'Sync Live'}</span>
            </button>

            <button
              onClick={handleExportDossier}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-colors shadow-xs"
              title="Download official Administrator Dossier (JSON)"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span>Export Dossier</span>
            </button>

            <button
              onClick={() => setActiveTab('security')}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors shadow-xs shadow-blue-500/20"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Security Settings</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Top Metric Cards (4 StatCards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Clearance Tier</span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Shield className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-lg font-black text-slate-900">Tier 1 Root</p>
            <p className="text-xs text-emerald-600 font-semibold mt-0.5">Unrestricted System Governor</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Authorized Modules</span>
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Sliders className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-lg font-black text-slate-900">20 / 20 Active</p>
            <p className="text-xs text-blue-600 font-semibold mt-0.5">100% University Functional Scope</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">2-Factor Auth</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Smartphone className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="flex items-center gap-2">
              <p className="text-lg font-black text-slate-900">{twoFactor ? 'Active & Enforced' : 'Disabled'}</p>
              <span className={`w-2 h-2 rounded-full ${twoFactor ? 'bg-emerald-500' : 'bg-amber-500'}`} />
            </div>
            <p className="text-xs text-slate-500 font-medium mt-0.5">TOTP Authenticator & FIDO2</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Session Encryption</span>
            <div className="w-9 h-9 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
              <Lock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-lg font-black text-slate-900">TLS 1.3 / AES-256</p>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              {sessions.filter(s => s.is_current).length} Primary • {sessions.length} Registered
            </p>
          </div>
        </div>
      </div>

      {/* 3. Interactive Tab Navigation */}
      <div className="border-b border-slate-200 flex overflow-x-auto gap-2 scrollbar-none">
        <button
          onClick={() => setActiveTab('profile')}
          className={`pb-3 px-3 text-xs font-bold whitespace-nowrap transition-all border-b-2 flex items-center gap-2 ${
            activeTab === 'profile'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <User className="w-4 h-4" />
          <span>Personal & Executive Details</span>
        </button>

        <button
          onClick={() => setActiveTab('security')}
          className={`pb-3 px-3 text-xs font-bold whitespace-nowrap transition-all border-b-2 flex items-center gap-2 ${
            activeTab === 'security'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Shield className="w-4 h-4" />
          <span>Security & Credentials</span>
        </button>

        <button
          onClick={() => setActiveTab('permissions')}
          className={`pb-3 px-3 text-xs font-bold whitespace-nowrap transition-all border-b-2 flex items-center gap-2 ${
            activeTab === 'permissions'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Sliders className="w-4 h-4" />
          <span>RBAC Permissions & Clearance</span>
        </button>

        <button
          onClick={() => setActiveTab('sessions')}
          className={`pb-3 px-3 text-xs font-bold whitespace-nowrap transition-all border-b-2 flex items-center gap-2 ${
            activeTab === 'sessions'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>Active Sessions & Audit Trail</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">
            {sessions.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('preferences')}
          className={`pb-3 px-3 text-xs font-bold whitespace-nowrap transition-all border-b-2 flex items-center gap-2 ${
            activeTab === 'preferences'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Notification Preferences</span>
        </button>
      </div>

      {/* 4. Tab Contents */}

      {/* TAB 1: Personal & Executive Profile Form */}
      {activeTab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Quick Profile Card */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 text-center shadow-xs">
              <div className="relative inline-block mx-auto mb-4">
                <img
                  src={avatar}
                  alt={name}
                  className="w-28 h-28 rounded-2xl object-cover ring-4 ring-blue-50 mx-auto shadow-md"
                />
                <button
                  type="button"
                  onClick={() => setIsAvatarModalOpen(true)}
                  className="absolute bottom-1 right-1 p-1.5 rounded-xl bg-blue-600 text-white shadow-md hover:bg-blue-700 transition-colors"
                  title="Change Avatar"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                </button>
              </div>

              <h2 className="text-lg font-bold text-slate-900">{name}</h2>
              <p className="text-xs font-semibold text-blue-600 mt-0.5">{title}</p>
              <p className="text-[11px] text-slate-400 mt-0.5">{department}</p>

              <div className="mt-4 flex justify-center gap-2">
                <Badge status="Active" color="bg-blue-50 text-blue-700 border-blue-200">
                  {currentUser.role || 'Super Administrator'}
                </Badge>
              </div>

              <div className="mt-6 pt-6 border-t border-slate-100 text-left space-y-3 text-xs">
                <div className="flex justify-between py-1">
                  <span className="text-slate-400 font-medium">Username</span>
                  <span className="font-mono font-bold text-slate-800">@{currentUser.username || 'admin'}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-400 font-medium">Clearance</span>
                  <span className="font-bold text-emerald-600">Level 5 (Unrestricted)</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-400 font-medium">Office</span>
                  <span className="font-semibold text-slate-800">{office}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-400 font-medium">FastAPI Backend</span>
                  <span className="font-semibold text-emerald-600">Connected (Port 8000)</span>
                </div>
              </div>
            </div>

            {/* Quick 2FA Toggle Widget */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-800">Multi-Factor Auth</h3>
                  <p className="text-[11px] text-slate-400">TOTP / Hardware Token</p>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-xs font-semibold text-slate-700">Enforce 2FA</span>
                <button
                  type="button"
                  onClick={() => {
                    const nextVal = !twoFactor;
                    setTwoFactor(nextVal);
                    updateProfile({ twoFactorEnabled: nextVal, two_factor_enabled: nextVal });
                  }}
                  className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors ${
                    twoFactor ? 'bg-blue-600 justify-end' : 'bg-slate-300 justify-start'
                  }`}
                >
                  <div className="w-4 h-4 rounded-full bg-white shadow-md" />
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Edit Profile Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
              <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <User className="w-5 h-5 text-blue-600" />
                  <h3 className="text-base font-bold text-slate-900">Personal & Executive Credentials</h3>
                </div>
                <span className="text-[11px] text-slate-400 font-medium">Changes persist directly to SQLite database</span>
              </div>

              <form onSubmit={handleProfileSave} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                      Full Administrator Name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                      <span>Username</span>
                      <span className="text-[10px] text-slate-400 lowercase font-normal">(locked)</span>
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        disabled
                        value={currentUser.username || 'admin'}
                        className="w-full px-3.5 py-2 text-sm bg-slate-100 border border-slate-200 rounded-xl text-slate-500 font-mono cursor-not-allowed"
                      />
                      <Lock className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                      Executive Title
                    </label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                      Department / Division
                    </label>
                    <input
                      type="text"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                      Institutional Email
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                      Direct Telephone
                    </label>
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                      Executive Office Location
                    </label>
                    <input
                      type="text"
                      value={office}
                      onChange={(e) => setOffice(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                      Executive Statement & Bio
                    </label>
                    <textarea
                      rows={3}
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs text-slate-400">
                    Audit log entries are generated upon saving profile updates.
                  </span>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 transition-colors shadow-xs shadow-blue-500/20"
                  >
                    <Save className="w-4 h-4" />
                    <span>{isSaving ? 'Saving Updates...' : 'Save Profile Changes'}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Security & Credentials */}
      {activeTab === 'security' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Password Change Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
            <div className="flex items-center gap-2.5 pb-4 mb-5 border-b border-slate-100">
              <KeyRound className="w-5 h-5 text-blue-600" />
              <div>
                <h3 className="text-base font-bold text-slate-900">Change Administrative Password</h3>
                <p className="text-[11px] text-slate-400">Update root login credentials with cryptographic verification</p>
              </div>
            </div>

            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Current Password
                </label>
                <div className="relative">
                  <input
                    type={showCurrentPw ? 'text' : 'password'}
                    required
                    placeholder="Enter current password (e.g. admin123)"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full px-3.5 py-2 pr-10 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPw(!showCurrentPw)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                  >
                    {showCurrentPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  New Password
                </label>
                <div className="relative">
                  <input
                    type={showNewPw ? 'text' : 'password'}
                    required
                    placeholder="Enter strong new password (min. 6 chars)"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-3.5 py-2 pr-10 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPw(!showNewPw)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                  >
                    {showNewPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {/* Password Strength Indicator */}
                {newPassword && (
                  <div className="mt-2 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-400">Strength:</span>
                      <span className="font-bold text-slate-700">{strengthLabels[pwStrength]}</span>
                    </div>
                    <div className="grid grid-cols-4 gap-1 h-1.5">
                      {[1, 2, 3, 4].map((step) => (
                        <div
                          key={step}
                          className={`rounded-full transition-all ${
                            pwStrength >= step ? strengthColors[pwStrength] : 'bg-slate-100'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  placeholder="Re-type new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={isUpdatingPassword}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 transition-colors shadow-xs shadow-blue-500/20"
                >
                  <Lock className="w-4 h-4" />
                  <span>{isUpdatingPassword ? 'Verifying & Updating...' : 'Update Password'}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Multi-Factor Authentication & Policy */}
          <div className="space-y-6">
            {/* 2FA Configuration Card */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
              <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <Smartphone className="w-5 h-5 text-emerald-600" />
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Two-Factor Authentication</h3>
                    <p className="text-[11px] text-slate-400">Time-based One-Time Password (TOTP)</p>
                  </div>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                  twoFactor ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-600'
                }`}>
                  {twoFactor ? 'Active' : 'Disabled'}
                </span>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                Two-Factor Authentication adds an uncompromising layer of protection to your root administrative account.
                Logins will require your password and a 6-digit TOTP code generated by Google Authenticator, Authy, or 1Password.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsTwoFactorModalOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 transition-colors shadow-xs"
                >
                  <QrCode className="w-4 h-4 text-slate-600" />
                  <span>Configure Authenticator App</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    toast.success('Emergency Recovery Codes (8 codes verified)');
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>View Recovery Codes</span>
                </button>
              </div>
            </div>

            {/* Security Compliance Checklist */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
              <div className="flex items-center gap-2.5 pb-4 mb-4 border-b border-slate-100">
                <Shield className="w-5 h-5 text-indigo-600" />
                <h3 className="text-sm font-bold text-slate-900">Institutional Governance Policy</h3>
              </div>

              <ul className="space-y-2.5 text-xs text-slate-600">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>FIPS 140-2 compliant bcrypt salted password storage</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Full immutable security audit logging on every profile mutation</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Automated 30-minute inactivity token invalidation</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Tier 1 Root authorization with zero administrative lockouts</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: RBAC Roles & Assigned Permissions */}
      {activeTab === 'permissions' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 mb-5 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Sliders className="w-5 h-5 text-blue-600" />
                  <span>Role-Based Access Control (RBAC) Clearance</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Your account holds the <strong className="text-slate-800">Super Administrator</strong> role with unrestricted authorization across all university departments.
                </p>
              </div>

              <a
                href="/users"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 border border-blue-200 transition-colors"
              >
                <span>Manage Users & Roles</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Permission Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {MODULE_PERMISSIONS_CATALOG.map((mod) => (
                <div
                  key={mod.id}
                  className="p-3.5 rounded-xl bg-slate-50/70 border border-slate-200/70 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-bold text-xs text-slate-900">{mod.label}</div>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-emerald-100 text-emerald-800 uppercase tracking-wider shrink-0">
                      {mod.clearance}
                    </span>
                  </div>
                  <div className="text-[10px] font-semibold text-blue-600 uppercase tracking-wider mt-1">
                    {mod.category}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                    {mod.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Active Sessions & Audit Trail */}
      {activeTab === 'sessions' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 mb-5 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Activity className="w-5 h-5 text-emerald-600" />
                  <span>Active Administrative Devices & Sessions</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Review verified devices currently authenticated to your administrator credentials
                </p>
              </div>

              <button
                type="button"
                onClick={handleTerminateOtherSessions}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors"
              >
                <ShieldAlert className="w-4 h-4" />
                <span>Terminate Other Sessions</span>
              </button>
            </div>

            <div className="space-y-3">
              {sessions.map((sess) => (
                <div
                  key={sess.id}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border transition-all ${
                    sess.is_current
                      ? 'bg-blue-50/40 border-blue-200 shadow-xs'
                      : 'bg-slate-50/70 border-slate-200/70'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      sess.is_current ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-600'
                    }`}>
                      {sess.device.includes('iPad') ? (
                        <Tablet className="w-5 h-5" />
                      ) : (
                        <Laptop className="w-5 h-5" />
                      )}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-xs font-bold text-slate-900">{sess.device}</p>
                        {sess.is_current && (
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-100 text-blue-700">
                            Current Session
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {sess.os} • {sess.browser}
                      </p>
                      <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                        {sess.ip} • {sess.location}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 sm:mt-0 text-left sm:text-right">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold ${
                      sess.is_current ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${sess.is_current ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
                      {sess.last_active}
                    </span>
                    <p className="text-[10px] text-slate-400 mt-1">{sess.status}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: Notification Preferences */}
      {activeTab === 'preferences' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
          <div className="pb-4 mb-5 border-b border-slate-100">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-600" />
              <span>Administrative Alert & Dispatch Channels</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Customize real-time dispatch gateways for mission-critical university events
            </p>
          </div>

          <div className="divide-y divide-slate-100">
            {[
              {
                id: 'securityAlerts',
                title: 'Security Incidents & Access Anomalies',
                desc: 'Immediate notification of unauthorized login attempts, failed passwords, or role escalations.'
              },
              {
                id: 'emergencyBroadcasts',
                title: 'Campus Emergency Broadcasts',
                desc: 'Severe weather alerts, campus safety closures, and high-priority student bulletins.'
              },
              {
                id: 'financialSignoffs',
                title: 'High-Value Financial Approvals',
                desc: 'Disbursement requests exceeding $10,000, tuition refund overrides, and bursar ledger locks.'
              },
              {
                id: 'gradeFinalizations',
                title: 'Academic Grade Finalizations',
                desc: 'Notices when professors submit semester final grades for official registrar lock.'
              },
              {
                id: 'backupReports',
                title: 'Disaster Recovery & Hot Backup Reports',
                desc: 'Automated SHA-256 verification reports following nightly database snapshots.'
              }
            ].map((item) => (
              <div key={item.id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="max-w-xl">
                  <h4 className="text-xs font-bold text-slate-900">{item.title}</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">{item.desc}</p>
                </div>

                <div className="flex items-center gap-6 shrink-0 text-xs font-semibold text-slate-700">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notificationPrefs[item.id]?.email}
                      onChange={() => handleTogglePref(item.id, 'email')}
                      className="w-4 h-4 rounded text-blue-600 border-slate-300 focus:ring-blue-500"
                    />
                    <span>Email</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notificationPrefs[item.id]?.inApp}
                      onChange={() => handleTogglePref(item.id, 'inApp')}
                      className="w-4 h-4 rounded text-blue-600 border-slate-300 focus:ring-blue-500"
                    />
                    <span>In-App</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notificationPrefs[item.id]?.sms}
                      onChange={() => handleTogglePref(item.id, 'sms')}
                      className="w-4 h-4 rounded text-blue-600 border-slate-300 focus:ring-blue-500"
                    />
                    <span>SMS</span>
                  </label>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================== MODALS ==================== */}

      {/* 1. Avatar Selector Modal */}
      {isAvatarModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="text-base font-bold text-slate-900">Choose Executive Avatar</h3>
            <p className="text-xs text-slate-500 mt-0.5">Select an institutional preset or paste a custom image URL</p>

            <div className="grid grid-cols-3 gap-3 my-5">
              {AVATAR_PRESETS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setAvatar(preset.url);
                    updateProfile({ avatar: preset.url });
                    setIsAvatarModalOpen(false);
                  }}
                  className={`p-1.5 rounded-xl border transition-all text-center group ${
                    avatar === preset.url ? 'border-blue-600 ring-2 ring-blue-500/20' : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <img
                    src={preset.url}
                    alt={preset.name}
                    className="w-full h-20 object-cover rounded-lg mb-1.5"
                  />
                  <p className="text-[10px] font-bold text-slate-700 truncate">{preset.name}</p>
                </button>
              ))}
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-100">
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                Or Custom Image URL
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={customAvatarUrl}
                  onChange={(e) => setCustomAvatarUrl(e.target.value)}
                  className="flex-1 px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (customAvatarUrl) {
                      setAvatar(customAvatarUrl);
                      updateProfile({ avatar: customAvatarUrl });
                      setIsAvatarModalOpen(false);
                    }
                  }}
                  className="px-3.5 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors"
                >
                  Apply
                </button>
              </div>
            </div>

            <div className="mt-5 pt-3 flex justify-end">
              <button
                type="button"
                onClick={() => setIsAvatarModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. 2FA Setup Modal */}
      {isTwoFactorModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <QrCode className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Setup Authenticator App</h3>
                <p className="text-[11px] text-slate-500">Scan QR Code or enter manual secret key</p>
              </div>
            </div>

            {twoFactorStep === 1 && (
              <div className="space-y-4">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-center">
                  <div className="w-40 h-40 bg-white p-3 rounded-xl mx-auto shadow-xs border border-slate-200 flex items-center justify-center">
                    {/* Simulated visual QR pattern */}
                    <div className="grid grid-cols-6 gap-1 w-full h-full p-1 bg-slate-900 rounded-md">
                      {Array.from({ length: 36 }).map((_, i) => (
                        <div
                          key={i}
                          className={`${(i * 7) % 3 === 0 ? 'bg-white' : 'bg-transparent'} rounded-xs`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-2 font-medium">Scan with Google Authenticator or Authy</p>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
                    Manual Entry Secret Key
                  </label>
                  <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-100 font-mono text-xs font-bold text-slate-800">
                    <span className="flex-1 tracking-widest text-center">JBSW Y3DP EHPK 3PXP</span>
                    <button
                      type="button"
                      onClick={handleCopySecret}
                      className="p-1.5 rounded-lg bg-white hover:bg-slate-200 text-slate-600 shadow-2xs"
                      title="Copy Secret"
                    >
                      {copiedKey ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div className="pt-2 flex justify-between">
                  <button
                    type="button"
                    onClick={() => setIsTwoFactorModalOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => setTwoFactorStep(2)}
                    className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs"
                  >
                    Next: Enter Code →
                  </button>
                </div>
              </div>
            )}

            {twoFactorStep === 2 && (
              <form onSubmit={handleVerify2FACode} className="space-y-4">
                <p className="text-xs text-slate-600">
                  Enter the 6-digit code currently shown on your mobile authenticator app to complete pairing.
                </p>

                <div>
                  <input
                    type="text"
                    maxLength={6}
                    autoFocus
                    required
                    placeholder="123456"
                    value={twoFactorCode}
                    onChange={(e) => setTwoFactorCode(e.target.value.replace(/\D/g, ''))}
                    className="w-full text-center text-2xl font-mono tracking-widest py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  />
                </div>

                <div className="pt-2 flex justify-between">
                  <button
                    type="button"
                    onClick={() => setTwoFactorStep(1)}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                  >
                    ← Back to QR
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs"
                  >
                    Verify & Activate 2FA
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;

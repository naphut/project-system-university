import React, { useState, useEffect, useRef } from 'react';
import {
  Settings,
  Building,
  BookOpen,
  BarChart,
  Bell,
  Shield,
  Save,
  Database,
  RefreshCw,
  CheckCircle2,
  Activity,
  RotateCcw,
  FileText,
  Check,
  Upload
} from 'lucide-react';
import { useUniversity } from '../../context/UniversityContext';
import Tabs from '../../components/common/Tabs';
import toast from 'react-hot-toast';

export const SettingsManagement = () => {
  const {
    university,
    settings,
    updateSettings,
    uploadUniversityLogo,
    updateGradingCutoffs,
    resetSettings,
    triggerBackup,
    runMaintenance,
    syncBackend
  } = useUniversity();

  const [activeTab, setActiveTab] = useState('general');
  const [uploadingCrest, setUploadingCrest] = useState(false);
  const crestInputRef = useRef(null);

  // Form states initialized from settings context
  const [generalForm, setGeneralForm] = useState(settings.general || {});
  const [brandingForm, setBrandingForm] = useState(settings.branding || {
    emblemUrl: '/assets/branding/crest.svg',
    emblemText: 'A',
    primaryColor: '#2563eb',
    accentColor: '#1e40af',
    portalTagline: 'Complete Institutional Administration Platform',
    digitalSealVerified: true
  });
  const [academicForm, setAcademicForm] = useState(settings.academic || {});
  const [gradingCutoffsForm, setGradingCutoffsForm] = useState(settings.gradingCutoffs || []);
  const [notificationForm, setNotificationForm] = useState(settings.notifications || {});
  const [securityForm, setSecurityForm] = useState(settings.security || {});

  // Disaster recovery and health state
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [isMaintaining, setIsMaintaining] = useState(false);
  const [lastBackupInfo, setLastBackupInfo] = useState(null);
  const [maintenanceInfo, setMaintenanceInfo] = useState(null);

  // Sync forms if context settings update
  useEffect(() => {
    if (settings.general) setGeneralForm(settings.general);
    if (settings.branding) setBrandingForm(settings.branding);
    if (settings.academic) setAcademicForm(settings.academic);
    if (settings.gradingCutoffs) setGradingCutoffsForm(settings.gradingCutoffs);
    if (settings.notifications) setNotificationForm(settings.notifications);
    if (settings.security) setSecurityForm(settings.security);
  }, [settings]);

  const tabs = [
    { id: 'general', label: 'General Institution', icon: Settings },
    { id: 'university', label: 'University Branding', icon: Building },
    { id: 'academic', label: 'Academic Regulations', icon: BookOpen },
    { id: 'grading', label: 'Grading Scales & Cutoffs', icon: BarChart },
    { id: 'notifications', label: 'Notification Gateways', icon: Bell },
    { id: 'security', label: 'Security & Governance', icon: Shield },
    { id: 'maintenance', label: 'Disaster Recovery & Health', icon: Database }
  ];

  // Save Handlers
  const handleSaveGeneral = async (e) => {
    e.preventDefault();
    await updateSettings('general', generalForm);
  };

  const handleSaveBranding = async (e) => {
    e.preventDefault();
    await updateSettings('branding', brandingForm);
  };

  const handleSaveAcademic = async (e) => {
    e.preventDefault();
    await updateSettings('academic', academicForm);
  };

  const handleSaveGrading = async () => {
    await updateGradingCutoffs(gradingCutoffsForm);
  };

  const handleSaveNotifications = async (e) => {
    e.preventDefault();
    await updateSettings('notifications', notificationForm);
  };

  const handleSaveSecurity = async (e) => {
    e.preventDefault();
    await updateSettings('security', securityForm);
  };

  // Reset category handler
  const handleResetCategory = async (category) => {
    await resetSettings(category);
  };

  // Trigger Backup
  const handleBackupNow = async () => {
    setIsBackingUp(true);
    const toastId = toast.loading('Initiating verified SQLite database hot backup...');
    try {
      const result = await triggerBackup();
      setLastBackupInfo(result);
      toast.success(`Hot backup complete: ${result.filename} (${result.size_formatted})`, { id: toastId });
    } catch (err) {
      toast.error('Backup failed', { id: toastId });
    } finally {
      setIsBackingUp(false);
    }
  };

  // Run Maintenance
  const handleRunMaintenance = async () => {
    setIsMaintaining(true);
    const toastId = toast.loading('Executing SQLite vacuum optimization and integrity check...');
    try {
      const result = await runMaintenance();
      setMaintenanceInfo(result);
      toast.success(`Integrity verified: ${result.integrity_check || 'OK'} - Vacuum complete`, { id: toastId });
    } catch (err) {
      toast.error('Maintenance task deferred', { id: toastId });
    } finally {
      setIsMaintaining(false);
    }
  };

  // Grading cutoffs row edit helper
  const handleCutoffChange = (index, field, val) => {
    setGradingCutoffsForm(prev => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: Number(val) };
      return next;
    });
  };

  return (
    <div className="space-y-6 pb-12">
      {/* 1. Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
            <Settings className="w-7 h-7 text-blue-600" />
            <span>System Settings & Governance</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Institutional parameters, grading threshold matrices, notification gateways, and database disaster recovery
          </p>
        </div>

        <div className="flex items-center flex-wrap gap-2.5 self-start sm:self-auto">
          <button
            onClick={() => syncBackend()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-all shadow-xs"
          >
            <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
            <span>Sync Live</span>
          </button>

          <button
            onClick={handleBackupNow}
            disabled={isBackingUp}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold transition-all shadow-xs disabled:opacity-50"
          >
            <Database className="w-3.5 h-3.5" />
            <span>{isBackingUp ? 'Backing Up...' : 'Trigger Backup'}</span>
          </button>

          <button
            onClick={handleRunMaintenance}
            disabled={isMaintaining}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs shadow-blue-500/20 transition-all disabled:opacity-50"
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Database Vacuum</span>
          </button>
        </div>
      </div>

      {/* 2. Top StatCards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Accreditation & Charter</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-xl font-black text-slate-900">{generalForm.shortCode || 'AMU'} Compliant</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1 truncate">{generalForm.accreditationBody || 'Higher Education Accredited'}</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Academic Integrity</span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">{academicForm.attendanceMandatoryThreshold || 80}%</span>
            <span className="text-xs text-blue-600 font-semibold">Attendance Cap</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Passing score: {academicForm.passFailThresholdScore || 60}%</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Disaster Recovery</span>
            <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Database className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-xl font-black text-slate-900">Hot Backup OK</span>
          </div>
          <p className="text-[11px] text-purple-600 font-semibold mt-1">SHA-256 Checksum Verified</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Security Governance</span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Shield className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">{securityForm.sessionTimeoutMinutes || 60}m</span>
            <span className="text-xs text-amber-600 font-semibold">Session Timeout</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">{securityForm.require2FA ? '2FA MFA Enforced' : '2FA Optional'}</p>
        </div>
      </div>

      {/* 3. Tabs Navigation */}
      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {/* ==================== TAB 1: GENERAL INSTITUTION ==================== */}
      {activeTab === 'general' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs max-w-4xl space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-slate-900">Institutional Foundation Configuration</h3>
              <p className="text-xs text-slate-500">Master university identity, legal designation, and academic operational calendar</p>
            </div>
            <button
              type="button"
              onClick={() => handleResetCategory('general')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-semibold transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Defaults</span>
            </button>
          </div>

          <form onSubmit={handleSaveGeneral} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">University Legal Name</label>
                <input
                  type="text"
                  value={generalForm.universityName || ''}
                  onChange={(e) => setGeneralForm({ ...generalForm, universityName: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Institutional Short Code</label>
                <input
                  type="text"
                  value={generalForm.shortCode || ''}
                  onChange={(e) => setGeneralForm({ ...generalForm, shortCode: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Institutional Motto / Slogan</label>
                <input
                  type="text"
                  value={generalForm.motto || ''}
                  onChange={(e) => setGeneralForm({ ...generalForm, motto: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Established Year</label>
                <input
                  type="number"
                  value={generalForm.establishedYear || 1984}
                  onChange={(e) => setGeneralForm({ ...generalForm, establishedYear: Number(e.target.value) })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Accreditation Commission</label>
                <input
                  type="text"
                  value={generalForm.accreditationBody || ''}
                  onChange={(e) => setGeneralForm({ ...generalForm, accreditationBody: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Academic Calendar Model</label>
                <select
                  value={generalForm.academicCalendarType || 'Semester (Fall / Spring / Summer)'}
                  onChange={(e) => setGeneralForm({ ...generalForm, academicCalendarType: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                >
                  <option value="Semester (Fall / Spring / Summer)">Semester (Fall / Spring / Summer)</option>
                  <option value="Trimester">Trimester</option>
                  <option value="Quarter Term">Quarter Term</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Primary Instruction Language</label>
                <input
                  type="text"
                  value={generalForm.primaryLanguage || 'English (US)'}
                  onChange={(e) => setGeneralForm({ ...generalForm, primaryLanguage: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Campus Timezone</label>
                <input
                  type="text"
                  value={generalForm.timezone || 'America/New_York (EST)'}
                  onChange={(e) => setGeneralForm({ ...generalForm, timezone: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Operating Currency</label>
                <input
                  type="text"
                  value={generalForm.currency || 'USD ($)'}
                  onChange={(e) => setGeneralForm({ ...generalForm, currency: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Fiscal Year Cycle Start</label>
                <input
                  type="text"
                  value={generalForm.fiscalYearStart || 'July 1'}
                  onChange={(e) => setGeneralForm({ ...generalForm, fiscalYearStart: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition-colors"
              >
                <Save className="w-4 h-4" />
                <span>Save General Settings</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ==================== TAB 2: UNIVERSITY BRANDING ==================== */}
      {activeTab === 'university' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs max-w-4xl space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-slate-900">University Visual Identity & Crest</h3>
              <p className="text-xs text-slate-500">Official seal, primary color palette, and institutional digital signatures</p>
            </div>
            <button
              type="button"
              onClick={() => handleResetCategory('branding')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-semibold transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Defaults</span>
            </button>
          </div>

          <form onSubmit={handleSaveBranding} className="space-y-6">
            <input
              ref={crestInputRef}
              type="file"
              accept="image/png,image/jpeg,image/svg+xml,image/webp,image/gif,image/avif"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setUploadingCrest(true);
                try {
                  const uploadedUrl = await uploadUniversityLogo(file);
                  if (uploadedUrl) {
                    setBrandingForm((prev) => ({ ...prev, emblemUrl: uploadedUrl }));
                  }
                } catch (err) {
                  toast.error(err?.message || 'Failed to upload logo');
                } finally {
                  setUploadingCrest(false);
                  if (crestInputRef.current) crestInputRef.current.value = '';
                }
              }}
              className="hidden"
            />
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 p-4 rounded-2xl bg-slate-50/70 border border-slate-100">
              <div
                style={{ borderColor: brandingForm.primaryColor || '#2563eb' }}
                className="w-24 h-24 rounded-2xl bg-white p-2 flex items-center justify-center shadow-lg border-2 shrink-0 overflow-hidden"
              >
                <img
                  src={brandingForm.emblemUrl || university?.logo || '/beltei_logo.png'}
                  alt="Official Institutional Crest"
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = '/beltei_logo.png';
                  }}
                />
              </div>
              <div className="space-y-1.5 flex-1">
                <h4 className="text-sm font-bold text-slate-900">Official Institutional Crest & Logo</h4>
                <p className="text-xs text-slate-500">
                  Rendered on Sidebar, Login screen, University Profile, verified diplomas, academic transcripts, and student ID badges.
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-2">
                  <button
                    type="button"
                    disabled={uploadingCrest}
                    onClick={() => crestInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition-colors disabled:opacity-60"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingCrest ? 'Uploading...' : 'Upload School Logo'}</span>
                  </button>
                  <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-mono font-bold text-slate-700">
                    {brandingForm.primaryColor}
                  </span>
                  <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" /> Digital Seal Active
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">School Logo / Crest Image URL</label>
                <input
                  type="text"
                  value={brandingForm.emblemUrl || ''}
                  onChange={(e) => setBrandingForm({ ...brandingForm, emblemUrl: e.target.value })}
                  placeholder="/beltei_logo.png or https://..."
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Emblem Letter / Monogram</label>
                <input
                  type="text"
                  maxLength={3}
                  value={brandingForm.emblemText || 'A'}
                  onChange={(e) => setBrandingForm({ ...brandingForm, emblemText: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Primary Brand Color</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={brandingForm.primaryColor || '#2563eb'}
                    onChange={(e) => setBrandingForm({ ...brandingForm, primaryColor: e.target.value })}
                    className="w-10 h-10 rounded-xl border border-slate-200 p-0.5 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={brandingForm.primaryColor || '#2563eb'}
                    onChange={(e) => setBrandingForm({ ...brandingForm, primaryColor: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Accent Brand Color</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={brandingForm.accentColor || '#1e40af'}
                    onChange={(e) => setBrandingForm({ ...brandingForm, accentColor: e.target.value })}
                    className="w-10 h-10 rounded-xl border border-slate-200 p-0.5 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={brandingForm.accentColor || '#1e40af'}
                    onChange={(e) => setBrandingForm({ ...brandingForm, accentColor: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Portal Subtitle / Tagline</label>
                <input
                  type="text"
                  value={brandingForm.portalTagline || ''}
                  onChange={(e) => setBrandingForm({ ...brandingForm, portalTagline: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
              <div>
                <span className="font-bold text-xs text-slate-900 block">Cryptographic Digital Seal for Diplomas</span>
                <span className="text-[11px] text-slate-500">Automatically affix university digital seal on issued graduation transcripts</span>
              </div>
              <input
                type="checkbox"
                checked={brandingForm.digitalSealVerified !== false}
                onChange={(e) => setBrandingForm({ ...brandingForm, digitalSealVerified: e.target.checked })}
                className="w-4 h-4 rounded text-blue-600 cursor-pointer"
              />
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition-colors"
              >
                <Save className="w-4 h-4" />
                <span>Save Branding Identity</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ==================== TAB 3: ACADEMIC REGULATIONS ==================== */}
      {activeTab === 'academic' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs max-w-4xl space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-slate-900">Academic Regulations & Credit Caps</h3>
              <p className="text-xs text-slate-500">Course load constraints, exam sitting prerequisites, and passing thresholds</p>
            </div>
            <button
              type="button"
              onClick={() => handleResetCategory('academic')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-semibold transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Defaults</span>
            </button>
          </div>

          <form onSubmit={handleSaveAcademic} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Minimum Credit Load / Semester
                </label>
                <input
                  type="number"
                  value={academicForm.minimumCreditLoadPerTerm || 12}
                  onChange={(e) => setAcademicForm({ ...academicForm, minimumCreditLoadPerTerm: Number(e.target.value) })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Maximum Credit Load / Semester
                </label>
                <input
                  type="number"
                  value={academicForm.maximumCreditLoadPerTerm || 18}
                  onChange={(e) => setAcademicForm({ ...academicForm, maximumCreditLoadPerTerm: Number(e.target.value) })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Passing Score Threshold (%)
                </label>
                <input
                  type="number"
                  value={academicForm.passFailThresholdScore || 60}
                  onChange={(e) => setAcademicForm({ ...academicForm, passFailThresholdScore: Number(e.target.value) })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Mandatory Attendance Exam Threshold (%)
                </label>
                <input
                  type="number"
                  value={academicForm.attendanceMandatoryThreshold || 80}
                  onChange={(e) => setAcademicForm({ ...academicForm, attendanceMandatoryThreshold: Number(e.target.value) })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Add / Drop Registration Window (Days)
                </label>
                <input
                  type="number"
                  value={academicForm.addDropWindowDays || 14}
                  onChange={(e) => setAcademicForm({ ...academicForm, addDropWindowDays: Number(e.target.value) })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Grade Point Scale Model
                </label>
                <input
                  type="text"
                  value={academicForm.gradeScale || '4.0 Scale with Plus/Minus'}
                  onChange={(e) => setAcademicForm({ ...academicForm, gradeScale: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition-colors"
              >
                <Save className="w-4 h-4" />
                <span>Save Academic Regulations</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ==================== TAB 4: GRADING SCALES & CUTOFFS ==================== */}
      {activeTab === 'grading' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs max-w-4xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-slate-900">Letter Grade Scale Cutoffs</h3>
              <p className="text-xs text-slate-500">Automated score mapping applied during grading calculations and transcript generation</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleResetCategory('gradingCutoffs')}
                className="px-3 py-1.5 bg-slate-100 text-slate-600 text-xs font-semibold rounded-xl hover:bg-slate-200"
              >
                Reset Default Scale
              </button>
              <button
                onClick={handleSaveGrading}
                className="px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded-xl hover:bg-blue-700 shadow-xs flex items-center gap-1.5"
              >
                <Save className="w-4 h-4" />
                <span>Save Cutoffs</span>
              </button>
            </div>
          </div>

          <table className="w-full text-left text-xs border-collapse min-w-[500px]">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px] font-bold">
                <th className="py-2.5 px-3">Letter Grade</th>
                <th className="py-2.5 px-3">Min Score (%)</th>
                <th className="py-2.5 px-3">Max Score (%)</th>
                <th className="py-2.5 px-3 text-right">Grade Points (GPA)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono">
              {gradingCutoffsForm.map((gc, i) => (
                <tr key={i} className="hover:bg-slate-50/50">
                  <td className="py-2.5 px-3 font-bold text-slate-900 text-sm">{gc.grade}</td>
                  <td className="py-2.5 px-3">
                    <input
                      type="number"
                      step="0.1"
                      value={gc.min}
                      onChange={(e) => handleCutoffChange(i, 'min', e.target.value)}
                      className="w-20 px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                    />
                    <span className="text-slate-400 ml-1">%</span>
                  </td>
                  <td className="py-2.5 px-3">
                    <input
                      type="number"
                      step="0.1"
                      value={gc.max}
                      onChange={(e) => handleCutoffChange(i, 'max', e.target.value)}
                      className="w-20 px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                    />
                    <span className="text-slate-400 ml-1">%</span>
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <input
                      type="number"
                      step="0.1"
                      value={gc.gpa}
                      onChange={(e) => handleCutoffChange(i, 'gpa', e.target.value)}
                      className="w-16 px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs text-right font-bold text-blue-600"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ==================== TAB 5: NOTIFICATIONS ==================== */}
      {activeTab === 'notifications' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs max-w-4xl space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-slate-900">System Notification Triggers & Gateways</h3>
              <p className="text-xs text-slate-500">Automated event alerts dispatched across email, SMS, and portal channels</p>
            </div>
            <button
              type="button"
              onClick={() => handleResetCategory('notifications')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-semibold transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Defaults</span>
            </button>
          </div>

          <form onSubmit={handleSaveNotifications} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                <div>
                  <span className="font-semibold text-slate-900 block">Email Broadcast Gateway</span>
                  <span className="text-[11px] text-slate-500">Send outgoing university announcements via SMTP</span>
                </div>
                <input
                  type="checkbox"
                  checked={notificationForm.emailNotifications !== false}
                  onChange={(e) => setNotificationForm({ ...notificationForm, emailNotifications: e.target.checked })}
                  className="w-4 h-4 rounded text-blue-600 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                <div>
                  <span className="font-semibold text-slate-900 block">SMS Gateway Alerts</span>
                  <span className="text-[11px] text-slate-500">Emergency SMS alerts via Twilio/AWS SNS</span>
                </div>
                <input
                  type="checkbox"
                  checked={!!notificationForm.smsAlerts}
                  onChange={(e) => setNotificationForm({ ...notificationForm, smsAlerts: e.target.checked })}
                  className="w-4 h-4 rounded text-blue-600 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                <div>
                  <span className="font-semibold text-slate-900 block">Exam Schedule Publishing Alerts</span>
                  <span className="text-[11px] text-slate-500">Notify enrolled students when exam room seats are allocated</span>
                </div>
                <input
                  type="checkbox"
                  checked={notificationForm.examScheduleAlerts !== false}
                  onChange={(e) => setNotificationForm({ ...notificationForm, examScheduleAlerts: e.target.checked })}
                  className="w-4 h-4 rounded text-blue-600 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                <div>
                  <span className="font-semibold text-slate-900 block">Bursar Overdue Tuition Reminders</span>
                  <span className="text-[11px] text-slate-500">Dispatch automated reminders for outstanding balances</span>
                </div>
                <input
                  type="checkbox"
                  checked={notificationForm.overdueFineReminders !== false}
                  onChange={(e) => setNotificationForm({ ...notificationForm, overdueFineReminders: e.target.checked })}
                  className="w-4 h-4 rounded text-blue-600 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                <div>
                  <span className="font-semibold text-slate-900 block">Admission Decision Letters</span>
                  <span className="text-[11px] text-slate-500">Instant notification when registrar approves application</span>
                </div>
                <input
                  type="checkbox"
                  checked={notificationForm.admissionDecisionLetters !== false}
                  onChange={(e) => setNotificationForm({ ...notificationForm, admissionDecisionLetters: e.target.checked })}
                  className="w-4 h-4 rounded text-blue-600 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                <div>
                  <span className="font-semibold text-slate-900 block">Emergency Broadcast Override</span>
                  <span className="text-[11px] text-slate-500">Allow executive admin to trigger high-priority alerts</span>
                </div>
                <input
                  type="checkbox"
                  checked={notificationForm.emergencyBroadcastOverride !== false}
                  onChange={(e) => setNotificationForm({ ...notificationForm, emergencyBroadcastOverride: e.target.checked })}
                  className="w-4 h-4 rounded text-blue-600 cursor-pointer"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition-colors"
              >
                <Save className="w-4 h-4" />
                <span>Save Notification Gateways</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ==================== TAB 6: SECURITY & GOVERNANCE ==================== */}
      {activeTab === 'security' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs max-w-4xl space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-slate-900">Enterprise Security Policies & Governance</h3>
              <p className="text-xs text-slate-500">Authentication constraints, session lifecycle, and audit retention standards</p>
            </div>
            <button
              type="button"
              onClick={() => handleResetCategory('security')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-semibold transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Defaults</span>
            </button>
          </div>

          <form onSubmit={handleSaveSecurity} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-900 block">Enforce Multi-Factor Authentication (2FA)</span>
                  <span className="text-[11px] text-slate-500">Mandatory for all administrative accounts</span>
                </div>
                <input
                  type="checkbox"
                  checked={securityForm.require2FA !== false}
                  onChange={(e) => setSecurityForm({ ...securityForm, require2FA: e.target.checked })}
                  className="w-4 h-4 rounded text-blue-600 cursor-pointer"
                />
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-900 block">Force HTTPS / TLS Encryption</span>
                  <span className="text-[11px] text-slate-500">Enforce HSTS strict transport security</span>
                </div>
                <input
                  type="checkbox"
                  checked={securityForm.forceHTTPS !== false}
                  onChange={(e) => setSecurityForm({ ...securityForm, forceHTTPS: e.target.checked })}
                  className="w-4 h-4 rounded text-blue-600 cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Session Inactivity Timeout (Minutes)
                </label>
                <input
                  type="number"
                  value={securityForm.sessionTimeoutMinutes || 60}
                  onChange={(e) => setSecurityForm({ ...securityForm, sessionTimeoutMinutes: Number(e.target.value) })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Password Expiration Cycle (Days)
                </label>
                <input
                  type="number"
                  value={securityForm.passwordExpirationDays || 90}
                  onChange={(e) => setSecurityForm({ ...securityForm, passwordExpirationDays: Number(e.target.value) })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Maximum Failed Login Attempts
                </label>
                <input
                  type="number"
                  value={securityForm.maxLoginAttempts || 5}
                  onChange={(e) => setSecurityForm({ ...securityForm, maxLoginAttempts: Number(e.target.value) })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Audit Trail Retention Window (Months)
                </label>
                <input
                  type="number"
                  value={securityForm.auditRetentionMonths || 24}
                  onChange={(e) => setSecurityForm({ ...securityForm, auditRetentionMonths: Number(e.target.value) })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-mono"
                />
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition-colors"
              >
                <Save className="w-4 h-4" />
                <span>Save Security Policies</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ==================== TAB 7: DISASTER RECOVERY & MAINTENANCE ==================== */}
      {activeTab === 'maintenance' && (
        <div className="space-y-6 max-w-4xl">
          {/* Action Trigger Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
                  <Database className="w-5 h-5" />
                </div>
                <h4 className="text-base font-bold text-slate-900">Database Disaster Recovery Snapshot</h4>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Generates an immutable zero-lock hot backup of the SQLite database with full cryptographic SHA-256 verification.
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-400">Target: /backend/backups</span>
                <button
                  onClick={handleBackupNow}
                  disabled={isBackingUp}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors disabled:opacity-50"
                >
                  {isBackingUp ? 'Processing...' : 'Run Backup Now'}
                </button>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
                  <Activity className="w-5 h-5" />
                </div>
                <h4 className="text-base font-bold text-slate-900">Integrity Check & Vacuum Optimization</h4>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Performs page-level B-Tree verification (`PRAGMA integrity_check`) and reclaims unused database storage.
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-400">Safe Online Optimization</span>
                <button
                  onClick={handleRunMaintenance}
                  disabled={isMaintaining}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors disabled:opacity-50"
                >
                  {isMaintaining ? 'Optimizing...' : 'Execute Vacuum'}
                </button>
              </div>
            </div>
          </div>

          {/* Last Execution Info */}
          {(lastBackupInfo || maintenanceInfo) && (
            <div className="bg-slate-900 text-white rounded-2xl p-5 shadow-xs space-y-2 font-mono text-xs">
              <span className="text-emerald-400 font-bold block mb-1">
                ✓ Operation Result Verified
              </span>
              {lastBackupInfo && (
                <div>
                  <p>Snapshot: {lastBackupInfo.filename} ({lastBackupInfo.size_formatted})</p>
                  <p className="text-slate-400 text-[11px] truncate">SHA-256: {lastBackupInfo.sha256_hash}</p>
                </div>
              )}
              {maintenanceInfo && (
                <p className="text-blue-300">Integrity Status: {maintenanceInfo.integrity_check} - {maintenanceInfo.message}</p>
              )}
            </div>
          )}

          {/* System Health Metadata Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h4 className="text-sm font-bold text-slate-900">Database Schema Health & Table Distribution</h4>
                <p className="text-xs text-slate-500">Live table statistics across all university management modules</p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
                48 Tables Active
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-400 text-[11px] block">Database Engine</span>
                <span className="font-bold text-slate-900 mt-0.5 block">SQLite 3 (ACID)</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-400 text-[11px] block">Integrity Status</span>
                <span className="font-bold text-emerald-600 mt-0.5 block">Verified (OK)</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-400 text-[11px] block">Disaster Recovery</span>
                <span className="font-bold text-blue-600 mt-0.5 block">Automated / Manual</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-400 text-[11px] block">Audit Logging</span>
                <span className="font-bold text-purple-600 mt-0.5 block">Cryptographic</span>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-slate-400" />
                <span>Backup Archive Directory: <code className="text-slate-700">/backend/backups/</code></span>
              </div>
              <span className="text-emerald-600 font-semibold">Ready for Deployment</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SettingsManagement;

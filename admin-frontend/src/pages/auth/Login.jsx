import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  GraduationCap,
  Phone,
  ShieldCheck,
  AlertCircle,
  Bell,
  ArrowRight,
  MapPin,
  Clock
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useUniversity } from '../../context/UniversityContext';
import { api } from '../../api/apiClient';

export const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { isKhmer } = useLanguage();
  const { university, settings } = useUniversity();
  const [logoError, setLogoError] = useState(false);
  const [liveStats, setLiveStats] = useState({ students_count: 0, programs_count: 0, teachers_count: 0, faculties_count: 0 });

  const loginLogo = university?.logo || settings?.branding?.emblemUrl || '/beltei_logo.png';

  useEffect(() => {
    setLogoError(false);
  }, [loginLogo]);

  useEffect(() => {
    api.getUniversityStatistics()
      .then((data) => {
        if (data) setLiveStats(data);
      })
      .catch(() => {});
  }, []);

  // Authentication State (clean production form — no hardcoded demo passwords)
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('admin');
  const [errorMessage, setErrorMessage] = useState('');

  // Role Tab switch (sets account identifier hint only; user enters real password)
  const handleTabChange = (role) => {
    setActiveTab(role);
    setErrorMessage('');
    if (role === 'admin') {
      setUsername('admin');
    } else if (role === 'registrar') {
      setUsername('registrar');
    } else if (role === 'bursar') {
      setUsername('finance');
    }
  };

  // Submit Handler
  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    setErrorMessage('');

    if (!username.trim() || !password.trim()) {
      setErrorMessage(isKhmer ? 'សូមបញ្ចូលឈ្មោះគណនី និងពាក្យសម្ងាត់' : 'Please enter both username and password');
      return;
    }

    setLoading(true);
    try {
      const res = await login(username.trim(), password);
      setLoading(false);
      if (res?.success) {
        toast.success(isKhmer ? 'ចូលប្រើប្រាស់បានជោគជ័យ!' : 'Signed in successfully!');
        navigate('/dashboard');
      } else if (res?.error) {
        setErrorMessage(res.error);
      }
    } catch (err) {
      setLoading(false);
      setErrorMessage(
        err?.message || (isKhmer ? 'ឈ្មោះគណនី ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវ' : 'Invalid username or password. Please verify your credentials.')
      );
    }
  };

  return (
    <div className="max-w-6xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch py-4">
      {/* ==================== LEFT COLUMN: UNIVERSITY LIFE, PRESTIGE & ANNOUNCEMENTS ==================== */}
      <div className="lg:col-span-6 flex flex-col justify-between p-8 sm:p-10 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl backdrop-blur-xl relative overflow-hidden">
        {/* Subtle decorative background accent */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-blue-900/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-amber-950/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-6">
          {/* Official University Header */}
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white p-1.5 shadow-lg border-2 border-amber-400/50 flex items-center justify-center shrink-0 overflow-hidden">
              {!logoError ? (
                <img
                  src={loginLogo}
                  alt={university?.name || 'University Logo'}
                  className="w-full h-full object-contain"
                  onError={() => setLogoError(true)}
                />
              ) : (
                <div className="w-full h-full bg-slate-900 rounded-xl flex flex-col items-center justify-center p-1 text-center">
                  <GraduationCap className="w-6 h-6 text-amber-400" />
                  <span className="text-[9px] font-black tracking-widest text-amber-300">
                    {(university?.code || 'AMU').slice(0, 4)}
                  </span>
                </div>
              )}
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-400/10 text-amber-300 border border-amber-400/20 mb-1">
                <span>{isKhmer ? 'សាកលវិទ្យាល័យកម្រិតស្ដង់ដារជាតិ' : 'Accredited Higher Education Institution'}</span>
              </div>
              <h1 className="text-2xl font-black text-white tracking-tight">
                {university?.name || 'BELTEI International University'}
              </h1>
              <p className="text-xs text-slate-400 font-medium italic">
                "{university?.motto || 'Scientia • Veritas • Virtus'}" ({isKhmer ? 'ចំណេះដឹង • ការពិត • គុណធម៌' : 'Knowledge, Truth, Virtue'})
              </p>
            </div>
          </div>

          {/* Campus Photography Hero Card */}
          <div className="relative rounded-2xl overflow-hidden border border-slate-800 shadow-xl group">
            <div className="h-44 w-full relative">
              <img
                src="https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=1000&auto=format&fit=crop&q=80"
                alt="University Central Campus"
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 brightness-90"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />
              
              {/* Campus Location Badge */}
              <div className="absolute top-3 left-3 flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900/80 backdrop-blur-md border border-slate-700 text-xs font-medium text-white shadow-sm">
                <MapPin className="w-3.5 h-3.5 text-amber-400" />
                <span>{isKhmer ? 'ទីតាំងកណ្តាល • រាជធានីភ្នំពេញ' : 'Central Campus • Phnom Penh'}</span>
              </div>

              {/* Bottom Caption on Campus Photo */}
              <div className="absolute bottom-3 left-4 right-4">
                <h3 className="font-bold text-base text-white drop-shadow">
                  {isKhmer ? 'មជ្ឈមណ្ឌលឧត្តមភាពនៃការសិក្សាស្រាវជ្រាវ និងការច្នៃប្រឌិត' : 'Center for Academic Excellence & Research'}
                </h3>
                <p className="text-xs text-slate-300 mt-0.5">
                  {isKhmer
                    ? `គ្រប់គ្រងនិស្សិត ${liveStats.students_count} នាក់ និងមហាវិទ្យាល័យចំនួន ${liveStats.faculties_count} (Live Database)`
                    : `Managing ${liveStats.students_count} enrolled students across ${liveStats.faculties_count} faculties (Live Database)`}
                </p>
              </div>
            </div>
          </div>

          {/* University Key Highlights (Live Database Statistics) */}
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3.5 rounded-2xl bg-slate-800/60 border border-slate-700/60 text-center">
              <div className="text-lg font-black text-amber-300 font-mono">{liveStats.students_count}</div>
              <div className="text-[11px] text-slate-300 font-medium mt-0.5">{isKhmer ? 'និស្សិតកំពុងសិក្សា' : 'Enrolled Students'}</div>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-800/60 border border-slate-700/60 text-center">
              <div className="text-lg font-black text-sky-300 font-mono">{liveStats.programs_count}</div>
              <div className="text-[11px] text-slate-300 font-medium mt-0.5">{isKhmer ? 'កម្មវិធីសិក្សា' : 'Degree Programs'}</div>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-800/60 border border-slate-700/60 text-center">
              <div className="text-lg font-black text-emerald-300 font-mono">{liveStats.teachers_count}</div>
              <div className="text-[11px] text-slate-300 font-medium mt-0.5">{isKhmer ? 'សាស្ត្រាចារ្យ' : 'Faculty Scholars'}</div>
            </div>
          </div>

          {/* Official Academic Announcements (Notice Board) */}
          <div className="p-4 rounded-2xl bg-slate-800/40 border border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-200">
              <span className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-amber-400" />
                <span>{isKhmer ? 'សេចក្តីជូនដំណឹងការិយាល័យសិក្សា' : 'Official Academic Notices'}</span>
              </span>
              <span className="text-[11px] text-amber-400 font-mono">{university?.term || 'Semester 2 (2025-2026)'}</span>
            </div>
            <div className="text-xs text-slate-300 space-y-1.5 leading-relaxed">
              <p className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                <span>{isKhmer ? 'ប្រព័ន្ធគ្រប់គ្រងសាកលវិទ្យាល័យភ្ជាប់ទិន្នន័យផ្ទាល់រវាង Admin, Teacher, Student និង Parent Portals។' : 'Unified University Management System synchronizing Admin, Teacher, Student, and Parent Portals in real time.'}</span>
              </p>
              <p className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                <span>{isKhmer ? 'រាល់ការចូលប្រើត្រូវបានផ្ទៀងផ្ទាត់សុវត្ថិភាព JWT & Role-Based Access Control។' : 'All administrative sessions are protected by JWT authentication and Role-Based Access Control.'}</span>
              </p>
            </div>
          </div>
        </div>

        {/* IT Helpdesk & Support Information */}
        <div className="mt-6 pt-4 border-t border-slate-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <Phone className="w-3.5 h-3.5 text-amber-400" />
            <span>{isKhmer ? 'ផ្នែកជំនួយបច្ចេកវិទ្យា (IT Helpdesk):' : 'IT Helpdesk:'}</span>
            <span className="text-slate-200 font-mono font-semibold">{university?.phone || '+855 23 999 992'}</span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-400">
            <Clock className="w-3.5 h-3.5 text-slate-500" />
            <span>{isKhmer ? 'ច័ន្ទ - សុក្រ 8:00 - 17:00' : 'Mon - Fri, 8:00 AM - 5:00 PM'}</span>
          </div>
        </div>
      </div>

      {/* ==================== RIGHT COLUMN: OFFICIAL PORTAL SIGN-IN FORM ==================== */}
      <div className="lg:col-span-6 flex flex-col justify-between p-8 sm:p-10 rounded-3xl bg-slate-900/95 border border-slate-800 shadow-2xl backdrop-blur-xl relative">
        <div className="space-y-6">
          {/* Header & Title */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-amber-400 tracking-wider uppercase flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-amber-400" />
                <span>{isKhmer ? 'ការិយាល័យកណ្តាល' : 'Administrative Gateway'}</span>
              </span>
              <span className="text-xs text-slate-400 font-mono">{university?.code || 'BIU'}</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              {isKhmer ? 'ចូលប្រើប្រាស់ប្រព័ន្ធ' : 'Sign In to Portal'}
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              {isKhmer ? 'សូមបញ្ចូលគណនីសាកលវិទ្យាល័យរបស់អ្នកដើម្បីចាប់ផ្តើម' : 'Enter your university administrative credentials to access services.'}
            </p>
          </div>

          {/* Role / Office Tabs (Clean & Human) */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-300">
              {isKhmer ? 'ជ្រើសរើសតួនាទីសាកល្បង (Quick Role Selector):' : 'Select Account Role:'}
            </label>
            <div className="grid grid-cols-3 gap-2 p-1 rounded-2xl bg-slate-950 border border-slate-800">
              <button
                type="button"
                onClick={() => handleTabChange('admin')}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-all text-center cursor-pointer ${
                  activeTab === 'admin'
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white hover:bg-slate-900'
                }`}
              >
                {isKhmer ? 'ថ្នាក់ដឹកនាំ' : 'Administrator'}
              </button>
              <button
                type="button"
                onClick={() => handleTabChange('registrar')}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-all text-center cursor-pointer ${
                  activeTab === 'registrar'
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white hover:bg-slate-900'
                }`}
              >
                {isKhmer ? 'ការិយាល័យសិក្សា' : 'Registrar'}
              </button>
              <button
                type="button"
                onClick={() => handleTabChange('bursar')}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-all text-center cursor-pointer ${
                  activeTab === 'bursar'
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white hover:bg-slate-900'
                }`}
              >
                {isKhmer ? 'ហិរញ្ញវត្ថុ' : 'Finance'}
              </button>
            </div>
          </div>

          {/* Error Message Display */}
          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-start gap-2.5 text-xs text-rose-300">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Username / Email Input */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {isKhmer ? 'ឈ្មោះគណនី ឬ អ៊ីមែលសាកលវិទ្យាល័យ' : 'University Email or User ID'}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin"
                  className="w-full pl-10 pr-4 py-2.5 text-sm text-white bg-slate-950 border border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors placeholder:text-slate-500"
                />
              </div>
            </div>

            {/* Password Input */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  {isKhmer ? 'ពាក្យសម្ងាត់' : 'Password'}
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs text-blue-400 hover:text-blue-300 hover:underline font-medium"
                >
                  {isKhmer ? 'ភ្លេចពាក្យសម្ងាត់?' : 'Forgot Password?'}
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-10 py-2.5 text-sm text-white bg-slate-950 border border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors placeholder:text-slate-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Remember Me Checkbox */}
            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-700 bg-slate-950 text-blue-600 focus:ring-blue-500 cursor-pointer"
                />
                <span className="text-xs text-slate-300">
                  {isKhmer ? 'ចងចាំការចូលប្រើលើឧបករណ៍នេះ' : 'Remember my account on this device'}
                </span>
              </label>
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 rounded-xl text-sm font-bold text-white bg-blue-600 hover:bg-blue-500 active:scale-[0.99] transition-all shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>{isKhmer ? 'កំពុងផ្ទៀងផ្ទាត់...' : 'Authenticating...'}</span>
                  </>
                ) : (
                  <>
                    <span>{isKhmer ? 'ចូលប្រើប្រព័ន្ធ' : 'Sign In'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Security Notice Footer */}
        <div className="mt-6 pt-4 border-t border-slate-800 text-xs text-slate-500 flex items-center justify-between">
          <span>{isKhmer ? 'សូមចាកចេញពីប្រព័ន្ធបន្ទាប់ពីប្រើប្រាស់រួច។' : 'Please sign out when finished.'}</span>
          <a
            href={`mailto:${university?.email || 'info@beltei.edu.kh'}`}
            className="text-slate-400 hover:text-slate-200 transition-colors"
          >
            {isKhmer ? 'ត្រូវការជំនួយ?' : 'Need Help?'}
          </a>
        </div>
      </div>
    </div>
  );
};

export default Login;

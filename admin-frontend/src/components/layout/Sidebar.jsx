import React from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  BookOpen,
  GraduationCap,
  Users,
  FileCheck,
  CalendarCheck2,
  Calendar,
  ClipboardCheck,
  Award,
  BarChart3,
  CircleDollarSign,
  Library,
  Briefcase,
  Trophy,
  Megaphone,
  FileText,
  FileSpreadsheet,
  ShieldCheck,
  Settings,
  X,
  LogOut,
  User
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useUniversity } from '../../context/UniversityContext';
import { useLanguage } from '../../context/LanguageContext';

export const Sidebar = ({ isMobileOpen, setIsMobileOpen }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();
  const { university, admissions, graduations, notifications, settings } = useUniversity();
  const { t } = useLanguage();

  const brandLogo = university?.logo || settings?.branding?.emblemUrl || '/beltei_logo.png';
  const brandName = (university?.name || settings?.general?.universityName || 'APEX UNIVERSITY').toUpperCase();

  const pendingAdmissions = admissions.filter(a => a.status === 'Under Review' || a.status === 'Interview Scheduled').length;
  const pendingGrad = graduations.filter(g => !g.registrarApproval).length;
  const unreadNotifs = notifications.filter(n => !n.read).length;

  const navItems = [
    {
      group: t('sidebar.groups.overview', 'Overview'),
      items: [
        { path: "/dashboard", label: t('sidebar.items.dashboard.label', 'Dashboard'), icon: LayoutDashboard }
      ]
    },
    {
      group: t('sidebar.groups.institutional', 'Institutional & Academics'),
      items: [
        { path: "/university", label: t('sidebar.items.university.label', 'University Mgmt'), icon: Building2, subtitle: t('sidebar.items.university.subtitle', 'Campuses, Buildings, Rooms, Faculties') },
        { path: "/academic", label: t('sidebar.items.academic.label', 'Academic Mgmt'), icon: BookOpen, subtitle: t('sidebar.items.academic.subtitle', 'Semesters, Curricula, Courses, Classes') },
        { path: "/schedule", label: t('sidebar.items.schedule.label', 'Class Schedules'), icon: Calendar, subtitle: t('sidebar.items.schedule.subtitle', 'Timetables & Conflict Matrix') }
      ]
    },
    {
      group: t('sidebar.groups.people', 'People & Admissions'),
      items: [
        { path: "/students", label: t('sidebar.items.students.label', 'Student Management'), icon: GraduationCap, subtitle: t('sidebar.items.students.subtitle', 'Profiles, IDs, Guardians, History') },
        { path: "/teachers", label: t('sidebar.items.teachers.label', 'Teacher Management'), icon: Users, subtitle: t('sidebar.items.teachers.subtitle', 'Faculty Profiles, Qualifications, Assign') },
        { path: "/admission", label: t('sidebar.items.admission.label', 'Admissions'), icon: FileCheck, badge: pendingAdmissions > 0 ? `${pendingAdmissions}` : null, subtitle: t('sidebar.items.admission.subtitle', 'Review, Exams, Letters, Accounts') },
        { path: "/enrollment", label: t('sidebar.items.enrollment.label', 'Course Enrollment'), icon: CalendarCheck2, subtitle: t('sidebar.items.enrollment.subtitle', 'Registrations, Add/Drop, Approvals') }
      ]
    },
    {
      group: t('sidebar.groups.operations', 'Academic Operations'),
      items: [
        { path: "/attendance", label: t('sidebar.items.attendance.label', 'Attendance'), icon: ClipboardCheck, subtitle: t('sidebar.items.attendance.subtitle', 'Student/Faculty Roll Call & Rules') },
        { path: "/examination", label: t('sidebar.items.examination.label', 'Examinations'), icon: Award, subtitle: t('sidebar.items.examination.subtitle', 'Exams, Schedules, Rooms, Results') },
        { path: "/grades", label: t('sidebar.items.grades.label', 'Grade Management'), icon: BarChart3, subtitle: t('sidebar.items.grades.subtitle', 'GPA/CGPA, Scores, Transcripts') },
        { path: "/graduation", label: t('sidebar.items.graduation.label', 'Graduation'), icon: Trophy, badge: pendingGrad > 0 ? `${pendingGrad}` : null, subtitle: t('sidebar.items.graduation.subtitle', 'Clearance, Approvals, Diplomas') }
      ]
    },
    {
      group: t('sidebar.groups.adminFinance', 'Administration & Finance'),
      items: [
        { path: "/finance", label: t('sidebar.items.finance.label', 'Finance Management'), icon: CircleDollarSign, subtitle: t('sidebar.items.finance.subtitle', 'Tuition, Invoices, Receipts, Fees') },
        { path: "/library", label: t('sidebar.items.library.label', 'Library Management'), icon: Library, subtitle: t('sidebar.items.library.subtitle', 'Catalog, Circulation, Fines') },
        { path: "/hr", label: t('sidebar.items.hr.label', 'HR Management'), icon: Briefcase, subtitle: t('sidebar.items.hr.subtitle', 'Staff Directory, Leave, Payroll') }
      ]
    },
    {
      group: t('sidebar.groups.communications', 'Communications & Records'),
      items: [
        { path: "/communication", label: t('sidebar.items.communication.label', 'Communication'), icon: Megaphone, badge: unreadNotifs > 0 ? `${unreadNotifs}` : null, subtitle: t('sidebar.items.communication.subtitle', 'Notices, Email, Events, Chat') },
        { path: "/documents", label: t('sidebar.items.documents.label', 'Document Center'), icon: FileText, subtitle: t('sidebar.items.documents.subtitle', 'Certificates, Templates, Transcripts') },
        { path: "/reports", label: t('sidebar.items.reports.label', 'Analytical Reports'), icon: FileSpreadsheet, subtitle: t('sidebar.items.reports.subtitle', 'Cross-modular Exports & Audits') }
      ]
    },
    {
      group: t('sidebar.groups.governance', 'System & Governance'),
      items: [
        { path: "/users", label: t('sidebar.items.users.label', 'Users & Permissions'), icon: ShieldCheck, subtitle: t('sidebar.items.users.subtitle', 'Roles, Permissions, Audit Trail') },
        { path: "/settings", label: t('sidebar.items.settings.label', 'System Settings'), icon: Settings, subtitle: t('sidebar.items.settings.subtitle', 'Academic Rules, Branding, Security') },
        { path: "/profile", label: t('sidebar.items.profile.label', 'Admin Profile'), icon: User, subtitle: t('sidebar.items.profile.subtitle', 'Account, Credentials, Security') }
      ]
    }
  ];

  const handleNavClick = () => {
    if (window.innerWidth < 1024 && setIsMobileOpen) {
      setIsMobileOpen(false);
    }
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-xs lg:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 w-72 bg-slate-900 text-slate-300 flex flex-col border-r border-slate-800 transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-800/80 bg-slate-950/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white p-1 flex items-center justify-center shadow-lg shadow-indigo-500/20 ring-2 ring-white/10 shrink-0 overflow-hidden">
              <img
                src={brandLogo}
                alt="University Logo"
                className="w-full h-full object-contain"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = "/beltei_logo.png";
                }}
              />
            </div>
            <div className="min-w-0">
              <h1
                title={brandName}
                className="text-sm font-bold tracking-tight text-white flex items-center gap-1.5"
              >
                <span className="truncate max-w-[140px]">{brandName}</span>
                <span className="px-1.5 py-0.5 text-[9px] font-extrabold uppercase bg-blue-500/20 text-blue-400 rounded-md border border-blue-500/30 shrink-0">
                  ERP
                </span>
              </h1>
              <p className="text-[11px] text-slate-400 truncate">{t('sidebar.brandSub', 'Admin Control Center')}</p>
            </div>
          </div>
          {setIsMobileOpen && (
            <button
              onClick={() => setIsMobileOpen(false)}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 lg:hidden"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Navigation Link Groups */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6 scrollbar-thin">
          {navItems.map((group, gIdx) => (
            <div key={gIdx} className="space-y-1">
              <div className="px-3 pb-1 text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                {group.group}
              </div>
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={handleNavClick}
                    className={`group flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-150 ${
                      isActive
                        ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
                    }`}
                  >
                    <div className="flex items-center gap-3 truncate">
                      <Icon
                        className={`w-4 h-4 shrink-0 transition-transform group-hover:scale-110 ${
                          isActive ? 'text-white' : 'text-slate-400 group-hover:text-blue-400'
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </div>

                    {item.badge && (
                      <span
                        className={`ml-2 px-1.5 py-0.5 text-[10px] rounded-full font-bold leading-none ${
                          isActive
                            ? 'bg-white text-blue-600'
                            : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </div>
          ))}
        </div>

        {/* Current Admin Footer Profile */}
        <div className="p-4 border-t border-slate-800/80 bg-slate-950/40">
          <div className="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-900/60 border border-slate-800">
            <div
              onClick={() => {
                navigate('/profile');
                if (window.innerWidth < 1024 && setIsMobileOpen) setIsMobileOpen(false);
              }}
              className="flex items-center gap-2.5 min-w-0 flex-1 cursor-pointer hover:opacity-80 transition-opacity"
              title="View Administrator Profile"
            >
              <div className="relative shrink-0">
                <img
                  src={currentUser.avatar}
                  alt="avatar"
                  className="w-9 h-9 rounded-lg object-cover ring-1 ring-slate-700"
                />
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-1 ring-slate-900" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white truncate hover:text-blue-400 transition-colors">
                  {currentUser.name}
                </p>
                <p className="text-[10px] text-slate-400 truncate">{currentUser.role || 'Super Administrator'}</p>
              </div>
            </div>
            <button
              onClick={() => {
                logout();
                navigate('/login');
              }}
              title="Sign Out & Go to Login Form"
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
export default Sidebar;

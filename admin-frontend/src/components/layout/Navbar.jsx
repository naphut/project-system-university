import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Menu,
  Search,
  Bell,
  Calendar,
  Building,
  Plus,
  ChevronDown,
  User,
  Settings,
  LogOut,
  CheckCircle2,
  AlertTriangle,
  Info,
  Globe
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useUniversity } from '../../context/UniversityContext';
import { useLanguage } from '../../context/LanguageContext';

export const Navbar = ({ onOpenSidebar, onOpenSearch }) => {
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();
  const {
    semesters,
    selectedSemester,
    setSelectedSemester,
    campuses,
    notifications,
    markNotificationAsRead,
    backendConnected,
    backendStatus,
    syncBackend
  } = useUniversity();

  const [selectedCampus, setSelectedCampus] = useState(campuses[0]?.name || 'Main Campus');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const { language, toggleLanguage, t } = useLanguage();

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 sm:px-6 backdrop-blur-md">
      {/* Left section: Hamburger & Search */}
      <div className="flex items-center gap-3 sm:gap-4 flex-1">
        <button
          onClick={onOpenSidebar}
          className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 lg:hidden"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Global Search Button */}
        <button
          onClick={onOpenSearch}
          className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-slate-100/80 text-slate-400 hover:text-slate-600 text-xs sm:text-sm font-medium transition-colors w-48 sm:w-72"
        >
          <Search className="w-4 h-4 text-slate-400" />
          <span className="truncate">{t('nav.searchPlaceholder', 'Search records...')}</span>
          <kbd className="ml-auto hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-bold text-slate-400 bg-white border border-slate-200 rounded">
            ⌘K
          </kbd>
        </button>

        {/* Semester selector */}
        <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-100/80 border border-slate-200 text-xs text-slate-700">
          <Calendar className="w-3.5 h-3.5 text-blue-600" />
          <select
            value={selectedSemester}
            onChange={(e) => setSelectedSemester(e.target.value)}
            className="bg-transparent font-semibold focus:outline-none cursor-pointer pr-1"
          >
            {semesters.map((s) => (
              <option key={s.id} value={s.name}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        {/* Campus selector */}
        <div className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-100/80 border border-slate-200 text-xs text-slate-700">
          <Building className="w-3.5 h-3.5 text-indigo-600" />
          <select
            value={selectedCampus}
            onChange={(e) => setSelectedCampus(e.target.value)}
            className="bg-transparent font-semibold focus:outline-none cursor-pointer pr-1"
          >
            {campuses.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Right section: Quick actions & User menu */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Live Backend Connection Indicator (hidden when 200 OK) */}
        {!backendConnected && (
          <button
            onClick={() => syncBackend()}
            title={`FastAPI Backend: ${backendStatus.code} (${backendStatus.url}) - Click to sync`}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-xs transition-all"
          >
            <span className="w-2 h-2 rounded-full bg-amber-500" />
            <span className="font-semibold text-amber-800">Offline</span>
          </button>
        )}

        {/* Language Switcher Pill */}
        <div className="relative">
          <button
            onClick={() => toggleLanguage()}
            title={language === 'km' ? 'ប្តូរទៅភាសាអង់គ្លេស (Switch to English)' : 'ប្តូរទៅភាសាខ្មែរ (Switch to Khmer)'}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-all shadow-xs hover:border-slate-300 cursor-pointer"
          >
            {language === 'km' ? (
              <>
                <span className="text-base leading-none">🇰🇭</span>
                <span className="font-semibold text-slate-800">ខ្មែរ</span>
              </>
            ) : (
              <>
                <span className="text-base leading-none">🇬🇧</span>
                <span className="font-semibold text-slate-800">EN</span>
              </>
            )}
            <span className="text-[10px] text-slate-400 font-mono uppercase bg-white border border-slate-200 px-1 py-0.5 rounded">
              {language === 'km' ? 'KM' : 'EN'}
            </span>
          </button>
        </div>

        {/* Quick Add Button */}
        <div className="relative group hidden sm:block shrink-0">
          <button
            onClick={() => navigate('/students')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs shadow-blue-500/30 transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span className="whitespace-nowrap">{t('nav.newAdmission', 'New Admission')}</span>
          </button>
        </div>

        {/* Notification Bell */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 rounded-xl text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white shadow-xs">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white p-4 shadow-xl border border-slate-200 z-50 animate-in fade-in-0 zoom-in-95 duration-150">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3">
                <h4 className="text-sm font-bold text-slate-900">{t('nav.notifications', 'Notifications')}</h4>
                <span className="text-[11px] font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">
                  {unreadCount} {t('nav.unread', 'unread')}
                </span>
              </div>
              <div className="space-y-2.5 max-h-72 overflow-y-auto">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    onClick={() => markNotificationAsRead(n.id)}
                    className={`p-2.5 rounded-xl border transition-colors cursor-pointer text-left ${
                      n.read
                        ? 'bg-slate-50/50 border-slate-100 opacity-70'
                        : 'bg-blue-50/40 border-blue-100 hover:bg-blue-50/70'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      {n.type === 'warning' ? (
                        <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                      ) : n.type === 'success' ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      ) : (
                        <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-slate-800">{n.title}</p>
                        <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{n.message}</p>
                        <span className="text-[10px] text-slate-400 mt-1 block">{n.time}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-3 pt-2 border-t border-slate-100 text-center">
                <button
                  onClick={() => {
                    navigate('/communication');
                    setShowNotifications(false);
                  }}
                  className="text-xs font-semibold text-blue-600 hover:underline"
                >
                  {t('nav.viewAllNotifs', 'View All Notifications & Announcements →')}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* User Profile Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-100 transition-colors"
          >
            <img
              src={currentUser.avatar}
              alt=""
              className="w-8 h-8 rounded-lg object-cover ring-1 ring-slate-200"
            />
            <div className="hidden md:block text-left">
              <p className="text-xs font-bold text-slate-800 leading-tight">{currentUser.name}</p>
              <p className="text-[10px] font-medium text-slate-400">{currentUser.role}</p>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white py-2 shadow-xl border border-slate-200 z-50 animate-in fade-in-0 zoom-in-95 duration-150">
              <div className="px-4 py-2 border-b border-slate-100">
                <p className="text-xs font-bold text-slate-800">{currentUser.name}</p>
                <p className="text-[11px] text-slate-400 truncate">{currentUser.email}</p>
              </div>
              <button
                onClick={() => {
                  navigate('/profile');
                  setShowProfileMenu(false);
                }}
                className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-blue-600 text-left"
              >
                <User className="w-4 h-4 text-slate-400" />
                <span>{t('nav.myProfile', 'My Profile')}</span>
              </button>
              <button
                onClick={() => {
                  navigate('/settings');
                  setShowProfileMenu(false);
                }}
                className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-blue-600 text-left"
              >
                <Settings className="w-4 h-4 text-slate-400" />
                <span>{t('nav.systemSettings', 'System Settings')}</span>
              </button>
              <button
                onClick={() => {
                  toggleLanguage();
                  setShowProfileMenu(false);
                }}
                className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-blue-600 text-left"
              >
                <Globe className="w-4 h-4 text-slate-400" />
                <span>{language === 'km' ? 'ភាសា៖ ខ្មែរ (ចុចប្តូរ EN)' : 'Language: English (Switch to KM)'}</span>
              </button>
              <div className="my-1 border-t border-slate-100" />
              <button
                onClick={() => {
                  setShowProfileMenu(false);
                  logout();
                  navigate('/login');
                }}
                className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 text-left"
              >
                <LogOut className="w-4 h-4 text-rose-500" />
                <span>{t('nav.signOut', 'Sign Out')}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
export default Navbar;

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  Search,
  LogOut,
  User,
  GraduationCap,
  Sparkles,
  ExternalLink,
  CheckCheck,
  CreditCard
} from 'lucide-react';
import { useStudentAuth } from '../../context/StudentAuthContext';
import { useStudentPortal } from '../../context/StudentPortalContext';

export const StudentNavbar = ({ onOpenSearch }) => {
  const { student, logout } = useStudentAuth();
  const currentStudent = student || {};
  const { universityInfo, notifications = [], markNotificationRead, markAllNotificationsRead } = useStudentPortal() || {};
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const navigate = useNavigate();

  const unreadCount = (notifications || []).filter((n) => !n.read).length;

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 lg:px-8 py-2.5 transition-all">
      <div className="flex items-center justify-between gap-4">
        {/* Left Side: Term Badge & Student Status */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-indigo-50 border border-indigo-100 whitespace-nowrap">
            <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></span>
            <span className="text-xs font-semibold text-indigo-900">{universityInfo?.term || currentStudent.currentSemester || 'Semester 2 (2025-2026)'}</span>
            <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 bg-indigo-200/60 text-indigo-900 rounded-md">
              {(currentStudent.yearLevel || 'Student').split('(')[0].trim()}
            </span>
          </div>

          <span className="hidden xl:inline-block text-xs text-slate-300">|</span>

          <div className="hidden xl:flex items-center gap-2 text-xs text-slate-500 whitespace-nowrap">
            <GraduationCap className="w-4 h-4 text-indigo-600 shrink-0" />
            <span className="font-semibold text-slate-700 truncate max-w-[200px]">{currentStudent.faculty || currentStudent.program || 'Undergraduate Program'}</span>
          </div>
        </div>

        {/* Center: Search Launcher */}
        <div className="flex-1 min-w-[200px] max-w-md mx-2 hidden sm:block">
          <button
            onClick={onOpenSearch}
            className="w-full flex items-center justify-between gap-2 px-3.5 py-1.5 text-xs text-slate-400 bg-slate-100/80 hover:bg-slate-100 hover:text-slate-600 border border-slate-200/80 rounded-xl transition-all shadow-2xs"
          >
            <div className="flex items-center gap-2 min-w-0">
              <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate whitespace-nowrap">Search courses, grades, documents...</span>
            </div>
            <kbd className="hidden sm:inline-block shrink-0 px-1.5 py-0.5 text-[10px] font-mono font-medium text-slate-500 bg-white border border-slate-200 rounded shadow-2xs">
              ⌘K
            </kbd>
          </button>
        </div>

        {/* Right Side: Actions & Profile */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={onOpenSearch}
            className="sm:hidden p-2 text-slate-600 hover:text-indigo-600 hover:bg-slate-100 rounded-lg"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setShowNotifications(!showNotifications);
                setShowProfileMenu(false);
              }}
              className="relative p-2 text-slate-600 hover:text-indigo-600 hover:bg-slate-100 rounded-xl transition-colors"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center ring-2 ring-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150">
                <div className="p-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
                  <div className="flex items-center gap-2">
                    <h4 className="text-xs font-bold text-slate-900">Notifications</h4>
                    {unreadCount > 0 && (
                      <span className="px-1.5 py-0.5 text-[10px] font-semibold bg-rose-100 text-rose-700 rounded-full">
                        {unreadCount} new
                      </span>
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllNotificationsRead}
                      className="text-[11px] text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      Mark all read
                    </button>
                  )}
                </div>

                <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                  {notifications.length === 0 ? (
                    <p className="p-4 text-center text-xs text-slate-400">No notifications.</p>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        onClick={() => {
                          markNotificationRead(n.id);
                          if (n.link) navigate(n.link);
                          setShowNotifications(false);
                        }}
                        className={`p-3 text-xs hover:bg-slate-50 cursor-pointer transition-colors flex items-start gap-2.5 ${
                          !n.read ? 'bg-indigo-50/40' : ''
                        }`}
                      >
                        <span
                          className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                            !n.read ? 'bg-indigo-500 ring-2 ring-indigo-200' : 'bg-slate-300'
                          }`}
                        />
                        <div className="flex-1">
                          <p className="font-semibold text-slate-800">{n.title}</p>
                          <p className="text-slate-600 mt-0.5">{n.message}</p>
                          <p className="text-[10px] text-slate-400 mt-1">{n.time}</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="p-2 border-t border-slate-100 text-center bg-slate-50/50">
                  <button
                    onClick={() => {
                      navigate('/notifications');
                      setShowNotifications(false);
                    }}
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
                  >
                    View All Notifications <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Student Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setShowProfileMenu(!showProfileMenu);
                setShowNotifications(false);
              }}
              className="flex items-center gap-2 p-1.5 rounded-2xl hover:bg-slate-100 transition-colors"
            >
              <img
                src={currentStudent.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                alt={currentStudent.name || 'Student'}
                className="w-8 h-8 rounded-full object-cover ring-2 ring-indigo-500/30 shadow-xs"
              />
              <div className="text-left hidden lg:block">
                <p className="text-xs font-bold text-slate-900 leading-tight">{currentStudent.name || 'Student'}</p>
                <p className="text-[11px] text-indigo-600 font-semibold">ID: {currentStudent.studentId || '—'}</p>
              </div>
            </button>

            {showProfileMenu && (
              <div className="absolute right-0 mt-2 w-64 bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150">
                <div className="p-4 border-b border-slate-100 bg-slate-50/80">
                  <p className="text-xs font-bold text-slate-900">{currentStudent.name || 'Student'}</p>
                  <p className="text-[11px] text-slate-500 font-mono">ID: {currentStudent.studentId || '—'}</p>
                  <div className="mt-2 pt-2 border-t border-slate-200/60 flex items-center justify-between text-[11px] text-slate-600">
                    <span>Current CGPA:</span>
                    <span className="font-extrabold text-indigo-600">
                      {currentStudent.academicProgress?.cgpa ? currentStudent.academicProgress.cgpa.toFixed(2) : (currentStudent.cgpa != null ? Number(currentStudent.cgpa).toFixed(2) : '0.00')}
                    </span>
                  </div>
                </div>

                <div className="p-1.5 space-y-0.5 text-xs">
                  <button
                    onClick={() => {
                      navigate('/profile');
                      setShowProfileMenu(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors"
                  >
                    <User className="w-4 h-4 text-slate-400" />
                    <span>My Dossier & Profile</span>
                  </button>
                  <button
                    onClick={() => {
                      navigate('/student-id');
                      setShowProfileMenu(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors"
                  >
                    <CreditCard className="w-4 h-4 text-slate-400" />
                    <span>Digital Student ID Card</span>
                  </button>
                  <button
                    onClick={() => {
                      navigate('/grades');
                      setShowProfileMenu(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors"
                  >
                    <Sparkles className="w-4 h-4 text-slate-400" />
                    <span>Academic Transcript</span>
                  </button>
                </div>

                <div className="p-1.5 border-t border-slate-100">
                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      logout();
                      navigate('/login');
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-rose-600 hover:bg-rose-50 transition-colors text-xs font-semibold"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default StudentNavbar;

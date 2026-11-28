import React, { useState } from 'react';
import {
  Bell,
  LogOut,
  User,
  ShieldCheck,
  CheckCircle2,
  ExternalLink
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useParentAuth } from '../../context/ParentAuthContext';
import { useParentPortal } from '../../context/ParentPortalContext';
import ChildSwitcher from '../common/ChildSwitcher';

export const ParentNavbar = () => {
  const { parent, logout } = useParentAuth();
  const { notifications, markNotificationRead, markAllNotificationsRead } = useParentPortal();
  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const navigate = useNavigate();

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <header className="sticky top-0 z-30 h-16 bg-slate-900/90 border-b border-slate-800 backdrop-blur-xl px-4 sm:px-6 flex items-center justify-between">
      {/* Left side: Guardian portal badge */}
      <div className="flex items-center gap-3">
        <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-teal-950/60 border border-teal-800/80 rounded-full">
          <ShieldCheck className="w-4 h-4 text-teal-400" />
          <span className="text-xs font-semibold text-teal-300">Guardian Verified Session</span>
        </div>
      </div>

      {/* Right side controls: Child switcher, Notifications, Profile */}
      <div className="flex items-center gap-3 sm:gap-4">
        {/* Quick Child Switcher */}
        <ChildSwitcher variant="navbar" />

        {/* Notifications Icon & Drawer */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotifMenu(!showNotifMenu);
              setShowProfileMenu(false);
            }}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 relative transition-colors"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifMenu && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl z-50 overflow-hidden backdrop-blur-xl animate-fadeIn">
              <div className="p-3.5 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-white uppercase tracking-wider">Notifications</span>
                  {unreadCount > 0 && (
                    <span className="text-[10px] bg-rose-950 text-rose-300 font-bold px-2 py-0.5 rounded-full border border-rose-800">
                      {unreadCount} New
                    </span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllNotificationsRead}
                    className="text-[11px] text-teal-400 hover:text-teal-300 font-semibold"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div className="divide-y divide-slate-800/80 max-h-80 overflow-y-auto">
                {notifications.slice(0, 4).map((n) => (
                  <div
                    key={n.id}
                    onClick={() => {
                      markNotificationRead(n.id);
                      if (n.link) navigate(n.link);
                      setShowNotifMenu(false);
                    }}
                    className={`p-3.5 text-left cursor-pointer transition-colors ${
                      n.read ? 'hover:bg-slate-800/50' : 'bg-teal-950/20 hover:bg-teal-950/40'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h4 className={`text-xs font-semibold ${n.read ? 'text-slate-300' : 'text-white font-bold'}`}>
                        {n.title}
                      </h4>
                      <span className="text-[10px] text-teal-400 bg-teal-950 px-1.5 py-0.5 rounded border border-teal-800/60 shrink-0 font-medium">
                        {n.childName}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2">{n.message}</p>
                    <span className="text-[10px] text-slate-500 mt-1.5 block">{n.time}</span>
                  </div>
                ))}
              </div>

              <div className="p-2.5 bg-slate-950/60 border-t border-slate-800 text-center">
                <button
                  onClick={() => {
                    navigate('/notifications');
                    setShowNotifMenu(false);
                  }}
                  className="text-xs text-teal-400 hover:text-teal-300 font-bold inline-flex items-center gap-1"
                >
                  <span>View All Alerts</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Parent Profile Menu */}
        <div className="relative">
          <button
            onClick={() => {
              setShowProfileMenu(!showProfileMenu);
              setShowNotifMenu(false);
            }}
            className="flex items-center gap-2 p-1.5 rounded-2xl hover:bg-slate-800 transition-colors"
          >
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-teal-600 to-cyan-500 text-white flex items-center justify-center font-bold text-xs shadow-md shadow-teal-500/20">
              <User className="w-4 h-4" />
            </div>
            <div className="hidden md:block text-left">
              <span className="text-xs font-bold text-white block leading-tight">{parent?.name || 'Parent Guardian'}</span>
              <span className="text-[10px] text-slate-400 block leading-tight">Guardian</span>
            </div>
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-64 bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl z-50 overflow-hidden backdrop-blur-xl animate-fadeIn p-2 space-y-1">
              <div className="px-3 py-2 border-b border-slate-800">
                <p className="text-xs font-bold text-white">{parent?.name}</p>
                <p className="text-[10px] text-slate-400">{parent?.email}</p>
                <span className="inline-flex items-center gap-1 text-[10px] text-teal-400 mt-1 font-semibold">
                  <CheckCircle2 className="w-3 h-3" />
                  ID: {parent?.guardianId}
                </span>
              </div>

              <button
                onClick={() => {
                  navigate('/student-profile');
                  setShowProfileMenu(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 rounded-xl transition-colors text-left"
              >
                <User className="w-4 h-4 text-teal-400" />
                <span>Student Institutional File</span>
              </button>

              <button
                onClick={logout}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 rounded-xl transition-colors text-left"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out of Portal</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default ParentNavbar;

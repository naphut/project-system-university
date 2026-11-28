import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCheck,
  CheckCircle2,
  Award,
  Calendar,
  DollarSign,
  Megaphone,
  ExternalLink
} from 'lucide-react';
import { useParentPortal } from '../../context/ParentPortalContext';
import Badge from '../../components/common/Badge';

export const ParentNotifications = () => {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useParentPortal();
  const [filter, setFilter] = useState('all');
  const [childFilter, setChildFilter] = useState('all');
  const navigate = useNavigate();

  const getIcon = (category) => {
    switch (category) {
      case 'academics':
        return <Award className="w-5 h-5 text-teal-400" />;
      case 'attendance':
        return <Calendar className="w-5 h-5 text-emerald-400" />;
      case 'finance':
        return <DollarSign className="w-5 h-5 text-cyan-400" />;
      default:
        return <Megaphone className="w-5 h-5 text-amber-400" />;
    }
  };

  const getBadge = (category) => {
    switch (category) {
      case 'academics':
        return <Badge variant="teal">Academics</Badge>;
      case 'attendance':
        return <Badge variant="emerald">Attendance</Badge>;
      case 'finance':
        return <Badge variant="cyan">Finance</Badge>;
      default:
        return <Badge variant="amber">Announcement</Badge>;
    }
  };

  const filtered = notifications.filter((n) => {
    const matchesFilter =
      filter === 'all' ||
      (filter === 'unread' && !n.read) ||
      n.category === filter;
    const matchesChild =
      childFilter === 'all' ||
      n.childName.toLowerCase().includes(childFilter.toLowerCase());
    return matchesFilter && matchesChild;
  });

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Guardian Notification Center</h1>
          <p className="text-slate-400 text-sm mt-1">
            Real-time notifications regarding children's exam grades, attendance logs, and university notices.
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={markAllNotificationsRead}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-teal-950/80 hover:bg-teal-900/80 text-teal-300 rounded-xl text-xs font-bold border border-teal-800 transition-colors shadow-sm self-start sm:self-auto"
          >
            <CheckCheck className="w-4 h-4" />
            <span>Mark All Read ({unreadCount})</span>
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
          {[
            { id: 'all', label: `All (${notifications.length})` },
            { id: 'unread', label: `Unread (${unreadCount})` },
            { id: 'academics', label: 'Grades' },
            { id: 'attendance', label: 'Attendance' },
            { id: 'finance', label: 'Billing' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                filter === tab.id
                  ? 'bg-teal-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Filter by child */}
        <select
          value={childFilter}
          onChange={(e) => setChildFilter(e.target.value)}
          className="px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500"
        >
          <option value="all">All Children</option>
          <option value="Sophia">Sophia Chen</option>
          <option value="Lucas">Lucas Chen</option>
        </select>
      </div>

      {/* Notifications List */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden divide-y divide-slate-800/80 shadow-xl">
        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <CheckCircle2 className="w-12 h-12 text-teal-400 mx-auto mb-3 opacity-80" />
            <h3 className="font-bold text-white text-base">You're All Caught Up!</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              No notifications matching this filter at this time. All academic records are up to date.
            </p>
          </div>
        ) : (
          filtered.map((n) => (
            <div
              key={n.id}
              className={`p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                n.read ? 'hover:bg-slate-800/40' : 'bg-teal-950/20 hover:bg-teal-950/30'
              }`}
            >
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-2xl bg-slate-950/80 border border-slate-800 shrink-0">
                  {getIcon(n.category)}
                </div>

                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className={`text-sm ${n.read ? 'font-semibold text-slate-200' : 'font-bold text-white'}`}>
                      {n.title}
                    </h3>
                    {getBadge(n.category)}
                    <span className="text-[10px] text-teal-400 bg-teal-950 px-2 py-0.5 rounded border border-teal-800/60 font-semibold">
                      {n.childName}
                    </span>
                    {!n.read && (
                      <span className="w-2 h-2 rounded-full bg-teal-400" />
                    )}
                  </div>
                  <p className="text-xs text-slate-300">{n.message}</p>
                  <span className="text-[11px] text-slate-500 block">{n.time}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 sm:self-center shrink-0">
                {!n.read && (
                  <button
                    onClick={() => markNotificationRead(n.id)}
                    className="px-3 py-1.5 text-xs text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors border border-slate-700"
                  >
                    Mark read
                  </button>
                )}

                {n.link && (
                  <button
                    onClick={() => {
                      markNotificationRead(n.id);
                      navigate(n.link);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-xs font-bold transition-colors shadow-sm"
                  >
                    <span>View Record</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ParentNotifications;

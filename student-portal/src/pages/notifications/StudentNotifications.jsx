import React, { useState } from 'react';
import {
  Bell,
  CheckCheck,
  CheckCircle2,
  BookOpen,
  Receipt,
  Award,
  Calendar,
  ExternalLink
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useStudentPortal } from '../../context/StudentPortalContext';
import Badge from '../../components/common/Badge';

const StudentNotifications = () => {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useStudentPortal();
  const [filter, setFilter] = useState('all'); // 'all' | 'unread' | 'grade' | 'exam' | 'library' | 'finance'
  const navigate = useNavigate();

  const getIcon = (category) => {
    switch (category) {
      case 'grade':
        return <Award className="w-5 h-5 text-indigo-600" />;
      case 'exam':
        return <Calendar className="w-5 h-5 text-purple-600" />;
      case 'library':
        return <BookOpen className="w-5 h-5 text-amber-600" />;
      case 'finance':
        return <Receipt className="w-5 h-5 text-emerald-600" />;
      default:
        return <Bell className="w-5 h-5 text-slate-600" />;
    }
  };

  const getBadge = (category) => {
    switch (category) {
      case 'grade':
        return <Badge variant="indigo">Academics</Badge>;
      case 'exam':
        return <Badge variant="purple">Examinations</Badge>;
      case 'library':
        return <Badge variant="warning">Library</Badge>;
      case 'finance':
        return <Badge variant="success">Bursar / Finance</Badge>;
      default:
        return <Badge variant="default">System Notice</Badge>;
    }
  };

  const filteredNotifications = notifications.filter((item) => {
    if (filter === 'unread') return !item.read;
    if (filter === 'grade') return item.category === 'grade';
    if (filter === 'exam') return item.category === 'exam';
    if (filter === 'library') return item.category === 'library';
    if (filter === 'finance') return item.category === 'finance';
    return true;
  });

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Notification Center</h1>
          <p className="text-slate-500 text-sm mt-1">
            Stay updated with graded assignments, exam schedule allocations, library holds, and tuition updates.
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={markAllNotificationsRead}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-xs font-semibold border border-indigo-200 transition-colors shadow-sm self-start sm:self-auto"
          >
            <CheckCheck className="w-4 h-4" />
            Mark All as Read ({unreadCount})
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-200">
        <button
          onClick={() => setFilter('all')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors shrink-0 ${
            filter === 'all'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          All ({notifications.length})
        </button>

        <button
          onClick={() => setFilter('unread')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors shrink-0 flex items-center gap-1.5 ${
            filter === 'unread'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Unread
          {unreadCount > 0 && (
            <span className="w-4 h-4 rounded-full bg-red-500 text-white text-[10px] flex items-center justify-center font-bold">
              {unreadCount}
            </span>
          )}
        </button>

        <button
          onClick={() => setFilter('grade')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors shrink-0 ${
            filter === 'grade'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Grades & Submissions
        </button>

        <button
          onClick={() => setFilter('exam')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors shrink-0 ${
            filter === 'exam'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Exams
        </button>

        <button
          onClick={() => setFilter('library')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors shrink-0 ${
            filter === 'library'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Library
        </button>

        <button
          onClick={() => setFilter('finance')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors shrink-0 ${
            filter === 'finance'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Finance
        </button>
      </div>

      {/* Notifications List */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 divide-y divide-slate-100 overflow-hidden">
        {filteredNotifications.length === 0 ? (
          <div className="p-12 text-center">
            <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3 opacity-80" />
            <h3 className="font-semibold text-slate-800 text-base">You're All Caught Up!</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              No notifications matching this filter at this time. All academic alerts are up to date.
            </p>
          </div>
        ) : (
          filteredNotifications.map((n) => (
            <div
              key={n.id}
              className={`p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                n.read ? 'bg-white hover:bg-slate-50/70' : 'bg-indigo-50/30 hover:bg-indigo-50/50'
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div className="p-2.5 rounded-xl bg-white shadow-sm border border-slate-100 shrink-0">
                  {getIcon(n.category)}
                </div>

                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className={`text-sm font-semibold ${n.read ? 'text-slate-800' : 'text-slate-900 font-bold'}`}>
                      {n.title}
                    </h3>
                    {getBadge(n.category)}
                    {!n.read && (
                      <span className="w-2 h-2 rounded-full bg-indigo-600"></span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600">{n.message}</p>
                  <span className="text-[11px] text-slate-400 block">{n.time}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 sm:self-center shrink-0">
                {!n.read && (
                  <button
                    onClick={() => markNotificationRead(n.id)}
                    className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition-colors border border-slate-200"
                  >
                    Mark as Read
                  </button>
                )}

                {n.link && (
                  <button
                    onClick={() => {
                      markNotificationRead(n.id);
                      navigate(n.link);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-sm transition-colors"
                  >
                    View Details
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

export default StudentNotifications;

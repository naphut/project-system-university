import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckCheck,
  Check,
  Trash2,
  AlertTriangle,
  FileCheck2,
  ClipboardList,
  ArrowRight,
  RefreshCw,
  Plus,
  Search,
  Eye,
  Clock,
  ShieldAlert,
  Sparkles,
  Building2,
  ExternalLink,
  RotateCcw,
  Award
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useTeacherPortal } from '../../context/TeacherPortalContext';
import { Modal } from '../../components/common/Modal';

export const TeacherNotifications = () => {
  const {
    notifications,
    markNotificationRead,
    markNotificationUnread,
    markAllNotificationsRead,
    clearNotification,
    createNotification,
    refreshData
  } = useTeacherPortal();

  const navigate = useNavigate();

  // Filters and state
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [isSyncing, setIsSyncing] = useState(false);

  // Modals
  const [selectedNotification, setSelectedNotification] = useState(null);
  const [isBroadcastModalOpen, setIsBroadcastModalOpen] = useState(false);

  // Broadcast modal form state
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastMessage, setBroadcastMessage] = useState('');
  const [broadcastCategory, setBroadcastCategory] = useState('department');
  const [broadcastPriority, setBroadcastPriority] = useState('normal');
  const [broadcastLink, setBroadcastLink] = useState('');

  // Handle Manual Sync
  const handleSync = async () => {
    setIsSyncing(true);
    try {
      if (refreshData) {
        await refreshData();
      }
      toast.success('Faculty notifications synchronized with FastAPI & SQLite database!');
    } catch (_) {
      toast.error('Sync failed, using offline cache');
    } finally {
      setIsSyncing(false);
    }
  };

  // Metrics & KPI calculations
  const totalCount = notifications.length;
  const unreadCount = notifications.filter((n) => !n.read && !n.is_read).length;
  const assignmentAlertsCount = notifications.filter((n) => n.category === 'assignment').length;
  const attendanceAlertsCount = notifications.filter((n) => n.category === 'attendance').length;
  const examGradesCount = notifications.filter((n) => n.category === 'exam' || n.category === 'grades').length;

  const categories = [
    { id: 'ALL', label: 'All Dispatches', count: totalCount },
    { id: 'UNREAD', label: 'Action Required', count: unreadCount, isUrgent: unreadCount > 0 },
    { id: 'assignment', label: 'Student Submissions', count: assignmentAlertsCount },
    { id: 'attendance', label: 'Attendance & At-Risk', count: attendanceAlertsCount },
    { id: 'exam', label: 'Examinations', count: notifications.filter((n) => n.category === 'exam').length },
    { id: 'grades', label: 'Grades & Registrar', count: notifications.filter((n) => n.category === 'grades').length },
    { id: 'department', label: 'Department & Senate', count: notifications.filter((n) => n.category === 'department').length },
    { id: 'academic', label: 'Academic Integrity', count: notifications.filter((n) => n.category === 'academic').length }
  ];

  // Filtering & Sorting
  const filteredNotifications = notifications
    .filter((item) => {
      const isUnread = !item.read && !item.is_read;
      if (activeCategory === 'UNREAD') {
        if (!isUnread) return false;
      } else if (activeCategory !== 'ALL') {
        if (item.category !== activeCategory && item.type !== activeCategory) return false;
      }

      if (priorityFilter !== 'ALL') {
        if ((item.priority || 'normal').toLowerCase() !== priorityFilter.toLowerCase()) return false;
      }

      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          (item.title || '').toLowerCase().includes(q) ||
          (item.message || '').toLowerCase().includes(q) ||
          (item.category || '').toLowerCase().includes(q)
        );
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'newest') return (b.createdAt || b.created_at || '').localeCompare(a.createdAt || a.created_at || '');
      if (sortBy === 'oldest') return (a.createdAt || a.created_at || '').localeCompare(b.createdAt || b.created_at || '');
      if (sortBy === 'priority') {
        const pOrder = { urgent: 3, high: 2, normal: 1, info: 0 };
        return (pOrder[b.priority] || 0) - (pOrder[a.priority] || 0);
      }
      return 0;
    });

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'assignment':
        return <FileCheck2 className="w-4 h-4 text-blue-600" />;
      case 'attendance':
        return <AlertTriangle className="w-4 h-4 text-rose-600" />;
      case 'exam':
        return <ClipboardList className="w-4 h-4 text-purple-600" />;
      case 'grades':
        return <Award className="w-4 h-4 text-emerald-600" />;
      case 'department':
        return <Building2 className="w-4 h-4 text-amber-600" />;
      case 'academic':
        return <ShieldAlert className="w-4 h-4 text-indigo-600" />;
      default:
        return <Bell className="w-4 h-4 text-teal-600" />;
    }
  };

  const getPriorityBadge = (priority) => {
    switch ((priority || 'normal').toLowerCase()) {
      case 'urgent':
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-rose-100 text-rose-700 border border-rose-200 animate-pulse">
            Urgent Action
          </span>
        );
      case 'high':
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-800 border border-amber-200">
            High Priority
          </span>
        );
      case 'info':
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider bg-slate-100 text-slate-600 border border-slate-200">
            Informational
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-100">
            Standard
          </span>
        );
    }
  };

  const handleBroadcastSubmit = async (e) => {
    e.preventDefault();
    if (!broadcastTitle.trim() || !broadcastMessage.trim()) {
      toast.error('Title and message are required');
      return;
    }

    if (createNotification) {
      await createNotification({
        title: broadcastTitle.trim(),
        message: broadcastMessage.trim(),
        category: broadcastCategory,
        type: broadcastCategory,
        priority: broadcastPriority,
        link: broadcastLink.trim() || '/dashboard'
      });
    }

    setIsBroadcastModalOpen(false);
    setBroadcastTitle('');
    setBroadcastMessage('');
    setBroadcastLink('');
  };

  return (
    <div className="space-y-6">
      {/* Executive Telemetry Header */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 rounded-2xl p-6 text-white shadow-xl border border-slate-700/60 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-full text-xs font-semibold tracking-wide">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                ⚡ FastAPI Real-Time Event Bus &amp; SQLite Synchronized
              </span>
              {unreadCount > 0 ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-ping"></span>
                  {unreadCount} Action Required
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-medium bg-white/10 text-slate-300">
                  Inbox Clear • All Caught Up
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-3">
              <Bell className="w-7 h-7 text-emerald-400" />
              Faculty Notification Center
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Institutional dispatches, student deliverable submissions, attendance drop triggers, examination hall allocations, and registrar grade locking notifications.
            </p>
          </div>

          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-center">
            {unreadCount > 0 && (
              <button
                onClick={markAllNotificationsRead}
                className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-slate-900 bg-emerald-400 hover:bg-emerald-300 rounded-xl shadow-md transition-all cursor-pointer"
                title="Mark all notifications as read in SQLite database"
              >
                <CheckCheck className="w-4 h-4" />
                <span>Mark All as Read</span>
              </button>
            )}

            <button
              onClick={handleSync}
              disabled={isSyncing}
              className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-200 bg-white/10 hover:bg-white/20 border border-white/10 rounded-xl transition-all disabled:opacity-50 cursor-pointer"
              title="Refresh alerts from FastAPI backend"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-emerald-400' : ''}`} />
              <span>{isSyncing ? 'Syncing...' : 'Sync Alerts'}</span>
            </button>

            <button
              onClick={() => setIsBroadcastModalOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl shadow-md transition-all cursor-pointer"
              title="Broadcast a faculty bulletin alert"
            >
              <Plus className="w-4 h-4" />
              <span>Dispatch Alert</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4 Precision KPI Pods */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Pod 1: Unread Action Items */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500">Pending Action Items</p>
            <p className="text-2xl font-black text-slate-900">{unreadCount}</p>
            <p className="text-[11px] text-rose-600 font-medium flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              {unreadCount > 0 ? 'Requires Faculty Review' : 'All Tasks Completed'}
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600">
            <Bell className="w-6 h-6" />
          </div>
        </div>

        {/* Pod 2: Student Submissions */}
        <div
          onClick={() => navigate('/assignments')}
          className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm flex items-center justify-between hover:border-blue-300 hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500">Student Submissions</p>
            <p className="text-2xl font-black text-blue-600">{assignmentAlertsCount}</p>
            <p className="text-[11px] text-blue-600 font-medium flex items-center gap-1 group-hover:underline">
              <span>View Submissions Desk</span>
              <ArrowRight className="w-3 h-3" />
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 group-hover:scale-105 transition-transform">
            <FileCheck2 className="w-6 h-6" />
          </div>
        </div>

        {/* Pod 3: Attendance & At-Risk */}
        <div
          onClick={() => navigate('/attendance')}
          className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm flex items-center justify-between hover:border-rose-300 hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500">Attendance &amp; At-Risk</p>
            <p className="text-2xl font-black text-rose-600">{attendanceAlertsCount}</p>
            <p className="text-[11px] text-rose-600 font-medium flex items-center gap-1 group-hover:underline">
              <span>Take Roll Call</span>
              <ArrowRight className="w-3 h-3" />
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 group-hover:scale-105 transition-transform">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>

        {/* Pod 4: Exam & Gradebook */}
        <div
          onClick={() => navigate('/grades')}
          className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm flex items-center justify-between hover:border-emerald-300 hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500">Exam &amp; Grade Deadlines</p>
            <p className="text-2xl font-black text-emerald-600">{examGradesCount}</p>
            <p className="text-[11px] text-emerald-600 font-medium flex items-center gap-1 group-hover:underline">
              <span>Open Gradebook</span>
              <ArrowRight className="w-3 h-3" />
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 group-hover:scale-105 transition-transform">
            <Award className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Filter Tabs & Toolbar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((c) => {
            const isActive = activeCategory === c.id;
            return (
              <button
                key={c.id}
                onClick={() => setActiveCategory(c.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
                  isActive
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-slate-100/80 text-slate-600 hover:bg-slate-200/70'
                }`}
              >
                <span>{c.label}</span>
                {c.count !== undefined && (
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono font-bold ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : c.isUrgent
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {c.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Second Row: Search, Urgency & Sorting */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="relative flex-1 max-w-md">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search notifications, students, courses, keywords..."
              className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Priority Filter */}
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white text-slate-700 font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              <option value="ALL">All Priorities</option>
              <option value="urgent">Urgent Only</option>
              <option value="high">High Priority</option>
              <option value="normal">Standard</option>
              <option value="info">Informational</option>
            </select>

            {/* Sort Selector */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white text-slate-700 font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              <option value="newest">Sort: Newest First</option>
              <option value="oldest">Sort: Oldest First</option>
              <option value="priority">Sort: Priority High-Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Notifications List */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm divide-y divide-slate-100 overflow-hidden">
        {filteredNotifications.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <Bell className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="text-sm font-bold text-slate-800">No Notifications Found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              No faculty alerts match your current filter parameters. Try switching categories or clearing search keywords.
            </p>
            <button
              onClick={() => {
                setActiveCategory('ALL');
                setPriorityFilter('ALL');
                setSearch('');
              }}
              className="mt-2 px-3 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          filteredNotifications.map((item) => {
            const isUnread = !item.read && !item.is_read;

            return (
              <div
                key={item.id}
                className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                  isUnread ? 'bg-emerald-50/30 hover:bg-emerald-50/50' : 'hover:bg-slate-50/70'
                }`}
              >
                {/* Left Content Area */}
                <div className="flex items-start gap-3.5 flex-1 min-w-0">
                  <div className="p-2.5 rounded-xl bg-white border border-slate-200 shadow-xs mt-0.5 flex-shrink-0">
                    {getCategoryIcon(item.category)}
                  </div>

                  <div className="space-y-1 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-xs sm:text-sm font-bold text-slate-900 leading-snug">
                        {item.title}
                      </h3>
                      {getPriorityBadge(item.priority)}
                      {isUnread && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold bg-rose-500 text-white uppercase tracking-wider">
                          New
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                      {item.message}
                    </p>

                    <div className="flex items-center gap-3 text-[10px] text-slate-400 font-medium pt-0.5">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-400" />
                        {item.time || 'Recently'}
                      </span>
                      <span>•</span>
                      <span className="uppercase font-mono tracking-wider text-[9px] px-1.5 py-0.2 bg-slate-100 rounded text-slate-500">
                        {item.category || item.type || 'system'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Action Buttons */}
                <div className="flex items-center gap-2 justify-end self-end sm:self-center flex-shrink-0">
                  {/* Toggle Read/Unread */}
                  {isUnread ? (
                    <button
                      onClick={() => markNotificationRead(item.id)}
                      className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                      title="Mark as Read"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        if (markNotificationUnread) {
                          markNotificationUnread(item.id);
                        }
                      }}
                      className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                      title="Mark as Unread"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  )}

                  {/* View Details Modal */}
                  <button
                    onClick={() => setSelectedNotification(item)}
                    className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                    title="View Full Notice Details"
                  >
                    <Eye className="w-4 h-4" />
                  </button>

                  {/* Navigate to Link */}
                  {item.link && (
                    <button
                      onClick={() => {
                        markNotificationRead(item.id);
                        navigate(item.link);
                      }}
                      className="flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xl transition-all cursor-pointer shadow-xs"
                    >
                      <span>Inspect</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}

                  {/* Dismiss / Delete */}
                  <button
                    onClick={() => {
                      if (window.confirm('Dismiss this notification?')) {
                        clearNotification(item.id);
                      }
                    }}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                    title="Dismiss Notification"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Notification Detail Modal */}
      {selectedNotification && (
        <Modal
          isOpen={!!selectedNotification}
          onClose={() => setSelectedNotification(null)}
          title={selectedNotification.title}
          subtitle={`Dispatched ${selectedNotification.time || 'Recently'} • ${selectedNotification.category}`}
          maxWidth="max-w-lg"
        >
          <div className="space-y-4 text-xs">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-700">Official Notice Content</span>
                {getPriorityBadge(selectedNotification.priority)}
              </div>
              <p className="text-slate-700 text-sm leading-relaxed whitespace-pre-wrap">
                {selectedNotification.message}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-[11px]">
              <div className="p-3 bg-white border border-slate-200 rounded-lg">
                <span className="text-slate-400 block mb-0.5">Notification ID</span>
                <span className="font-mono font-bold text-slate-800">{selectedNotification.id}</span>
              </div>
              <div className="p-3 bg-white border border-slate-200 rounded-lg">
                <span className="text-slate-400 block mb-0.5">Read Status</span>
                <span className={`font-bold ${selectedNotification.read ? 'text-slate-600' : 'text-rose-600'}`}>
                  {selectedNotification.read ? 'Read / Acknowledged' : 'Unread / Action Required'}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <button
                onClick={() => {
                  clearNotification(selectedNotification.id);
                  setSelectedNotification(null);
                }}
                className="px-3 py-2 text-rose-600 hover:bg-rose-50 rounded-lg font-semibold transition-colors"
              >
                Dismiss Notice
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedNotification(null)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium"
                >
                  Close
                </button>
                {selectedNotification.link && (
                  <button
                    onClick={() => {
                      markNotificationRead(selectedNotification.id);
                      navigate(selectedNotification.link);
                      setSelectedNotification(null);
                    }}
                    className="px-4 py-2 font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg flex items-center gap-1.5 shadow-sm"
                  >
                    <span>Open Module</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* Broadcast Alert Modal */}
      <Modal
        isOpen={isBroadcastModalOpen}
        onClose={() => setIsBroadcastModalOpen(false)}
        title="Dispatch Faculty Alert"
        subtitle="Broadcast an administrative alert or departmental notification to SQLite database"
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleBroadcastSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Notice Title *</label>
            <input
              type="text"
              required
              value={broadcastTitle}
              onChange={(e) => setBroadcastTitle(e.target.value)}
              placeholder="e.g. Midterm Examination Review Session Scheduled"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Category</label>
              <select
                value={broadcastCategory}
                onChange={(e) => setBroadcastCategory(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              >
                <option value="department">Department &amp; Senate</option>
                <option value="assignment">Assignment Alert</option>
                <option value="attendance">Attendance Alert</option>
                <option value="exam">Examination Alert</option>
                <option value="grades">Gradebook &amp; Registrar</option>
                <option value="academic">Academic Integrity</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Priority Level</label>
              <select
                value={broadcastPriority}
                onChange={(e) => setBroadcastPriority(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              >
                <option value="normal">Standard (Normal)</option>
                <option value="high">High Priority</option>
                <option value="urgent">Urgent Action</option>
                <option value="info">Informational</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Destination Route (Optional)</label>
            <input
              type="text"
              value={broadcastLink}
              onChange={(e) => setBroadcastLink(e.target.value)}
              placeholder="/assignments, /exams, /grades, /attendance"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none font-mono text-slate-700"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Notice Content *</label>
            <textarea
              rows={4}
              required
              value={broadcastMessage}
              onChange={(e) => setBroadcastMessage(e.target.value)}
              placeholder="Detailed memorandum content, deadlines, room instructions..."
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsBroadcastModalOpen(false)}
              className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 font-bold text-slate-900 bg-emerald-400 hover:bg-emerald-300 rounded-lg shadow-sm transition-all cursor-pointer"
            >
              Dispatch Notice
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default TeacherNotifications;

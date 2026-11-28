import React, { useState, useMemo } from 'react';
import {
  Megaphone,
  Bell,
  Mail,
  Calendar,
  Plus,
  Send,
  AlertTriangle,
  Info,
  CheckCircle,
  AlertCircle,
  Pin,
  Edit2,
  Trash2,
  Search,
  Download,
  MapPin,
  Users,
  Eye,
  ArrowRight
} from 'lucide-react';
import { useUniversity } from '../../context/UniversityContext';
import Tabs from '../../components/common/Tabs';
import Modal from '../../components/common/Modal';
import StatCard from '../../components/common/StatCard';
import toast from 'react-hot-toast';

export const CommunicationManagement = () => {
  const {
    announcements,
    addAnnouncement,
    updateAnnouncement,
    togglePinAnnouncement,
    deleteAnnouncement,
    notifications,
    addNotification,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    deleteNotification,
    emailBroadcasts,
    sendEmailBroadcast,
    deleteEmailBroadcast,
    events,
    addEvent,
    updateEvent,
    deleteEvent
  } = useUniversity();

  const [activeTab, setActiveTab] = useState('announcements');

  // Filter States - Announcements
  const [annSearch, setAnnSearch] = useState('');
  const [annAudienceFilter, setAnnAudienceFilter] = useState('ALL');
  const [annPriorityFilter, setAnnPriorityFilter] = useState('ALL');
  const [annCategoryFilter, setAnnCategoryFilter] = useState('ALL');

  // Filter States - Notifications
  const [notifSearch, setNotifSearch] = useState('');
  const [notifTypeFilter, setNotifTypeFilter] = useState('ALL');
  const [notifUnreadOnly, setNotifUnreadOnly] = useState(false);

  // Filter States - Events
  const [eventSearch, setEventSearch] = useState('');
  const [eventCategoryFilter, setEventCategoryFilter] = useState('ALL');

  // Modals Visibility
  const [addAnnModalOpen, setAddAnnModalOpen] = useState(false);
  const [editAnnModalOpen, setEditAnnModalOpen] = useState(false);
  const [addAlertModalOpen, setAddAlertModalOpen] = useState(false);
  const [addEventModalOpen, setAddEventModalOpen] = useState(false);
  const [editEventModalOpen, setEditEventModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  // Selected Entities
  const [selectedAnnouncement, setSelectedAnnouncement] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [itemToDelete, setItemToDelete] = useState(null); // { type: 'announcement' | 'notification' | 'email' | 'event', id: string, name: string }

  // Form States
  const initialAnnData = {
    title: '',
    targetAudience: 'All Students & Faculty',
    priority: 'Medium',
    category: 'Academic',
    content: '',
    isPinned: false
  };
  const [annData, setAnnData] = useState(initialAnnData);

  const initialAlertData = {
    title: '',
    message: '',
    type: 'info',
    category: 'System',
    link: ''
  };
  const [alertData, setAlertData] = useState(initialAlertData);

  const initialEmailData = {
    target: 'All Students',
    subject: '',
    body: ''
  };
  const [emailData, setEmailData] = useState(initialEmailData);
  const [isSendingEmail, setIsSendingEmail] = useState(false);

  const initialEventData = {
    title: '',
    category: 'Academic',
    date: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
    time: '10:00 - 17:00',
    location: 'Central Campus Pavilion',
    description: '',
    attendeesCount: 0,
    maxCapacity: 1000,
    organizer: 'Office of Student Affairs'
  };
  const [eventData, setEventData] = useState(initialEventData);

  // Metrics Calculations
  const highPriorityAnns = useMemo(() =>
    announcements.filter(a => a.priority === 'High' || a.priority === 'Urgent').length,
    [announcements]
  );
  const unreadAlertsCount = useMemo(() =>
    notifications.filter(n => !n.read && !n.is_read && !n.isRead).length,
    [notifications]
  );
  const totalRecipientsReached = useMemo(() =>
    (emailBroadcasts || []).reduce((acc, e) => acc + Number(e.recipientsCount ?? e.recipients_count ?? 0), 0),
    [emailBroadcasts]
  );
  const totalEventAttendees = useMemo(() =>
    events.reduce((acc, e) => acc + Number(e.attendeesCount ?? e.attendees_count ?? 0), 0),
    [events]
  );

  // Tabs Configuration
  const tabs = [
    { id: 'announcements', label: 'Announcements Board', icon: Megaphone, count: announcements.length },
    { id: 'notifications', label: 'System Alerts & Notifications', icon: Bell, count: unreadAlertsCount },
    { id: 'email', label: 'Official Email Dispatcher', icon: Mail, count: (emailBroadcasts || []).length },
    { id: 'events', label: 'University Events Calendar', icon: Calendar, count: events.length }
  ];

  // Filtered Announcements
  const filteredAnnouncements = useMemo(() => {
    return announcements.filter(a => {
      const matchSearch = !annSearch ||
        (a.title || '').toLowerCase().includes(annSearch.toLowerCase()) ||
        (a.content || '').toLowerCase().includes(annSearch.toLowerCase()) ||
        (a.author || '').toLowerCase().includes(annSearch.toLowerCase());

      const matchAudience = annAudienceFilter === 'ALL' ||
        (a.targetAudience || a.target_audience) === annAudienceFilter;
      const matchPriority = annPriorityFilter === 'ALL' || a.priority === annPriorityFilter;
      const matchCategory = annCategoryFilter === 'ALL' || a.category === annCategoryFilter;

      return matchSearch && matchAudience && matchPriority && matchCategory;
    });
  }, [announcements, annSearch, annAudienceFilter, annPriorityFilter, annCategoryFilter]);

  // Filtered Notifications
  const filteredNotifications = useMemo(() => {
    return notifications.filter(n => {
      const matchSearch = !notifSearch ||
        (n.title || '').toLowerCase().includes(notifSearch.toLowerCase()) ||
        (n.message || '').toLowerCase().includes(notifSearch.toLowerCase()) ||
        (n.category || '').toLowerCase().includes(notifSearch.toLowerCase());

      const matchType = notifTypeFilter === 'ALL' || n.type === notifTypeFilter;
      const isUnread = !n.read && !n.is_read && !n.isRead;
      const matchUnread = !notifUnreadOnly || isUnread;

      return matchSearch && matchType && matchUnread;
    });
  }, [notifications, notifSearch, notifTypeFilter, notifUnreadOnly]);

  // Filtered Events
  const filteredEvents = useMemo(() => {
    return events.filter(e => {
      const matchSearch = !eventSearch ||
        (e.title || '').toLowerCase().includes(eventSearch.toLowerCase()) ||
        (e.location || '').toLowerCase().includes(eventSearch.toLowerCase()) ||
        (e.organizer || '').toLowerCase().includes(eventSearch.toLowerCase()) ||
        (e.description || '').toLowerCase().includes(eventSearch.toLowerCase());

      const matchCategory = eventCategoryFilter === 'ALL' || e.category === eventCategoryFilter;

      return matchSearch && matchCategory;
    });
  }, [events, eventSearch, eventCategoryFilter]);

  // Handlers - Announcement
  const handleOpenAddAnnouncement = () => {
    setAnnData(initialAnnData);
    setAddAnnModalOpen(true);
  };

  const handleSaveAddAnnouncement = async (e) => {
    e.preventDefault();
    if (!annData.title.trim() || !annData.content.trim()) {
      toast.error('Announcement title and content are required');
      return;
    }
    await addAnnouncement(annData);
    setAddAnnModalOpen(false);
  };

  const handleOpenEditAnnouncement = (ann) => {
    setSelectedAnnouncement(ann);
    setAnnData({
      title: ann.title || '',
      targetAudience: ann.targetAudience || ann.target_audience || 'All Students & Faculty',
      priority: ann.priority || 'Medium',
      category: ann.category || 'Academic',
      content: ann.content || '',
      isPinned: ann.isPinned ?? ann.is_pinned ?? false
    });
    setEditAnnModalOpen(true);
  };

  const handleSaveEditAnnouncement = async (e) => {
    e.preventDefault();
    if (!selectedAnnouncement) return;
    await updateAnnouncement(selectedAnnouncement.id, annData);
    setEditAnnModalOpen(false);
    setSelectedAnnouncement(null);
  };

  // Handlers - Alert
  const handleOpenAddAlert = () => {
    setAlertData(initialAlertData);
    setAddAlertModalOpen(true);
  };

  const handleSaveAddAlert = async (e) => {
    e.preventDefault();
    if (!alertData.title.trim() || !alertData.message.trim()) {
      toast.error('Alert title and message are required');
      return;
    }
    await addNotification(alertData);
    setAddAlertModalOpen(false);
  };

  // Handlers - Email
  const handleSendEmailSubmit = async (e) => {
    e.preventDefault();
    if (!emailData.subject.trim() || !emailData.body.trim()) {
      toast.error('Subject and email message body are required');
      return;
    }
    setIsSendingEmail(true);

    const recipientCounts = {
      'All Students': 14500,
      'All Faculty': 480,
      'Executive Administration': 35,
      'Department of Computer Science': 840,
      'Graduating Class of 2026': 3200
    };

    await sendEmailBroadcast({
      ...emailData,
      recipientsCount: recipientCounts[emailData.target] || 1000
    });

    setIsSendingEmail(false);
    setEmailData(initialEmailData);
  };

  // Handlers - Event
  const handleOpenAddEvent = () => {
    setEventData(initialEventData);
    setAddEventModalOpen(true);
  };

  const handleSaveAddEvent = async (e) => {
    e.preventDefault();
    if (!eventData.title.trim() || !eventData.date) {
      toast.error('Event title and date are required');
      return;
    }
    await addEvent(eventData);
    setAddEventModalOpen(false);
  };

  const handleOpenEditEvent = (evt) => {
    setSelectedEvent(evt);
    setEventData({
      title: evt.title || '',
      category: evt.category || 'Academic',
      date: evt.date || '',
      time: evt.time || '10:00 - 17:00',
      location: evt.location || 'Central Campus Pavilion',
      description: evt.description || '',
      attendeesCount: Number(evt.attendeesCount ?? evt.attendees_count ?? 0),
      maxCapacity: Number(evt.maxCapacity ?? evt.max_capacity ?? 1000),
      organizer: evt.organizer || 'Office of Student Affairs'
    });
    setEditEventModalOpen(true);
  };

  const handleSaveEditEvent = async (e) => {
    e.preventDefault();
    if (!selectedEvent) return;
    await updateEvent(selectedEvent.id, eventData);
    setEditEventModalOpen(false);
    setSelectedEvent(null);
  };

  // Delete Handler
  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;
    const { type, id } = itemToDelete;

    if (type === 'announcement') {
      await deleteAnnouncement(id);
    } else if (type === 'notification') {
      await deleteNotification(id);
    } else if (type === 'email') {
      await deleteEmailBroadcast(id);
    } else if (type === 'event') {
      await deleteEvent(id);
    }

    setDeleteModalOpen(false);
    setItemToDelete(null);
  };

  // CSV Exporters
  const downloadCSV = (headers, rows, filename) => {
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportAnnouncementsCSV = () => {
    const headers = ['Announcement ID', 'Title', 'Audience', 'Author', 'Date', 'Priority', 'Category', 'Status', 'Views Count', 'Content'];
    const rows = announcements.map(a => [
      `"${a.id}"`,
      `"${a.title.replace(/"/g, '""')}"`,
      `"${a.targetAudience || a.target_audience || ''}"`,
      `"${a.author || ''}"`,
      `"${a.date || ''}"`,
      `"${a.priority || 'Medium'}"`,
      `"${a.category || 'Academic'}"`,
      `"${a.status || 'Published'}"`,
      Number(a.viewsCount ?? a.views_count ?? 0),
      `"${(a.content || '').replace(/"/g, '""')}"`
    ]);
    downloadCSV(headers, rows, `Apex_Campus_Announcements_${new Date().toISOString().split('T')[0]}.csv`);
    toast.success('Announcements exported to CSV');
  };

  const exportNotificationsCSV = () => {
    const headers = ['Notification ID', 'Title', 'Type', 'Category', 'Timestamp', 'Status', 'Message'];
    const rows = notifications.map(n => [
      `"${n.id}"`,
      `"${n.title.replace(/"/g, '""')}"`,
      `"${n.type || 'info'}"`,
      `"${n.category || 'System'}"`,
      `"${n.time || ''}"`,
      `"${(n.read || n.is_read || n.isRead) ? 'Read' : 'Unread'}"`,
      `"${(n.message || '').replace(/"/g, '""')}"`
    ]);
    downloadCSV(headers, rows, `Apex_System_Alerts_${new Date().toISOString().split('T')[0]}.csv`);
    toast.success('System alerts exported to CSV');
  };

  const exportEmailsCSV = () => {
    const headers = ['Broadcast ID', 'Target Audience', 'Subject', 'Sender', 'Recipients Count', 'Sent Timestamp', 'Delivery Rate (%)', 'Message Body'];
    const rows = (emailBroadcasts || []).map(e => [
      `"${e.id}"`,
      `"${e.target}"`,
      `"${e.subject.replace(/"/g, '""')}"`,
      `"${e.sender || ''}"`,
      Number(e.recipientsCount ?? e.recipients_count ?? 0),
      `"${e.sentAt || e.sent_at || ''}"`,
      Number(e.deliveryRate ?? e.delivery_rate ?? 99.8),
      `"${(e.body || '').replace(/"/g, '""')}"`
    ]);
    downloadCSV(headers, rows, `Apex_Email_Broadcast_Ledger_${new Date().toISOString().split('T')[0]}.csv`);
    toast.success('Email broadcasts exported to CSV');
  };

  const exportEventsCSV = () => {
    const headers = ['Event ID', 'Title', 'Category', 'Date', 'Time', 'Location', 'Organizer', 'Attendees Registered', 'Max Capacity', 'Description'];
    const rows = events.map(e => [
      `"${e.id}"`,
      `"${e.title.replace(/"/g, '""')}"`,
      `"${e.category || ''}"`,
      `"${e.date}"`,
      `"${e.time || ''}"`,
      `"${e.location || ''}"`,
      `"${e.organizer || ''}"`,
      Number(e.attendeesCount ?? e.attendees_count ?? 0),
      Number(e.maxCapacity ?? e.max_capacity ?? 1000),
      `"${(e.description || '').replace(/"/g, '""')}"`
    ]);
    downloadCSV(headers, rows, `Apex_University_Events_${new Date().toISOString().split('T')[0]}.csv`);
    toast.success('Campus events exported to CSV');
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Communication Center</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Campus-wide announcements, real-time alert notifications, institutional email blasts, and event calendars
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              if (activeTab === 'notifications') exportNotificationsCSV();
              else if (activeTab === 'email') exportEmailsCSV();
              else if (activeTab === 'events') exportEventsCSV();
              else exportAnnouncementsCSV();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors shadow-xs"
          >
            <Download className="w-4 h-4 text-slate-500" />
            <span>Export CSV</span>
          </button>

          {activeTab === 'notifications' && (
            <button
              onClick={handleOpenAddAlert}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-xs shadow-amber-500/20 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Create Alert</span>
            </button>
          )}

          {activeTab === 'events' && (
            <button
              onClick={handleOpenAddEvent}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs shadow-indigo-500/20 transition-colors"
            >
              <Calendar className="w-4 h-4" />
              <span>Schedule Event</span>
            </button>
          )}

          <button
            onClick={handleOpenAddAnnouncement}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs shadow-blue-500/20 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>New Announcement</span>
          </button>
        </div>
      </div>

      {/* 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Active Announcements"
          value={announcements.length.toString()}
          subtitle={`${highPriorityAnns} high / urgent notices published`}
          icon={Megaphone}
          iconBg="bg-blue-50 text-blue-600"
          gradient="from-blue-500 to-indigo-600"
          onClick={() => setActiveTab('announcements')}
        />

        <StatCard
          title="Unread System Alerts"
          value={unreadAlertsCount.toString()}
          subtitle={unreadAlertsCount > 0 ? "Requires administrative attention" : "All system alerts acknowledged"}
          icon={Bell}
          iconBg={unreadAlertsCount > 0 ? "bg-amber-50 text-amber-600" : "bg-emerald-50 text-emerald-600"}
          gradient={unreadAlertsCount > 0 ? "from-amber-500 to-orange-600" : "from-emerald-500 to-teal-600"}
          onClick={() => setActiveTab('notifications')}
        />

        <StatCard
          title="Email Broadcasts"
          value={(emailBroadcasts || []).length.toString()}
          subtitle={`${totalRecipientsReached.toLocaleString()} total recipients reached`}
          icon={Mail}
          iconBg="bg-purple-50 text-purple-600"
          gradient="from-purple-500 to-indigo-600"
          onClick={() => setActiveTab('email')}
        />

        <StatCard
          title="Upcoming Campus Events"
          value={events.length.toString()}
          subtitle={`${totalEventAttendees.toLocaleString()} registered attendees`}
          icon={Calendar}
          iconBg="bg-emerald-50 text-emerald-600"
          gradient="from-emerald-500 to-teal-600"
          onClick={() => setActiveTab('events')}
        />
      </div>

      {/* Navigation Tabs */}
      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {/* TAB 1: ANNOUNCEMENTS BOARD */}
      {activeTab === 'announcements' && (
        <div className="space-y-4">
          {/* Search & Filter Toolbar */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={annSearch}
                onChange={(e) => setAnnSearch(e.target.value)}
                placeholder="Search announcements by title, content, or author..."
                className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={annAudienceFilter}
                onChange={(e) => setAnnAudienceFilter(e.target.value)}
                className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="ALL">All Audiences</option>
                <option value="All Students & Faculty">All Students & Faculty</option>
                <option value="Students Only">Students Only</option>
                <option value="Faculty Only">Faculty Only</option>
                <option value="Faculty & Researchers">Faculty & Researchers</option>
              </select>

              <select
                value={annPriorityFilter}
                onChange={(e) => setAnnPriorityFilter(e.target.value)}
                className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="ALL">All Priorities</option>
                <option value="Urgent">Urgent</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>

              <select
                value={annCategoryFilter}
                onChange={(e) => setAnnCategoryFilter(e.target.value)}
                className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="ALL">All Categories</option>
                <option value="Academic">Academic</option>
                <option value="Research">Research</option>
                <option value="Administrative">Administrative</option>
                <option value="Event">Event</option>
              </select>

              {(annSearch || annAudienceFilter !== 'ALL' || annPriorityFilter !== 'ALL' || annCategoryFilter !== 'ALL') && (
                <button
                  onClick={() => {
                    setAnnSearch('');
                    setAnnAudienceFilter('ALL');
                    setAnnPriorityFilter('ALL');
                    setAnnCategoryFilter('ALL');
                  }}
                  className="px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* Announcements Grid / List */}
          {filteredAnnouncements.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center text-slate-400">
              <Megaphone className="w-10 h-10 mx-auto text-slate-300 mb-2" />
              <p className="font-semibold text-sm">No announcements match the filters</p>
              <p className="text-xs text-slate-400 mt-1">Publish a new announcement or clear your search criteria.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredAnnouncements.map((ann) => {
                const isPinned = ann.isPinned ?? ann.is_pinned;
                const priorityColors = {
                  Urgent: 'bg-rose-100 text-rose-800 border-rose-200',
                  High: 'bg-amber-100 text-amber-800 border-amber-200',
                  Medium: 'bg-sky-100 text-sky-800 border-sky-200',
                  Low: 'bg-slate-100 text-slate-700 border-slate-200'
                };

                return (
                  <div
                    key={ann.id}
                    className={`p-6 rounded-2xl border transition-all ${
                      isPinned
                        ? 'bg-blue-50/30 border-blue-200 shadow-xs'
                        : 'bg-white border-slate-200/80 shadow-xs hover:shadow-md'
                    } space-y-3.5`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        {isPinned && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-blue-600 text-white shadow-xs">
                            <Pin className="w-3 h-3 fill-current" />
                            Pinned Notice
                          </span>
                        )}

                        <span className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase border ${priorityColors[ann.priority] || priorityColors.Medium}`}>
                          {ann.priority} Priority
                        </span>

                        <span className="text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-100 px-2.5 py-0.5 rounded-md">
                          {ann.targetAudience || ann.target_audience}
                        </span>

                        <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                          {ann.category || 'General'}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <span>{ann.date}</span>
                        <span>•</span>
                        <span className="font-semibold text-slate-600">{ann.author}</span>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-base font-bold text-slate-900 leading-snug">{ann.title}</h3>
                      <p className="text-xs text-slate-600 leading-relaxed mt-1.5 whitespace-pre-line">{ann.content}</p>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
                      <div className="flex items-center gap-1.5 text-slate-400">
                        <Eye className="w-3.5 h-3.5" />
                        <span>{(Number(ann.viewsCount ?? ann.views_count ?? 0)).toLocaleString()} views</span>
                        <span className="font-mono text-[10px] ml-2 text-slate-400">ID: {ann.id}</span>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => togglePinAnnouncement(ann.id)}
                          title={isPinned ? "Unpin notice" : "Pin notice to top"}
                          className={`p-1.5 rounded-lg transition-colors ${
                            isPinned
                              ? 'text-blue-600 bg-blue-100/60 hover:bg-blue-200'
                              : 'text-slate-400 hover:text-blue-600 hover:bg-slate-100'
                          }`}
                        >
                          <Pin className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => handleOpenEditAnnouncement(ann)}
                          title="Edit Announcement"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => {
                            setItemToDelete({
                              type: 'announcement',
                              id: ann.id,
                              name: `Announcement "${ann.title}"`
                            });
                            setDeleteModalOpen(true);
                          }}
                          title="Delete Announcement"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: SYSTEM ALERTS & NOTIFICATIONS */}
      {activeTab === 'notifications' && (
        <div className="space-y-4">
          {/* Toolbar */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={notifSearch}
                onChange={(e) => setNotifSearch(e.target.value)}
                placeholder="Search alerts by title, message, or category..."
                className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={notifTypeFilter}
                onChange={(e) => setNotifTypeFilter(e.target.value)}
                className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="ALL">All Alert Types</option>
                <option value="warning">Warnings</option>
                <option value="info">Informational</option>
                <option value="success">Success Notices</option>
                <option value="alert">Critical Alerts</option>
              </select>

              <button
                onClick={() => setNotifUnreadOnly(!notifUnreadOnly)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                  notifUnreadOnly
                    ? 'bg-blue-50 text-blue-700 border-blue-200'
                    : 'bg-slate-50 text-slate-600 border-slate-200'
                }`}
              >
                Unread Only ({unreadAlertsCount})
              </button>

              {unreadAlertsCount > 0 && (
                <button
                  onClick={markAllNotificationsAsRead}
                  className="px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
                >
                  Mark All Read
                </button>
              )}
            </div>
          </div>

          {/* Alerts List */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                Institutional Event Log & System Notifications ({filteredNotifications.length})
              </h3>
              <button
                onClick={handleOpenAddAlert}
                className="inline-flex items-center gap-1 text-xs text-blue-600 font-bold hover:underline"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Emit System Alert</span>
              </button>
            </div>

            {filteredNotifications.length === 0 ? (
              <div className="py-12 text-center text-slate-400">
                <Bell className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                <p className="font-semibold text-sm">No notifications found</p>
                <p className="text-xs text-slate-400 mt-1">All university system alerts have been cleared.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 text-xs">
                {filteredNotifications.map((n) => {
                  const isRead = n.read || n.is_read || n.isRead;
                  return (
                    <div
                      key={n.id}
                      className={`py-3.5 px-3 rounded-xl flex items-start justify-between gap-3 transition-colors ${
                        isRead ? 'opacity-70 hover:bg-slate-50' : 'bg-blue-50/30 hover:bg-blue-50/50'
                      }`}
                    >
                      <div
                        onClick={() => markNotificationAsRead(n.id)}
                        className="flex items-start gap-3 cursor-pointer flex-1"
                      >
                        <div className="mt-0.5 shrink-0">
                          {n.type === 'warning' ? (
                            <AlertTriangle className="w-5 h-5 text-amber-500" />
                          ) : n.type === 'success' ? (
                            <CheckCircle className="w-5 h-5 text-emerald-500" />
                          ) : n.type === 'alert' ? (
                            <AlertCircle className="w-5 h-5 text-rose-500" />
                          ) : (
                            <Info className="w-5 h-5 text-blue-500" />
                          )}
                        </div>

                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900 text-sm">{n.title}</span>
                            <span className="px-2 py-0.2 rounded text-[10px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                              {n.category || 'System'}
                            </span>
                            {!isRead && (
                              <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-blue-100 text-blue-700">
                                Unread
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-600">{n.message}</p>
                          <span className="text-[10px] text-slate-400 block">{n.time}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {n.link && (
                          <a
                            href={n.link}
                            className="inline-flex items-center gap-1 text-xs text-blue-600 font-semibold hover:underline"
                          >
                            <span>Open</span>
                            <ArrowRight className="w-3 h-3" />
                          </a>
                        )}

                        <button
                          onClick={() => {
                            setItemToDelete({
                              type: 'notification',
                              id: n.id,
                              name: `System Alert "${n.title}"`
                            });
                            setDeleteModalOpen(true);
                          }}
                          title="Delete Alert"
                          className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: OFFICIAL EMAIL DISPATCHER */}
      {activeTab === 'email' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Email Blast Composer */}
          <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
            <div className="pb-3 border-b border-slate-100">
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">Enterprise SMTP Engine</span>
              <h3 className="text-base font-bold text-slate-900 mt-0.5">Institutional Email Broadcasting</h3>
              <p className="text-xs text-slate-500">
                Dispatch official announcements through the university gateway
              </p>
            </div>

            <form onSubmit={handleSendEmailSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Target Audience Group *
                </label>
                <select
                  value={emailData.target}
                  onChange={(e) => setEmailData({ ...emailData, target: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                >
                  <option value="All Students">All Enrolled Students (14,500)</option>
                  <option value="All Faculty">All Teaching Faculty (480)</option>
                  <option value="Executive Administration">Executive Administration (35)</option>
                  <option value="Department of Computer Science">Department of Computer Science (840)</option>
                  <option value="Graduating Class of 2026">Graduating Class of 2026 (3,200)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Subject Line *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Important Update: Commencement 2026 Schedule"
                  value={emailData.subject}
                  onChange={(e) => setEmailData({ ...emailData, subject: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Official Message Body *
                </label>
                <textarea
                  rows={6}
                  required
                  placeholder="Draft institutional communication body text..."
                  value={emailData.body}
                  onChange={(e) => setEmailData({ ...emailData, body: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-sans"
                />
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-500 space-y-1">
                <span className="font-semibold text-slate-700 block">Sender Header:</span>
                <p className="font-mono text-[11px] text-slate-600">Office of University Communications &lt;communications@apex.edu&gt;</p>
              </div>

              <button
                type="submit"
                disabled={isSendingEmail}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition-colors disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                <span>{isSendingEmail ? 'Dispatching Broadcast...' : 'Broadcast Institutional Email'}</span>
              </button>
            </form>
          </div>

          {/* Right Column: Sent Broadcasts History */}
          <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900">Broadcast History & Ledger</h3>
                <p className="text-xs text-slate-500">Record of dispatched email blasts</p>
              </div>
              <button
                onClick={exportEmailsCSV}
                className="text-xs text-blue-600 font-bold hover:underline"
              >
                Export Ledger →
              </button>
            </div>

            {(emailBroadcasts || []).length === 0 ? (
              <div className="py-12 text-center text-slate-400">
                <Mail className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                <p className="font-semibold text-sm">No email broadcasts logged</p>
                <p className="text-xs text-slate-400 mt-1">Dispatched emails will appear here.</p>
              </div>
            ) : (
              <div className="space-y-3.5">
                {(emailBroadcasts || []).map((eml) => (
                  <div
                    key={eml.id}
                    className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition-colors space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-bold text-slate-900 text-xs block leading-tight">{eml.subject}</span>
                        <span className="text-[11px] text-blue-600 font-medium mt-0.5 block">Target: {eml.target}</span>
                      </div>
                      <span className="font-mono text-[10px] text-slate-400 shrink-0">{eml.sentAt || eml.sent_at}</span>
                    </div>

                    <p className="text-xs text-slate-600 line-clamp-2 italic bg-white p-2 rounded-lg border border-slate-200/60">
                      "{eml.body}"
                    </p>

                    <div className="flex items-center justify-between pt-1 text-[11px] text-slate-500">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-700">
                          {(Number(eml.recipientsCount ?? eml.recipients_count ?? 0)).toLocaleString()} Recipients
                        </span>
                        <span>•</span>
                        <span className="text-emerald-600 font-bold">
                          {eml.deliveryRate ?? eml.delivery_rate ?? 99.8}% Success
                        </span>
                      </div>

                      <button
                        onClick={() => {
                          setItemToDelete({
                            type: 'email',
                            id: eml.id,
                            name: `Broadcast "${eml.subject}"`
                          });
                          setDeleteModalOpen(true);
                        }}
                        title="Remove Broadcast Record"
                        className="p-1 rounded-lg text-slate-400 hover:text-rose-600 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: UNIVERSITY EVENTS CALENDAR */}
      {activeTab === 'events' && (
        <div className="space-y-4">
          {/* Toolbar */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={eventSearch}
                onChange={(e) => setEventSearch(e.target.value)}
                placeholder="Search events by title, venue, or organizer..."
                className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={eventCategoryFilter}
                onChange={(e) => setEventCategoryFilter(e.target.value)}
                className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="ALL">All Event Categories</option>
                <option value="Academic">Academic</option>
                <option value="Career">Career & Internships</option>
                <option value="Ceremony">Ceremony & Graduation</option>
                <option value="Cultural">Cultural & Arts</option>
                <option value="Sports">Sports & Athletics</option>
              </select>

              {(eventSearch || eventCategoryFilter !== 'ALL') && (
                <button
                  onClick={() => {
                    setEventSearch('');
                    setEventCategoryFilter('ALL');
                  }}
                  className="px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* Events Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredEvents.map((evt) => {
              const attendees = Number(evt.attendeesCount ?? evt.attendees_count ?? 0);
              const capacity = Number(evt.maxCapacity ?? evt.max_capacity ?? 1000);
              const capacityPct = Math.min(100, Math.round((attendees / capacity) * 100));

              return (
                <div
                  key={evt.id}
                  className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between hover:shadow-md transition-shadow"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex flex-col items-center justify-center font-bold text-xs shrink-0 border border-indigo-100">
                          <Calendar className="w-5 h-5" />
                        </div>
                        <div>
                          <span className="text-[11px] font-mono font-bold text-indigo-600 block">{evt.date} • {evt.time}</span>
                          <h4 className="text-base font-bold text-slate-900 leading-snug">{evt.title}</h4>
                        </div>
                      </div>

                      <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200 shrink-0">
                        {evt.category}
                      </span>
                    </div>

                    <div className="space-y-1.5 text-xs text-slate-600">
                      <div className="flex items-center gap-1.5 text-slate-500">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span>{evt.location}</span>
                      </div>
                      {evt.organizer && (
                        <div className="flex items-center gap-1.5 text-slate-500">
                          <Users className="w-3.5 h-3.5 text-slate-400" />
                          <span>Organized by: <strong className="text-slate-700">{evt.organizer}</strong></span>
                        </div>
                      )}
                      {evt.description && (
                        <p className="text-slate-500 pt-1 text-xs">{evt.description}</p>
                      )}
                    </div>

                    {/* Capacity / Attendees Progress */}
                    <div className="pt-2">
                      <div className="flex justify-between text-[11px] font-semibold text-slate-600 mb-1">
                        <span>Registration Status</span>
                        <span>{attendees.toLocaleString()} / {capacity.toLocaleString()} Seats ({capacityPct}%)</span>
                      </div>
                      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-indigo-600 rounded-full transition-all duration-300"
                          style={{ width: `${capacityPct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="font-mono text-[10px] text-slate-400">ID: {evt.id}</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleOpenEditEvent(evt)}
                        title="Edit Event"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          setItemToDelete({
                            type: 'event',
                            id: evt.id,
                            name: `Event "${evt.title}"`
                          });
                          setDeleteModalOpen(true);
                        }}
                        title="Delete Event"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MODAL 1: ADD ANNOUNCEMENT */}
      <Modal
        isOpen={addAnnModalOpen}
        onClose={() => setAddAnnModalOpen(false)}
        title="Publish Campus Announcement"
        subtitle="Broadcast institutional notice to student, teacher, and parent portals"
        size="lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setAddAnnModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveAddAnnouncement}
              className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition-colors"
            >
              Publish Notice
            </button>
          </>
        }
      >
        <form onSubmit={handleSaveAddAnnouncement} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Notice Title *
            </label>
            <input
              type="text"
              required
              value={annData.title}
              onChange={(e) => setAnnData({ ...annData, title: e.target.value })}
              placeholder="e.g. Spring 2026 Midterm Exam Schedule Finalized"
              className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Target Audience
              </label>
              <select
                value={annData.targetAudience}
                onChange={(e) => setAnnData({ ...annData, targetAudience: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              >
                <option value="All Students & Faculty">All Students & Faculty</option>
                <option value="Students Only">Students Only</option>
                <option value="Faculty Only">Faculty Only</option>
                <option value="Faculty & Researchers">Faculty & Researchers</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Priority Level
              </label>
              <select
                value={annData.priority}
                onChange={(e) => setAnnData({ ...annData, priority: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              >
                <option value="Urgent">Urgent</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Category
              </label>
              <select
                value={annData.category}
                onChange={(e) => setAnnData({ ...annData, category: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              >
                <option value="Academic">Academic</option>
                <option value="Research">Research</option>
                <option value="Administrative">Administrative</option>
                <option value="Event">Event</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Notice Body Content *
            </label>
            <textarea
              rows={5}
              required
              value={annData.content}
              onChange={(e) => setAnnData({ ...annData, content: e.target.value })}
              placeholder="Provide complete announcements details..."
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
            />
          </div>

          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="isPinned"
              checked={annData.isPinned}
              onChange={(e) => setAnnData({ ...annData, isPinned: e.target.checked })}
              className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
            />
            <label htmlFor="isPinned" className="text-xs font-semibold text-slate-700 cursor-pointer">
              Pin notice to top of announcements board
            </label>
          </div>
        </form>
      </Modal>

      {/* MODAL 2: EDIT ANNOUNCEMENT */}
      <Modal
        isOpen={editAnnModalOpen}
        onClose={() => setEditAnnModalOpen(false)}
        title="Edit Campus Notice"
        subtitle={`Updating "${selectedAnnouncement?.title || 'Notice'}"`}
        size="lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setEditAnnModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveEditAnnouncement}
              className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition-colors"
            >
              Save Changes
            </button>
          </>
        }
      >
        <form onSubmit={handleSaveEditAnnouncement} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Notice Title *</label>
            <input
              type="text"
              required
              value={annData.title}
              onChange={(e) => setAnnData({ ...annData, title: e.target.value })}
              className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Target Audience</label>
              <select
                value={annData.targetAudience}
                onChange={(e) => setAnnData({ ...annData, targetAudience: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              >
                <option value="All Students & Faculty">All Students & Faculty</option>
                <option value="Students Only">Students Only</option>
                <option value="Faculty Only">Faculty Only</option>
                <option value="Faculty & Researchers">Faculty & Researchers</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Priority</label>
              <select
                value={annData.priority}
                onChange={(e) => setAnnData({ ...annData, priority: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              >
                <option value="Urgent">Urgent</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Category</label>
              <select
                value={annData.category}
                onChange={(e) => setAnnData({ ...annData, category: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              >
                <option value="Academic">Academic</option>
                <option value="Research">Research</option>
                <option value="Administrative">Administrative</option>
                <option value="Event">Event</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Notice Body Content *</label>
            <textarea
              rows={5}
              required
              value={annData.content}
              onChange={(e) => setAnnData({ ...annData, content: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
            />
          </div>

          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="editIsPinned"
              checked={annData.isPinned}
              onChange={(e) => setAnnData({ ...annData, isPinned: e.target.checked })}
              className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
            />
            <label htmlFor="editIsPinned" className="text-xs font-semibold text-slate-700 cursor-pointer">
              Pin notice to top of announcements board
            </label>
          </div>
        </form>
      </Modal>

      {/* MODAL 3: ADD SYSTEM ALERT */}
      <Modal
        isOpen={addAlertModalOpen}
        onClose={() => setAddAlertModalOpen(false)}
        title="Emit System Alert"
        subtitle="Register administrative notification across portals"
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setAddAlertModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveAddAlert}
              className="px-4 py-2 text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-xl shadow-xs transition-colors"
            >
              Emit Alert
            </button>
          </>
        }
      >
        <form onSubmit={handleSaveAddAlert} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Alert Title *</label>
            <input
              type="text"
              required
              value={alertData.title}
              onChange={(e) => setAlertData({ ...alertData, title: e.target.value })}
              placeholder="e.g. Bursar System Maintenance"
              className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Severity Type</label>
              <select
                value={alertData.type}
                onChange={(e) => setAlertData({ ...alertData, type: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600"
              >
                <option value="info">Info</option>
                <option value="warning">Warning</option>
                <option value="success">Success</option>
                <option value="alert">Critical Alert</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Category</label>
              <select
                value={alertData.category}
                onChange={(e) => setAlertData({ ...alertData, category: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600"
              >
                <option value="System">System</option>
                <option value="Academic">Academic</option>
                <option value="Admissions">Admissions</option>
                <option value="Finance">Finance</option>
                <option value="HR">HR</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Alert Message *</label>
            <textarea
              rows={3}
              required
              value={alertData.message}
              onChange={(e) => setAlertData({ ...alertData, message: e.target.value })}
              placeholder="Description of the event or action required..."
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Module Link URL</label>
            <input
              type="text"
              value={alertData.link}
              onChange={(e) => setAlertData({ ...alertData, link: e.target.value })}
              placeholder="/grades, /finance, /admissions"
              className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600"
            />
          </div>
        </form>
      </Modal>

      {/* MODAL 4: ADD EVENT */}
      <Modal
        isOpen={addEventModalOpen}
        onClose={() => setAddEventModalOpen(false)}
        title="Schedule University Event"
        subtitle="Add academic ceremony, career fair, or conference to campus calendar"
        size="lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setAddEventModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveAddEvent}
              className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs transition-colors"
            >
              Schedule Event
            </button>
          </>
        }
      >
        <form onSubmit={handleSaveAddEvent} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Event Title *</label>
            <input
              type="text"
              required
              value={eventData.title}
              onChange={(e) => setEventData({ ...eventData, title: e.target.value })}
              placeholder="e.g. Spring 2026 Career & Tech Expo"
              className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Category</label>
              <select
                value={eventData.category}
                onChange={(e) => setEventData({ ...eventData, category: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
              >
                <option value="Academic">Academic</option>
                <option value="Career">Career & Internships</option>
                <option value="Ceremony">Ceremony & Graduation</option>
                <option value="Cultural">Cultural & Arts</option>
                <option value="Sports">Sports & Athletics</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Date *</label>
              <input
                type="date"
                required
                value={eventData.date}
                onChange={(e) => setEventData({ ...eventData, date: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Time Window</label>
              <input
                type="text"
                value={eventData.time}
                onChange={(e) => setEventData({ ...eventData, time: e.target.value })}
                placeholder="10:00 - 17:00"
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Campus Venue / Location</label>
              <input
                type="text"
                required
                value={eventData.location}
                onChange={(e) => setEventData({ ...eventData, location: e.target.value })}
                placeholder="Central Campus Pavilion"
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Organizer</label>
              <input
                type="text"
                value={eventData.organizer}
                onChange={(e) => setEventData({ ...eventData, organizer: e.target.value })}
                placeholder="Career Development Center"
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Current Attendees</label>
              <input
                type="number"
                min="0"
                value={eventData.attendeesCount}
                onChange={(e) => setEventData({ ...eventData, attendeesCount: Number(e.target.value) })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Maximum Capacity</label>
              <input
                type="number"
                min="1"
                value={eventData.maxCapacity}
                onChange={(e) => setEventData({ ...eventData, maxCapacity: Number(e.target.value) })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Event Description</label>
            <textarea
              rows={3}
              value={eventData.description}
              onChange={(e) => setEventData({ ...eventData, description: e.target.value })}
              placeholder="Provide event details, schedule highlights, and instructions..."
              className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
            />
          </div>
        </form>
      </Modal>

      {/* MODAL 5: EDIT EVENT */}
      <Modal
        isOpen={editEventModalOpen}
        onClose={() => setEditEventModalOpen(false)}
        title="Edit University Event"
        subtitle={`Updating "${selectedEvent?.title || 'Event'}"`}
        size="lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setEditEventModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveEditEvent}
              className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs transition-colors"
            >
              Save Event Changes
            </button>
          </>
        }
      >
        <form onSubmit={handleSaveEditEvent} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Event Title *</label>
            <input
              type="text"
              required
              value={eventData.title}
              onChange={(e) => setEventData({ ...eventData, title: e.target.value })}
              className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Category</label>
              <select
                value={eventData.category}
                onChange={(e) => setEventData({ ...eventData, category: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
              >
                <option value="Academic">Academic</option>
                <option value="Career">Career & Internships</option>
                <option value="Ceremony">Ceremony & Graduation</option>
                <option value="Cultural">Cultural & Arts</option>
                <option value="Sports">Sports & Athletics</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Date *</label>
              <input
                type="date"
                required
                value={eventData.date}
                onChange={(e) => setEventData({ ...eventData, date: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Time Window</label>
              <input
                type="text"
                value={eventData.time}
                onChange={(e) => setEventData({ ...eventData, time: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Venue</label>
              <input
                type="text"
                required
                value={eventData.location}
                onChange={(e) => setEventData({ ...eventData, location: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Organizer</label>
              <input
                type="text"
                value={eventData.organizer}
                onChange={(e) => setEventData({ ...eventData, organizer: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Current Attendees</label>
              <input
                type="number"
                min="0"
                value={eventData.attendeesCount}
                onChange={(e) => setEventData({ ...eventData, attendeesCount: Number(e.target.value) })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Maximum Capacity</label>
              <input
                type="number"
                min="1"
                value={eventData.maxCapacity}
                onChange={(e) => setEventData({ ...eventData, maxCapacity: Number(e.target.value) })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Event Description</label>
            <textarea
              rows={3}
              value={eventData.description}
              onChange={(e) => setEventData({ ...eventData, description: e.target.value })}
              className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
            />
          </div>
        </form>
      </Modal>

      {/* MODAL 6: DELETE CONFIRMATION */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Confirm Removal"
        subtitle="This action cannot be undone"
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setDeleteModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirmDelete}
              className="px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-xs transition-colors"
            >
              Delete Record
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <div className="flex items-center gap-3 p-3 bg-rose-50 rounded-xl border border-rose-100 text-rose-800">
            <AlertCircle className="w-5 h-5 shrink-0 text-rose-600" />
            <div className="text-xs">
              <p className="font-bold">Are you sure you want to delete this record?</p>
              <p className="mt-0.5 text-rose-700">{itemToDelete?.name}</p>
            </div>
          </div>
          <p className="text-xs text-slate-500">
            This will permanently remove the item from active broadcasting queues and the backend SQLite database.
          </p>
        </div>
      </Modal>
    </div>
  );
};

export default CommunicationManagement;

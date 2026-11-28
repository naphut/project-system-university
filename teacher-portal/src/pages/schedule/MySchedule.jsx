import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  MapPin,
  Printer,
  Download,
  Clock,
  BookOpen,
  Users,
  RefreshCw,
  Layers
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useTeacherPortal } from '../../context/TeacherPortalContext';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';

const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

export const MySchedule = () => {
  const { schedule, refreshData } = useTeacherPortal();
  const { backendStatus, teacher } = useTeacherAuth();
  const navigate = useNavigate();

  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [selectedType, setSelectedType] = useState('ALL');
  const [activeSlotModal, setActiveSlotModal] = useState(null);
  const [isSyncing, setIsSyncing] = useState(false);

  // Normalize schedule slots to ensure consistent properties
  const normalizedSchedule = useMemo(() => {
    return schedule.map((s, idx) => {
      const day = s.day || s.day_of_week || s.dayOfWeek || 'Monday';
      const startTime = s.startTime || s.start_time || '09:00';
      const endTime = s.endTime || s.end_time || '10:30';
      const courseName = s.courseName || s.course_name || 'Academic Session';
      const courseCode = s.courseCode || s.course_code || 'CS-101';
      const room = s.room || s.roomName || s.room_name || 'Auditorium Turing A';
      const section = s.section || s.sectionName || s.section_code || 'SEC-A';
      const type = s.type || s.session_type || s.sessionType || 'Lecture';

      let color = s.color;
      if (!color) {
        if (type.includes('Office')) {
          color = 'bg-purple-50/90 border-purple-200 text-purple-950';
        } else if (type.includes('Meeting')) {
          color = 'bg-amber-50/90 border-amber-200 text-amber-950';
        } else if (type.includes('Lab')) {
          color = 'bg-teal-50/90 border-teal-200 text-teal-950';
        } else if (courseCode.includes('SE301')) {
          color = 'bg-blue-50/90 border-blue-200 text-blue-950';
        } else {
          color = 'bg-emerald-50/90 border-emerald-200 text-emerald-950';
        }
      }

      return {
        id: s.id || `slot-${idx}`,
        classId: s.classId || s.class_id,
        day,
        startTime,
        endTime,
        courseName,
        courseCode,
        room,
        section,
        type,
        color,
        instructor: s.instructor || teacher?.name || 'Dr. Alan Turing'
      };
    });
  }, [schedule, teacher]);

  // Filter schedule
  const filteredSchedule = normalizedSchedule.filter((s) => {
    if (selectedType === 'ALL') return true;
    if (selectedType === 'Lecture') return s.type.toLowerCase().includes('lecture');
    if (selectedType === 'Lab') return s.type.toLowerCase().includes('lab');
    if (selectedType === 'Office') return s.type.toLowerCase().includes('office');
    if (selectedType === 'Meeting') return s.type.toLowerCase().includes('meeting');
    return true;
  });

  // Calculate KPIs
  const totalSessions = normalizedSchedule.length;
  const lectureSessions = normalizedSchedule.filter(s => s.type.toLowerCase().includes('lecture')).length;
  const officeSessions = normalizedSchedule.filter(s => s.type.toLowerCase().includes('office')).length;
  const activeDaysCount = new Set(normalizedSchedule.map(s => s.day)).size;

  // Manual on-demand backend refresh
  const handleSync = async () => {
    setIsSyncing(true);
    try {
      if (refreshData) {
        await refreshData();
        toast.success('Faculty schedule synchronized from FastAPI backend!');
      }
    } catch {
      toast.error('Could not refresh timetable from backend.');
    } finally {
      setIsSyncing(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // Generate standard iCalendar (.ics) format
  const handleExportICal = () => {
    const dayOffsets = { Monday: 'MO', Tuesday: 'TU', Wednesday: 'WE', Thursday: 'TH', Friday: 'FR' };
    let ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Apex University//Faculty Schedule//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'X-WR-CALNAME:Faculty Timetable - ' + (teacher?.name || 'Dr. Alan Turing'),
      'X-WR-TIMEZONE:UTC'
    ];

    normalizedSchedule.forEach((s) => {
      const byDay = dayOffsets[s.day] || 'MO';
      const st = s.startTime.replace(':', '') + '00';
      const et = s.endTime.replace(':', '') + '00';
      ics.push('BEGIN:VEVENT');
      ics.push(`UID:${s.id}-univ-sched@apex.edu`);
      ics.push(`SUMMARY:${s.courseCode}: ${s.courseName} (${s.type})`);
      ics.push(`LOCATION:${s.room}`);
      ics.push(`DESCRIPTION:${s.courseName} - Section: ${s.section}. Faculty: ${s.instructor}`);
      ics.push(`RRULE:FREQ=WEEKLY;BYDAY=${byDay};UNTIL=20260630T235959Z`);
      ics.push(`DTSTART:20260112T${st}`);
      ics.push(`DTEND:20260112T${et}`);
      ics.push('END:VEVENT');
    });

    ics.push('END:VCALENDAR');

    const blob = new Blob([ics.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.setAttribute('download', `Faculty_Timetable_${teacher?.employeeNumber || 'Alan_Turing'}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Calendar file (.ics) downloaded! Ready to import into Google or Apple Calendar.');
  };

  return (
    <div className="space-y-6">
      {/* Header & Live Telemetry Bar */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm relative overflow-hidden">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                Faculty Weekly Schedule
              </h1>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-[11px] font-mono text-emerald-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>⚡ FastAPI: {backendStatus?.latency ? `${backendStatus.latency}ms` : 'Connected'}</span>
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                Spring Semester 2026
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Weekly lecture slots, lab supervision, student office hours, and academic senate meetings
            </p>
          </div>

          {/* Top Actions */}
          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
            <button
              onClick={handleSync}
              disabled={isSyncing}
              title="Synchronize latest schedule from FastAPI backend"
              className="flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-xl transition-all disabled:opacity-50 shadow-xs"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-emerald-600' : ''}`} />
              <span>{isSyncing ? 'Syncing...' : 'Sync Timetable'}</span>
            </button>
            <button
              onClick={handleExportICal}
              className="flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-all shadow-xs"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span>Export iCal (.ics)</span>
            </button>
            <button
              onClick={handlePrint}
              className="flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs transition-all"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Schedule</span>
            </button>
          </div>
        </div>

        {/* 4 Summary Metric Pods */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 mt-6 pt-5 border-t border-slate-100">
          <div className="p-3.5 bg-slate-50/80 rounded-xl border border-slate-100">
            <div className="flex items-center gap-2 text-slate-400 text-xs font-medium">
              <Calendar className="w-3.5 h-3.5 text-emerald-600" />
              <span>Weekly Sessions</span>
            </div>
            <p className="text-xl font-black text-slate-900 mt-1">{totalSessions}</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Scheduled Time Slots</p>
          </div>

          <div className="p-3.5 bg-slate-50/80 rounded-xl border border-slate-100">
            <div className="flex items-center gap-2 text-slate-400 text-xs font-medium">
              <BookOpen className="w-3.5 h-3.5 text-blue-600" />
              <span>Lecture Hours</span>
            </div>
            <p className="text-xl font-black text-slate-900 mt-1">{lectureSessions * 1.5}h</p>
            <p className="text-[11px] text-slate-500 mt-0.5">{lectureSessions} Classroom Slots</p>
          </div>

          <div className="p-3.5 bg-slate-50/80 rounded-xl border border-slate-100">
            <div className="flex items-center gap-2 text-slate-400 text-xs font-medium">
              <Users className="w-3.5 h-3.5 text-purple-600" />
              <span>Advising Hours</span>
            </div>
            <p className="text-xl font-black text-slate-900 mt-1">{officeSessions * 1.5}h</p>
            <p className="text-[11px] text-slate-500 mt-0.5">{officeSessions} Office Slots / Wk</p>
          </div>

          <div className="p-3.5 bg-slate-50/80 rounded-xl border border-slate-100">
            <div className="flex items-center gap-2 text-slate-400 text-xs font-medium">
              <Clock className="w-3.5 h-3.5 text-amber-600" />
              <span>Active Teaching Days</span>
            </div>
            <p className="text-xl font-black text-slate-900 mt-1">{activeDaysCount} Days</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Monday through Friday</p>
          </div>
        </div>
      </div>

      {/* Filter & View Switcher Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
        {/* Type Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto text-xs">
          {[
            { id: 'ALL', label: 'All Sessions' },
            { id: 'Lecture', label: 'Lectures' },
            { id: 'Lab', label: 'Labs' },
            { id: 'Office', label: 'Office Hours' },
            { id: 'Meeting', label: 'Faculty Meetings' }
          ].map((type) => (
            <button
              key={type.id}
              onClick={() => setSelectedType(type.id)}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all whitespace-nowrap ${
                selectedType === type.id
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {type.label}
            </button>
          ))}
        </div>

        {/* View Switcher */}
        <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-semibold">
          <button
            onClick={() => setViewMode('grid')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
              viewMode === 'grid' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Weekly Grid</span>
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
              viewMode === 'list' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Agenda List</span>
          </button>
        </div>
      </div>

      {/* Grid Timetable View */}
      {viewMode === 'grid' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-x-auto print-container">
          <div className="min-w-[800px]">
            {/* Header row: Days of the week */}
            <div className="grid grid-cols-6 border-b border-slate-200 bg-slate-50 text-xs font-bold text-slate-700">
              <div className="p-3.5 text-center border-r border-slate-200 text-slate-400 uppercase font-mono">
                Day
              </div>
              <div className="col-span-5 p-3.5 font-bold text-slate-800 flex items-center justify-between">
                <span>Timetable Schedule Sessions</span>
                <span className="text-slate-400 font-normal text-[11px] font-mono">Mon – Fri (08:00 – 18:00)</span>
              </div>
            </div>

            {/* Timetable Rows by Day */}
            <div className="divide-y divide-slate-100">
              {daysOfWeek.map((day) => {
                const daySlots = filteredSchedule.filter((s) => s.day === day);
                return (
                  <div key={day} className="grid grid-cols-6 min-h-[105px]">
                    <div className="p-4 bg-slate-50/50 border-r border-slate-200 font-bold text-xs text-slate-800 flex flex-col items-center justify-center">
                      <span className="text-sm font-extrabold">{day}</span>
                      <span className="text-[10px] text-slate-400 font-normal mt-0.5">
                        {daySlots.length} {daySlots.length === 1 ? 'Slot' : 'Slots'}
                      </span>
                    </div>

                    <div className="col-span-5 p-3 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 items-start">
                      {daySlots.length === 0 ? (
                        <div className="col-span-full py-6 text-center text-xs text-slate-400 italic">
                          No scheduled academic sessions on {day}
                        </div>
                      ) : (
                        daySlots.map((slot) => (
                          <div
                            key={slot.id}
                            onClick={() => setActiveSlotModal(slot)}
                            className={`p-3.5 rounded-xl border text-xs cursor-pointer hover:shadow-md transition-all relative group ${slot.color}`}
                          >
                            <div className="flex items-center justify-between mb-1.5">
                              <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-md bg-white/80 border border-black/5 shadow-2xs">
                                {slot.startTime} - {slot.endTime}
                              </span>
                              <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-black/5">
                                {slot.type}
                              </span>
                            </div>
                            <h4 className="font-bold text-slate-900 line-clamp-1 group-hover:text-emerald-800 transition-colors">
                              {slot.courseName}
                            </h4>
                            <p className="text-[11px] font-semibold text-slate-600 mt-1 flex items-center gap-1.5">
                              <MapPin className="w-3 h-3 text-slate-400 flex-shrink-0" />
                              <span className="truncate">{slot.room}</span>
                            </p>
                            <div className="mt-2 pt-1.5 border-t border-black/5 flex items-center justify-between text-[10px] text-slate-500">
                              <span className="font-mono font-bold">{slot.courseCode}</span>
                              <span>{slot.section}</span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Agenda List View */}
      {viewMode === 'list' && (
        <div className="space-y-4">
          {daysOfWeek.map((day) => {
            const daySlots = filteredSchedule.filter((s) => s.day === day);
            if (daySlots.length === 0) return null;

            return (
              <div key={day} className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-3">
                <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-emerald-600" />
                    <h3 className="text-sm font-bold text-slate-900">{day}</h3>
                  </div>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                    {daySlots.length} {daySlots.length === 1 ? 'Session' : 'Sessions'}
                  </span>
                </div>

                <div className="divide-y divide-slate-100">
                  {daySlots.map((slot) => (
                    <div
                      key={slot.id}
                      onClick={() => setActiveSlotModal(slot)}
                      className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/80 px-3 rounded-xl cursor-pointer transition-colors"
                    >
                      <div className="flex items-start gap-3.5">
                        <div className="px-3 py-2 bg-slate-100 border border-slate-200/80 rounded-xl text-center font-mono text-xs font-bold text-slate-800 flex-shrink-0">
                          {slot.startTime}
                          <span className="block text-[10px] text-slate-400 font-normal">to {slot.endTime}</span>
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                              {slot.courseCode}
                            </span>
                            <h4 className="text-xs font-bold text-slate-900">{slot.courseName}</h4>
                            <Badge status={slot.type}>{slot.type}</Badge>
                          </div>
                          <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-slate-400" />
                            <span>Room: <strong className="text-slate-700">{slot.room}</strong></span>
                            <span>• Section: {slot.section}</span>
                          </p>
                        </div>
                      </div>

                      <button className="text-xs text-emerald-600 font-semibold hover:underline text-left sm:text-right flex items-center gap-1">
                        <span>Details</span>
                        <span>→</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Session Details Modal */}
      {activeSlotModal && (
        <Modal
          isOpen={!!activeSlotModal}
          onClose={() => setActiveSlotModal(null)}
          title={`Session Details: ${activeSlotModal.courseCode}`}
          subtitle={`${activeSlotModal.day} • ${activeSlotModal.startTime} - ${activeSlotModal.endTime}`}
          maxWidth="max-w-md"
        >
          <div className="space-y-4 text-xs">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
              <div>
                <p className="text-slate-400 text-[11px] font-medium">Session Title</p>
                <p className="text-sm font-bold text-slate-900 mt-0.5">{activeSlotModal.courseName}</p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200/60">
                <div>
                  <p className="text-slate-400 text-[11px]">Course Code</p>
                  <p className="font-mono font-bold text-slate-800 mt-0.5">{activeSlotModal.courseCode}</p>
                </div>
                <div>
                  <p className="text-slate-400 text-[11px]">Section</p>
                  <p className="font-bold text-slate-800 mt-0.5">{activeSlotModal.section}</p>
                </div>
                <div>
                  <p className="text-slate-400 text-[11px]">Classification</p>
                  <Badge status={activeSlotModal.type} className="mt-0.5">{activeSlotModal.type}</Badge>
                </div>
                <div>
                  <p className="text-slate-400 text-[11px]">Instructor</p>
                  <p className="font-bold text-slate-800 mt-0.5">{activeSlotModal.instructor}</p>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200/60">
                <p className="text-slate-400 text-[11px]">Designated Room / Facility</p>
                <p className="font-bold text-emerald-800 mt-0.5 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{activeSlotModal.room}</span>
                </p>
              </div>
            </div>

            <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100 text-emerald-950 text-[11px] space-y-1">
              <p className="font-bold">Faculty Operational Notes:</p>
              <p className="text-slate-700 leading-relaxed">
                Biometric attendance check-in active. Audio-visual projection, interactive smartboard, and lecture recording are fully synchronized for this session.
              </p>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              {activeSlotModal.classId && activeSlotModal.classId.startsWith('CLS') ? (
                <button
                  onClick={() => {
                    setActiveSlotModal(null);
                    navigate('/classes');
                  }}
                  className="px-3 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors"
                >
                  Go to Class Section →
                </button>
              ) : <div />}
              <button
                onClick={() => setActiveSlotModal(null)}
                className="px-4 py-1.5 font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg text-xs transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default MySchedule;

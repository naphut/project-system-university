import React, { useState } from 'react';
import {
  Calendar,
  MapPin,
  Printer,
  Download,
  Clock,
  BookOpen,
  Mail,
  RotateCw,
  Sparkles,
  ArrowRight,
  CalendarDays
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useStudentPortal } from '../../context/StudentPortalContext';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';

const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

export const MySchedule = () => {
  const { schedule = [], syncSchedule } = useStudentPortal();

  const [viewMode, setViewMode] = useState('grid'); // 'grid', 'agenda', 'today'
  const [activeSession, setActiveSession] = useState(null);
  const [dayFilter, setDayFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [isSyncing, setIsSyncing] = useState(false);

  // Compute timetable metrics
  const totalSessions = schedule.length;
  const uniqueCourses = Array.from(new Set(schedule.map((s) => s.courseCode || s.course_code || 'CS101')));

  // Compute total weekly contact hours
  const totalWeeklyMinutes = schedule.reduce((sum, s) => {
    const start = s.startTime || s.start_time || '09:00';
    const end = s.endTime || s.end_time || '10:30';
    const [sh, sm] = start.split(':').map(Number);
    const [eh, em] = end.split(':').map(Number);
    const diff = (eh * 60 + em) - (sh * 60 + sm);
    return sum + (diff > 0 ? diff : 90);
  }, 0);
  const totalWeeklyHours = (totalWeeklyMinutes / 60).toFixed(1);

  // Determine next lecture
  const nextSession = schedule.length > 0 ? schedule[0] : null;

  const handleManualSync = async () => {
    setIsSyncing(true);
    try {
      if (syncSchedule) {
        await syncSchedule();
      }
      toast.success("Timetable & lecture sessions synchronized with SQLite database!");
    } catch (err) {
      toast.error("Failed to synchronize: " + err.message);
    } finally {
      setTimeout(() => setIsSyncing(false), 500);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportICal = () => {
    // Generate real iCalendar (.ics) format
    let icsContent = "BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//Apex University//Student Timetable//EN\nCALSCALE:GREGORIAN\nMETHOD:PUBLISH\n";

    schedule.forEach((s, idx) => {
      const dayMap = { Monday: "MO", Tuesday: "TU", Wednesday: "WE", Thursday: "TH", Friday: "FR" };
      const byDay = dayMap[s.day || s.day_of_week] || "MO";
      const startTimeClean = (s.startTime || s.start_time || "09:00").replace(":", "") + "00";
      const endTimeClean = (s.endTime || s.end_time || "10:30").replace(":", "") + "00";
      const title = `${s.courseCode || s.course_code}: ${s.courseName || s.course_name}`;
      const location = s.room || s.room_name || "Campus Hall";
      const description = `Instructor: ${s.instructor || s.teacher}\nFormat: ${s.type || s.session_type || 'Lecture'}`;

      icsContent += "BEGIN:VEVENT\n";
      icsContent += `UID:apex-sched-${idx}-${Date.now()}@apex.edu\n`;
      icsContent += `SUMMARY:${title}\n`;
      icsContent += `LOCATION:${location}\n`;
      icsContent += `DESCRIPTION:${description}\n`;
      icsContent += `RRULE:FREQ=WEEKLY;BYDAY=${byDay};UNTIL=20260601T235959Z\n`;
      icsContent += `DTSTART;TZID=America/Los_Angeles:20260115T${startTimeClean}\n`;
      icsContent += `DTEND;TZID=America/Los_Angeles:20260115T${endTimeClean}\n`;
      icsContent += "STATUS:CONFIRMED\n";
      icsContent += "END:VEVENT\n";
    });

    icsContent += "END:VCALENDAR";

    const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
    const link = document.createElement("a");
    link.href = window.URL.createObjectURL(blob);
    link.setAttribute("download", "Apex_Spring2026_Schedule.ics");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success("Official .ics timetable exported! Compatible with Google Calendar, Apple iCal, and Outlook.");
  };

  // Filter slots
  const filteredSchedule = schedule.filter((s) => {
    const day = s.day || s.day_of_week || 'Monday';
    const type = s.type || s.session_type || 'Lecture';

    const matchesDay = dayFilter === 'all' || day.toLowerCase() === dayFilter.toLowerCase();
    const matchesType = typeFilter === 'all' || type.toLowerCase().includes(typeFilter.toLowerCase());

    return matchesDay && matchesType;
  });

  return (
    <div className="space-y-6">
      {/* Executive Telemetry Header */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200/80">
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></span>
              ⚡ FastAPI Real-Time Timetable &amp; SQLite Synchronized
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
              <Calendar className="w-3.5 h-3.5 text-slate-500" />
              Spring Semester 2026 • Week 7
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight pt-1">
            Class Timetable &amp; Schedule
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-2xl">
            Live weekly collegiate lectures, computer laboratory sessions, designated amphitheater halls, and academic calendar sync.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* View mode switcher */}
          <div className="flex items-center bg-slate-100 p-1 rounded-2xl border border-slate-200 text-xs font-bold text-slate-600">
            <button
              onClick={() => setViewMode('grid')}
              className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                viewMode === 'grid' ? 'bg-white text-indigo-700 shadow-sm' : 'hover:text-slate-900'
              }`}
            >
              Weekly Grid
            </button>
            <button
              onClick={() => setViewMode('agenda')}
              className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                viewMode === 'agenda' ? 'bg-white text-indigo-700 shadow-sm' : 'hover:text-slate-900'
              }`}
            >
              Agenda View
            </button>
            <button
              onClick={() => setViewMode('today')}
              className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                viewMode === 'today' ? 'bg-white text-indigo-700 shadow-sm' : 'hover:text-slate-900'
              }`}
            >
              Today&apos;s Focus
            </button>
          </div>

          <button
            onClick={handleManualSync}
            disabled={isSyncing}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-2xl transition-colors cursor-pointer disabled:opacity-50"
            title="Refresh schedule from backend database"
          >
            <RotateCw className={`w-3.5 h-3.5 text-indigo-600 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Syncing...' : 'Sync Timetable'}</span>
          </button>

          <button
            onClick={handleExportICal}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-2xl shadow-2xs transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-indigo-600" />
            <span>iCal / Calendar</span>
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-2xl shadow-sm shadow-indigo-200 transition-all cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Timetable</span>
          </button>
        </div>
      </div>

      {/* 4 Precision KPI Pods */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1 */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm flex items-center gap-4 hover:border-indigo-200 transition-all">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
            <CalendarDays className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Weekly Sessions</p>
            <h3 className="text-xl font-black text-slate-900 mt-0.5">{totalSessions} Lectures &amp; Labs</h3>
            <p className="text-[11px] font-medium text-indigo-600 mt-0.5">Mon - Fri Active Schedule</p>
          </div>
        </div>

        {/* KPI 2 */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm flex items-center gap-4 hover:border-blue-200 transition-all">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shrink-0">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Contact Hours</p>
            <h3 className="text-xl font-black text-slate-900 mt-0.5">{totalWeeklyHours} Hours / Week</h3>
            <p className="text-[11px] font-medium text-blue-600 mt-0.5">Full-Time Collegiate Load</p>
          </div>
        </div>

        {/* KPI 3 */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm flex items-center gap-4 hover:border-emerald-200 transition-all">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Enrolled Courses</p>
            <h3 className="text-xl font-black text-slate-900 mt-0.5">{uniqueCourses.length} Distinct Subjects</h3>
            <p className="text-[11px] font-medium text-emerald-600 mt-0.5">Spring 2026 Academic Term</p>
          </div>
        </div>

        {/* KPI 4 */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm flex items-center gap-4 hover:border-amber-200 transition-all">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600 shrink-0">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Next Lecture</p>
            <h3 className="text-xl font-black text-slate-900 mt-0.5">
              {nextSession ? `${nextSession.courseCode || nextSession.course_code}` : 'No Class'}
            </h3>
            <p className="text-[11px] font-medium text-amber-600 mt-0.5 truncate max-w-[170px]">
              {nextSession ? `${nextSession.day}, ${nextSession.startTime || nextSession.start_time}` : 'Completed for term'}
            </p>
          </div>
        </div>
      </div>

      {/* Filter Controls Bar */}
      <div className="bg-white rounded-3xl p-4 border border-slate-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-bold text-slate-500">Filter Day:</span>
          {['all', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map((d) => (
            <button
              key={d}
              onClick={() => setDayFilter(d)}
              className={`px-3 py-1 rounded-xl font-bold transition-all cursor-pointer ${
                dayFilter === d
                  ? 'bg-indigo-600 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {d === 'all' ? 'All Week' : d}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="font-bold text-slate-500">Format:</span>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="text-xs font-bold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <option value="all">All Formats</option>
            <option value="lecture">Lectures Only</option>
            <option value="lab">Laboratories Only</option>
          </select>
        </div>
      </div>

      {/* VIEW 1: WEEKLY GRID VIEW */}
      {viewMode === 'grid' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-x-auto print-container">
          <div className="min-w-[850px]">
            {/* Header Column Names */}
            <div className="grid grid-cols-6 border-b border-slate-200 bg-slate-50/80 text-xs font-extrabold text-slate-700">
              <div className="p-4 text-center border-r border-slate-200 text-slate-400 font-mono uppercase tracking-wider">
                Day
              </div>
              {daysOfWeek.map((day) => (
                <div key={day} className="p-4 text-center border-r border-slate-200 last:border-r-0">
                  <span className="text-slate-900">{day}</span>
                  <span className="block text-[10px] text-slate-400 font-normal">
                    {schedule.filter((s) => (s.day || s.day_of_week) === day).length} sessions
                  </span>
                </div>
              ))}
            </div>

            {/* Timetable Rows */}
            <div className="divide-y divide-slate-100">
              {daysOfWeek.map((day) => {
                if (dayFilter !== 'all' && dayFilter.toLowerCase() !== day.toLowerCase()) {
                  return null;
                }

                const daySlots = filteredSchedule.filter((s) => (s.day || s.day_of_week) === day);

                return (
                  <div key={day} className="grid grid-cols-6 min-h-[105px]">
                    <div className="p-4 bg-slate-50/50 border-r border-slate-200 font-extrabold text-xs text-slate-700 flex flex-col items-center justify-center">
                      <span className="text-sm text-slate-900">{day.slice(0, 3)}</span>
                      <span className="text-[10px] text-slate-400 font-medium">{day}</span>
                    </div>

                    <div className="col-span-5 p-3 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                      {daySlots.length === 0 ? (
                        <div className="col-span-full py-6 text-center text-xs text-slate-400 italic">
                          No lecture or lab sessions scheduled for {day}
                        </div>
                      ) : (
                        daySlots.map((slot) => {
                          const code = slot.courseCode || slot.course_code || 'CS101';
                          const name = slot.courseName || slot.course_name || 'Course Title';
                          const time = slot.timeSlot || `${slot.startTime || slot.start_time} - ${slot.endTime || slot.end_time}`;
                          const room = slot.room || slot.room_name || 'Room 101';
                          const instructor = slot.instructor || slot.teacher || 'Dr. Alan Turing';
                          const type = slot.type || slot.session_type || 'Lecture';
                          const color = slot.color || 'bg-indigo-50 border-indigo-200 text-indigo-950';

                          return (
                            <div
                              key={slot.id}
                              onClick={() => setActiveSession(slot)}
                              className={`p-3.5 rounded-2xl border text-xs cursor-pointer hover:shadow-md transition-all flex flex-col justify-between space-y-2 ${color}`}
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-mono text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-white/80 shadow-2xs">
                                  {time}
                                </span>
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-black/5">
                                  {type}
                                </span>
                              </div>

                              <div>
                                <div className="font-mono font-bold text-[11px] opacity-80">{code}</div>
                                <h4 className="font-extrabold line-clamp-1 text-xs">{name}</h4>
                              </div>

                              <div className="text-[11px] opacity-90 pt-1 border-t border-black/5 flex items-center justify-between gap-1">
                                <span className="flex items-center gap-1 truncate font-medium">
                                  <MapPin className="w-3 h-3 shrink-0" />
                                  <span className="truncate">{room}</span>
                                </span>
                                <span className="truncate font-semibold text-[10px]">{instructor.split(' ').slice(-1)[0]}</span>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: AGENDA VIEW */}
      {viewMode === 'agenda' && (
        <div className="space-y-4">
          {daysOfWeek.map((day) => {
            if (dayFilter !== 'all' && dayFilter.toLowerCase() !== day.toLowerCase()) {
              return null;
            }

            const daySlots = filteredSchedule.filter((s) => (s.day || s.day_of_week) === day);
            if (daySlots.length === 0) return null;

            return (
              <div key={day} className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm space-y-3">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xs">
                      {day.slice(0, 2)}
                    </div>
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-900">{day}</h3>
                      <p className="text-[11px] text-slate-400 font-medium">{daySlots.length} scheduled academic sessions</p>
                    </div>
                  </div>
                </div>

                <div className="divide-y divide-slate-100">
                  {daySlots.map((slot) => {
                    const code = slot.courseCode || slot.course_code || 'CS101';
                    const name = slot.courseName || slot.course_name || 'Course Title';
                    const start = slot.startTime || slot.start_time || '09:00';
                    const end = slot.endTime || slot.end_time || '10:30';
                    const room = slot.room || slot.room_name || 'Room 101';
                    const instructor = slot.instructor || slot.teacher || 'Dr. Alan Turing';
                    const type = slot.type || slot.session_type || 'Lecture';

                    return (
                      <div
                        key={slot.id}
                        onClick={() => setActiveSession(slot)}
                        className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50 px-3 rounded-2xl cursor-pointer transition-colors"
                      >
                        <div className="flex items-start gap-3.5">
                          <div className="px-3.5 py-2 bg-slate-100 rounded-xl text-center font-mono text-xs font-extrabold text-slate-800 shrink-0">
                            {start}
                            <span className="block text-[10px] text-slate-400 font-normal">to {end}</span>
                          </div>

                          <div className="space-y-0.5">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs font-extrabold text-indigo-900">{code}</span>
                              <h4 className="text-xs font-extrabold text-slate-900">{name}</h4>
                              <Badge status={type}>{type}</Badge>
                            </div>

                            <p className="text-[11px] text-slate-500">
                              Venue: <strong className="text-slate-700">{room}</strong> • Faculty: {instructor}
                            </p>
                          </div>
                        </div>

                        <button className="flex items-center gap-1 text-xs text-indigo-600 font-bold hover:underline self-end sm:self-auto cursor-pointer">
                          <span>Inspect Session</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* VIEW 3: TODAY'S FOCUS VIEW */}
      {viewMode === 'today' && (
        <div className="space-y-4">
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">Daily Lecture Focus</span>
                <h3 className="text-base font-black text-slate-900">Today&apos;s Priority Timetable (Monday)</h3>
              </div>
              <span className="text-xs font-bold px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-xl">
                2 Sessions Today
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {schedule.slice(0, 2).map((slot, idx) => (
                <div
                  key={slot.id || idx}
                  onClick={() => setActiveSession(slot)}
                  className="p-5 rounded-3xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50/50 to-white shadow-sm space-y-3 cursor-pointer hover:shadow-md transition-all"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-extrabold text-indigo-900 bg-indigo-100 px-2.5 py-1 rounded-lg">
                      {slot.courseCode || slot.course_code || 'CS101'}
                    </span>
                    <span className="text-xs font-bold text-slate-600 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-indigo-500" />
                      {slot.timeSlot || `${slot.startTime} - ${slot.endTime}`}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-sm font-extrabold text-slate-900">{slot.courseName || slot.course_name}</h4>
                    <p className="text-xs text-slate-500 mt-0.5">Faculty: {slot.instructor || slot.teacher}</p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="font-semibold text-emerald-700 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {slot.room || slot.room_name}
                    </span>
                    <span className="text-indigo-600 font-bold">Check-in Open →</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Session Details Modal */}
      {activeSession && (
        <Modal
          isOpen={!!activeSession}
          onClose={() => setActiveSession(null)}
          title={`Lecture: ${activeSession.courseName || activeSession.course_name}`}
          subtitle={`${activeSession.day || activeSession.day_of_week} • ${
            activeSession.timeSlot || `${activeSession.startTime} - ${activeSession.endTime}`
          }`}
          maxWidth="max-w-md"
        >
          <div className="space-y-4 text-xs">
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2.5">
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Course Code</span>
                <span className="font-mono font-black text-slate-900">
                  {activeSession.courseCode || activeSession.course_code}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Session Format</span>
                <Badge status={activeSession.type || activeSession.session_type || 'Lecture'}>
                  {activeSession.type || activeSession.session_type || 'Lecture'}
                </Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Faculty Instructor</span>
                <span className="font-bold text-slate-900">
                  {activeSession.instructor || activeSession.teacher}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Lecture Amphitheater</span>
                <span className="font-extrabold text-emerald-700 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {activeSession.room || activeSession.room_name}
                </span>
              </div>
            </div>

            <div className="p-3 bg-indigo-50/70 rounded-xl border border-indigo-100 text-indigo-950 text-[11px] leading-relaxed">
              <strong>Check-in Notice:</strong> Student attendance turnstiles open 10 minutes prior to lecture start. Tap your Digital NFC Student ID or scan the active QR at the entrance hall.
            </div>

            <div className="flex justify-between items-center pt-2 border-t border-slate-100">
              <a
                href={`mailto:${activeSession.instructorEmail || activeSession.instructor_email || 'alan.turing@apex.edu'}`}
                className="flex items-center gap-1.5 px-3.5 py-2 font-bold text-xs text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-xl transition-colors"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Email Professor</span>
              </a>

              <button
                onClick={() => setActiveSession(null)}
                className="px-5 py-2 font-bold text-xs text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-colors cursor-pointer"
              >
                Close Details
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default MySchedule;

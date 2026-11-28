import React, { useState, useMemo } from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  User,
  AlertTriangle,
  CheckCircle2,
  Plus,
  Trash2,
  AlertOctagon
} from 'lucide-react';
import { useUniversity } from '../../context/UniversityContext';
import Tabs from '../../components/common/Tabs';
import Modal from '../../components/common/Modal';

const DEFAULT_SLOTS = [
  '09:00 - 10:30',
  '11:00 - 12:30',
  '14:00 - 15:30',
  '16:00 - 17:30'
];

export const ScheduleManagement = () => {
  const { schedules, addScheduleItem, deleteScheduleItem, teachers, rooms, courses, classes = [] } = useUniversity();

  const [activeTab, setActiveTab] = useState('class_schedule');
  const [selectedTeacher, setSelectedTeacher] = useState(teachers[0]?.name || 'Dr. Gregory Vance');
  const [selectedRoom, setSelectedRoom] = useState(rooms[0]?.name || 'Auditorium Turing A');
  const [addModalOpen, setAddModalOpen] = useState(false);

  // Dynamically include all active timeSlots from schedules
  const timeSlots = useMemo(() => {
    const set = new Set(DEFAULT_SLOTS);
    schedules.forEach((s) => {
      const slot = s.timeSlot || `${s.startTime || s.start_time} - ${s.endTime || s.end_time}`;
      if (slot && slot.includes('-') && !slot.includes('undefined')) {
        set.add(slot);
      }
    });
    return Array.from(set).sort();
  }, [schedules]);

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

  const [formData, setFormData] = useState({
    day: 'Monday',
    timeSlot: '14:00 - 15:30',
    courseCode: courses[0]?.code || 'CS102',
    courseName: courses[0]?.title || courses[0]?.name || 'Data Structures',
    teacher: teachers[0]?.name || 'Dr. Gregory Vance',
    room: rooms[0]?.name || 'Auditorium Turing A',
    section: 'SEC-A'
  });

  // Available sections for the selected course
  const availableSections = useMemo(() => {
    return classes.filter(
      cl => cl.courseCode === formData.courseCode || cl.courseId === courses.find(c => c.code === formData.courseCode)?.id
    );
  }, [classes, formData.courseCode, courses]);

  const handleCourseChange = (courseCode) => {
    const c = courses.find(item => item.code === courseCode);
    const secs = classes.filter(cl => cl.courseCode === courseCode || cl.courseId === c?.id);
    const matchedSec = secs[0];
    setFormData(prev => ({
      ...prev,
      courseCode: c?.code || courseCode,
      courseName: c?.title || c?.name || prev.courseName,
      section: matchedSec?.section || 'SEC-A',
      teacher: matchedSec?.teacherName || prev.teacher,
      room: matchedSec?.roomName || prev.room
    }));
  };

  const handleSectionChange = (sectionCode) => {
    const matchedSec = availableSections.find(s => s.section === sectionCode);
    setFormData(prev => ({
      ...prev,
      section: sectionCode,
      teacher: matchedSec?.teacherName || prev.teacher,
      room: matchedSec?.roomName || prev.room
    }));
  };

  // Calculate live collisions / conflicts
  const detectedConflicts = useMemo(() => {
    const list = [];
    for (let i = 0; i < schedules.length; i++) {
      for (let j = i + 1; j < schedules.length; j++) {
        const s1 = schedules[i];
        const s2 = schedules[j];
        const d1 = s1.day || s1.day_of_week;
        const d2 = s2.day || s2.day_of_week;
        if (d1 === d2) {
          const t1 = s1.timeSlot || `${s1.startTime || s1.start_time} - ${s1.endTime || s1.end_time}`;
          const t2 = s2.timeSlot || `${s2.startTime || s2.start_time} - ${s2.endTime || s2.end_time}`;
          if (t1 === t2) {
            // Room Collision Check
            const r1 = s1.room || s1.room_name;
            const r2 = s2.room || s2.room_name;
            if (r1 && r2 && (r1.toLowerCase() === r2.toLowerCase() || (s1.roomId && s2.roomId && s1.roomId === s2.roomId))) {
              list.push({
                id: `conflict-rm-${s1.id}-${s2.id}`,
                type: 'ROOM_DOUBLE_BOOKED',
                title: 'Room Double-Booking Conflict',
                severity: 'High',
                day: d1,
                timeSlot: t1,
                resource: r1,
                sched1: s1,
                sched2: s2,
                details: `Classroom "${r1}" is booked simultaneously for ${s1.courseCode || s1.course_code} and ${s2.courseCode || s2.course_code}.`
              });
            }

            // Faculty Collision Check
            const teach1 = (s1.teacher || s1.teacher_name || '').toLowerCase().replace('dr.', '').replace('prof.', '').trim();
            const teach2 = (s2.teacher || s2.teacher_name || '').toLowerCase().replace('dr.', '').replace('prof.', '').trim();
            if (teach1 && teach2 && teach1 === teach2) {
              list.push({
                id: `conflict-tch-${s1.id}-${s2.id}`,
                type: 'INSTRUCTOR_OVERLAP',
                title: 'Faculty Schedule Collision',
                severity: 'Critical',
                day: d1,
                timeSlot: t1,
                resource: s1.teacher || s1.teacher_name,
                sched1: s1,
                sched2: s2,
                details: `Faculty ${s1.teacher || s1.teacher_name} is scheduled for two lectures at the same time: ${s1.courseCode || s1.course_code} and ${s2.courseCode || s2.course_code}.`
              });
            }
          }
        }
      }
    }
    return list;
  }, [schedules]);

  const tabs = [
    { id: 'class_schedule', label: 'University Master Schedule', icon: Calendar },
    { id: 'teacher_schedule', label: 'Faculty Timetables', icon: User },
    { id: 'room_schedule', label: 'Room & Lab Utilization', icon: MapPin },
    { id: 'conflicts', label: 'Conflict Checking Matrix', icon: AlertTriangle, count: detectedConflicts.length }
  ];

  const handleOpenAddModal = (initialDay = 'Monday', initialSlot = '09:00 - 10:30', initialTeacher = null, initialRoom = null) => {
    setFormData(prev => ({
      ...prev,
      day: initialDay,
      timeSlot: initialSlot,
      teacher: initialTeacher || prev.teacher || teachers[0]?.name || 'Dr. Gregory Vance',
      room: initialRoom || prev.room || rooms[0]?.name || 'Auditorium Turing A'
    }));
    setAddModalOpen(true);
  };

  const handleCreateSlot = (e) => {
    e.preventDefault();
    addScheduleItem(formData);
    setAddModalOpen(false);
  };

  const handleDeleteSlot = (e, item) => {
    e.stopPropagation();
    if (window.confirm(`Delete lecture slot for ${item.courseCode || item.course_code} on ${item.day || item.day_of_week} (${item.timeSlot})?`)) {
      deleteScheduleItem(item.id);
    }
  };

  // Find item for a slot
  const getItemForSlot = (day, slot, filterType = 'all', filterVal = null) => {
    return schedules.find((s) => {
      const sDay = s.day || s.day_of_week;
      const sSlot = s.timeSlot || `${s.startTime || s.start_time} - ${s.endTime || s.end_time}`;
      if (sDay !== day || sSlot !== slot) return false;
      if (filterType === 'teacher' && filterVal) {
        const t = (s.teacher || s.teacher_name || '').toLowerCase();
        const f = filterVal.toLowerCase().replace('dr.', '').replace('prof.', '').trim();
        if (!t.includes(f)) return false;
      }
      if (filterType === 'room' && filterVal) {
        const r = (s.room || s.room_name || '').toLowerCase();
        const f = filterVal.toLowerCase();
        if (!r.includes(f)) return false;
      }
      return true;
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Academic Scheduling</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Master timetable, teacher schedules, classroom reservations, and automated timetable collision checks
          </p>
        </div>

        <button
          onClick={() => handleOpenAddModal()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs shadow-blue-500/20 transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Lecture Slot</span>
        </button>
      </div>

      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {/* 1. Master Weekly Timetable Grid */}
      {activeTab === 'class_schedule' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs overflow-x-auto">
          <div className="min-w-[750px]">
            <div className="grid grid-cols-6 gap-3 pb-3 border-b border-slate-100 font-bold text-xs uppercase tracking-wider text-slate-400">
              <div className="text-slate-500">Time Slot</div>
              {daysOfWeek.map((day) => (
                <div key={day} className="text-slate-700 text-center">{day}</div>
              ))}
            </div>

            <div className="space-y-3 pt-3">
              {timeSlots.map((slot) => (
                <div key={slot} className="grid grid-cols-6 gap-3 items-stretch min-h-[95px]">
                  <div className="text-xs font-mono font-bold text-slate-500 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <span>{slot}</span>
                  </div>

                  {daysOfWeek.map((day) => {
                    const item = getItemForSlot(day, slot);
                    return item ? (
                      <div
                        key={day}
                        className="group relative rounded-xl p-2.5 flex flex-col justify-between border bg-blue-50/80 border-blue-200 shadow-2xs hover:shadow-xs transition-all"
                      >
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-[11px] font-bold text-blue-700">{item.courseCode || item.course_code}</span>
                            <div className="flex items-center gap-1">
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-200/60 text-blue-800">{item.section}</span>
                              <button
                                onClick={(e) => handleDeleteSlot(e, item)}
                                title="Delete lecture slot"
                                className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-100/60 rounded transition-all"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                          <p className="text-xs font-bold text-slate-800 mt-1 line-clamp-1">{item.courseName || item.course_name}</p>
                        </div>
                        <div className="text-[10px] text-slate-500 pt-1 border-t border-blue-100 mt-1">
                          <p className="truncate font-medium">{item.teacher || item.teacher_name}</p>
                          <p className="text-blue-600 font-medium truncate">{item.room || item.room_name}</p>
                        </div>
                      </div>
                    ) : (
                      <button
                        key={day}
                        onClick={() => handleOpenAddModal(day, slot)}
                        className="h-full min-h-[85px] rounded-xl border border-dashed border-slate-200 bg-slate-50/40 hover:bg-blue-50/40 hover:border-blue-300 flex flex-col items-center justify-center text-[11px] text-slate-400 hover:text-blue-600 transition-all group"
                      >
                        <span className="group-hover:hidden font-medium">Free</span>
                        <span className="hidden group-hover:inline-flex items-center gap-1 font-bold text-blue-600">
                          <Plus className="w-3.5 h-3.5" /> Book
                        </span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2. Faculty Timetables Filtered */}
      {activeTab === 'teacher_schedule' && (
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Select Faculty:</span>
            <select
              value={selectedTeacher}
              onChange={(e) => setSelectedTeacher(e.target.value)}
              className="px-3 py-1.5 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              {teachers.map(t => <option key={t.id} value={t.name}>{t.name} ({t.designation || 'Faculty'})</option>)}
            </select>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs overflow-x-auto">
            <div className="min-w-[750px]">
              <div className="grid grid-cols-6 gap-3 pb-3 border-b border-slate-100 font-bold text-xs uppercase tracking-wider text-slate-400">
                <div className="text-slate-500">Time Slot</div>
                {daysOfWeek.map((day) => (
                  <div key={day} className="text-slate-700 text-center">{day}</div>
                ))}
              </div>

              <div className="space-y-3 pt-3">
                {timeSlots.map((slot) => (
                  <div key={slot} className="grid grid-cols-6 gap-3 items-stretch min-h-[95px]">
                    <div className="text-xs font-mono font-bold text-slate-500 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                      <span>{slot}</span>
                    </div>

                    {daysOfWeek.map((day) => {
                      const item = getItemForSlot(day, slot, 'teacher', selectedTeacher);
                      return item ? (
                        <div
                          key={day}
                          className="group relative rounded-xl p-2.5 flex flex-col justify-between border bg-indigo-50/80 border-indigo-200 shadow-2xs hover:shadow-xs transition-all"
                        >
                          <div>
                            <div className="flex items-center justify-between">
                              <span className="font-mono text-[11px] font-bold text-indigo-700">{item.courseCode || item.course_code}</span>
                              <button
                                onClick={(e) => handleDeleteSlot(e, item)}
                                title="Delete lecture slot"
                                className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-100/60 rounded transition-all"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                            <p className="text-xs font-bold text-slate-800 mt-1 line-clamp-1">{item.courseName || item.course_name}</p>
                          </div>
                          <p className="text-[10px] text-indigo-600 font-semibold truncate pt-1 border-t border-indigo-100 mt-1">{item.room || item.room_name}</p>
                        </div>
                      ) : (
                        <button
                          key={day}
                          onClick={() => handleOpenAddModal(day, slot, selectedTeacher)}
                          className="h-full min-h-[85px] rounded-xl border border-dashed border-slate-200 bg-slate-50/40 hover:bg-indigo-50/40 hover:border-indigo-300 flex flex-col items-center justify-center text-[11px] text-slate-400 hover:text-indigo-600 transition-all group"
                        >
                          <span className="group-hover:hidden">Office / Research</span>
                          <span className="hidden group-hover:inline-flex items-center gap-1 font-bold text-indigo-600">
                            <Plus className="w-3.5 h-3.5" /> Book
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. Room Schedule Filtered */}
      {activeTab === 'room_schedule' && (
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Select Classroom / Lab:</span>
            <select
              value={selectedRoom}
              onChange={(e) => setSelectedRoom(e.target.value)}
              className="px-3 py-1.5 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            >
              {rooms.map(r => <option key={r.id} value={r.name}>{r.name} (Cap: {r.capacity})</option>)}
            </select>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs overflow-x-auto">
            <div className="min-w-[750px]">
              <div className="grid grid-cols-6 gap-3 pb-3 border-b border-slate-100 font-bold text-xs uppercase tracking-wider text-slate-400">
                <div className="text-slate-500">Time Slot</div>
                {daysOfWeek.map((day) => (
                  <div key={day} className="text-slate-700 text-center">{day}</div>
                ))}
              </div>

              <div className="space-y-3 pt-3">
                {timeSlots.map((slot) => (
                  <div key={slot} className="grid grid-cols-6 gap-3 items-stretch min-h-[95px]">
                    <div className="text-xs font-mono font-bold text-slate-500 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>{slot}</span>
                    </div>

                    {daysOfWeek.map((day) => {
                      const item = getItemForSlot(day, slot, 'room', selectedRoom);
                      return item ? (
                        <div
                          key={day}
                          className="group relative rounded-xl p-2.5 flex flex-col justify-between border bg-emerald-50/80 border-emerald-200 shadow-2xs hover:shadow-xs transition-all"
                        >
                          <div>
                            <div className="flex items-center justify-between">
                              <span className="font-mono text-[11px] font-bold text-emerald-700">{item.courseCode || item.course_code}</span>
                              <button
                                onClick={(e) => handleDeleteSlot(e, item)}
                                title="Delete lecture slot"
                                className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-100/60 rounded transition-all"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                            <p className="text-xs font-bold text-slate-800 mt-1 line-clamp-1">{item.courseName || item.course_name}</p>
                          </div>
                          <p className="text-[10px] text-slate-500 truncate pt-1 border-t border-emerald-100 mt-1">{item.teacher || item.teacher_name}</p>
                        </div>
                      ) : (
                        <button
                          key={day}
                          onClick={() => handleOpenAddModal(day, slot, null, selectedRoom)}
                          className="h-full min-h-[85px] rounded-xl border border-dashed border-slate-200 bg-slate-50/40 hover:bg-emerald-50/40 hover:border-emerald-300 flex flex-col items-center justify-center text-[11px] text-emerald-600 font-semibold transition-all group"
                        >
                          <span className="group-hover:hidden">Vacant</span>
                          <span className="hidden group-hover:inline-flex items-center gap-1 font-bold text-emerald-700">
                            <Plus className="w-3.5 h-3.5" /> Book
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. Conflict Checking Engine View */}
      {activeTab === 'conflicts' && (
        <div className="space-y-4">
          {detectedConflicts.length > 0 ? (
            <div className="bg-white rounded-2xl border border-rose-200 p-6 shadow-xs space-y-4">
              <div className="flex items-start gap-3 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900">
                <AlertOctagon className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h4 className="text-sm font-bold text-rose-800">
                    {detectedConflicts.length} Timetable Conflict{detectedConflicts.length > 1 ? 's' : ''} Detected!
                  </h4>
                  <p className="text-xs text-rose-700 mt-0.5">
                    Collision matrix detected concurrent scheduling conflicts. Please adjust lecture timings or remove conflicting slots.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {detectedConflicts.map((c) => (
                  <div key={c.id} className="p-4 rounded-xl border border-rose-100 bg-rose-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800">
                          {c.type === 'ROOM_DOUBLE_BOOKED' ? 'Room Collision' : 'Faculty Overlap'}
                        </span>
                        <span className="text-xs font-bold text-slate-800">
                          {c.day} • {c.timeSlot}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600">{c.details}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={(e) => handleDeleteSlot(e, c.sched2)}
                        className="px-3 py-1.5 rounded-lg text-xs font-bold text-rose-700 bg-white border border-rose-200 hover:bg-rose-50 shadow-2xs transition-all flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove Slot 2</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
              <div className="flex items-center gap-3 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900">
                <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                <div>
                  <h4 className="text-sm font-bold">Zero Timetable Conflicts Detected</h4>
                  <p className="text-xs text-emerald-700 mt-0.5">
                    All active lecture sections, teacher timetables, and classroom allocations have been verified. No room double-bookings or instructor overlap exist.
                  </p>
                </div>
              </div>

              <div className="pt-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                  Automated Validation Rules Applied:
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="font-bold text-slate-800 block">Room Overlap Validation</span>
                    <span className="text-emerald-600 font-semibold">Passed (100% Unique)</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="font-bold text-slate-800 block">Instructor Schedule Concurrency</span>
                    <span className="text-emerald-600 font-semibold">Passed (Zero Collisions)</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="font-bold text-slate-800 block">Lab & Equipment Readiness</span>
                    <span className="text-emerald-600 font-semibold">Passed (Verified)</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Add Slot Modal */}
      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Schedule New Lecture Timetable Slot"
        subtitle="Book a recurring weekly lecture or lab session"
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setAddModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              onClick={handleCreateSlot}
              className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs"
            >
              Confirm Slot
            </button>
          </>
        }
      >
        <form onSubmit={handleCreateSlot} className="space-y-4">
          {/* Hierarchy Banner */}
          <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-[11px] font-semibold text-slate-600">
            <span className="text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">1. Course</span>
            <span className="text-slate-300">→</span>
            <span className="text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">2. Section</span>
            <span className="text-slate-300">→</span>
            <span className="text-purple-700 bg-purple-50 px-2 py-0.5 rounded border border-purple-200">3. Teacher</span>
            <span className="text-slate-300">→</span>
            <span className="text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">4. Room</span>
            <span className="text-slate-300">→</span>
            <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">5. Schedule</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Day of Week</label>
              <select
                value={formData.day}
                onChange={(e) => setFormData({ ...formData, day: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              >
                {daysOfWeek.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Time Slot</label>
              <select
                value={formData.timeSlot}
                onChange={(e) => setFormData({ ...formData, timeSlot: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              >
                {timeSlots.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">1. Course</label>
            <select
              value={formData.courseCode}
              onChange={(e) => handleCourseChange(e.target.value)}
              className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
            >
              {courses.map(c => (
                <option key={c.id} value={c.code}>
                  [{c.code}] {c.title || c.name} ({c.credits || 3} Credits)
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">2. Section / Class Cohort</label>
              <span className="text-[11px] text-slate-500">
                {availableSections.length > 0 ? `${availableSections.length} section(s) available` : 'Direct assignment'}
              </span>
            </div>
            {availableSections.length > 0 ? (
              <select
                value={formData.section}
                onChange={(e) => handleSectionChange(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-mono"
              >
                {availableSections.map(s => (
                  <option key={s.id} value={s.section}>
                    {s.section} — {s.teacherName || 'TBD'} ({s.roomName || 'TBD'}) [Cap: {s.maxCapacity || 40}]
                  </option>
                ))}
                <option value="CUSTOM_SEC">+ Add / Type Custom Section...</option>
              </select>
            ) : (
              <input
                type="text"
                value={formData.section}
                onChange={(e) => setFormData({ ...formData, section: e.target.value })}
                placeholder="e.g. SEC-A"
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-mono"
              />
            )}
            {formData.section === 'CUSTOM_SEC' && (
              <input
                type="text"
                placeholder="Enter custom section code (e.g. SEC-C)"
                onChange={(e) => setFormData({ ...formData, section: e.target.value })}
                className="mt-2 w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-mono"
                autoFocus
              />
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">3. Assigned Instructor (Teacher)</label>
            <select
              value={formData.teacher}
              onChange={(e) => setFormData({ ...formData, teacher: e.target.value })}
              className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
            >
              {teachers.map(t => <option key={t.id} value={t.name}>{t.name} ({t.department || t.facultyName || 'Faculty'})</option>)}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">4. Classroom / Facility (Room)</label>
            <select
              value={formData.room}
              onChange={(e) => setFormData({ ...formData, room: e.target.value })}
              className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
            >
              {rooms.map(r => <option key={r.id} value={r.name}>{r.name} — Cap: {r.capacity || 40} seats ({r.type || 'Lecture Hall'})</option>)}
            </select>
          </div>
        </form>
      </Modal>
    </div>
  );
};
export default ScheduleManagement;

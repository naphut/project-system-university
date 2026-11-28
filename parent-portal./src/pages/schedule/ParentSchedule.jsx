import React, { useState } from 'react';
import {
  Clock,
  MapPin,
  Printer,
  Download,
  Info
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useParentPortal } from '../../context/ParentPortalContext';
import Modal from '../../components/common/Modal';

const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

export const ParentSchedule = () => {
  const { activeChild } = useParentPortal();
  const [selectedSlot, setSelectedSlot] = useState(null);

  const handlePrint = () => {
    window.print();
  };

  const handleExportIcs = () => {
    const icsContent = `BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//University Parent Portal//Schedule//EN\n` +
      activeChild.schedule.map((s) => (
        `BEGIN:VEVENT\nSUMMARY:${s.courseCode}: ${s.courseName}\nDESCRIPTION:Instructor: ${s.instructor}\\nRoom: ${s.room}\nLOCATION:${s.room}\nEND:VEVENT\n`
      )).join('') + `END:VCALENDAR`;

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${activeChild.firstName.toLowerCase()}_fall2025_schedule.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success(`Calendar exported for ${activeChild.name}!`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Weekly Class Schedule: {activeChild.name}
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Fall Semester 2025 instructional timetable, room allocations, and faculty contacts.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrint}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors border border-slate-700 shadow-sm"
          >
            <Printer className="w-3.5 h-3.5 text-teal-400" />
            <span>Print Timetable</span>
          </button>
          <button
            onClick={handleExportIcs}
            className="px-3.5 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Calendar (.ics)</span>
          </button>
        </div>
      </div>

      {/* Timetable Grid View */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {daysOfWeek.map((day) => {
            const daySlots = activeChild.schedule.filter((s) => s.day === day);
            return (
              <div key={day} className="space-y-3">
                {/* Day Header */}
                <div className="p-3 bg-slate-950/80 border border-slate-800 rounded-2xl text-center">
                  <span className="text-xs font-extrabold text-white block uppercase tracking-wider">{day}</span>
                  <span className="text-[10px] text-teal-400 font-medium">{daySlots.length} Sessions</span>
                </div>

                {/* Day Sessions */}
                <div className="space-y-3 min-h-[220px]">
                  {daySlots.length === 0 ? (
                    <div className="h-32 border border-dashed border-slate-800 rounded-2xl flex items-center justify-center text-slate-600 text-xs italic">
                      No Scheduled Classes
                    </div>
                  ) : (
                    daySlots.map((slot) => (
                      <div
                        key={slot.id}
                        onClick={() => setSelectedSlot(slot)}
                        className="p-3.5 bg-slate-950/60 border border-slate-800 rounded-2xl hover:border-teal-500/60 hover:bg-slate-950 cursor-pointer transition-all flex flex-col justify-between space-y-2 group shadow-sm"
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-mono text-xs font-extrabold text-teal-400">{slot.courseCode}</span>
                          <span className="text-[10px] bg-teal-950 text-teal-300 px-2 py-0.5 rounded-full font-semibold border border-teal-800/80">
                            {slot.type}
                          </span>
                        </div>

                        <h4 className="text-xs font-bold text-white group-hover:text-teal-300 transition-colors line-clamp-2">
                          {slot.courseName}
                        </h4>

                        <div className="pt-2 border-t border-slate-800/80 space-y-1 text-[11px] text-slate-400">
                          <div className="flex items-center gap-1.5">
                            <Clock className="w-3 h-3 text-slate-500 shrink-0" />
                            <span>{slot.startTime} - {slot.endTime}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <MapPin className="w-3 h-3 text-slate-500 shrink-0" />
                            <span className="truncate">{slot.room}</span>
                          </div>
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

      {/* Session Details Modal */}
      {selectedSlot && (
        <Modal
          isOpen={Boolean(selectedSlot)}
          onClose={() => setSelectedSlot(null)}
          title={`Class Session Details: ${selectedSlot.courseCode}`}
          subtitle={selectedSlot.courseName}
          maxWidth="max-w-md"
        >
          <div className="space-y-4 text-xs">
            <div className="p-3.5 bg-slate-950/60 border border-slate-800 rounded-2xl space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-400">Session Type:</span>
                <span className="font-bold text-teal-400">{selectedSlot.type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Day & Time:</span>
                <span className="font-bold text-white">{selectedSlot.day} ({selectedSlot.startTime} - {selectedSlot.endTime})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Hall Location:</span>
                <span className="font-bold text-white">{selectedSlot.room}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Faculty Instructor:</span>
                <span className="font-bold text-slate-200">{selectedSlot.instructor}</span>
              </div>
            </div>

            <div className="p-3 bg-teal-950/40 border border-teal-800/60 rounded-xl flex items-start gap-2 text-slate-300">
              <Info className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
              <span>
                Students are expected to be seated 5 minutes before lecture commencement. Laboratory sessions require standard protective equipment.
              </span>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setSelectedSlot(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold"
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

export default ParentSchedule;

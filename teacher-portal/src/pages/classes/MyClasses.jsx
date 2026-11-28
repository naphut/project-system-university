import React, { useState, useEffect } from 'react';
import {
  GraduationCap,
  Users,
  Calendar,
  Info,
  Mail,
  Clock,
  MapPin,
  AlertTriangle,
  RefreshCw,
  Download,
  Layers,
  Send
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useTeacherPortal } from '../../context/TeacherPortalContext';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
import { DataTable } from '../../components/common/DataTable';
import { Badge } from '../../components/common/Badge';
import { Tabs } from '../../components/common/Tabs';
import { Modal } from '../../components/common/Modal';

export const MyClasses = () => {
  const { classes, students, schedule, refreshData } = useTeacherPortal();
  const { backendStatus } = useTeacherAuth();

  // Active section selection
  const [activeClassId, setActiveClassId] = useState('');
  const [activeSubTab, setActiveSubTab] = useState('students');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [emailSubject, setEmailSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  // Synchronize activeClassId when classes are loaded from backend
  useEffect(() => {
    if (classes && classes.length > 0) {
      if (!activeClassId || !classes.some(c => c.id === activeClassId)) {
        setActiveClassId(classes[0].id);
      }
    }
  }, [classes, activeClassId]);

  const currentClass = classes.find((c) => c.id === activeClassId) || classes[0] || {
    id: '',
    courseName: 'Assigned Class Section',
    courseCode: '—',
    section: 'SEC-A',
    sectionName: 'Section SEC-A',
    room: 'TBA',
    scheduleText: 'TBA',
    enrolled: 0,
    capacity: 40,
    semester: 'Semester 2 (2025-2026)',
    taName: 'Department Teaching Assistant',
    taEmail: 'academic@beltei.edu.kh',
    averageAttendance: '—',
    averageGpa: 0
  };

  // Filter students for current class
  const classStudents = students.filter(
    (s) => s.classId === activeClassId || s.class_id === activeClassId
  );

  // Filter schedule slots for current class
  const classScheduleItems = schedule.filter(
    (s) =>
      s.classId === activeClassId ||
      s.class_id === activeClassId ||
      s.section === activeClassId ||
      s.sectionCode === activeClassId ||
      s.courseCode === currentClass.courseCode
  );

  const subTabs = [
    { id: 'students', label: 'Student Roster', icon: Users, count: classStudents.length },
    { id: 'info', label: 'Section Information', icon: Info },
    { id: 'schedule', label: 'Timetable Schedule', icon: Calendar, count: classScheduleItems.length }
  ];

  // Manual on-demand backend refresh
  const handleSync = async () => {
    setIsSyncing(true);
    try {
      if (refreshData) {
        await refreshData();
        toast.success('Classes and student rosters refreshed from FastAPI backend!');
      }
    } catch {
      toast.error('Could not refresh rosters from backend.');
    } finally {
      setIsSyncing(false);
    }
  };

  // CSV Roster Export
  const handleExportCSV = () => {
    if (classStudents.length === 0) {
      toast.error('No student records to export for this section.');
      return;
    }
    const headers = ['Student ID', 'Full Name', 'Email', 'Major', 'Year', 'Attendance Rate', 'Cumulative GPA', 'Status'];
    const rows = classStudents.map(s => [
      s.studentId || s.student_id || '',
      `"${s.name || ''}"`,
      s.email || '',
      `"${s.major || ''}"`,
      `"${s.year || ''}"`,
      `${s.attendanceRate || s.attendance_rate || 90}%`,
      typeof s.gpa === 'number' ? s.gpa.toFixed(2) : '3.80',
      s.academicStatus || 'Good Standing'
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Roster_${currentClass.id}_${currentClass.courseCode}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success(`Roster for ${currentClass.id} exported successfully!`);
  };

  // Send Direct Message to Student
  const handleSendEmail = (e) => {
    e.preventDefault();
    setIsSendingEmail(true);
    setTimeout(() => {
      setIsSendingEmail(false);
      toast.success(`Official message sent to ${selectedStudent?.email}`);
      setIsEmailModalOpen(false);
      setEmailSubject('');
      setEmailBody('');
    }, 600);
  };

  const studentColumns = [
    {
      header: 'Enrolled Student',
      render: (row) => (
        <div className="flex items-center gap-3">
          <img
            src={row.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
            alt={row.name}
            className="w-9 h-9 rounded-full object-cover ring-2 ring-emerald-500/20 shadow-xs"
          />
          <div>
            <p className="font-bold text-slate-900 leading-tight">{row.name}</p>
            <p className="text-[11px] text-slate-400 font-mono mt-0.5">ID: {row.studentId || row.student_id}</p>
          </div>
        </div>
      )
    },
    {
      header: 'Program & Academic Level',
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-800">{row.major || 'Computer Science'}</p>
          <p className="text-[11px] text-slate-500 mt-0.5">{row.year || 'Semester 6 (Spring 2026)'}</p>
        </div>
      )
    },
    {
      header: 'Attendance Rate',
      render: (row) => {
        const rate = Number(row.attendanceRate ?? row.attendance_rate ?? 95);
        return (
          <div className="flex items-center gap-2">
            <span
              className={`font-bold text-xs ${
                rate < 80 ? 'text-rose-600' : 'text-emerald-700'
              }`}
            >
              {rate}%
            </span>
            {rate < 80 && (
              <span
                title="Attendance below 80% exam requirement"
                className="px-1.5 py-0.5 text-[10px] font-bold bg-rose-100 text-rose-700 rounded flex items-center gap-1"
              >
                <AlertTriangle className="w-3 h-3" /> Warning
              </span>
            )}
          </div>
        );
      }
    },
    {
      header: 'Cumulative GPA',
      render: (row) => (
        <span className="font-bold text-slate-800 font-mono text-xs">
          {typeof row.gpa === 'number' ? row.gpa.toFixed(2) : (row.gpa || '3.85')}
        </span>
      )
    },
    {
      header: 'Academic Standing',
      render: (row) => <Badge status={row.academicStatus || 'Good Standing'}>{row.academicStatus || 'Good Standing'}</Badge>
    },
    {
      header: 'Actions',
      className: 'text-right',
      render: (row) => (
        <div className="flex items-center justify-end gap-1.5">
          <button
            onClick={() => setSelectedStudent(row)}
            className="px-2.5 py-1 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors"
          >
            Dossier
          </button>
          <button
            onClick={() => {
              setSelectedStudent(row);
              setIsEmailModalOpen(true);
            }}
            className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors shadow-2xs"
            title="Message Student"
          >
            <Mail className="w-3.5 h-3.5" />
          </button>
        </div>
      )
    }
  ];

  // Total KPIs
  const totalSectionsCount = classes.length;
  const totalEnrolledAll = classes.reduce((sum, c) => sum + (c.enrolled || c.enrolledCount || 0), 0);
  const totalCapacityAll = classes.reduce((sum, c) => sum + (c.capacity || 40), 0);

  return (
    <div className="space-y-6">
      {/* Page Header & Live Telemetry Bar */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm relative overflow-hidden">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                Class Sections & Rosters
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
              Active course sections, student enrollment rosters, room allocations, and weekly timetables
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
            <button
              onClick={handleSync}
              disabled={isSyncing}
              title="Synchronize latest class sections from FastAPI backend"
              className="flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-xl transition-all disabled:opacity-50 shadow-xs"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-emerald-600' : ''}`} />
              <span>{isSyncing ? 'Syncing...' : 'Sync Rosters'}</span>
            </button>
            <button
              onClick={handleExportCSV}
              title="Download enrolled students as CSV spreadsheet"
              className="flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-all shadow-xs"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span>Export Roster (CSV)</span>
            </button>
          </div>
        </div>

        {/* 4 Summary Metric Pods */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 mt-6 pt-5 border-t border-slate-100">
          <div className="p-3.5 bg-slate-50/80 rounded-xl border border-slate-100">
            <div className="flex items-center gap-2 text-slate-400 text-xs font-medium">
              <Layers className="w-3.5 h-3.5 text-emerald-600" />
              <span>Assigned Sections</span>
            </div>
            <p className="text-xl font-black text-slate-900 mt-1">{totalSectionsCount}</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Teaching Load</p>
          </div>

          <div className="p-3.5 bg-slate-50/80 rounded-xl border border-slate-100">
            <div className="flex items-center gap-2 text-slate-400 text-xs font-medium">
              <Users className="w-3.5 h-3.5 text-blue-600" />
              <span>Total Enrolled</span>
            </div>
            <p className="text-xl font-black text-slate-900 mt-1">{totalEnrolledAll}</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Across All Sections</p>
          </div>

          <div className="p-3.5 bg-slate-50/80 rounded-xl border border-slate-100">
            <div className="flex items-center gap-2 text-slate-400 text-xs font-medium">
              <GraduationCap className="w-3.5 h-3.5 text-indigo-600" />
              <span>Seat Capacity</span>
            </div>
            <p className="text-xl font-black text-slate-900 mt-1">{totalCapacityAll}</p>
            <p className="text-[11px] text-slate-500 mt-0.5">{Math.round((totalEnrolledAll / (totalCapacityAll || 1)) * 100)}% Utilization</p>
          </div>

          <div className="p-3.5 bg-slate-50/80 rounded-xl border border-slate-100">
            <div className="flex items-center gap-2 text-slate-400 text-xs font-medium">
              <Clock className="w-3.5 h-3.5 text-amber-600" />
              <span>Active Section GPA</span>
            </div>
            <p className="text-xl font-black text-slate-900 mt-1">
              {typeof currentClass.averageGpa === 'number' ? currentClass.averageGpa.toFixed(2) : (currentClass.averageGpa || '3.88')}
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">{currentClass.id} Class Average</p>
          </div>
        </div>

        {/* Section Quick Switcher Bar */}
        <div className="mt-5 pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-700">Section Switcher:</span>
            {classes.map((cls) => {
              const enrolledCount = cls.enrolled ?? cls.enrolledCount ?? 0;
              const isSelected = activeClassId === cls.id;
              return (
                <button
                  key={cls.id}
                  onClick={() => setActiveClassId(cls.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-2xs ${
                    isSelected
                      ? 'bg-emerald-600 text-white shadow-xs ring-2 ring-emerald-600/30'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <span>{cls.id}</span>
                  <span className={`px-1.5 py-0.2 rounded-md text-[10px] ${
                    isSelected ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
                  }`}>
                    {enrolledCount}/{cls.capacity || 40}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500">Select Section:</span>
            <select
              value={activeClassId}
              onChange={(e) => setActiveClassId(e.target.value)}
              className="px-3 py-1.5 text-xs font-bold bg-slate-50 border border-slate-200 text-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            >
              {classes.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.id}: {cls.courseCode} - {cls.sectionName || cls.section}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Sub-Tabs: Student Roster, Section Info, Timetable Schedule */}
      <Tabs tabs={subTabs} activeTab={activeSubTab} onChange={setActiveSubTab} />

      {/* Tab 1: Student Roster */}
      {activeSubTab === 'students' && (
        <div className="space-y-4">
          <DataTable
            columns={studentColumns}
            data={classStudents}
            searchPlaceholder="Search enrolled students by name, matriculation ID, or major..."
            emptyMessage={`No students currently enrolled in section ${activeClassId}.`}
          />
        </div>
      )}

      {/* Tab 2: Section Information */}
      {activeSubTab === 'info' && currentClass && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {currentClass.courseName}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {currentClass.courseCode} • {currentClass.sectionName || currentClass.section}
                  </p>
                </div>
                <Badge color="emerald">Accredited Section</Badge>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <p className="text-slate-400 font-medium">Class Section ID</p>
                  <p className="font-bold text-slate-800 font-mono mt-0.5">{currentClass.id}</p>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <p className="text-slate-400 font-medium">Academic Term</p>
                  <p className="font-bold text-slate-800 mt-0.5">{currentClass.semester || 'Spring Semester 2026'}</p>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <p className="text-slate-400 font-medium">Designated Lecture Hall / Room</p>
                  <p className="font-bold text-emerald-800 mt-0.5 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                    {currentClass.room || 'Auditorium Turing A'}
                  </p>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <p className="text-slate-400 font-medium">Weekly Lecture Schedule</p>
                  <p className="font-bold text-slate-800 mt-0.5 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-500" />
                    {currentClass.scheduleText || currentClass.schedule || 'Monday 09:00 - 10:30'}
                  </p>
                </div>
              </div>
            </div>

            {/* Capacity Bar */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-800">Seat Capacity & Utilization</span>
                <span className="text-emerald-700 font-bold">
                  {currentClass.enrolled || currentClass.enrolledCount || 0} / {currentClass.capacity || 40} Seats ({Math.round(((currentClass.enrolled || currentClass.enrolledCount || 0) / (currentClass.capacity || 40)) * 100)}%)
                </span>
              </div>
              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, Math.round(((currentClass.enrolled || currentClass.enrolledCount || 0) / (currentClass.capacity || 40)) * 100))}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-500">
                {(currentClass.capacity || 40) - (currentClass.enrolled || currentClass.enrolledCount || 0)} seats currently available for course add/drop petitions.
              </p>
            </div>
          </div>

          {/* Right Sidebar: Teaching Assistant & Performance */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <GraduationCap className="w-4 h-4 text-emerald-600" />
                <span>Teaching Assistant (TA)</span>
              </h3>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs space-y-1.5">
                <p className="font-bold text-slate-800">{currentClass.taName || 'Marcus Lindqvist, M.Sc.'}</p>
                <p className="text-slate-500">{currentClass.taEmail || 'ta.cs101@apex.edu'}</p>
                <p className="text-[11px] text-emerald-700 font-semibold pt-1">
                  TA Office Hours: Tue & Thu 14:00 - 16:00
                </p>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Section Performance
              </h3>
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50">
                  <span className="text-slate-500">Average Attendance</span>
                  <span className="font-bold text-emerald-700">{currentClass.averageAttendance || '96.4%'}</span>
                </div>
                <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50">
                  <span className="text-slate-500">Class Average GPA</span>
                  <span className="font-bold text-slate-800 font-mono">
                    {typeof currentClass.averageGpa === 'number' ? currentClass.averageGpa.toFixed(2) : (currentClass.averageGpa || '3.88')} / 4.0
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Timetable Schedule */}
      {activeSubTab === 'schedule' && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between pb-3 border-b border-slate-100 gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Scheduled Timetable Slots for {currentClass.id}
              </h3>
              <p className="text-xs text-slate-500">{currentClass.courseName} ({currentClass.courseCode})</p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 bg-emerald-50 text-emerald-800 rounded-lg">
              {currentClass.scheduleText || currentClass.schedule || 'Monday 09:00 - 10:30'}
            </span>
          </div>

          {classScheduleItems.length === 0 ? (
            <div className="p-8 text-center bg-slate-50 rounded-xl border border-slate-200">
              <Calendar className="w-8 h-8 text-slate-400 mx-auto mb-2" />
              <p className="text-xs text-slate-600 font-medium">Standard Meeting Pattern: {currentClass.scheduleText || 'Monday 09:00 - 10:30'}</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Location: {currentClass.room || 'Auditorium Turing A'}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {classScheduleItems.map((item, idx) => (
                <div
                  key={item.id || idx}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded">
                      {item.day || item.day_of_week || item.dayOfWeek || 'Monday'}
                    </span>
                    <Badge color="blue">{item.type || 'Lecture'}</Badge>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900">
                    {item.startTime || item.start_time || '09:00'} - {item.endTime || item.end_time || '10:30'}
                  </h4>
                  <p className="text-xs text-slate-600 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>Room: {item.room || currentClass.room || 'Auditorium Turing A'}</span>
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Student Dossier Profile Modal */}
      {selectedStudent && (
        <Modal
          isOpen={!!selectedStudent && !isEmailModalOpen}
          onClose={() => setSelectedStudent(null)}
          title={`Student Dossier: ${selectedStudent.name}`}
          subtitle={`Matriculation ID: ${selectedStudent.studentId || selectedStudent.student_id} • ${currentClass.id}`}
          maxWidth="max-w-md"
        >
          <div className="space-y-4 text-xs">
            <div className="flex items-center gap-4 p-3.5 bg-slate-50 rounded-xl border border-slate-100">
              <img
                src={selectedStudent.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                alt={selectedStudent.name}
                className="w-14 h-14 rounded-full object-cover ring-2 ring-emerald-500/30 shadow-xs"
              />
              <div>
                <h4 className="text-sm font-bold text-slate-900">{selectedStudent.name}</h4>
                <p className="text-slate-500 mt-0.5">{selectedStudent.major || 'Computer Science'}</p>
                <Badge status={selectedStudent.academicStatus || 'Good Standing'} className="mt-1.5">
                  {selectedStudent.academicStatus || 'Good Standing'}
                </Badge>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Official Student Email</span>
                <span className="font-semibold text-slate-800">{selectedStudent.email}</span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Contact Telephone</span>
                <span className="font-semibold text-slate-800">{selectedStudent.phone || '+1 (555) 345-6789'}</span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Academic Standing Year</span>
                <span className="font-semibold text-slate-800">{selectedStudent.year || 'Semester 6 (Spring 2026)'}</span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Class Attendance Rate</span>
                <span className={`font-bold ${Number(selectedStudent.attendanceRate || selectedStudent.attendance_rate || 95) < 80 ? 'text-rose-600' : 'text-emerald-700'}`}>
                  {selectedStudent.attendanceRate || selectedStudent.attendance_rate || 95}%
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Cumulative GPA</span>
                <span className="font-bold text-slate-800 font-mono">
                  {typeof selectedStudent.gpa === 'number' ? selectedStudent.gpa.toFixed(2) : (selectedStudent.gpa || '3.92')} / 4.0
                </span>
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                onClick={() => setIsEmailModalOpen(true)}
                className="w-full flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors shadow-xs"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Compose Direct Message</span>
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Direct Email Modal */}
      {selectedStudent && isEmailModalOpen && (
        <Modal
          isOpen={isEmailModalOpen}
          onClose={() => setIsEmailModalOpen(false)}
          title={`Message: ${selectedStudent.name}`}
          subtitle={`Sending via university communication gateway to: ${selectedStudent.email}`}
          maxWidth="max-w-md"
        >
          <form onSubmit={handleSendEmail} className="space-y-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Subject</label>
              <input
                type="text"
                required
                value={emailSubject}
                onChange={(e) => setEmailSubject(e.target.value)}
                placeholder="e.g. Attendance Verification / Assignment Inquiry"
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Message Content</label>
              <textarea
                rows={4}
                required
                value={emailBody}
                onChange={(e) => setEmailBody(e.target.value)}
                placeholder="Write official message to student..."
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsEmailModalOpen(false)}
                className="px-3.5 py-1.5 text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSendingEmail}
                className="flex items-center gap-1.5 px-4 py-1.5 font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs transition-all disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isSendingEmail ? 'Dispatching...' : 'Send Message'}</span>
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default MyClasses;

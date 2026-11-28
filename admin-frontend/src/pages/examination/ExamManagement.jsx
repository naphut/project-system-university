import React, { useState, useMemo } from 'react';
import {
  Award,
  MapPin,
  Plus,
  Edit2,
  Trash2,
  Calendar,
  Clock,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  BookOpen,
  ShieldCheck
} from 'lucide-react';
import { useUniversity } from '../../context/UniversityContext';
import Tabs from '../../components/common/Tabs';
import DataTable from '../../components/common/DataTable';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import toast from 'react-hot-toast';

export const ExamManagement = () => {
  const {
    exams,
    addExam,
    updateExam,
    deleteExam,
    recordExamScores,
    courses,
    teachers,
    rooms,
    students,
    enrollments
  } = useUniversity();

  const [activeTab, setActiveTab] = useState('all');
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [resultsModalOpen, setResultsModalOpen] = useState(false);
  const [selectedExam, setSelectedExam] = useState(null);
  const [examToDelete, setExamToDelete] = useState(null);

  // Student scores state for Score Entry modal
  const [studentScores, setStudentScores] = useState({});
  const [isSubmittingScores, setIsSubmittingScores] = useState(false);

  const initialFormState = {
    title: '',
    courseCode: courses[0]?.code || 'CS101',
    courseName: courses[0]?.title || 'Introduction to CS',
    type: 'Midterm',
    date: '2026-04-15',
    startTime: '09:00',
    endTime: '11:00',
    room: rooms[0]?.name || 'Auditorium Turing A',
    invigilator: teachers[0]?.name || 'Dr. Gregory Vance',
    maxMarks: 100,
    weight_percentage: 25,
    instructions: 'Standard university examination rules apply.',
    status: 'Scheduled'
  };

  const [formData, setFormData] = useState(initialFormState);
  const [editFormData, setEditFormData] = useState(initialFormState);

  // Stats computation
  const stats = useMemo(() => {
    const total = exams.length;
    const midFinal = exams.filter(e => e.type === 'Midterm' || e.type === 'Final').length;
    const halls = new Set(exams.map(e => e.room).filter(Boolean)).size;
    const graded = exams.filter(e => e.status === 'Graded' || e.status === 'Completed').length;
    return { total, midFinal, halls, graded };
  }, [exams]);

  const tabs = [
    { id: 'all', label: 'All Scheduled Exams', icon: Award, count: exams.length },
    { id: 'Midterm', label: 'Midterm Assessments', count: exams.filter(e => e.type === 'Midterm').length },
    { id: 'Final', label: 'Final Examinations', count: exams.filter(e => e.type === 'Final').length },
    { id: 'Quiz', label: 'Quizzes & Practicals', count: exams.filter(e => e.type === 'Quiz').length },
    { id: 'rooms', label: 'Exam Room Seating Allocations', icon: MapPin }
  ];

  const handleCreateExam = async (e) => {
    e.preventDefault();
    const selCourse = courses.find(c => c.code === formData.courseCode);
    await addExam({
      ...formData,
      courseName: selCourse?.title || formData.courseName
    });
    setAddModalOpen(false);
    setFormData(initialFormState);
  };

  const handleOpenEdit = (exam) => {
    setSelectedExam(exam);
    setEditFormData({
      title: exam.title || '',
      courseCode: exam.courseCode || exam.course_code || 'CS101',
      courseName: exam.courseName || exam.course_name || 'Course',
      type: exam.type || exam.exam_type || 'Midterm',
      date: exam.date || exam.exam_date || '2026-04-15',
      startTime: exam.startTime || exam.start_time || '09:00',
      endTime: exam.endTime || exam.end_time || '11:00',
      room: exam.room || exam.room_name || 'Auditorium Turing A',
      invigilator: exam.invigilator || 'Dr. Gregory Vance',
      maxMarks: exam.maxMarks ?? exam.total_points ?? 100,
      weight_percentage: exam.weight_percentage ?? 25,
      instructions: exam.instructions || 'Standard university examination rules apply.',
      status: exam.status || 'Scheduled'
    });
    setEditModalOpen(true);
  };

  const handleUpdateExam = async (e) => {
    e.preventDefault();
    if (!selectedExam) return;
    const selCourse = courses.find(c => c.code === editFormData.courseCode);
    await updateExam(selectedExam.id, {
      ...editFormData,
      courseName: selCourse?.title || editFormData.courseName
    });
    setEditModalOpen(false);
    setSelectedExam(null);
  };

  const handleConfirmDelete = async () => {
    if (!examToDelete) return;
    await deleteExam(examToDelete.id);
    setDeleteModalOpen(false);
    setExamToDelete(null);
  };

  // Open Score Entry ledger modal
  const handleOpenResults = (exam) => {
    setSelectedExam(exam);
    // Find enrolled students for this course or sample students
    const cCode = exam.courseCode || exam.course_code;
    const enrolledStudentIds = new Set(
      (enrollments || [])
        .filter(enr => enr.courseCode === cCode || enr.course_code === cCode)
        .map(enr => enr.studentId || enr.student_id)
    );

    let roster = students.filter(s => enrolledStudentIds.has(s.id) || enrolledStudentIds.has(s.studentId));
    if (roster.length === 0) {
      roster = students.slice(0, 6);
    }

    const initialMarks = {};
    roster.forEach(s => {
      // default score between 75 and 95
      initialMarks[s.id] = Math.floor(75 + (parseInt(s.studentId?.slice(-2) || '15', 10) % 23));
    });
    setStudentScores(initialMarks);
    setResultsModalOpen(true);
  };

  // Eligible roster for selected exam
  const examRoster = useMemo(() => {
    if (!selectedExam) return [];
    const cCode = selectedExam.courseCode || selectedExam.course_code;
    const enrolledIds = new Set(
      (enrollments || [])
        .filter(enr => enr.courseCode === cCode || enr.course_code === cCode)
        .map(enr => enr.studentId || enr.student_id)
    );
    const matched = students.filter(s => enrolledIds.has(s.id) || enrolledIds.has(s.studentId));
    return matched.length > 0 ? matched : students.slice(0, 6);
  }, [selectedExam, enrollments, students]);

  // Live calculation of score ledger
  const ledgerMetrics = useMemo(() => {
    const scoresArr = Object.values(studentScores);
    if (scoresArr.length === 0) return { avg: '0.0', top: 0, passRate: '100%' };
    const sum = scoresArr.reduce((acc, curr) => acc + (Number(curr) || 0), 0);
    const avg = (sum / scoresArr.length).toFixed(1);
    const top = Math.max(...scoresArr.map(s => Number(s) || 0));
    const maxMarks = selectedExam?.maxMarks || selectedExam?.total_points || 100;
    const passed = scoresArr.filter(s => (Number(s) || 0) >= (maxMarks * 0.6)).length;
    const passRate = `${Math.round((passed / scoresArr.length) * 100)}%`;
    return { avg, top, passRate };
  }, [studentScores, selectedExam]);

  const handleSaveExamScores = async () => {
    if (!selectedExam) return;
    setIsSubmittingScores(true);
    const scoresPayload = Object.entries(studentScores).map(([sId, score]) => ({
      student_id: sId,
      studentId: sId,
      score: Number(score) || 0,
      total: selectedExam.maxMarks || 100,
      remarks: 'Official Examination Score'
    }));

    try {
      await recordExamScores(selectedExam.id, scoresPayload);
      setResultsModalOpen(false);
    } catch {
      // Handled in context
    } finally {
      setIsSubmittingScores(false);
    }
  };

  const handleExportCSV = () => {
    if (exams.length === 0) {
      toast.error('No examinations to export.');
      return;
    }
    const headers = ['Exam ID', 'Title', 'Course Code', 'Category', 'Date', 'Start Time', 'End Time', 'Hall', 'Invigilator', 'Max Marks', 'Status'];
    const rows = exams.map(e => [
      `"${e.id || ''}"`,
      `"${(e.title || '').replace(/"/g, '""')}"`,
      `"${e.courseCode || e.course_code || ''}"`,
      `"${e.type || e.exam_type || ''}"`,
      `"${e.date || e.exam_date || ''}"`,
      `"${e.startTime || e.start_time || ''}"`,
      `"${e.endTime || e.end_time || ''}"`,
      `"${(e.room || e.room_name || '').replace(/"/g, '""')}"`,
      `"${(e.invigilator || '').replace(/"/g, '""')}"`,
      `"${e.maxMarks || e.total_points || 100}"`,
      `"${e.status || 'Scheduled'}"`
    ]);
    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `university_exams_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Examination timetable exported to CSV.');
  };

  const filteredExams = activeTab === 'all' || activeTab === 'rooms'
    ? exams
    : exams.filter(e => (e.type || e.exam_type || '').toLowerCase().includes(activeTab.toLowerCase()));

  const columns = [
    {
      header: 'Exam Title & Course',
      accessor: 'title',
      render: (r) => (
        <div>
          <span className="font-bold text-slate-900 block">{r.title}</span>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="font-mono text-xs text-blue-600 font-bold bg-blue-50 px-1.5 py-0.2 rounded-md">
              {r.courseCode || r.course_code}
            </span>
            <span className="text-xs text-slate-400 truncate max-w-[180px]">
              {r.courseName || r.course_name}
            </span>
          </div>
        </div>
      )
    },
    {
      header: 'Category',
      accessor: 'type',
      render: (r) => {
        const typeStr = r.type || r.exam_type || 'Midterm';
        const color = typeStr.includes('Final')
          ? 'bg-purple-50 text-purple-700 border-purple-200'
          : typeStr.includes('Midterm')
          ? 'bg-blue-50 text-blue-700 border-blue-200'
          : 'bg-emerald-50 text-emerald-700 border-emerald-200';
        return (
          <span className={`px-2.5 py-1 rounded-xl text-xs font-bold border ${color}`}>
            {typeStr}
          </span>
        );
      }
    },
    {
      header: 'Date & Time Window',
      accessor: 'date',
      render: (r) => (
        <div className="text-xs">
          <span className="font-semibold text-slate-800 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <span>{r.date || r.exam_date}</span>
          </span>
          <span className="text-slate-500 font-mono flex items-center gap-1.5 mt-0.5">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>{r.startTime || r.start_time} - {r.endTime || r.end_time}</span>
          </span>
        </div>
      )
    },
    {
      header: 'Allocated Hall',
      accessor: 'room',
      render: (r) => (
        <span className="text-xs text-slate-700 font-medium flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-slate-400" />
          <span>{r.room || r.room_name}</span>
        </span>
      )
    },
    {
      header: 'Chief Invigilator',
      accessor: 'invigilator',
      render: (r) => (
        <span className="text-xs text-slate-800 font-semibold flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-blue-500" />
          <span>{r.invigilator}</span>
        </span>
      )
    },
    {
      header: 'Total Marks',
      accessor: 'maxMarks',
      render: (r) => (
        <span className="text-xs font-mono font-bold text-slate-700">
          {r.maxMarks ?? r.total_points ?? 100} Pts
        </span>
      )
    },
    {
      header: 'Status',
      accessor: 'status',
      render: (r) => <Badge status={r.status || 'Scheduled'} />
    },
    {
      header: 'Actions',
      accessor: 'id',
      render: (r) => (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleOpenResults(r)}
            className="px-2.5 py-1 text-xs font-bold bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg transition-colors cursor-pointer"
            title="Open Exam Results Ledger"
          >
            Score Entry
          </button>
          <button
            type="button"
            onClick={() => handleOpenEdit(r)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
            title="Edit Examination"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setExamToDelete(r);
              setDeleteModalOpen(true);
            }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
            title="Delete Examination"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Examinations Management</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Midterms, final examinations, quizzes, room allocations, invigilator rosters, and results entry
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-xs font-bold shadow-2xs transition-colors cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Schedule New Exam</span>
          </button>
        </div>
      </div>

      {/* Real-time Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Scheduled</span>
          <p className="text-3xl font-black text-slate-900 mt-2">{stats.total}</p>
          <p className="text-xs text-blue-600 font-semibold mt-1">Live SQLite & FastAPI records</p>
        </div>
        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Midterms & Finals</span>
          <p className="text-3xl font-black text-purple-600 mt-2">{stats.midFinal}</p>
          <p className="text-xs text-slate-500 mt-1">High-stakes academic tests</p>
        </div>
        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Halls Allocated</span>
          <p className="text-3xl font-black text-emerald-600 mt-2">{stats.halls}</p>
          <p className="text-xs text-emerald-600 font-semibold mt-1">Active test rooms reserved</p>
        </div>
        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Graded / Completed</span>
          <p className="text-3xl font-black text-blue-600 mt-2">{stats.graded}</p>
          <p className="text-xs text-slate-500 mt-1">Results published to grades</p>
        </div>
      </div>

      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {activeTab !== 'rooms' ? (
        <DataTable
          columns={columns}
          data={filteredExams}
          searchPlaceholder="Search exams by title, course, or room..."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Hall 1 */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900">Auditorium Turing A (Main Hall)</h3>
                <p className="text-xs text-slate-500">Exam Seating Capacity: 150 single-desk spaced</p>
              </div>
              <span className="px-2.5 py-1 text-xs font-bold rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200">
                Ready & Spaced
              </span>
            </div>
            <div className="space-y-2.5 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-800 block">CS102 Midterm Examination</span>
                  <span className="text-slate-400">April 10, 2026 • 10:00 - 12:00</span>
                </div>
                <span className="font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg">48 Desks Assigned</span>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-800 block">CS301 Advanced Algorithms Qualifying Exam</span>
                  <span className="text-slate-400">May 20, 2026 • 09:00 - 12:00</span>
                </div>
                <span className="font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg">50 Desks Assigned</span>
              </div>
            </div>
          </div>

          {/* Hall 2 */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900">Lecture Hall Smith 104</h3>
                <p className="text-xs text-slate-500">Exam Seating Capacity: 90 single-desk spaced</p>
              </div>
              <span className="px-2.5 py-1 text-xs font-bold rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200">
                Ready & Spaced
              </span>
            </div>
            <div className="space-y-2.5 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-800 block">FIN201 Corporate Finance Midterm Case</span>
                  <span className="text-slate-400">April 14, 2026 • 09:00 - 11:30</span>
                </div>
                <span className="font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg">71 Desks Assigned</span>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-800 block">CS101 Final Examination</span>
                  <span className="text-slate-400">June 15, 2026 • 09:00 - 12:00</span>
                </div>
                <span className="font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg">60 Desks Assigned</span>
              </div>
            </div>
          </div>

          {/* Hall 3 */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900">AI & Robotics Lab 2</h3>
                <p className="text-xs text-slate-500">Exam Capacity: 35 terminal workstations</p>
              </div>
              <span className="px-2.5 py-1 text-xs font-bold rounded-xl bg-blue-50 text-blue-700 border border-blue-200">
                Lab Terminals
              </span>
            </div>
            <div className="space-y-2.5 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-800 block">SE301 Full Stack SWE Practical Quiz</span>
                  <span className="text-slate-400">March 28, 2026 • 14:00 - 15:30</span>
                </div>
                <span className="font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg">30 Stations Booked</span>
              </div>
            </div>
          </div>

          {/* Hall 4 */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900">Seminar Room B2</h3>
                <p className="text-xs text-slate-500">Exam Capacity: 45 spaced seminar desks</p>
              </div>
              <span className="px-2.5 py-1 text-xs font-bold rounded-xl bg-slate-100 text-slate-700 border border-slate-200">
                Available
              </span>
            </div>
            <p className="text-xs text-slate-400 italic py-4 text-center">
              No examination sessions scheduled for this room currently.
            </p>
          </div>
        </div>
      )}

      {/* Schedule Exam Modal */}
      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Schedule University Examination"
        subtitle="Reserve examination hall, date window, and assign chief invigilator"
        size="lg"
        footer={
          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setAddModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleCreateExam}
              className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              Schedule & Publish
            </button>
          </div>
        }
      >
        <form onSubmit={handleCreateExam} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">Exam Title</label>
              <input
                type="text"
                required
                placeholder="e.g. Midterm Examination - Data Structures"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Course</label>
              <select
                value={formData.courseCode}
                onChange={(e) => setFormData({ ...formData, courseCode: e.target.value })}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
              >
                {courses.map(c => <option key={c.id} value={c.code}>[{c.code}] {c.title}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Exam Category</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
              >
                <option value="Midterm">Midterm Exam</option>
                <option value="Final">Final Exam</option>
                <option value="Quiz">Quiz / Practical</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Date</label>
              <input
                type="date"
                required
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Start Time</label>
                <input
                  type="time"
                  value={formData.startTime}
                  onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                  className="w-full px-3 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden cursor-pointer"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">End Time</label>
                <input
                  type="time"
                  value={formData.endTime}
                  onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                  className="w-full px-3 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden cursor-pointer"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Allocated Hall</label>
              <select
                value={formData.room}
                onChange={(e) => setFormData({ ...formData, room: e.target.value })}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
              >
                {rooms.map(r => <option key={r.id} value={r.name}>{r.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Chief Invigilator</label>
              <select
                value={formData.invigilator}
                onChange={(e) => setFormData({ ...formData, invigilator: e.target.value })}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
              >
                {teachers.map(t => <option key={t.id} value={t.name}>{t.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Total Marks</label>
              <input
                type="number"
                min="10"
                max="200"
                value={formData.maxMarks}
                onChange={(e) => setFormData({ ...formData, maxMarks: parseInt(e.target.value, 10) || 100 })}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Weight Percentage (%)</label>
              <input
                type="number"
                min="5"
                max="100"
                value={formData.weight_percentage}
                onChange={(e) => setFormData({ ...formData, weight_percentage: parseInt(e.target.value, 10) || 25 })}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">Exam Instructions</label>
              <textarea
                rows={2}
                value={formData.instructions}
                onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
                className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden"
              />
            </div>
          </div>
        </form>
      </Modal>

      {/* Edit Exam Modal */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Edit University Examination"
        subtitle="Update hall reservation, exam timetable, or chief proctor"
        size="lg"
        footer={
          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setEditModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleUpdateExam}
              className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              Update Examination
            </button>
          </div>
        }
      >
        <form onSubmit={handleUpdateExam} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">Exam Title</label>
              <input
                type="text"
                required
                value={editFormData.title}
                onChange={(e) => setEditFormData({ ...editFormData, title: e.target.value })}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Course</label>
              <select
                value={editFormData.courseCode}
                onChange={(e) => setEditFormData({ ...editFormData, courseCode: e.target.value })}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden cursor-pointer"
              >
                {courses.map(c => <option key={c.id} value={c.code}>[{c.code}] {c.title}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Exam Category</label>
              <select
                value={editFormData.type}
                onChange={(e) => setEditFormData({ ...editFormData, type: e.target.value })}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden cursor-pointer"
              >
                <option value="Midterm">Midterm Exam</option>
                <option value="Final">Final Exam</option>
                <option value="Quiz">Quiz / Practical</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Date</label>
              <input
                type="date"
                required
                value={editFormData.date}
                onChange={(e) => setEditFormData({ ...editFormData, date: e.target.value })}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden cursor-pointer"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Start Time</label>
                <input
                  type="time"
                  value={editFormData.startTime}
                  onChange={(e) => setEditFormData({ ...editFormData, startTime: e.target.value })}
                  className="w-full px-3 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden cursor-pointer"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">End Time</label>
                <input
                  type="time"
                  value={editFormData.endTime}
                  onChange={(e) => setEditFormData({ ...editFormData, endTime: e.target.value })}
                  className="w-full px-3 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden cursor-pointer"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Allocated Hall</label>
              <select
                value={editFormData.room}
                onChange={(e) => setEditFormData({ ...editFormData, room: e.target.value })}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden cursor-pointer"
              >
                {rooms.map(r => <option key={r.id} value={r.name}>{r.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Chief Invigilator</label>
              <select
                value={editFormData.invigilator}
                onChange={(e) => setEditFormData({ ...editFormData, invigilator: e.target.value })}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden cursor-pointer"
              >
                {teachers.map(t => <option key={t.id} value={t.name}>{t.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Status</label>
              <select
                value={editFormData.status}
                onChange={(e) => setEditFormData({ ...editFormData, status: e.target.value })}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden cursor-pointer"
              >
                <option value="Scheduled">Scheduled</option>
                <option value="Upcoming">Upcoming</option>
                <option value="In Progress">In Progress</option>
                <option value="Graded">Graded</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Total Marks</label>
              <input
                type="number"
                min="10"
                max="200"
                value={editFormData.maxMarks}
                onChange={(e) => setEditFormData({ ...editFormData, maxMarks: parseInt(e.target.value, 10) || 100 })}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">Exam Instructions</label>
              <textarea
                rows={2}
                value={editFormData.instructions}
                onChange={(e) => setEditFormData({ ...editFormData, instructions: e.target.value })}
                className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden"
              />
            </div>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Delete Examination Record"
        subtitle="This action is permanent and will remove the examination timetable from the database"
        size="md"
        footer={
          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setDeleteModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirmDelete}
              className="px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              Confirm Delete
            </button>
          </div>
        }
      >
        <div className="space-y-3">
          <p className="text-xs text-slate-600">
            Are you sure you want to delete <span className="font-bold text-slate-900">{examToDelete?.title}</span>?
          </p>
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200/60 text-xs text-amber-800 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>This will free the allocated room slot ({examToDelete?.room}) and delete all scheduling records permanently across portals.</span>
          </div>
        </div>
      </Modal>

      {/* Interactive Results / Score Entry Modal */}
      {selectedExam && (
        <Modal
          isOpen={resultsModalOpen}
          onClose={() => setResultsModalOpen(false)}
          title={`Exam Results Ledger: ${selectedExam.title}`}
          subtitle={`Course: ${selectedExam.courseCode || selectedExam.course_code} • Max Marks: ${selectedExam.maxMarks || selectedExam.total_points || 100} Pts`}
          size="lg"
          footer={
            <div className="flex items-center justify-between w-full">
              <span className="text-xs text-slate-400">
                {examRoster.length} candidate{examRoster.length !== 1 ? 's' : ''} in roster
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setResultsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={handleSaveExamScores}
                  disabled={isSubmittingScores}
                  className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-xl shadow-xs transition-colors cursor-pointer disabled:opacity-50 inline-flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{isSubmittingScores ? 'Publishing...' : 'Lock & Publish Results'}</span>
                </button>
              </div>
            </div>
          }
        >
          <div className="space-y-4">
            {/* Live Metrics Header */}
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] uppercase font-bold text-slate-400">Class Average</span>
                <span className="text-xl font-bold text-blue-600 block mt-1">{ledgerMetrics.avg} / {selectedExam.maxMarks || 100}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] uppercase font-bold text-slate-400">Top Score</span>
                <span className="text-xl font-bold text-emerald-600 block mt-1">{ledgerMetrics.top} Pts</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] uppercase font-bold text-slate-400">Pass Rate</span>
                <span className="text-xl font-bold text-slate-800 block mt-1">{ledgerMetrics.passRate}</span>
              </div>
            </div>

            {/* Student Score Rows */}
            <div className="border border-slate-200/80 rounded-xl overflow-hidden divide-y divide-slate-100 max-h-72 overflow-y-auto">
              {examRoster.map(s => {
                const currentScore = studentScores[s.id] ?? 85;
                const maxMarks = selectedExam.maxMarks || selectedExam.total_points || 100;
                const isPassing = Number(currentScore) >= (maxMarks * 0.6);

                return (
                  <div key={s.id} className="p-3 flex items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors">
                    <div className="flex items-center gap-3">
                      <img
                        src={s.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(s.name)}&background=2563eb&color=fff`}
                        alt=""
                        className="w-8 h-8 rounded-lg object-cover ring-1 ring-slate-200"
                      />
                      <div>
                        <span className="text-xs font-bold text-slate-800 block">{s.name}</span>
                        <span className="text-[11px] font-mono text-slate-400">{s.studentId}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${isPassing ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                        {isPassing ? 'Pass' : 'Fail'}
                      </span>
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          min="0"
                          max={maxMarks}
                          value={currentScore}
                          onChange={(e) => {
                            const val = e.target.value;
                            setStudentScores(prev => ({ ...prev, [s.id]: val }));
                          }}
                          className="w-16 px-2 py-1 text-xs font-bold font-mono text-right bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-blue-500"
                        />
                        <span className="text-xs text-slate-400 font-mono">/ {maxMarks}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="p-3 rounded-xl bg-blue-50/60 border border-blue-100 text-xs text-blue-900 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-blue-600 shrink-0" />
              <span>Publishing results will synchronize marks to student transcripts and update official Grade registries.</span>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
export default ExamManagement;

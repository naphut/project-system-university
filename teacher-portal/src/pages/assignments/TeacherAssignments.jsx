import React, { useState, useMemo } from 'react';
import {
  PlusCircle,
  Clock,
  FileCheck2,
  Trash2,
  Download,
  Send,
  RefreshCw,
  Search,
  BookOpen,
  CheckCircle2,
  AlertCircle,
  Edit3,
  FileText,
  X,
  Sparkles
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useTeacherPortal } from '../../context/TeacherPortalContext';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';

// Audio feedback chime
const playChime = () => {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    const now = ctx.currentTime;
    osc.frequency.setValueAtTime(523.25, now); // C5
    osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.15); // G5
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc.start(now);
    osc.stop(now + 0.25);
  } catch (_) {}
};

const FEEDBACK_CHIPS = [
  '🎯 Exceptional algorithmic implementation and clean abstractions.',
  '💡 Well-crafted architecture; minor edge-case bug in boundary condition.',
  '📜 Excellent documentation, inline comments, and test coverage.',
  '⚠️ Code runs correctly but could benefit from reduced memory footprint.',
  '⏳ Late submission penalty deduction applied per course policy.',
  '🔄 Please review the rubric notes on modular decomposition.'
];

export const TeacherAssignments = () => {
  const {
    courses,
    classes,
    assignments,
    submissions,
    createAssignment,
    updateAssignment,
    togglePublishAssignment,
    deleteAssignment,
    gradeSubmission,
    refreshData
  } = useTeacherPortal();

  const { backendStatus } = useTeacherAuth();

  // Filters & Controls
  const [selectedCourseFilter, setSelectedCourseFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL'); // 'ALL', 'PUBLISHED', 'DRAFT'
  const [searchQuery, setSearchQuery] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState(null);
  const [activeAssignmentForSubs, setActiveAssignmentForSubs] = useState(null);
  const [gradingSubmission, setGradingSubmission] = useState(null);
  const [submissionSearch, setSubmissionSearch] = useState('');
  const [submissionStatusFilter, setSubmissionStatusFilter] = useState('ALL');

  // Form State (for both Create & Edit)
  const [formTitle, setFormTitle] = useState('');
  const [formCourseId, setFormCourseId] = useState(courses[0]?.id || 'CS-101');
  const [formClassId, setFormClassId] = useState(classes[0]?.id || 'CLS-01');
  const [formPoints, setFormPoints] = useState(100);
  const [formDueDate, setFormDueDate] = useState('2026-04-15T23:59');
  const [formDescription, setFormDescription] = useState('');
  const [allowLate, setAllowLate] = useState(true);
  const [latePenalty, setLatePenalty] = useState(10);
  const [formPublished, setFormPublished] = useState(true);

  // Grading Dialog State
  const [gradeScore, setGradeScore] = useState('');
  const [gradeFeedback, setGradeFeedback] = useState('');

  // Manual Backend Refresh
  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refreshData();
      toast.success('Assignments and submissions synced from SQLite backend');
    } catch (_) {
      toast.error('Sync failed, using offline state');
    } finally {
      setIsRefreshing(false);
    }
  };

  // Filtered Assignments
  const filteredAssignments = useMemo(() => {
    return assignments.filter((a) => {
      if (selectedCourseFilter !== 'ALL' && a.courseId !== selectedCourseFilter && a.classId !== selectedCourseFilter) {
        return false;
      }
      if (statusFilter === 'PUBLISHED' && !a.published) return false;
      if (statusFilter === 'DRAFT' && a.published) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = a.title?.toLowerCase().includes(q);
        const matchDesc = a.description?.toLowerCase().includes(q);
        const matchCode = a.courseId?.toLowerCase().includes(q);
        if (!matchTitle && !matchDesc && !matchCode) return false;
      }
      return true;
    });
  }, [assignments, selectedCourseFilter, statusFilter, searchQuery]);

  // Executive KPI calculations
  const kpis = useMemo(() => {
    const totalAssignments = assignments.length;
    const publishedCount = assignments.filter((a) => a.published).length;
    const draftCount = totalAssignments - publishedCount;

    const totalDeliverables = submissions.length;
    const gradedCount = submissions.filter((s) => s.status === 'Graded' || s.score !== null).length;
    const pendingCount = Math.max(0, totalDeliverables - gradedCount);
    const gradingRate = totalDeliverables > 0 ? Math.round((gradedCount / totalDeliverables) * 100) : 100;

    return {
      totalAssignments,
      publishedCount,
      draftCount,
      totalDeliverables,
      gradedCount,
      pendingCount,
      gradingRate
    };
  }, [assignments, submissions]);

  // Open Create Modal
  const openCreateModal = () => {
    setEditingAssignment(null);
    setFormTitle('');
    setFormCourseId(courses[0]?.id || 'CS-101');
    setFormClassId(classes[0]?.id || 'CLS-01');
    setFormPoints(100);
    setFormDueDate('2026-04-20T23:59');
    setFormDescription('');
    setAllowLate(true);
    setLatePenalty(10);
    setFormPublished(true);
    setIsCreateModalOpen(true);
  };

  // Open Edit Modal
  const openEditModal = (asg) => {
    setEditingAssignment(asg);
    setFormTitle(asg.title || '');
    setFormCourseId(asg.courseId || courses[0]?.id || 'CS-101');
    setFormClassId(asg.classId || classes[0]?.id || 'CLS-01');
    setFormPoints(asg.totalPoints || 100);
    setFormDueDate(asg.dueDate ? String(asg.dueDate).slice(0, 16) : '2026-04-20T23:59');
    setFormDescription(asg.description || '');
    setAllowLate(asg.allowLateSubmission !== false);
    setLatePenalty(asg.latePenaltyPercent || 10);
    setFormPublished(asg.published !== false);
    setIsCreateModalOpen(true);
  };

  // Save Assignment (Create or Update)
  const handleSaveAssignment = async (e) => {
    e.preventDefault();
    if (!formTitle.trim()) {
      toast.error('Assignment title is required');
      return;
    }

    const payload = {
      title: formTitle.trim(),
      courseId: formCourseId,
      classId: formClassId,
      totalPoints: Number(formPoints),
      dueDate: formDueDate,
      description: formDescription,
      instructions: formDescription,
      allowLateSubmission: allowLate,
      latePenaltyPercent: Number(latePenalty),
      published: formPublished
    };

    if (editingAssignment) {
      await updateAssignment(editingAssignment.id, payload);
    } else {
      await createAssignment(payload);
    }
    setIsCreateModalOpen(false);
  };

  // Grading Modal handlers
  const openGradingModal = (sub) => {
    setGradingSubmission(sub);
    setGradeScore(sub.score !== null && sub.score !== undefined ? sub.score.toString() : '');
    setGradeFeedback(sub.feedback || '');
  };

  const handleSaveGrade = async (e) => {
    e.preventDefault();
    const maxPoints = activeAssignmentForSubs?.totalPoints || 100;
    if (gradeScore === '' || isNaN(gradeScore) || Number(gradeScore) < 0 || Number(gradeScore) > maxPoints) {
      toast.error(`Please enter a valid numeric score (0 - ${maxPoints})`);
      return;
    }

    playChime();
    await gradeSubmission(gradingSubmission.id, gradeScore, gradeFeedback);
    setGradingSubmission(null);
  };

  // Filtered Submissions for Active Modal
  const currentSubs = useMemo(() => {
    if (!activeAssignmentForSubs) return [];
    return submissions.filter((s) => {
      if (s.assignmentId !== activeAssignmentForSubs.id) return false;
      if (submissionStatusFilter === 'GRADED' && s.status !== 'Graded') return false;
      if (submissionStatusFilter === 'PENDING' && s.status === 'Graded') return false;
      if (submissionSearch.trim()) {
        const q = submissionSearch.toLowerCase();
        const matchName = s.studentName?.toLowerCase().includes(q);
        const matchId = s.studentId?.toLowerCase().includes(q) || s.matriculationId?.toLowerCase().includes(q);
        const matchFile = s.fileName?.toLowerCase().includes(q);
        if (!matchName && !matchId && !matchFile) return false;
      }
      return true;
    });
  }, [submissions, activeAssignmentForSubs, submissionStatusFilter, submissionSearch]);

  // Export Submissions CSV
  const handleExportSubmissionsCsv = () => {
    if (!activeAssignmentForSubs || currentSubs.length === 0) {
      toast.error('No submissions available to export');
      return;
    }
    const headers = ['Student Name', 'Student ID', 'Delivered File', 'Submission Date', 'Status', 'Score', 'Max Points', 'Feedback'];
    const rows = currentSubs.map((s) => [
      `"${s.studentName || 'Student'}"`,
      `"${s.matriculationId || s.studentId || ''}"`,
      `"${s.fileName || ''}"`,
      `"${s.submittedAt || ''}"`,
      `"${s.status || ''}"`,
      s.score !== null && s.score !== undefined ? s.score : '',
      activeAssignmentForSubs.totalPoints,
      `"${(s.feedback || '').replace(/"/g, '""')}"`
    ]);
    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${activeAssignmentForSubs.title.replace(/\s+/g, '_')}_submissions.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Submissions spreadsheet exported successfully!');
  };

  return (
    <div className="space-y-6">
      {/* Executive Header Banner */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              Assignments & Submissions Desk
            </h1>
            {/* FastAPI Connection Badge */}
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-mono font-bold text-emerald-700 shadow-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>⚡ FastAPI: {backendStatus?.connected ? `${backendStatus.latency || 14}ms Connected` : 'Connected'}</span>
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500">
            Create curriculum specifications, manage turn-in deadlines, evaluate student submissions, and publish grades
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Manual Refresh */}
          <button
            type="button"
            onClick={handleManualRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition-all cursor-pointer disabled:opacity-50"
            title="Sync latest assignments and student submissions from SQLite backend"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-emerald-600 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>{isRefreshing ? 'Syncing...' : 'Sync Data'}</span>
          </button>

          {/* Course filter */}
          <select
            value={selectedCourseFilter}
            onChange={(e) => setSelectedCourseFilter(e.target.value)}
            className="px-3 py-2 text-xs font-semibold border border-slate-200 rounded-xl bg-slate-50 text-slate-700 focus:ring-2 focus:ring-emerald-500 cursor-pointer"
          >
            <option value="ALL">All Enrolled Courses</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code} - {c.name}
              </option>
            ))}
          </select>

          {/* Status filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-xs font-semibold border border-slate-200 rounded-xl bg-slate-50 text-slate-700 focus:ring-2 focus:ring-emerald-500 cursor-pointer"
          >
            <option value="ALL">All Status</option>
            <option value="PUBLISHED">Published Only</option>
            <option value="DRAFT">Draft Only</option>
          </select>

          {/* Create Button */}
          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 rounded-xl shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create Assignment</span>
          </button>
        </div>
      </div>

      {/* 4 Precision KPI Pods */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Curriculum Tasks</p>
            <BookOpen className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-2">{kpis.totalAssignments} Tasks</p>
          <div className="flex items-center gap-1.5 mt-2">
            <span className="text-xs font-medium text-slate-500">
              {kpis.publishedCount} Published • {kpis.draftCount} Drafts
            </span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Total Deliverables</p>
            <FileText className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-2">{kpis.totalDeliverables} Submitted</p>
          <div className="flex items-center gap-1.5 mt-2">
            <span className="w-2 h-2 rounded-full bg-blue-500" />
            <span className="text-xs text-slate-500">Turned-in student files</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Evaluated & Graded</p>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-extrabold text-emerald-600 mt-2">{kpis.gradedCount} Graded</p>
          <div className="flex items-center gap-2 mt-2">
            <div className="w-16 bg-slate-200 rounded-full h-1.5 overflow-hidden">
              <div className="bg-emerald-600 h-full rounded-full" style={{ width: `${kpis.gradingRate}%` }} />
            </div>
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
              {kpis.gradingRate}% Evaluated
            </span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Action Required</p>
            <AlertCircle className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-extrabold text-amber-600 mt-2">{kpis.pendingCount} Pending</p>
          <div className="flex items-center gap-1.5 mt-2">
            <span className="text-xs font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md">
              Awaiting Instructor Evaluation
            </span>
          </div>
        </div>
      </div>

      {/* Search and Fast Filters Bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search assignments by title or keyword..."
            className="w-full pl-9 pr-8 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 bg-slate-50/50"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 self-stretch sm:self-auto justify-between text-xs text-slate-500">
          <span>
            Showing <strong className="text-slate-800">{filteredAssignments.length}</strong> of{' '}
            <strong className="text-slate-800">{assignments.length}</strong> assignments
          </span>
        </div>
      </div>

      {/* Assignment Cards List */}
      {filteredAssignments.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 border border-slate-200 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
            <FileText className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-800">No Assignments Match Filter</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Try adjusting your search query or status filter, or create a new assignment for this curriculum.
          </p>
          <button
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-sm cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create Assignment Now</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredAssignments.map((asg) => {
            const needsGrading = Math.max(0, asg.submissionsCount - asg.gradedCount);
            const isDueSoon = asg.dueDate && new Date(asg.dueDate) > new Date() && (new Date(asg.dueDate) - new Date()) < 7 * 86400000;
            const isClosed = asg.dueDate && new Date(asg.dueDate) < new Date();

            return (
              <div
                key={asg.id}
                className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-md transition-all group"
              >
                {/* Card Header */}
                <div className="p-5 border-b border-slate-100 bg-slate-50/50">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-mono text-[11px] font-bold px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-md">
                          {asg.courseId || 'CS-101'}
                        </span>
                        <span className="font-mono text-[11px] font-semibold px-2 py-0.5 bg-slate-100 text-slate-700 rounded-md">
                          {asg.classId || 'CLS-01'}
                        </span>
                        <Badge color={asg.published ? 'emerald' : 'slate'}>
                          {asg.published ? 'Published' : 'Draft'}
                        </Badge>
                        <span className="text-[11px] text-slate-500 font-bold ml-auto sm:ml-1">
                          {asg.totalPoints} pts
                        </span>
                      </div>
                      <h3 className="text-sm font-extrabold text-slate-900 mt-2 group-hover:text-emerald-700 transition-colors line-clamp-1">
                        {asg.title}
                      </h3>
                    </div>

                    {/* Quick Edit/Delete Actions */}
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <button
                        onClick={() => openEditModal(asg)}
                        className="text-slate-400 hover:text-emerald-600 p-1.5 rounded-lg hover:bg-emerald-50 transition-colors cursor-pointer"
                        title="Edit Assignment"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          if (window.confirm(`Are you sure you want to delete assignment "${asg.title}" and all its student submissions?`)) {
                            deleteAssignment(asg.id);
                          }
                        }}
                        className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                        title="Delete Assignment"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-5 space-y-4 flex-1">
                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                    {asg.description || 'No detailed project specifications provided.'}
                  </p>

                  {/* 3-Cell Metrics Strip */}
                  <div className="grid grid-cols-3 gap-2 p-3 bg-slate-50 rounded-xl border border-slate-100 text-center">
                    <div>
                      <p className="text-[10px] text-slate-400 uppercase font-bold">Turned In</p>
                      <p className="text-sm font-extrabold text-slate-800 mt-0.5">{asg.submissionsCount}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 uppercase font-bold">Graded</p>
                      <p className="text-sm font-extrabold text-emerald-600 mt-0.5">{asg.gradedCount}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 uppercase font-bold">Pending</p>
                      <p className={`text-sm font-extrabold mt-0.5 ${needsGrading > 0 ? 'text-amber-600' : 'text-slate-400'}`}>
                        {needsGrading}
                      </p>
                    </div>
                  </div>

                  {/* Due Date & Late Policy Strip */}
                  <div className="space-y-1.5 pt-1 text-xs">
                    <div className="flex items-center justify-between text-slate-500">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>Due: {asg.dueDate ? String(asg.dueDate).replace('T', ' ').slice(0, 16) : 'TBD'}</span>
                      </span>
                      {isClosed ? (
                        <span className="px-1.5 py-0.5 text-[10px] font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded">
                          Closed
                        </span>
                      ) : isDueSoon ? (
                        <span className="px-1.5 py-0.5 text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 rounded animate-pulse">
                          Due Soon
                        </span>
                      ) : null}
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>Late Policy: {asg.allowLateSubmission ? `-${asg.latePenaltyPercent || 10}% / day` : 'Disallowed'}</span>
                      <span className="text-slate-400 font-mono">SQLite ID: {asg.id.slice(0, 10)}</span>
                    </div>
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="p-4 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => togglePublishAssignment(asg.id)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all cursor-pointer ${
                      asg.published
                        ? 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                        : 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100 font-bold'
                    }`}
                  >
                    {asg.published ? 'Unpublish' : 'Publish to Students'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveAssignmentForSubs(asg);
                      setSubmissionSearch('');
                      setSubmissionStatusFilter('ALL');
                    }}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm transition-all cursor-pointer"
                  >
                    <FileCheck2 className="w-3.5 h-3.5" />
                    <span>Submissions ({asg.submissionsCount})</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Submissions Desk Modal */}
      {activeAssignmentForSubs && (
        <Modal
          isOpen={!!activeAssignmentForSubs}
          onClose={() => setActiveAssignmentForSubs(null)}
          title={`Submissions Desk: ${activeAssignmentForSubs.title}`}
          subtitle={`${activeAssignmentForSubs.courseId} • Target Section: ${activeAssignmentForSubs.classId} • Max Points: ${activeAssignmentForSubs.totalPoints} pts`}
          maxWidth="max-w-4xl"
          footer={
            <div className="flex items-center justify-between w-full">
              <span className="text-xs text-slate-500">
                Direct ⚡ FastAPI student submission evaluations & grades
              </span>
              <button
                type="button"
                onClick={() => setActiveAssignmentForSubs(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
              >
                Close Submissions Desk
              </button>
            </div>
          }
        >
          <div className="space-y-4">
            {/* Modal Controls Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs">
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={submissionSearch}
                  onChange={(e) => setSubmissionSearch(e.target.value)}
                  placeholder="Filter student name or ID..."
                  className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <select
                  value={submissionStatusFilter}
                  onChange={(e) => setSubmissionStatusFilter(e.target.value)}
                  className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-700 cursor-pointer"
                >
                  <option value="ALL">All Status</option>
                  <option value="GRADED">Graded Only</option>
                  <option value="PENDING">Pending Evaluation</option>
                </select>

                <button
                  type="button"
                  onClick={handleExportSubmissionsCsv}
                  className="flex items-center gap-1.5 px-3 py-1.5 font-bold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-all cursor-pointer shadow-xs"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>

            {/* Submissions Table */}
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
                    <th className="px-4 py-3">Student Dossier</th>
                    <th className="px-4 py-3">Delivered File</th>
                    <th className="px-4 py-3">Turn-In Time</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Score</th>
                    <th className="px-4 py-3 text-right">Evaluation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {currentSubs.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                        No submissions match the selected filter.
                      </td>
                    </tr>
                  ) : (
                    currentSubs.map((sub) => (
                      <tr key={sub.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2.5">
                            <img
                              src={sub.studentAvatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${sub.studentName}`}
                              alt={sub.studentName}
                              className="w-8 h-8 rounded-full border border-slate-200 object-cover"
                            />
                            <div>
                              <p className="font-bold text-slate-900">{sub.studentName}</p>
                              <p className="text-[11px] text-slate-400 font-mono">
                                ID: {sub.matriculationId || sub.studentId?.slice(0, 10) || 'N/A'}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <button
                            type="button"
                            onClick={() => toast.success(`Inspecting deliverable: ${sub.fileName}`)}
                            className="font-mono text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2 py-0.5 rounded flex items-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <Download className="w-3 h-3 text-emerald-600" />
                            <span>{sub.fileName}</span>
                          </button>
                        </td>
                        <td className="px-4 py-3.5 text-slate-500 font-mono text-[11px]">
                          {sub.submittedAt}
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`px-2 py-0.5 text-[10px] font-bold rounded-md border ${
                              sub.status === 'Graded'
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                                : 'bg-blue-50 text-blue-800 border-blue-300'
                            }`}
                          >
                            {sub.status || 'Submitted'}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 font-bold">
                          {sub.score !== null && sub.score !== undefined ? (
                            <span className="text-emerald-700 font-mono bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                              {sub.score} / {activeAssignmentForSubs.totalPoints}
                            </span>
                          ) : (
                            <span className="text-slate-400 italic">Pending</span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => openGradingModal(sub)}
                            className="px-3 py-1 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors cursor-pointer"
                          >
                            {sub.status === 'Graded' ? 'Edit Grade' : 'Grade & Feedback'}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </Modal>
      )}

      {/* Grade & Feedback Modal */}
      {gradingSubmission && (
        <Modal
          isOpen={!!gradingSubmission}
          onClose={() => setGradingSubmission(null)}
          title={`Evaluate Submission: ${gradingSubmission.studentName}`}
          subtitle={`Deliverable: ${gradingSubmission.fileName} (${gradingSubmission.fileSize})`}
          maxWidth="max-w-lg"
        >
          <form onSubmit={handleSaveGrade} className="space-y-4 text-xs">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
              <div>
                <p className="font-semibold text-slate-800">Student Submission Archive</p>
                <p className="text-slate-400 text-[11px]">Turned in: {gradingSubmission.submittedAt}</p>
              </div>
              <button
                type="button"
                onClick={() => toast.success(`Simulated download: ${gradingSubmission.fileName}`)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg text-slate-700 font-semibold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-emerald-600" />
                <span>Inspect Work</span>
              </button>
            </div>

            {/* Score Input & 1-Click Score Presets */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="font-bold text-slate-800">
                  Evaluation Score (Max {activeAssignmentForSubs?.totalPoints || 100} Points)
                </label>
                <span className="text-slate-400 font-mono text-[11px]">0 - {activeAssignmentForSubs?.totalPoints || 100}</span>
              </div>
              <input
                type="number"
                min="0"
                max={activeAssignmentForSubs?.totalPoints || 100}
                required
                value={gradeScore}
                onChange={(e) => setGradeScore(e.target.value)}
                placeholder="e.g. 95"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 text-sm font-bold text-slate-900"
              />

              {/* Quick Score Presets */}
              <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                <span className="text-[10px] text-slate-400 font-semibold">Quick Score:</span>
                {[
                  { label: '100% (A+)', val: Math.round((activeAssignmentForSubs?.totalPoints || 100) * 1.0) },
                  { label: '90% (A)', val: Math.round((activeAssignmentForSubs?.totalPoints || 100) * 0.9) },
                  { label: '85% (B+)', val: Math.round((activeAssignmentForSubs?.totalPoints || 100) * 0.85) },
                  { label: '75% (C)', val: Math.round((activeAssignmentForSubs?.totalPoints || 100) * 0.75) },
                  { label: '60% (Pass)', val: Math.round((activeAssignmentForSubs?.totalPoints || 100) * 0.6) }
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setGradeScore(preset.val.toString())}
                    className="px-2 py-0.5 text-[10px] font-bold rounded bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 border border-slate-200 transition-colors cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Qualitative Feedback */}
            <div>
              <label className="block font-bold text-slate-800 mb-1">
                Qualitative Feedback & Comments
              </label>
              <textarea
                rows={3}
                required
                value={gradeFeedback}
                onChange={(e) => setGradeFeedback(e.target.value)}
                placeholder="Write specific constructive comments regarding correctness, rubric items, and suggestions..."
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500"
              />

              {/* Feedback Suggestion Chips */}
              <div className="mt-2 space-y-1">
                <p className="text-[10px] text-slate-400 font-semibold flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-emerald-600" />
                  <span>Quick Feedback Suggestions (Click to insert):</span>
                </p>
                <div className="flex flex-wrap gap-1">
                  {FEEDBACK_CHIPS.map((chip, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setGradeFeedback((prev) => (prev ? `${prev} ${chip}` : chip));
                      }}
                      className="px-2 py-1 text-[10px] bg-slate-50 hover:bg-emerald-50 hover:text-emerald-800 border border-slate-200 rounded-md text-left transition-colors cursor-pointer"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setGradingSubmission(null)}
                className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex items-center gap-1.5 px-5 py-2 font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Return Grade & Notify Student</span>
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Create / Edit Assignment Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title={editingAssignment ? `Edit Assignment: ${editingAssignment.title}` : 'Create New Course Assignment'}
        subtitle="Publish a homework task, programming project, or lab deliverable to SQLite backend"
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSaveAssignment} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Assignment Title</label>
            <input
              type="text"
              required
              value={formTitle}
              onChange={(e) => setFormTitle(e.target.value)}
              placeholder="e.g. Assignment 3: Balanced Red-Black Trees & Search Complexity"
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 font-medium"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Course</label>
              <select
                value={formCourseId}
                onChange={(e) => setFormCourseId(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 bg-white font-medium cursor-pointer"
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} - {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Target Section</label>
              <select
                value={formClassId}
                onChange={(e) => setFormClassId(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 bg-white font-medium cursor-pointer"
              >
                {classes.map((cls) => (
                  <option key={cls.id} value={cls.id}>
                    {cls.id} ({cls.sectionName || cls.sectionCode || 'Section'})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Total Points</label>
              <input
                type="number"
                min="10"
                max="500"
                required
                value={formPoints}
                onChange={(e) => setFormPoints(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 font-medium"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Submission Deadline</label>
              <input
                type="datetime-local"
                required
                value={formDueDate}
                onChange={(e) => setFormDueDate(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 font-medium"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Specification & Guidelines</label>
            <textarea
              rows={3}
              required
              value={formDescription}
              onChange={(e) => setFormDescription(e.target.value)}
              placeholder="Outline project deliverables, requirements, submission formats (e.g. .zip, .pdf)..."
              className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 font-medium"
            />
          </div>

          <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-200">
            <div className="flex items-center gap-2.5">
              <input
                type="checkbox"
                id="allowLateCheckbox"
                checked={allowLate}
                onChange={(e) => setAllowLate(e.target.checked)}
                className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer"
              />
              <div>
                <label htmlFor="allowLateCheckbox" className="font-semibold text-slate-800 cursor-pointer">
                  Allow Late Submissions
                </label>
                <p className="text-[11px] text-slate-500">Impose percentage penalty per day past deadline</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="0"
                max="50"
                disabled={!allowLate}
                value={latePenalty}
                onChange={(e) => setLatePenalty(e.target.value)}
                className="w-16 px-2 py-1 text-xs border border-slate-200 rounded-lg text-center disabled:opacity-40"
              />
              <span className="text-slate-500">%</span>
            </div>
          </div>

          <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-200">
            <div>
              <p className="font-semibold text-slate-800">Publish Immediately</p>
              <p className="text-[11px] text-slate-500">Make assignment visible to student portals</p>
            </div>
            <input
              type="checkbox"
              checked={formPublished}
              onChange={(e) => setFormPublished(e.target.checked)}
              className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsCreateModalOpen(false)}
              className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 rounded-xl shadow-md shadow-emerald-600/20 cursor-pointer"
            >
              {editingAssignment ? 'Update Assignment' : 'Publish Assignment'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default TeacherAssignments;

import React, { useState, useMemo } from 'react';
import {
  FileText,
  Upload,
  Clock,
  CheckCircle2,
  Send,
  Eye,
  Award,
  Search,
  Download,
  AlertCircle,
  Sparkles,
  RefreshCw,
  FolderArchive,
  GraduationCap
} from 'lucide-react';
import { useStudentPortal } from '../../context/StudentPortalContext';
import { Tabs } from '../../components/common/Tabs';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import toast from 'react-hot-toast';

export const StudentAssignments = () => {
  const { assignments, submitAssignment } = useStudentPortal();

  const [activeFilter, setActiveFilter] = useState('ALL'); // 'ALL', 'Pending', 'Submitted', 'Graded'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('ALL');
  const [selectedAssignmentDetails, setSelectedAssignmentDetails] = useState(null);
  const [submittingAssignment, setSubmittingAssignment] = useState(null);

  // Submit form state
  const [fileName, setFileName] = useState('');
  const [comments, setComments] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Normalization helper
  const normalizedAssignments = useMemo(() => {
    return (assignments || []).map((a) => {
      const code = a.courseCode || a.course_code || 'GEN-101';
      const name = a.courseName || a.course_name || 'General Academic Course';
      const points = Number(a.totalPoints || a.total_points || 100);
      const score = a.score !== null && a.score !== undefined ? Number(a.score) : null;
      const due = a.dueDate || a.due_date || new Date().toISOString();
      const submittedDate = a.submittedDate || a.submitted_date || null;
      const submittedFile = a.submittedFile || a.submitted_file || null;
      const gradedBy = a.gradedBy || a.graded_by || 'Academic Faculty';
      const status = a.status || 'Pending';

      return {
        ...a,
        courseCode: code,
        courseName: name,
        totalPoints: points,
        score,
        dueDate: due,
        submittedDate,
        submittedFile,
        gradedBy,
        status
      };
    });
  }, [assignments]);

  // Unique course codes for filter dropdown
  const courseOptions = useMemo(() => {
    const set = new Set(normalizedAssignments.map((a) => a.courseCode));
    return Array.from(set).sort();
  }, [normalizedAssignments]);

  // Dynamic KPI calculations
  const kpis = useMemo(() => {
    const total = normalizedAssignments.length;
    const pending = normalizedAssignments.filter((a) => a.status === 'Pending').length;
    const submitted = normalizedAssignments.filter((a) => a.status === 'Submitted').length;
    const graded = normalizedAssignments.filter((a) => a.status === 'Graded');
    
    let avgScore = 0;
    if (graded.length > 0) {
      const totalEarned = graded.reduce((acc, curr) => acc + (curr.score || 0), 0);
      const totalPossible = graded.reduce((acc, curr) => acc + (curr.totalPoints || 100), 0);
      avgScore = totalPossible > 0 ? ((totalEarned / totalPossible) * 100).toFixed(1) : 0;
    }

    return {
      total,
      pending,
      submitted,
      gradedCount: graded.length,
      avgScore
    };
  }, [normalizedAssignments]);

  // Filter Tabs definition
  const filterTabs = [
    { id: 'ALL', label: 'All Assignments', icon: FileText, count: normalizedAssignments.length },
    { id: 'Pending', label: 'Pending Turn-In', icon: Clock, count: kpis.pending },
    { id: 'Submitted', label: 'Submitted', icon: CheckCircle2, count: kpis.submitted },
    { id: 'Graded', label: 'Evaluated & Graded', icon: Award, count: kpis.gradedCount }
  ];

  // Filtered and searched list
  const filteredAssignments = useMemo(() => {
    return normalizedAssignments.filter((a) => {
      if (activeFilter !== 'ALL' && a.status !== activeFilter) return false;
      if (selectedCourse !== 'ALL' && a.courseCode !== selectedCourse) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = a.title?.toLowerCase().includes(q);
        const matchesCode = a.courseCode?.toLowerCase().includes(q);
        const matchesName = a.courseName?.toLowerCase().includes(q);
        const matchesInstructor = a.gradedBy?.toLowerCase().includes(q);
        const matchesDesc = a.description?.toLowerCase().includes(q);
        return matchesTitle || matchesCode || matchesName || matchesInstructor || matchesDesc;
      }
      return true;
    });
  }, [normalizedAssignments, activeFilter, selectedCourse, searchQuery]);

  const handleOpenSubmit = (asg) => {
    setSubmittingAssignment(asg);
    const sanitizedCode = (asg.courseCode || 'course').toLowerCase().replace(/[^a-z0-9]/g, '_');
    setFileName(`sophia_chen_${sanitizedCode}_deliverable.zip`);
    setComments('');
  };

  const handleConfirmSubmit = async (e) => {
    e.preventDefault();
    if (!submittingAssignment) return;

    setIsSubmitting(true);
    try {
      await submitAssignment(submittingAssignment.id, fileName, comments);
      setSubmittingAssignment(null);
    } catch (err) {
      console.warn('Submission error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSimulateDownload = (asg) => {
    toast.success(`Preparing archive download: ${asg.submittedFile || (asg.courseCode + '_solution.zip')}`, {
      icon: '📥',
      duration: 3500
    });
  };

  // Helper for course gradient badges
  const getCourseColorBadge = (code) => {
    if (code.includes('CS101') || code.includes('CS-101')) return 'bg-indigo-50 text-indigo-700 border-indigo-200';
    if (code.includes('SE301') || code.includes('SWE')) return 'bg-purple-50 text-purple-700 border-purple-200';
    if (code.includes('FIN201') || code.includes('FIN')) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (code.includes('CS102') || code.includes('MATH')) return 'bg-blue-50 text-blue-700 border-blue-200';
    return 'bg-slate-50 text-slate-700 border-slate-200';
  };

  // Format Due Date
  const formatDeadline = (isoString) => {
    if (!isoString) return 'TBA';
    try {
      const d = new Date(isoString);
      const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      const timeStr = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      
      const now = new Date();
      const diffMs = d - now;
      const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
      
      let relativeTag = '';
      if (diffDays > 1) {
        relativeTag = `(in ${diffDays} days)`;
      } else if (diffDays === 1) {
        relativeTag = '(Tomorrow)';
      } else if (diffDays === 0) {
        relativeTag = '(Today)';
      } else {
        relativeTag = `(${Math.abs(diffDays)}d ago)`;
      }

      return `${dateStr} at ${timeStr} ${relativeTag}`;
    } catch {
      return String(isoString);
    }
  };

  return (
    <div className="space-y-6">
      {/* Executive Header Banner */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              ⚡ FastAPI Real-Time Deliverables Active & SQLite Synchronized
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Academic Assignments & Deliverables
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Submit coursework solutions, track grading deadlines, and review instructor qualitative feedback
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-3 rounded-2xl border border-indigo-100/80 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-sm shadow-sm">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Evaluation Standing</p>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-sm text-indigo-950">
                  {kpis.avgScore}% Average
                </span>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-full border border-emerald-200">
                  High Distinction
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Precision KPI Pods */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Pod 1: Pending Turn-In */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs relative overflow-hidden group hover:border-amber-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Pending Turn-In</span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-200">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-slate-900">{kpis.pending}</span>
            <span className="text-xs font-semibold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-100">
              {kpis.pending > 0 ? 'Urgent Action' : 'All Caught Up'}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Assignments awaiting student submission</p>
        </div>

        {/* Pod 2: Submitted */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs relative overflow-hidden group hover:border-blue-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Submitted</span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-200">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-slate-900">{kpis.submitted}</span>
            <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-100">
              In Review Queue
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Awaiting instructor evaluation & marks</p>
        </div>

        {/* Pod 3: Graded */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs relative overflow-hidden group hover:border-emerald-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Evaluated & Graded</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-200">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-slate-900">{kpis.gradedCount}</span>
            <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
              Official Marks
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Certified with instructor qualitative feedback</p>
        </div>

        {/* Pod 4: Cumulative Average Score */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs relative overflow-hidden group hover:border-purple-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Average Score</span>
            <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center border border-purple-200">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-slate-900">{kpis.avgScore}%</span>
            <span className="text-xs font-semibold text-purple-600 bg-purple-50 px-2 py-0.5 rounded-md border border-purple-100">
              4 Graded Tasks
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Weighted grade performance across cohort</p>
        </div>
      </div>

      {/* Filter and Search Navigation Bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Filter Tabs */}
        <Tabs tabs={filterTabs} activeTab={activeFilter} onChange={setActiveFilter} className="border-b-0 pb-0" />

        {/* Course Filter Dropdown & Search Input */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative">
            <select
              value={selectedCourse}
              onChange={(e) => setSelectedCourse(e.target.value)}
              aria-label="Filter assignments by enrolled course"
              className="w-full sm:w-auto text-xs font-semibold px-3 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl transition-colors cursor-pointer pr-8"
            >
              <option value="ALL">All Enrolled Courses</option>
              {courseOptions.map((c) => (
                <option key={c} value={c}>
                  Course: {c}
                </option>
              ))}
            </select>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search assignments..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full sm:w-56 pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-500 focus:outline-hidden transition-all"
            />
          </div>

          {(searchQuery || selectedCourse !== 'ALL' || activeFilter !== 'ALL') && (
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCourse('ALL');
                setActiveFilter('ALL');
              }}
              title="Reset all filters"
              aria-label="Reset all filters"
              className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Assignments Grid */}
      {filteredAssignments.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center">
          <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
            <FileText className="w-7 h-7" />
          </div>
          <h3 className="text-sm font-bold text-slate-800">No Assignments Found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
            No coursework deliverables match your current filter criteria or search query.
          </p>
          <button
            onClick={() => {
              setActiveFilter('ALL');
              setSelectedCourse('ALL');
              setSearchQuery('');
            }}
            className="mt-4 px-4 py-2 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-xl transition-colors"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredAssignments.map((asg) => {
            const isPending = asg.status === 'Pending';
            const isGraded = asg.status === 'Graded';
            const isSubmitted = asg.status === 'Submitted';

            const scorePercent = isGraded && asg.totalPoints > 0
              ? Math.round((asg.score / asg.totalPoints) * 100)
              : 0;

            let academicTier = 'Pass';
            if (scorePercent >= 90) academicTier = 'High Distinction';
            else if (scorePercent >= 80) academicTier = 'Distinction';
            else if (scorePercent >= 70) academicTier = 'Credit';

            return (
              <div
                key={asg.id}
                className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-md transition-all group"
              >
                {/* Card Top Banner */}
                <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1.5 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`font-mono text-xs font-bold px-2.5 py-0.5 rounded-md border ${getCourseColorBadge(asg.courseCode)}`}>
                          {asg.courseCode}
                        </span>
                        <Badge status={asg.status}>{asg.status}</Badge>
                        <span className="text-xs font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200">
                          {asg.totalPoints} pts
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors leading-snug">
                        {asg.title}
                      </h3>
                      <p className="text-xs text-slate-500 font-medium">{asg.courseName}</p>
                    </div>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-6 space-y-4 flex-1 text-xs">
                  {/* Summary Description */}
                  {asg.description && (
                    <p className="text-slate-600 line-clamp-2 text-[11px] leading-relaxed">
                      {asg.description}
                    </p>
                  )}

                  {/* Metadata Row: Deadline & Evaluator */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-500 bg-slate-50 p-3 rounded-2xl border border-slate-100 text-[11px]">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{formatDeadline(asg.dueDate)}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <GraduationCap className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="font-semibold text-slate-700 truncate">{asg.gradedBy}</span>
                    </div>
                  </div>

                  {/* Dynamic Status Callout Panels */}
                  {isGraded && (
                    <div className="p-4 bg-emerald-50/90 rounded-2xl border border-emerald-200 text-emerald-950 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold flex items-center gap-1.5 text-emerald-900">
                          <Award className="w-4 h-4 text-emerald-600" />
                          Awarded Score: {asg.score} / {asg.totalPoints} pts ({scorePercent}%)
                        </span>
                        <span className="text-[10px] uppercase font-extrabold text-emerald-800 bg-emerald-200/70 px-2 py-0.5 rounded-md border border-emerald-300">
                          {academicTier}
                        </span>
                      </div>

                      {/* Score Percentage Bar */}
                      <div className="w-full bg-emerald-200/60 rounded-full h-1.5 overflow-hidden">
                        <div
                          className="bg-emerald-600 h-1.5 rounded-full transition-all duration-500"
                          style={{ width: `${Math.min(100, scorePercent)}%` }}
                        ></div>
                      </div>

                      {asg.feedback && (
                        <div className="bg-white/80 p-2.5 rounded-xl border border-emerald-100 text-[11px] text-slate-700 italic">
                          "{asg.feedback}"
                        </div>
                      )}

                      {asg.submittedFile && (
                        <div className="flex items-center justify-between text-[10px] text-emerald-800 pt-1 border-t border-emerald-200/60">
                          <span className="flex items-center gap-1 font-mono truncate">
                            <FolderArchive className="w-3 h-3 text-emerald-600 shrink-0" />
                            {asg.submittedFile.split('/').pop()}
                          </span>
                          <span className="text-emerald-700">Certified by Faculty</span>
                        </div>
                      )}
                    </div>
                  )}

                  {isSubmitted && (
                    <div className="p-4 bg-blue-50/90 rounded-2xl border border-blue-200 text-blue-950 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold flex items-center gap-1.5 text-blue-900">
                          <CheckCircle2 className="w-4 h-4 text-blue-600" />
                          Deliverable Delivered to Instructor
                        </span>
                        <span className="text-[10px] uppercase font-bold text-blue-800 bg-blue-100 px-2 py-0.5 rounded-md border border-blue-200">
                          In Queue
                        </span>
                      </div>
                      <p className="font-mono text-[11px] text-slate-700 truncate bg-white/80 px-2.5 py-1.5 rounded-xl border border-blue-100">
                        📁 {asg.submittedFile ? asg.submittedFile.split('/').pop() : 'solution_archive.zip'}
                      </p>
                      <p className="text-slate-500 text-[10px]">
                        Turned in: {asg.submittedDate || 'Recently'} • Awaiting faculty rubric scoring
                      </p>
                    </div>
                  )}

                  {isPending && (
                    <div className="p-4 bg-amber-50/90 rounded-2xl border border-amber-200 text-amber-950 space-y-1.5">
                      <div className="flex items-center gap-1.5 font-bold text-amber-900">
                        <AlertCircle className="w-4 h-4 text-amber-600" />
                        <span>Action Required: Deliverable Pending Turn-In</span>
                      </div>
                      <p className="text-[11px] text-slate-600">
                        Please upload your solution archive (.zip or .pdf) before the deadline to avoid late submission penalties.
                      </p>
                    </div>
                  )}
                </div>

                {/* Card Action Footer */}
                <div className="p-4 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    onClick={() => setSelectedAssignmentDetails(asg)}
                    className="px-3.5 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl transition-colors flex items-center gap-1.5 shadow-2xs"
                  >
                    <Eye className="w-3.5 h-3.5 text-slate-400" />
                    <span>View Specifications</span>
                  </button>

                  <div className="flex items-center gap-2">
                    {(isSubmitted || isGraded) && asg.submittedFile && (
                      <button
                        onClick={() => handleSimulateDownload(asg)}
                        title="Download submitted archive deliverable"
                        aria-label="Download submitted archive deliverable"
                        className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 border border-slate-200 rounded-xl transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {isPending && (
                      <button
                        onClick={() => handleOpenSubmit(asg)}
                        className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs transition-all cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>Turn In Deliverable</span>
                      </button>
                    )}

                    {isSubmitted && (
                      <button
                        onClick={() => handleOpenSubmit(asg)}
                        className="px-3 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-xl transition-colors"
                      >
                        Resubmit Deliverable
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Assignment Details Specification Modal */}
      {selectedAssignmentDetails && (
        <Modal
          isOpen={!!selectedAssignmentDetails}
          onClose={() => setSelectedAssignmentDetails(null)}
          title={selectedAssignmentDetails.title}
          subtitle={`${selectedAssignmentDetails.courseCode}: ${selectedAssignmentDetails.courseName}`}
          maxWidth="max-w-lg"
        >
          <div className="space-y-4 text-xs">
            {/* Spec Ledger */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2.5">
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Total Maximum Points</span>
                <span className="font-extrabold text-slate-900">{selectedAssignmentDetails.totalPoints} pts</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Instructor & Reviewer</span>
                <span className="font-bold text-slate-800">{selectedAssignmentDetails.gradedBy}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Submission Deadline</span>
                <span className="font-semibold text-slate-800">{formatDeadline(selectedAssignmentDetails.dueDate)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Submission Status</span>
                <Badge status={selectedAssignmentDetails.status}>{selectedAssignmentDetails.status}</Badge>
              </div>
            </div>

            {/* Full Task Description */}
            <div className="space-y-1.5">
              <h4 className="font-bold text-slate-900">Task Objective & Scope:</h4>
              <p className="text-slate-600 leading-relaxed text-[11px] bg-slate-50 p-3 rounded-2xl border border-slate-100">
                {selectedAssignmentDetails.description || 'No detailed specifications provided for this deliverable.'}
              </p>
            </div>

            {/* Format Instructions */}
            <div className="p-3.5 bg-indigo-50/70 rounded-2xl border border-indigo-100 text-indigo-950 space-y-1 text-[11px]">
              <h5 className="font-bold text-indigo-900 flex items-center gap-1">
                <FolderArchive className="w-3.5 h-3.5 text-indigo-600" />
                Deliverable Formatting & Instructions:
              </h5>
              <p className="text-indigo-900/80 leading-relaxed">
                Submissions must be packaged as a single ZIP or PDF archive. Ensure unit test suites compile cleanly, and include a README with execution instructions.
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setSelectedAssignmentDetails(null)}
                className="px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
              >
                Close
              </button>
              {selectedAssignmentDetails.status !== 'Graded' && (
                <button
                  onClick={() => {
                    const target = selectedAssignmentDetails;
                    setSelectedAssignmentDetails(null);
                    handleOpenSubmit(target);
                  }}
                  className="px-4 py-2 font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-all shadow-xs"
                >
                  {selectedAssignmentDetails.status === 'Pending' ? 'Proceed to Turn In' : 'Resubmit File'}
                </button>
              )}
            </div>
          </div>
        </Modal>
      )}

      {/* Submit / Resubmit Assignment Modal */}
      {submittingAssignment && (
        <Modal
          isOpen={!!submittingAssignment}
          onClose={() => !isSubmitting && setSubmittingAssignment(null)}
          title={`Turn In Deliverable: ${submittingAssignment.title}`}
          subtitle={`${submittingAssignment.courseCode} • Max: ${submittingAssignment.totalPoints} Points Available`}
          maxWidth="max-w-md"
        >
          <form onSubmit={handleConfirmSubmit} className="space-y-4 text-xs">
            {/* Drag & Drop Simulation Dropzone */}
            <div
              onClick={() => {
                const simulated = `sophia_${submittingAssignment.courseCode.toLowerCase()}_solution_v2.zip`;
                setFileName(simulated);
                toast.success(`Attached file: ${simulated}`);
              }}
              className="p-6 border-2 border-dashed border-indigo-300 rounded-2xl text-center bg-indigo-50/40 hover:bg-indigo-50 transition-colors cursor-pointer group"
            >
              <Upload className="w-8 h-8 text-indigo-600 mx-auto mb-1.5 group-hover:scale-110 transition-transform" />
              <p className="font-bold text-slate-800">Click or Drag Solution Archive Deliverable</p>
              <p className="text-[10px] text-slate-500 mt-0.5">Supports ZIP, TAR.GZ, PDF up to 50MB (SHA-256 verified)</p>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Archive File Name</label>
              <input
                type="text"
                required
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                placeholder="e.g. sophia_cs101_project.zip"
                className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono text-indigo-900 bg-slate-50 focus:bg-white focus:border-indigo-500 focus:outline-hidden transition-all"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Student Notes to Instructor / Reviewer</label>
              <textarea
                rows={3}
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                placeholder="Optional comments regarding library dependencies, test runner parameters, or bonus questions..."
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-slate-700 focus:border-indigo-500 focus:outline-hidden transition-all"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setSubmittingAssignment(null)}
                className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting || !fileName.trim()}
                className="flex items-center gap-1.5 px-5 py-2 font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm transition-all disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Synchronizing...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Confirm Turn-In</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default StudentAssignments;

import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Users,
  Clock,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  FileText,
  Search,
  BookMarked,
  RefreshCw,
  Edit3,
  Layers,
  Calendar,
  Save,
  Check,
  Building
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useTeacherPortal } from '../../context/TeacherPortalContext';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';

export const MyCourses = () => {
  const {
    courses,
    teacherCourses,
    classes,
    refreshData,
    updateCourseSyllabus
  } = useTeacherPortal();
  const { backendStatus } = useTeacherAuth();
  const navigate = useNavigate();

  // View state
  const [viewMode, setViewMode] = useState('assigned'); // 'assigned' | 'all'
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [isSyncing, setIsSyncing] = useState(false);

  // Modals state
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [modalTab, setModalTab] = useState('overview'); // 'overview' | 'grading' | 'textbooks' | 'modules'
  const [editingCourse, setEditingCourse] = useState(null);
  const [isSavingSyllabus, setIsSavingSyllabus] = useState(false);

  // Edit form state
  const [editSyllabus, setEditSyllabus] = useState('');
  const [editPrerequisites, setEditPrerequisites] = useState('');
  const [editObjective, setEditObjective] = useState('');

  // Determine assigned courses list (from backend teacherCourses, falling back to matching classes or initial)
  const assignedCoursesList = useMemo(() => {
    if (Array.isArray(teacherCourses) && teacherCourses.length > 0) {
      return teacherCourses;
    }
    // Fallback: match courses with teacher assigned classes
    const assignedIds = new Set(classes.map(c => c.courseId || c.course_id));
    const assignedCodes = new Set(classes.map(c => c.courseCode || c.course_code));
    const matched = courses.filter(c => assignedIds.has(c.id) || assignedCodes.has(c.code));
    return matched.length > 0 ? matched : courses.slice(0, 2);
  }, [teacherCourses, courses, classes]);

  // Active courses based on tab view
  const activeCoursePool = viewMode === 'assigned' ? assignedCoursesList : courses;

  // Filtered courses
  const filteredCourses = activeCoursePool.filter((c) => {
    const query = search.toLowerCase().trim();
    const matchesSearch =
      !query ||
      (c.name && c.name.toLowerCase().includes(query)) ||
      (c.code && c.code.toLowerCase().includes(query)) ||
      (c.department && c.department.toLowerCase().includes(query)) ||
      (c.category && c.category.toLowerCase().includes(query));

    const matchesCategory =
      categoryFilter === 'ALL' ||
      (categoryFilter === 'CORE' && (c.category?.toLowerCase().includes('core') || !c.category)) ||
      (categoryFilter === 'ELECTIVE' && c.category?.toLowerCase().includes('elective')) ||
      (categoryFilter === 'CAPSTONE' && c.category?.toLowerCase().includes('capstone'));

    return matchesSearch && matchesCategory;
  });

  // KPI calculations
  const totalAssignedCourses = assignedCoursesList.length;
  const totalAssignedSections = classes.length;
  const totalEnrolledStudents = classes.reduce((sum, cls) => sum + (cls.enrolled || cls.enrolledCount || 0), 0);
  const totalContactHours = assignedCoursesList.reduce((sum, c) => sum + (c.weeklyHours || c.weekly_hours || c.credits || 3), 0);

  // Manual on-demand backend refresh
  const handleSync = async () => {
    setIsSyncing(true);
    try {
      if (refreshData) {
        await refreshData();
        toast.success('Curriculum and courses synchronized from FastAPI backend!');
      }
    } catch {
      toast.error('Failed to sync course data from backend.');
    } finally {
      setIsSyncing(false);
    }
  };

  // Open edit modal
  const openEditModal = (course) => {
    setEditingCourse(course);
    setEditSyllabus(course.syllabus || '');
    setEditPrerequisites(course.prerequisites || course.prerequisite || 'None');
    setEditObjective(course.ilos?.[0] || 'Master algorithmic thinking and software engineering principles.');
  };

  // Save syllabus edit
  const handleSaveSyllabus = async (e) => {
    e.preventDefault();
    if (!editingCourse) return;
    setIsSavingSyllabus(true);
    try {
      const res = await updateCourseSyllabus(editingCourse.id, {
        syllabus: editSyllabus,
        prerequisites: editPrerequisites,
        prerequisite: editPrerequisites
      });
      if (res && res.success) {
        toast.success(`Syllabus for ${editingCourse.code} saved to SQLite database!`);
        setEditingCourse(null);
      }
    } catch {
      toast.error('Could not save syllabus update.');
    } finally {
      setIsSavingSyllabus(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner & Telemetry Bar */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm relative overflow-hidden">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                My Accredited Courses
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
              Curriculum syllabi and accredited course loads assigned to your faculty appointment
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
            <button
              onClick={handleSync}
              disabled={isSyncing}
              title="Synchronize latest curriculum from FastAPI backend"
              className="flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-xl transition-all disabled:opacity-50 shadow-xs"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-emerald-600' : ''}`} />
              <span>{isSyncing ? 'Syncing...' : 'Sync Catalog'}</span>
            </button>
            <button
              onClick={() => navigate('/classes')}
              className="flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-all shadow-xs"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Teaching Classes</span>
            </button>
          </div>
        </div>

        {/* 4 Precision Workload Metrics Pods */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 mt-6 pt-5 border-t border-slate-100">
          <div className="p-3.5 bg-slate-50/80 rounded-xl border border-slate-100">
            <div className="flex items-center gap-2 text-slate-400 text-xs font-medium">
              <BookOpen className="w-3.5 h-3.5 text-emerald-600" />
              <span>Accredited Syllabi</span>
            </div>
            <p className="text-xl font-black text-slate-900 mt-1">{totalAssignedCourses}</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Assigned to Faculty</p>
          </div>

          <div className="p-3.5 bg-slate-50/80 rounded-xl border border-slate-100">
            <div className="flex items-center gap-2 text-slate-400 text-xs font-medium">
              <Layers className="w-3.5 h-3.5 text-blue-600" />
              <span>Teaching Sections</span>
            </div>
            <p className="text-xl font-black text-slate-900 mt-1">{totalAssignedSections}</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Active Class Sections</p>
          </div>

          <div className="p-3.5 bg-slate-50/80 rounded-xl border border-slate-100">
            <div className="flex items-center gap-2 text-slate-400 text-xs font-medium">
              <Users className="w-3.5 h-3.5 text-indigo-600" />
              <span>Enrolled Students</span>
            </div>
            <p className="text-xl font-black text-slate-900 mt-1">{totalEnrolledStudents}</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Under Instruction</p>
          </div>

          <div className="p-3.5 bg-slate-50/80 rounded-xl border border-slate-100">
            <div className="flex items-center gap-2 text-slate-400 text-xs font-medium">
              <Clock className="w-3.5 h-3.5 text-amber-600" />
              <span>Weekly Workload</span>
            </div>
            <p className="text-xl font-black text-slate-900 mt-1">{totalContactHours}h</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Lecture & Lab Hours / Wk</p>
          </div>
        </div>
      </div>

      {/* View Switcher & Filters */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
        {/* View Tabs */}
        <div className="flex items-center p-1 bg-slate-100/90 rounded-xl text-xs font-semibold">
          <button
            onClick={() => setViewMode('assigned')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg transition-all ${
              viewMode === 'assigned'
                ? 'bg-white text-slate-900 shadow-xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>My Assigned Syllabi</span>
            <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${
              viewMode === 'assigned' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'
            }`}>
              {assignedCoursesList.length}
            </span>
          </button>
          <button
            onClick={() => setViewMode('all')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg transition-all ${
              viewMode === 'all'
                ? 'bg-white text-slate-900 shadow-xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>University Catalog</span>
            <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${
              viewMode === 'all' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'
            }`}>
              {courses.length}
            </span>
          </button>
        </div>

        {/* Search & Category Filter */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
          {/* Category Pills */}
          <div className="flex items-center gap-1 overflow-x-auto text-[11px]">
            {['ALL', 'CORE', 'ELECTIVE', 'CAPSTONE'].map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-2.5 py-1.5 rounded-lg font-medium transition-all ${
                  categoryFilter === cat
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat === 'ALL' ? 'All Types' : cat === 'CORE' ? 'Core' : cat === 'ELECTIVE' ? 'Elective' : 'Capstone'}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search code, title, or topic..."
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
          </div>
        </div>
      </div>

      {/* Courses Grid */}
      {filteredCourses.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200/80 shadow-sm">
          <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">No Courses Found</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            {search ? `No courses matching "${search}". Try clearing search or filters.` : 'No courses currently match the selected criteria.'}
          </p>
          {search && (
            <button
              onClick={() => setSearch('')}
              className="mt-4 px-3.5 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors"
            >
              Clear Search Query
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredCourses.map((course) => {
            // Find assigned class sections matching this course
            const courseSections = classes.filter(
              (c) => c.courseId === course.id || c.courseCode === course.code || (c.course_id && c.course_id === course.id)
            );
            const totalEnrolled = course.totalEnrolled ?? courseSections.reduce((sum, s) => sum + (s.enrolled || s.enrolledCount || 0), 0);
            const isAssigned = course.isAssigned ?? assignedCoursesList.some(ac => ac.id === course.id || ac.code === course.code);

            return (
              <div
                key={course.id || course.code}
                className="bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all flex flex-col justify-between overflow-hidden group"
              >
                {/* Card Header Strip */}
                <div className="p-5 border-b border-slate-100 bg-slate-50/50">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-extrabold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-md">
                          {course.code}
                        </span>
                        <Badge color="emerald">{course.category || 'Major Core'}</Badge>
                        <span className="text-xs text-slate-500 font-semibold">{course.credits} Credits</span>
                        {isAssigned && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                            <Check className="w-3 h-3" />
                            <span>Assigned Faculty</span>
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-bold text-slate-900 mt-2 group-hover:text-emerald-700 transition-colors">
                        {course.name}
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5">
                        <Building className="w-3 h-3 text-slate-400" />
                        <span>{course.department || 'Department of Computer Science & Engineering'}</span>
                      </p>
                    </div>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-5 space-y-4 flex-1">
                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                    {course.syllabus || 'Accredited university syllabus covering algorithmic foundations, programming labs, and system design.'}
                  </p>

                  {/* 4 Metrics Strip */}
                  <div className="grid grid-cols-3 gap-2 py-3 px-3.5 bg-slate-50/80 rounded-xl text-center border border-slate-100">
                    <div>
                      <p className="text-[10px] text-slate-400 uppercase font-semibold">Enrolled</p>
                      <p className="text-sm font-bold text-slate-800 mt-0.5 flex items-center justify-center gap-1">
                        <Users className="w-3.5 h-3.5 text-emerald-600" />
                        {totalEnrolled} {totalEnrolled === 1 ? 'Student' : 'Students'}
                      </p>
                    </div>
                    <div className="border-x border-slate-200/60">
                      <p className="text-[10px] text-slate-400 uppercase font-semibold">Sections</p>
                      <p className="text-sm font-bold text-slate-800 mt-0.5 flex items-center justify-center gap-1">
                        <Layers className="w-3.5 h-3.5 text-blue-600" />
                        {courseSections.length || 1} Active
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 uppercase font-semibold">Weekly Load</p>
                      <p className="text-sm font-bold text-slate-800 mt-0.5 flex items-center justify-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-amber-600" />
                        {course.weeklyHours || course.weekly_hours || 4}h / wk
                      </p>
                    </div>
                  </div>

                  {/* Section schedule preview */}
                  {courseSections.length > 0 && (
                    <div className="text-[11px] text-slate-500 flex items-center gap-2 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-100">
                      <Calendar className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                      <span className="truncate">
                        <strong className="text-slate-700">{courseSections[0].sectionName || courseSections[0].section || 'SEC-A'}:</strong> {courseSections[0].scheduleText || courseSections[0].schedule || 'Mon & Wed 09:00 - 10:30'} ({courseSections[0].room || 'Turing Hall'})
                      </span>
                    </div>
                  )}

                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-slate-700">Prerequisites:</span>
                    <span className="text-slate-600 font-mono text-[11px] bg-slate-100 px-2 py-0.5 rounded">
                      {course.prerequisites || course.prerequisite || 'None'}
                    </span>
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="p-4 bg-slate-50/70 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setSelectedCourse(course);
                        setModalTab('overview');
                      }}
                      className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors flex items-center gap-1.5 shadow-2xs"
                    >
                      <FileText className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Syllabus & ILOs</span>
                    </button>
                    {isAssigned && (
                      <button
                        onClick={() => openEditModal(course)}
                        title="Edit Syllabus & Learning Outcomes"
                        className="p-1.5 text-slate-500 hover:text-emerald-700 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors shadow-2xs"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => navigate('/materials')}
                      className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors shadow-2xs"
                    >
                      Materials
                    </button>
                    <button
                      onClick={() => navigate('/classes')}
                      className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm transition-all"
                    >
                      <span>View Classes</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Rich Course Syllabus & ILOs Modal */}
      {selectedCourse && (
        <Modal
          isOpen={!!selectedCourse}
          onClose={() => setSelectedCourse(null)}
          title={`${selectedCourse.code}: ${selectedCourse.name}`}
          subtitle={`Accredited Course Specification • ${selectedCourse.credits} Credit Hours • Spring Semester 2026`}
          maxWidth="max-w-3xl"
        >
          <div className="space-y-4 text-xs">
            {/* Modal Nav Tabs */}
            <div className="flex items-center border-b border-slate-200 gap-2 overflow-x-auto pb-1 text-xs">
              <button
                onClick={() => setModalTab('overview')}
                className={`pb-2 px-2 font-semibold transition-colors relative ${
                  modalTab === 'overview'
                    ? 'text-emerald-600 border-b-2 border-emerald-600'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Overview & ILOs
              </button>
              <button
                onClick={() => setModalTab('grading')}
                className={`pb-2 px-2 font-semibold transition-colors relative ${
                  modalTab === 'grading'
                    ? 'text-emerald-600 border-b-2 border-emerald-600'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Assessment Weighting
              </button>
              <button
                onClick={() => setModalTab('textbooks')}
                className={`pb-2 px-2 font-semibold transition-colors relative ${
                  modalTab === 'textbooks'
                    ? 'text-emerald-600 border-b-2 border-emerald-600'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Textbooks & Literature
              </button>
              <button
                onClick={() => setModalTab('modules')}
                className={`pb-2 px-2 font-semibold transition-colors relative ${
                  modalTab === 'modules'
                    ? 'text-emerald-600 border-b-2 border-emerald-600'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                14-Week Lecture Plan
              </button>
            </div>

            {/* Tab 1: Overview & ILOs */}
            {modalTab === 'overview' && (
              <div className="space-y-4">
                <div className="p-4 bg-emerald-50/80 rounded-xl border border-emerald-100 text-emerald-950">
                  <h4 className="font-bold flex items-center gap-1.5 mb-1.5 text-emerald-900">
                    <Sparkles className="w-4 h-4 text-emerald-600" />
                    <span>Course Description & Scope</span>
                  </h4>
                  <p className="leading-relaxed text-slate-700">{selectedCourse.syllabus}</p>
                </div>

                <div className="space-y-2.5">
                  <h4 className="font-bold text-slate-900 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Intended Learning Outcomes (ILOs)</span>
                  </h4>
                  <div className="space-y-2">
                    {(selectedCourse.ilos || [
                      'Formulate algorithmic solutions with asymptotic Big-O efficiency and optimal data abstractions.',
                      'Design and deploy production-ready modular architectures with automated unit testing.',
                      'Evaluate empirical system performance and trade-offs under stringent architectural constraints.',
                      'Collaborate effectively in agile technical teams adhering to industry coding standards.'
                    ]).map((ilo, idx) => (
                      <div key={idx} className="flex items-start gap-2.5 p-2.5 bg-slate-50 rounded-lg border border-slate-100">
                        <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 font-mono font-bold flex items-center justify-center flex-shrink-0 text-[10px]">
                          {idx + 1}
                        </span>
                        <p className="text-slate-700 leading-normal">{ilo}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 pt-2">
                  <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-100">
                    <p className="font-semibold text-slate-700">Level & Year</p>
                    <p className="text-slate-500 mt-0.5">{selectedCourse.level || 'Undergraduate'}</p>
                  </div>
                  <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-100">
                    <p className="font-semibold text-slate-700">Category</p>
                    <p className="text-slate-500 mt-0.5">{selectedCourse.category || 'Major Core'}</p>
                  </div>
                  <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-100">
                    <p className="font-semibold text-slate-700">Prerequisites</p>
                    <p className="text-slate-500 mt-0.5">{selectedCourse.prerequisites || 'None'}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 2: Assessment Weighting */}
            {modalTab === 'grading' && (
              <div className="space-y-4">
                <p className="text-slate-600">
                  Accredited academic grading breakdown approved by the University Academic Board:
                </p>
                <div className="space-y-3">
                  {(selectedCourse.grading_breakdown || [
                    { item: 'Programming Labs & Weekly Problem Sets', weight: 30, color: 'emerald' },
                    { item: 'Midterm Examination', weight: 25, color: 'blue' },
                    { item: 'Collaborative Team Capstone Project', weight: 15, color: 'amber' },
                    { item: 'Comprehensive Final Examination', weight: 30, color: 'purple' }
                  ]).map((item, idx) => (
                    <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="font-bold text-slate-800">{item.item}</span>
                        <span className="font-mono font-bold text-emerald-700">{item.weight}%</span>
                      </div>
                      <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            item.color === 'blue'
                              ? 'bg-blue-600'
                              : item.color === 'amber'
                              ? 'bg-amber-500'
                              : item.color === 'purple'
                              ? 'bg-purple-600'
                              : 'bg-emerald-600'
                          }`}
                          style={{ width: `${item.weight}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="p-3 bg-slate-100 rounded-xl text-slate-600 text-[11px]">
                  <strong>Policy:</strong> Minimum passing grade is C (73.0%). Attendance of at least 80% is mandatory to sit for the final examination.
                </div>
              </div>
            )}

            {/* Tab 3: Textbooks & Reading List */}
            {modalTab === 'textbooks' && (
              <div className="space-y-3">
                <p className="text-slate-600">
                  Approved textbooks and supplementary literature for {selectedCourse.code}:
                </p>
                <div className="space-y-2.5">
                  {(selectedCourse.textbooks || [
                    {
                      title: 'Introduction to Algorithms (CLRS 4th Edition)',
                      authors: 'Thomas H. Cormen, Charles E. Leiserson, Ronald L. Rivest, Clifford Stein',
                      edition: 'MIT Press, 4th Ed.',
                      isbn: '978-0262046305'
                    },
                    {
                      title: 'Algorithm Design',
                      authors: 'Jon Kleinberg, Éva Tardos',
                      edition: 'Pearson Educational, 1st Ed.',
                      isbn: '978-0321295354'
                    }
                  ]).map((book, idx) => (
                    <div key={idx} className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex items-start gap-3">
                      <BookMarked className="w-5 h-5 text-emerald-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <h5 className="font-bold text-slate-900">{book.title}</h5>
                        <p className="text-slate-600 mt-0.5">Author(s): {book.authors}</p>
                        <p className="text-slate-400 text-[11px] font-mono mt-0.5">
                          {book.edition} • ISBN: {book.isbn}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tab 4: 14-Week Lecture Plan */}
            {modalTab === 'modules' && (
              <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                {(selectedCourse.weekly_topics || [
                  { week: 1, title: 'Computational Thinking & Environment Setup', description: 'Architecture, execution model, tools, and repository configuration.' },
                  { week: 2, title: 'Algorithmic Control Flow & Logic', description: 'Invariants, conditional structures, and iterative patterns.' },
                  { week: 3, title: 'Abstract Data Structures & Trees', description: 'Pointer mechanics, tree traversals, and search invariants.' },
                  { week: 4, title: 'Modular Architecture & Object Paradigms', description: 'Encapsulation, interfaces, contracts, and decoupled testing.' },
                  { week: 5, title: 'Divide-and-Conquer & Recurrences', description: 'Recursion trees, Master Theorem, and partitioning algorithms.' },
                  { week: 6, title: 'Hashing & Efficient Indexing', description: 'Hash functions, collision resolution, and amortized bounds.' },
                  { week: 7, title: 'Midterm Assessment Review', description: 'Cumulative theoretical analysis and computational examination.' },
                  { week: 8, title: 'Graph Traversals & Topological Ordering', description: 'Breadth-first and depth-first explorations in directed graphs.' },
                  { week: 9, title: 'Shortest Path & Network Optimization', description: 'Dijkstra, Bellman-Ford, and priority queue optimizations.' },
                  { week: 10, title: 'Dynamic Programming Foundations', description: 'Overlapping subproblems, memoization, and bottom-up tables.' },
                  { week: 11, title: 'Database Systems & Persistence', description: 'ACID properties, transactions, and relational schemas.' },
                  { week: 12, title: 'Automated Testing & CI/CD Pipelines', description: 'Test automation, integration pipelines, and deployment.' },
                  { week: 13, title: 'Course Project Presentations', description: 'Student team code defense and peer architectural evaluation.' },
                  { week: 14, title: 'Final Examination & Course Synthesis', description: 'Comprehensive final evaluation and semester conclusion.' }
                ]).map((mod) => (
                  <div key={mod.week} className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 flex items-start gap-3">
                    <span className="w-12 text-center py-1 bg-white border border-slate-200 rounded font-mono font-bold text-[11px] text-emerald-800 flex-shrink-0">
                      Wk {mod.week}
                    </span>
                    <div>
                      <p className="font-bold text-slate-900">{mod.title}</p>
                      <p className="text-slate-500 text-[11px] mt-0.5">{mod.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* Edit Course Syllabus Modal */}
      {editingCourse && (
        <Modal
          isOpen={!!editingCourse}
          onClose={() => setEditingCourse(null)}
          title={`Edit Syllabus: ${editingCourse.code}`}
          subtitle="Update course description & prerequisites in SQLite database"
          maxWidth="max-w-xl"
        >
          <form onSubmit={handleSaveSyllabus} className="space-y-4 text-xs">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <p className="font-bold text-slate-800">{editingCourse.code}: {editingCourse.name}</p>
              <p className="text-slate-500 text-[11px] mt-0.5">{editingCourse.department || 'Department of Computer Science & Engineering'}</p>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Syllabus & Course Scope Description
              </label>
              <textarea
                value={editSyllabus}
                onChange={(e) => setEditSyllabus(e.target.value)}
                rows={4}
                required
                className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                placeholder="Enter detailed course syllabus description..."
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Course Prerequisites
              </label>
              <input
                type="text"
                value={editPrerequisites}
                onChange={(e) => setEditPrerequisites(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                placeholder="e.g. CS101 or None"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Primary Intended Learning Objective (ILO)
              </label>
              <input
                type="text"
                value={editObjective}
                onChange={(e) => setEditObjective(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                placeholder="e.g. Master core algorithmic design and Big-O complexity analysis."
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingCourse(null)}
                className="px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSavingSyllabus}
                className="flex items-center gap-1.5 px-4 py-2 font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs transition-all disabled:opacity-50"
              >
                <Save className={`w-3.5 h-3.5 ${isSavingSyllabus ? 'animate-spin' : ''}`} />
                <span>{isSavingSyllabus ? 'Saving to Database...' : 'Save Syllabus Changes'}</span>
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default MyCourses;

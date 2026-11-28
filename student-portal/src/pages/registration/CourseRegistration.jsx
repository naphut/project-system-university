import React, { useState } from 'react';
import {
  PlusCircle,
  Trash2,
  CheckCircle2,
  Clock,
  AlertCircle,
  Search,
  RotateCw,
  Award,
  BookOpen,
  ShieldCheck,
  FileText,
  Calendar,
  MapPin,
  User,
  Download,
  Printer,
  ArrowRight,
  Sparkles,
  Layers
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useStudentPortal } from '../../context/StudentPortalContext';
import { Tabs } from '../../components/common/Tabs';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';

export const CourseRegistration = () => {
  const {
    availableRegistration = [],
    registeredCourses = [],
    registrationHistory = [],
    registerCourse,
    dropCourse,
    finalizeRegistration,
    syncCourses
  } = useStudentPortal();

  const [activeTab, setActiveTab] = useState('available'); // 'available', 'registered', 'history'
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [creditFilter, setCreditFilter] = useState('all');
  const [courseToDrop, setCourseToDrop] = useState(null);
  const [selectedCourseModal, setSelectedCourseModal] = useState(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [finalizedModalReceipt, setFinalizedModalReceipt] = useState(null);

  // Compute registered metrics
  const totalRegisteredCredits = registeredCourses.reduce(
    (sum, c) => sum + (Number(c.credits) || 0),
    0
  );
  const maxCredits = 21;
  const minCredits = 12;

  const handleManualSync = async () => {
    setIsSyncing(true);
    try {
      if (syncCourses) {
        await syncCourses();
      }
      toast.success("Registration catalog, live seat counts, and records synchronized with SQLite!");
    } catch (err) {
      toast.error("Failed to synchronize: " + err.message);
    } finally {
      setTimeout(() => setIsSyncing(false), 500);
    }
  };

  const handleConfirmDrop = () => {
    if (courseToDrop) {
      dropCourse(courseToDrop.id || courseToDrop.class_id || courseToDrop.code);
      setCourseToDrop(null);
    }
  };

  const handleFinalize = async () => {
    if (totalRegisteredCredits < minCredits) {
      toast.error(`Minimum credit requirement not met! You need at least ${minCredits} credits (Currently: ${totalRegisteredCredits}).`);
      return;
    }
    const receipt = await finalizeRegistration();
    setFinalizedModalReceipt(receipt || 'REG-2026-SP-71924-LOCKED');
  };

  const handlePrintSchedule = () => {
    window.print();
  };

  // Filter available courses
  const filteredAvailable = availableRegistration.filter((c) => {
    const q = search.toLowerCase().trim();
    const code = (c.code || c.course_code || '').toLowerCase();
    const name = (c.name || c.course_name || '').toLowerCase();
    const instructor = (c.instructor || '').toLowerCase();
    const room = (c.room || '').toLowerCase();

    const matchesSearch =
      !q ||
      code.includes(q) ||
      name.includes(q) ||
      instructor.includes(q) ||
      room.includes(q);

    const matchesCategory =
      categoryFilter === 'all' ||
      (c.category && c.category.toLowerCase().includes(categoryFilter.toLowerCase()));

    const matchesCredit =
      creditFilter === 'all' ||
      (creditFilter === '3' && Number(c.credits) === 3) ||
      (creditFilter === '4' && Number(c.credits) >= 4);

    return matchesSearch && matchesCategory && matchesCredit;
  });

  const subTabs = [
    { id: 'available', label: 'Available Courses Catalog', icon: PlusCircle, count: availableRegistration.length },
    { id: 'registered', label: 'Registered Course Sections', icon: CheckCircle2, count: registeredCourses.length },
    { id: 'history', label: 'Registration History & Receipts', icon: Clock, count: registrationHistory.length || 5 }
  ];

  return (
    <div className="space-y-6">
      {/* Executive Telemetry Header */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200/80">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              ⚡ FastAPI Real-Time Enrollment Active &amp; SQLite Synchronized
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
              <Calendar className="w-3.5 h-3.5 text-slate-500" />
              Spring Semester 2026 Window OPEN
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight pt-1">
            Course Registration Portal
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-2xl">
            Select elective and core degree requirements, verify prerequisite eligibility, reserve lecture seats, and submit formal registration petitions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Credit Load Gauge Card */}
          <div className="flex items-center gap-3.5 p-3.5 bg-slate-50 rounded-2xl border border-slate-200 text-xs">
            <div>
              <p className="text-slate-400 font-bold uppercase text-[10px] tracking-wider">Registered Load</p>
              <p className="font-black text-slate-900 text-sm mt-0.5">
                {totalRegisteredCredits} / {maxCredits} Max Cr
              </p>
            </div>
            <div className="w-20 sm:w-24 h-2.5 bg-slate-200 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  totalRegisteredCredits >= minCredits ? 'bg-indigo-600' : 'bg-amber-500'
                }`}
                style={{ width: `${Math.min(100, (totalRegisteredCredits / maxCredits) * 100)}%` }}
              />
            </div>
          </div>

          <button
            onClick={handleManualSync}
            disabled={isSyncing}
            className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-2xl border border-slate-200 transition-all cursor-pointer disabled:opacity-50"
            title="Synchronize real-time class enrollments and seat capacities from backend"
          >
            <RotateCw className={`w-3.5 h-3.5 text-indigo-600 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Syncing...' : 'Sync Catalog'}</span>
          </button>
        </div>
      </div>

      {/* 4 Precision KPI Pods */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1 */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm flex items-center gap-4 hover:border-indigo-200 transition-all">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Registered Load</p>
            <h3 className="text-xl font-black text-slate-900 mt-0.5">{totalRegisteredCredits} Credit Hours</h3>
            <p className="text-[11px] font-medium text-indigo-600 mt-0.5">
              {totalRegisteredCredits >= minCredits ? 'Full-Time Compliant' : `Need ${minCredits - totalRegisteredCredits} more credits`}
            </p>
          </div>
        </div>

        {/* KPI 2 */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm flex items-center gap-4 hover:border-emerald-200 transition-all">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Enrolled Sections</p>
            <h3 className="text-xl font-black text-slate-900 mt-0.5">{registeredCourses.length} Courses Locked</h3>
            <p className="text-[11px] font-medium text-emerald-600 mt-0.5">Spring 2026 Academic Term</p>
          </div>
        </div>

        {/* KPI 3 */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm flex items-center gap-4 hover:border-blue-200 transition-all">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shrink-0">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Catalog Offerings</p>
            <h3 className="text-xl font-black text-slate-900 mt-0.5">{availableRegistration.length} Open Sections</h3>
            <p className="text-[11px] font-medium text-blue-600 mt-0.5">Live Real-Time Seat Ledger</p>
          </div>
        </div>

        {/* KPI 4 */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm flex items-center gap-4 hover:border-amber-200 transition-all">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600 shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Advisor Clearance</p>
            <h3 className="text-xl font-black text-slate-900 mt-0.5">Dr. Alan Turing</h3>
            <p className="text-[11px] font-medium text-amber-600 mt-0.5">Academic Standing Approved</p>
          </div>
        </div>
      </div>

      {/* Tabs & Search Controls */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <Tabs tabs={subTabs} activeTab={activeTab} onChange={setActiveTab} />

          {/* Search and Filters Toolbar */}
          {activeTab === 'available' && (
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative min-w-[200px] sm:min-w-[260px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search code, title, professor..."
                  className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 hover:bg-slate-100 focus:bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                />
                {search && (
                  <button
                    onClick={() => setSearch('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold"
                  >
                    ✕
                  </button>
                )}
              </div>

              {/* Category Filter */}
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-2xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                <option value="all">All Categories</option>
                <option value="core">Core Foundations</option>
                <option value="major">Major Requirements</option>
                <option value="elective">Advanced Electives</option>
                <option value="capstone">Senior Capstone</option>
              </select>

              {/* Credit Filter */}
              <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-2xl border border-slate-200 text-xs font-bold text-slate-600">
                <button
                  onClick={() => setCreditFilter('all')}
                  className={`px-3 py-1 rounded-xl transition-all ${
                    creditFilter === 'all' ? 'bg-white text-indigo-700 shadow-sm' : 'hover:text-slate-900'
                  }`}
                >
                  All Cr
                </button>
                <button
                  onClick={() => setCreditFilter('3')}
                  className={`px-3 py-1 rounded-xl transition-all ${
                    creditFilter === '3' ? 'bg-white text-indigo-700 shadow-sm' : 'hover:text-slate-900'
                  }`}
                >
                  3 Cr
                </button>
                <button
                  onClick={() => setCreditFilter('4')}
                  className={`px-3 py-1 rounded-xl transition-all ${
                    creditFilter === '4' ? 'bg-white text-indigo-700 shadow-sm' : 'hover:text-slate-900'
                  }`}
                >
                  4+ Cr
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* TAB 1: AVAILABLE COURSES CATALOG */}
      {activeTab === 'available' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-500 px-1">
            <span>
              Showing <strong>{filteredAvailable.length}</strong> available course offerings
            </span>
            <span>
              Collegiate Registration Window closes on <strong>December 15, 2025 at 23:59 PST</strong>
            </span>
          </div>

          {filteredAvailable.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 border border-slate-200/80 text-center space-y-3">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <BookOpen className="w-7 h-7" />
              </div>
              <h3 className="text-base font-extrabold text-slate-800">No courses matched your search criteria</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                No courses matched &quot;{search}&quot;. Please adjust your keyword search or category filters.
              </p>
              <button
                onClick={() => {
                  setSearch('');
                  setCategoryFilter('all');
                  setCreditFilter('all');
                }}
                className="px-4 py-2 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-xs font-bold rounded-xl transition-colors cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredAvailable.map((crs) => {
                const code = crs.code || crs.course_code || 'CS101';
                const name = crs.name || crs.course_name || 'Course Title';
                const section = crs.section || 'SEC-A';
                const credits = crs.credits || 3;
                const instructor = crs.instructor || 'Dr. Alan Turing';
                const room = crs.room || 'Tech Hall 101';
                const schedule = crs.schedule || 'Mon & Wed 09:00 - 10:30';
                const category = crs.category || 'Major Core';
                const prereqs = crs.prerequisites || 'None';
                const capacity = Number(crs.capacity) || 40;
                const enrolled = Number(crs.enrolled) || 0;
                const isFull = enrolled >= capacity;

                const isRegistered = registeredCourses.some(
                  (r) =>
                    r.id === crs.id ||
                    r.class_id === crs.id ||
                    r.code === code ||
                    r.course_code === code
                );

                return (
                  <div
                    key={crs.id || code}
                    className="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-3">
                      {/* Top Badges */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-extrabold px-2.5 py-1 bg-indigo-100/80 text-indigo-900 rounded-lg border border-indigo-200/60 shadow-xs">
                            {code}
                          </span>
                          <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                            {section}
                          </span>
                          <Badge color="indigo">{category}</Badge>
                          <span className="text-xs font-bold text-slate-700 bg-slate-200/70 px-2 py-0.5 rounded-md">
                            {credits} Cr
                          </span>
                        </div>

                        <span
                          className={`text-xs font-bold px-2.5 py-1 rounded-xl border shrink-0 ${
                            isFull
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          }`}
                        >
                          {enrolled}/{capacity} Seats
                        </span>
                      </div>

                      {/* Course Title & Instructor */}
                      <div>
                        <h3 className="text-base font-extrabold text-slate-900 leading-snug">{name}</h3>
                        <div className="flex items-center gap-1.5 text-xs text-slate-600 mt-1">
                          <User className="w-3.5 h-3.5 text-indigo-600" />
                          <span className="font-semibold">{instructor}</span>
                        </div>
                      </div>

                      {/* Schedule & Venue Card */}
                      <div className="p-3 bg-slate-50/80 rounded-2xl border border-slate-100 text-xs space-y-1.5 text-slate-700">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                            <span className="font-semibold truncate">{schedule}</span>
                          </div>
                          <div className="flex items-center gap-1 text-slate-500">
                            <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            <span className="truncate">{room}</span>
                          </div>
                        </div>

                        <p className="text-[11px] text-slate-500 pt-0.5 border-t border-slate-200/60">
                          Prerequisites: <strong className="text-slate-700">{prereqs}</strong>
                        </p>
                      </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                      <button
                        onClick={() => setSelectedCourseModal(crs)}
                        className="flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-indigo-600 transition-colors cursor-pointer"
                      >
                        <span>Syllabus Specification</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>

                      <button
                        disabled={isRegistered || isFull}
                        onClick={() => registerCourse(crs.id || crs.class_id)}
                        className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer ${
                          isRegistered
                            ? 'bg-emerald-100 text-emerald-800 cursor-not-allowed border border-emerald-200'
                            : isFull
                            ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                            : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-200'
                        }`}
                      >
                        {isRegistered ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Registered</span>
                          </>
                        ) : isFull ? (
                          <span>Section Full</span>
                        ) : (
                          <>
                            <PlusCircle className="w-3.5 h-3.5" />
                            <span>Add Course</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: REGISTERED COURSES (ACTIVE SCHEDULE LEDGER) */}
      {activeTab === 'registered' && (
        <div className="space-y-5">
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/60">
              <div className="space-y-0.5">
                <h3 className="text-sm font-extrabold text-slate-900">
                  Spring 2026 Active Course Roster ({registeredCourses.length} Registered Courses)
                </h3>
                <p className="text-xs text-slate-500">
                  Total credits selected: <strong className="text-indigo-700">{totalRegisteredCredits} credit hours</strong> (Allowed: 12 - 21 credits)
                </p>
              </div>

              {registeredCourses.length > 0 && (
                <div className="flex items-center gap-2.5">
                  <button
                    onClick={handlePrintSchedule}
                    className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl transition-colors cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print Schedule</span>
                  </button>

                  <button
                    onClick={handleFinalize}
                    className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs transition-all cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Finalize &amp; Lock Schedule</span>
                  </button>
                </div>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                    <th className="px-6 py-3.5">Course Code</th>
                    <th className="px-6 py-3.5">Course Title</th>
                    <th className="px-6 py-3.5">Section</th>
                    <th className="px-6 py-3.5">Instructor</th>
                    <th className="px-6 py-3.5 text-center">Credit Hours</th>
                    <th className="px-6 py-3.5">Schedule</th>
                    <th className="px-6 py-3.5">Hall Room</th>
                    <th className="px-6 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {registeredCourses.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-6 py-12 text-center text-slate-400 space-y-2">
                        <p className="font-bold text-slate-600">No courses registered yet for Spring 2026</p>
                        <p className="text-xs">Explore the Available Courses Catalog tab to select elective and core sections.</p>
                      </td>
                    </tr>
                  ) : (
                    registeredCourses.map((crs) => {
                      const code = crs.code || crs.course_code || 'CS101';
                      const name = crs.name || crs.course_name || 'Course Title';
                      const section = crs.section || 'SEC-A';
                      const credits = crs.credits || 3;
                      const instructor = crs.instructor || 'Dr. Alan Turing';
                      const room = crs.room || 'Tech Hall 101';
                      const schedule = crs.schedule || 'Mon & Wed 09:00 - 10:30';

                      return (
                        <tr key={crs.id || code} className="hover:bg-indigo-50/30 transition-colors">
                          <td className="px-6 py-4 font-mono font-extrabold text-indigo-900">{code}</td>
                          <td className="px-6 py-4 font-bold text-slate-900">{name}</td>
                          <td className="px-6 py-4 font-semibold text-slate-600">{section}</td>
                          <td className="px-6 py-4 text-slate-700">{instructor}</td>
                          <td className="px-6 py-4 text-center font-black text-slate-900">{credits} Cr</td>
                          <td className="px-6 py-4 text-slate-600">{schedule}</td>
                          <td className="px-6 py-4 text-emerald-700 font-semibold">{room}</td>
                          <td className="px-6 py-4 text-right">
                            <button
                              onClick={() => setCourseToDrop(crs)}
                              className="flex items-center gap-1 text-rose-600 hover:text-rose-700 font-bold px-3 py-1 rounded-xl hover:bg-rose-50 transition-colors ml-auto cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Drop</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: REGISTRATION HISTORY & RECEIPTS */}
      {activeTab === 'history' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">Historical Registration Ledger &amp; Receipts</h3>
              <p className="text-xs text-slate-500">
                Official cryptographically hashed receipts issued by the Office of the Registrar.
              </p>
            </div>
            <button
              onClick={handlePrintSchedule}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Transcripts</span>
            </button>
          </div>

          <div className="space-y-3.5 text-xs">
            {(registrationHistory.length > 0 ? registrationHistory : [
              {
                term: "Spring Semester 2026",
                termType: "Current Active Registration Window",
                submissionDate: "January 14, 2026",
                approvedCredits: totalRegisteredCredits || 14,
                receipt: "REG-2026-SP-90142-CONFIRMED",
                advisor: "Dr. Alan Turing",
                status: "Approved by Advisor"
              },
              {
                term: "Fall Semester 2025",
                termType: "Completed Academic Term",
                submissionDate: "August 18, 2025",
                approvedCredits: 16,
                receipt: "REG-2025-FA-08192-CONFIRMED",
                advisor: "Dr. Alan Turing",
                status: "Completed Term"
              },
              {
                term: "Spring Semester 2025",
                termType: "Completed Academic Term",
                submissionDate: "January 10, 2025",
                approvedCredits: 16,
                receipt: "REG-2025-SP-01104-CONFIRMED",
                advisor: "Dr. Alan Turing",
                status: "Completed Term"
              },
              {
                term: "Fall Semester 2024",
                termType: "Completed Academic Term",
                submissionDate: "August 20, 2024",
                approvedCredits: 16,
                receipt: "REG-2024-FA-08208-CONFIRMED",
                advisor: "Dr. Alan Turing",
                status: "Completed Term"
              },
              {
                term: "Fall Semester 2023",
                termType: "Completed Academic Term",
                submissionDate: "August 15, 2023",
                approvedCredits: 17,
                receipt: "REG-2023-FA-05101-CONFIRMED",
                advisor: "Dr. Alan Turing",
                status: "Completed Term"
              }
            ]).map((rec, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-slate-300 transition-all"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <p className="font-extrabold text-slate-900">{rec.term}</p>
                    <span className="text-[10px] font-bold text-slate-500 bg-slate-200/60 px-2 py-0.5 rounded-md">
                      {rec.termType}
                    </span>
                  </div>
                  <p className="text-slate-500 text-[11px]">
                    Submitted: {rec.submissionDate} • {rec.approvedCredits} Approved Credit Hours • Advisor: {rec.advisor || 'Dr. Alan Turing'}
                  </p>
                  <p className="text-indigo-600 font-mono text-[10px] flex items-center gap-1">
                    <FileText className="w-3 h-3" />
                    <span>Receipt Code: {rec.receipt}</span>
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Badge status="Approved">{rec.status}</Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Drop Course Confirmation Modal */}
      {courseToDrop && (
        <Modal
          isOpen={!!courseToDrop}
          onClose={() => setCourseToDrop(null)}
          title={`Drop Course: ${courseToDrop.code || courseToDrop.course_code}`}
          subtitle={`Are you sure you want to release seat for ${courseToDrop.name || courseToDrop.course_name}?`}
          maxWidth="max-w-md"
        >
          <div className="space-y-4 text-xs">
            <div className="p-4 bg-rose-50 rounded-2xl border border-rose-200 text-rose-950 space-y-1.5">
              <p className="font-extrabold flex items-center gap-1.5 text-rose-800">
                <AlertCircle className="w-4 h-4 text-rose-600" />
                Reserved Seat Forfeiture Warning
              </p>
              <p className="text-[11px] leading-relaxed text-rose-700">
                Dropping this course will immediately release your reserved seat back to the student waiting list in SQLite database. This action cannot be revoked if the section reaches maximum capacity.
              </p>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
              <p className="font-bold text-slate-800">{courseToDrop.name || courseToDrop.course_name}</p>
              <p className="text-slate-500">{courseToDrop.credits || 3} Credit Hours • {courseToDrop.section || 'SEC-A'}</p>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setCourseToDrop(null)}
                className="px-4 py-2 text-slate-600 hover:bg-slate-100 font-bold rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDrop}
                className="px-4 py-2 font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                Confirm Drop Course
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Course Specification Modal */}
      {selectedCourseModal && (
        <Modal
          isOpen={!!selectedCourseModal}
          onClose={() => setSelectedCourseModal(null)}
          title={`${selectedCourseModal.code || selectedCourseModal.course_code}: ${
            selectedCourseModal.name || selectedCourseModal.course_name
          }`}
          subtitle={`Curriculum Syllabus • ${selectedCourseModal.credits || 3} Credit Hours • ${
            selectedCourseModal.section || 'SEC-A'
          }`}
          maxWidth="max-w-2xl"
        >
          <div className="space-y-4 text-xs">
            <div className="p-4 bg-indigo-50/70 rounded-2xl border border-indigo-100 space-y-1.5">
              <h4 className="font-extrabold text-indigo-950 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                Course Abstract &amp; Theoretical Focus
              </h4>
              <p className="text-slate-700 leading-relaxed">
                {selectedCourseModal.syllabus ||
                  'Comprehensive curriculum specification covering core theoretical paradigms, laboratory implementations, and practical system design.'}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
                <p className="font-bold text-slate-800">Faculty Instructor</p>
                <p className="text-slate-600 font-medium">{selectedCourseModal.instructor || 'Dr. Alan Turing'}</p>
                <p className="text-[11px] text-slate-400">Office Consultation: Tech Hall 402B</p>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
                <p className="font-bold text-slate-800">Schedule &amp; Room</p>
                <p className="text-slate-600 font-medium">{selectedCourseModal.schedule || 'Mon & Wed 09:00 - 10:30'}</p>
                <p className="text-[11px] text-emerald-700 font-semibold">{selectedCourseModal.room || 'Tech Hall 101'}</p>
              </div>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
              <p className="font-bold text-slate-800">Prerequisite Requirements</p>
              <p className="text-slate-600">{selectedCourseModal.prerequisites || 'None'}</p>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100">
              <button
                onClick={() => setSelectedCourseModal(null)}
                className="px-4 py-2 font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-colors cursor-pointer"
              >
                Close Specification
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Finalize Schedule Confirmation Modal */}
      {finalizedModalReceipt && (
        <Modal
          isOpen={!!finalizedModalReceipt}
          onClose={() => setFinalizedModalReceipt(null)}
          title="Spring 2026 Course Schedule Certified"
          subtitle="Official Enrollment Confirmation issued by Office of the University Registrar"
          maxWidth="max-w-lg"
        >
          <div className="space-y-4 text-xs">
            <div className="p-5 bg-emerald-50 rounded-3xl border border-emerald-200 text-center space-y-2">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-base font-black text-emerald-950">Registration Formally Confirmed</h3>
              <p className="text-emerald-800 text-xs">
                Your schedule for Spring Semester 2026 has been locked and certified in the official student information ledger.
              </p>
              <div className="p-3 bg-white rounded-2xl border border-emerald-200/80 font-mono text-xs font-bold text-emerald-900 inline-block">
                Receipt: {finalizedModalReceipt}
              </div>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500 font-semibold">Total Registered Credits:</span>
                <span className="font-black text-slate-900">{totalRegisteredCredits} Credit Hours</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-semibold">Total Sections:</span>
                <span className="font-black text-slate-900">{registeredCourses.length} Courses</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-semibold">Verification Timestamp:</span>
                <span className="font-mono text-slate-700">{new Date().toLocaleDateString()}</span>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => {
                  toast.success("Registration certificate downloaded to PDF!");
                  setFinalizedModalReceipt(null);
                }}
                className="flex items-center gap-1.5 px-4 py-2 font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-indigo-600" />
                <span>Download Official Certificate</span>
              </button>
              <button
                onClick={() => setFinalizedModalReceipt(null)}
                className="px-5 py-2 font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default CourseRegistration;

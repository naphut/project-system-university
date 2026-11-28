import React, { useState } from 'react';
import {
  CalendarDays,
  CalendarRange,
  BookOpen,
  FolderTree,
  GitBranch,
  Sparkles,
  Plus,
  Layers,
  Clock,
  CheckCircle2,
  Pencil,
  Trash2,
  Search
} from 'lucide-react';
import { useUniversity } from '../../context/UniversityContext';
import Tabs from '../../components/common/Tabs';
import DataTable from '../../components/common/DataTable';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';

export const AcademicManagement = () => {
  const {
    academicYears,
    semesters,
    courses,
    addCourse,
    updateCourse,
    deleteCourse,
    courseCategories,
    addCourseCategory,
    deleteCourseCategory,
    classes,
    addClass,
    updateClass,
    deleteClass,
    addAcademicYear,
    updateAcademicYear,
    deleteAcademicYear,
    setActiveAcademicYear,
    addSemester,
    updateSemester,
    deleteSemester,
    setActiveSemester,
    teachers,
    rooms
  } = useUniversity();

  const [activeTab, setActiveTab] = useState('courses');
  const [modalOpen, setModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [modalType, setModalType] = useState(''); // 'year', 'semester', 'course', 'class', 'category'
  const [formData, setFormData] = useState({});
  const [searchPrereq, setSearchPrereq] = useState('');

  const tabs = [
    { id: 'courses', label: 'Course Catalog', icon: BookOpen, count: courses.length },
    { id: 'classes', label: 'Classes & Sections', icon: Layers, count: classes.length },
    { id: 'semesters', label: 'Semesters / Terms', icon: CalendarDays, count: semesters.length },
    { id: 'years', label: 'Academic Years', icon: CalendarRange, count: academicYears.length },
    { id: 'categories', label: 'Course Categories', icon: FolderTree, count: courseCategories.length },
    { id: 'prerequisites', label: 'Prerequisites Matrix', icon: GitBranch },
    { id: 'credits', label: 'Credit Structure', icon: Sparkles }
  ];

  const handleOpenAddModal = (type) => {
    setIsEditMode(false);
    setModalType(type);
    if (type === 'course') {
      setFormData({
        code: `CS${Math.floor(200 + Math.random() * 300)}`,
        title: '',
        credits: 3,
        lectureHours: 3,
        labHours: 0,
        category: 'CORE',
        prerequisite: 'None'
      });
    } else if (type === 'class') {
      setFormData({
        courseId: courses[0]?.id || '',
        teacherId: teachers[0]?.id || '',
        roomId: rooms[0]?.id || '',
        section: `SEC-${String.fromCharCode(65 + (classes.length % 26))}`,
        schedule: 'Mon/Wed 09:00 - 10:30',
        maxCapacity: 40
      });
    } else if (type === 'year') {
      const yr = new Date().getFullYear() + 1;
      setFormData({
        name: `${yr}-${yr + 1}`,
        startDate: `${yr}-09-01`,
        endDate: `${yr + 1}-06-30`,
        isCurrent: false,
        status: 'Planning'
      });
    } else if (type === 'semester') {
      const yr = new Date().getFullYear();
      setFormData({
        academicYearId: academicYears[0]?.id || '',
        name: `Fall Semester ${yr}`,
        code: `FA${String(yr).slice(-2)}`,
        startDate: `${yr}-09-01`,
        endDate: `${yr + 1}-01-20`,
        isCurrent: false,
        status: 'Upcoming'
      });
    } else if (type === 'category') {
      setFormData({
        code: 'ELEC',
        name: '',
        description: '',
        minCredits: 12
      });
    }
    setModalOpen(true);
  };

  const handleOpenEditModal = (type, item) => {
    setIsEditMode(true);
    setModalType(type);
    if (type === 'course') {
      setFormData({
        id: item.id,
        code: item.code || '',
        title: item.title || item.name || '',
        credits: item.credits ?? 3,
        lectureHours: item.lectureHours ?? 3,
        labHours: item.labHours ?? 0,
        category: item.category || 'CORE',
        prerequisite: item.prerequisite || item.prerequisites || 'None'
      });
    } else if (type === 'class') {
      setFormData({
        id: item.id,
        courseId: item.courseId || item.course_id || (courses.find(c => c.code === item.courseCode)?.id || courses[0]?.id || ''),
        section: item.section || item.section_code || item.name || 'SEC-01',
        teacherId: item.teacherId || item.teacher_id || teachers[0]?.id || '',
        roomId: item.roomId || item.room_id || rooms[0]?.id || '',
        schedule: item.schedule || 'Mon/Wed 09:00 - 10:30',
        maxCapacity: item.maxCapacity ?? item.capacity ?? 40
      });
    } else if (type === 'year') {
      setFormData({
        id: item.id,
        name: item.name || '',
        startDate: item.startDate || item.start_date || '',
        endDate: item.endDate || item.end_date || '',
        isCurrent: Boolean(item.isCurrent || item.is_current),
        status: item.status || 'Active'
      });
    } else if (type === 'semester') {
      setFormData({
        id: item.id,
        academicYearId: item.academicYearId || item.academic_year_id || academicYears[0]?.id || '',
        name: item.name || '',
        code: item.code || item.name || '',
        startDate: item.startDate || item.start_date || '',
        endDate: item.endDate || item.end_date || '',
        isCurrent: Boolean(item.isCurrent || item.is_current),
        status: item.status || 'Active'
      });
    }
    setModalOpen(true);
  };

  const handleSaveModal = async (e) => {
    if (e) e.preventDefault();

    if (isEditMode) {
      if (modalType === 'course') {
        await updateCourse(formData.id, {
          code: formData.code,
          title: formData.title || formData.name,
          name: formData.title || formData.name,
          credits: Number(formData.credits || 3),
          lectureHours: Number(formData.lectureHours || 3),
          labHours: Number(formData.labHours || 0),
          category: formData.category || 'CORE',
          prerequisite: formData.prerequisite || 'None'
        });
      } else if (modalType === 'class') {
        const selectedTeacher = teachers.find(t => t.id === formData.teacherId) || teachers[0];
        const selectedRoom = rooms.find(r => r.id === formData.roomId) || rooms[0];
        await updateClass(formData.id, {
          section: formData.section,
          schedule: formData.schedule,
          maxCapacity: Number(formData.maxCapacity || 40),
          teacherId: selectedTeacher?.id,
          teacherName: selectedTeacher?.name || `${selectedTeacher?.firstName} ${selectedTeacher?.lastName}`,
          roomId: selectedRoom?.id,
          roomName: selectedRoom?.name || selectedRoom?.room_number || 'Auditorium Turing A'
        });
      } else if (modalType === 'year') {
        await updateAcademicYear(formData.id, {
          name: formData.name,
          startDate: formData.startDate,
          endDate: formData.endDate,
          isCurrent: Boolean(formData.isCurrent),
          status: formData.status || (formData.isCurrent ? 'Active' : 'Planning')
        });
      } else if (modalType === 'semester') {
        await updateSemester(formData.id, {
          academicYearId: formData.academicYearId,
          name: formData.name,
          code: formData.code || formData.name,
          startDate: formData.startDate,
          endDate: formData.endDate,
          isCurrent: Boolean(formData.isCurrent),
          status: formData.status || (formData.isCurrent ? 'Active' : 'Upcoming')
        });
      }
    } else {
      if (modalType === 'course') {
        await addCourse({
          code: formData.code,
          title: formData.title || formData.name,
          name: formData.title || formData.name,
          credits: Number(formData.credits || 3),
          lectureHours: Number(formData.lectureHours || 3),
          labHours: Number(formData.labHours || 0),
          category: formData.category || 'CORE',
          prerequisite: formData.prerequisite || 'None'
        });
      } else if (modalType === 'class') {
        const selectedCourse = courses.find(c => c.id === formData.courseId) || courses[0];
        const selectedTeacher = teachers.find(t => t.id === formData.teacherId) || teachers[0];
        const selectedRoom = rooms.find(r => r.id === formData.roomId) || rooms[0];

        await addClass({
          courseId: selectedCourse?.id,
          courseCode: selectedCourse?.code,
          courseTitle: selectedCourse?.title || selectedCourse?.name,
          section: formData.section || 'SEC-A',
          semesterId: formData.semesterId || (semesters[0]?.id || 'SEM-2026-S'),
          teacherId: selectedTeacher?.id,
          teacherName: selectedTeacher?.name || `${selectedTeacher?.firstName} ${selectedTeacher?.lastName}`,
          roomId: selectedRoom?.id,
          roomName: selectedRoom?.name || selectedRoom?.room_number || 'Auditorium Turing A',
          schedule: formData.schedule || 'Mon/Wed 09:00 - 10:30',
          maxCapacity: Number(formData.maxCapacity || 40)
        });
      } else if (modalType === 'year') {
        await addAcademicYear({
          name: formData.name,
          startDate: formData.startDate,
          endDate: formData.endDate,
          isCurrent: Boolean(formData.isCurrent),
          status: formData.status || (formData.isCurrent ? 'Active' : 'Planning')
        });
      } else if (modalType === 'semester') {
        await addSemester({
          academicYearId: formData.academicYearId,
          name: formData.name,
          code: formData.code || formData.name,
          startDate: formData.startDate,
          endDate: formData.endDate,
          isCurrent: Boolean(formData.isCurrent),
          status: formData.status || (formData.isCurrent ? 'Active' : 'Upcoming')
        });
      } else if (modalType === 'category') {
        addCourseCategory({
          code: formData.code || 'ELEC',
          name: formData.name || 'Elective Category',
          description: formData.description || '',
          minCredits: Number(formData.minCredits || 12)
        });
      }
    }
    setModalOpen(false);
  };

  // Columns for courses
  const courseColumns = [
    {
      header: 'Course Code',
      accessor: 'code',
      render: (r) => <span className="font-mono font-bold text-blue-600">{r.code}</span>
    },
    {
      header: 'Course Title',
      accessor: 'title',
      render: (r) => <span className="font-semibold text-slate-900">{r.title || r.name}</span>
    },
    {
      header: 'Credits',
      accessor: 'credits',
      render: (r) => `${r.credits ?? 3} Credits`
    },
    {
      header: 'Lec / Lab Hrs',
      accessor: 'lectureHours',
      render: (r) => `${r.lectureHours ?? 3}h Lec / ${r.labHours ?? 0}h Lab`
    },
    {
      header: 'Category',
      accessor: 'category',
      render: (r) => (
        <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-slate-100 text-slate-700">
          {r.category || 'CORE'}
        </span>
      )
    },
    {
      header: 'Prerequisite',
      accessor: 'prerequisite',
      render: (r) => (
        <span className="font-mono text-xs text-slate-500">
          {r.prerequisite || r.prerequisites || 'None'}
        </span>
      )
    },
    {
      header: 'Status',
      accessor: 'status',
      render: (r) => <Badge status={r.status || 'Active'} />
    },
    {
      header: 'Actions',
      accessor: 'id',
      render: (r) => (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); handleOpenEditModal('course', r); }}
            className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            title="Edit Course"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); deleteCourse(r.id); }}
            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
            title="Delete Course"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      )
    }
  ];

  // Columns for classes & sections
  const classColumns = [
    {
      header: 'Class ID',
      accessor: 'id',
      render: (r) => (
        <span className="font-mono font-bold text-slate-800">
          {r.id?.length > 12 ? `${r.id.slice(0, 8)}...` : r.id}
        </span>
      )
    },
    {
      header: 'Course',
      accessor: 'courseCode',
      render: (r) => (
        <div>
          <span className="font-bold text-blue-600 block">{r.courseCode || r.course_code || 'CS-101'}</span>
          <span className="text-xs text-slate-500">{r.courseTitle || r.courseName || r.course_name || 'Course Title'}</span>
        </div>
      )
    },
    {
      header: 'Section',
      accessor: 'section',
      render: (r) => (
        <span className="px-2 py-0.5 rounded-md font-bold text-xs bg-indigo-50 text-indigo-700 border border-indigo-200">
          {r.section || r.section_code || r.name || 'SEC-01'}
        </span>
      )
    },
    {
      header: 'Assigned Faculty',
      accessor: 'teacherName',
      render: (r) => (
        <span className="font-semibold text-slate-800">
          {r.teacherName || r.teacher_name || r.instructor || 'Faculty Member'}
        </span>
      )
    },
    {
      header: 'Timetable Slot',
      accessor: 'schedule',
      render: (r) => (
        <span className="text-xs text-slate-600 flex items-center gap-1">
          <Clock className="w-3.5 h-3.5 text-slate-400" />
          {r.schedule || 'Mon/Wed 09:00 - 10:30'}
        </span>
      )
    },
    {
      header: 'Allocated Room',
      accessor: 'roomName',
      render: (r) => <span>{r.roomName || r.room || r.room_number || 'Auditorium'}</span>
    },
    {
      header: 'Enrollment Ratio',
      accessor: 'enrolledCount',
      render: (r) => {
        const enrolled = r.enrolledCount ?? r.enrolled_students ?? r.enrolled ?? 0;
        const capacity = r.maxCapacity ?? r.capacity ?? 40;
        const pct = Math.min(100, Math.round((enrolled / (capacity || 1)) * 100));
        return (
          <div className="flex items-center gap-2">
            <span className="font-bold text-xs">{enrolled} / {capacity}</span>
            <div className="w-16 h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600 rounded-full"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      }
    },
    {
      header: 'Status',
      accessor: 'status',
      render: (r) => <Badge status={r.status || 'Active'} />
    },
    {
      header: 'Actions',
      accessor: 'id',
      render: (r) => (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); handleOpenEditModal('class', r); }}
            className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            title="Edit Class Section"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); deleteClass(r.id); }}
            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
            title="Delete Class Section"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      )
    }
  ];

  // Columns for semesters
  const semesterColumns = [
    {
      header: 'Semester Code',
      accessor: 'code',
      render: (r) => <span className="font-mono font-bold text-blue-600">{r.code || r.name}</span>
    },
    {
      header: 'Semester Term',
      accessor: 'name',
      render: (r) => <span className="font-semibold text-slate-900">{r.name}</span>
    },
    {
      header: 'Start Date',
      accessor: 'startDate',
      render: (r) => <span>{r.startDate || r.start_date || '2026-01-10'}</span>
    },
    {
      header: 'End Date',
      accessor: 'endDate',
      render: (r) => <span>{r.endDate || r.end_date || '2026-05-25'}</span>
    },
    {
      header: 'Current Term',
      accessor: 'isCurrent',
      render: (r) => (r.isCurrent || r.is_current) ? (
        <Badge status="Active" color="bg-emerald-50 text-emerald-700 border-emerald-200">Active Term</Badge>
      ) : (
        <span className="text-xs text-slate-400">Archived</span>
      )
    },
    {
      header: 'Status',
      accessor: 'status',
      render: (r) => <Badge status={r.status || 'Active'} />
    },
    {
      header: 'Actions',
      accessor: 'id',
      render: (r) => (
        <div className="flex items-center gap-1.5">
          {!(r.isCurrent || r.is_current) && (
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); setActiveSemester(r.id); }}
              className="px-2 py-1 text-[11px] font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-md border border-emerald-200 transition-colors"
              title="Set as Current Active Term"
            >
              Set Active
            </button>
          )}
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); handleOpenEditModal('semester', r); }}
            className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            title="Edit Semester"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); deleteSemester(r.id); }}
            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
            title="Delete Semester Term"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      )
    }
  ];

  const filteredPrereqCourses = courses.filter(crs => {
    if (!searchPrereq) return true;
    const q = searchPrereq.toLowerCase();
    const code = (crs.code || '').toLowerCase();
    const title = (crs.title || crs.name || '').toLowerCase();
    const prereq = (crs.prerequisite || crs.prerequisites || '').toLowerCase();
    return code.includes(q) || title.includes(q) || prereq.includes(q);
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Academic Management</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Syllabus curriculum, course catalog, prerequisites, active classes, semester terms, and credit frameworks
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          {['courses', 'classes', 'semesters', 'years', 'categories'].includes(activeTab) && (
            <button
              onClick={() => handleOpenAddModal(
                activeTab === 'courses' ? 'course' :
                activeTab === 'classes' ? 'class' :
                activeTab === 'semesters' ? 'semester' :
                activeTab === 'years' ? 'year' : 'category'
              )}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs shadow-blue-500/20 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Create {activeTab === 'categories' ? 'Category' : activeTab.slice(0, -1).toUpperCase()}</span>
            </button>
          )}
        </div>
      </div>

      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {/* 1. Courses View */}
      {activeTab === 'courses' && (
        <DataTable
          columns={courseColumns}
          data={courses}
          searchPlaceholder="Search courses by code, title, or prerequisite..."
        />
      )}

      {/* 2. Classes & Sections View */}
      {activeTab === 'classes' && (
        <DataTable
          columns={classColumns}
          data={classes}
          searchPlaceholder="Search classes by course, faculty, or room..."
        />
      )}

      {/* 3. Semesters View */}
      {activeTab === 'semesters' && (
        <DataTable
          columns={semesterColumns}
          data={semesters}
          searchPlaceholder="Search academic semesters..."
        />
      )}

      {/* 4. Academic Years View */}
      {activeTab === 'years' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {academicYears.map((ay) => (
            <div key={ay.id} className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono text-xs font-bold text-blue-600">{ay.id?.length > 12 ? `${ay.id.slice(0, 8)}...` : ay.id}</span>
                  <div className="flex items-center gap-1.5">
                    <Badge status={ay.status || 'Active'} />
                    <button
                      type="button"
                      onClick={() => handleOpenEditModal('year', ay)}
                      className="p-1 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Edit Academic Year"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteAcademicYear(ay.id)}
                      className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      title="Delete Academic Year"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <h3 className="text-base font-bold text-slate-900">{ay.name}</h3>
                <div className="mt-4 space-y-2 text-xs text-slate-500">
                  <div className="flex justify-between">
                    <span>Commencement:</span>
                    <span className="font-semibold text-slate-700">{ay.startDate || ay.start_date}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Conclusion:</span>
                    <span className="font-semibold text-slate-700">{ay.endDate || ay.end_date}</span>
                  </div>
                </div>
              </div>
              <div className="mt-6 pt-3 border-t border-slate-100 flex items-center justify-between">
                {(ay.isCurrent || ay.is_current) ? (
                  <span className="text-xs font-bold text-emerald-600 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" /> Current Active Academic Year
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setActiveAcademicYear(ay.id)}
                    className="text-xs font-semibold text-blue-600 hover:text-blue-800 transition-colors"
                  >
                    Set as Current Active Year →
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 5. Course Categories View */}
      {activeTab === 'categories' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {courseCategories.map((cat) => (
            <div key={cat.id} className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs relative group">
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-sm">
                  {cat.code}
                </div>
                <button
                  type="button"
                  onClick={() => deleteCourseCategory(cat.id)}
                  className="p-1.5 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                  title="Delete Category"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <h3 className="text-base font-bold text-slate-900">{cat.name}</h3>
              <p className="text-xs text-slate-500 mt-1 min-h-[36px]">{cat.description}</p>
              <div className="mt-4 pt-3 border-t border-slate-100 flex justify-between text-xs font-semibold">
                <span className="text-slate-400">Min Credits</span>
                <span className="text-blue-600 font-bold">{cat.minCredits} Credits</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 6. Prerequisites Matrix View */}
      {activeTab === 'prerequisites' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">Academic Progression & Prerequisite Dependencies</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Automated validation prevents student registration if prerequisite course credits are unmet
              </p>
            </div>
            <div className="flex items-center gap-2 w-full sm:w-64 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl">
              <Search className="w-3.5 h-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Filter courses..."
                value={searchPrereq}
                onChange={(e) => setSearchPrereq(e.target.value)}
                className="w-full bg-transparent text-xs text-slate-700 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredPrereqCourses.map((crs) => (
              <div key={crs.id} className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 flex items-center justify-between">
                <div>
                  <span className="font-mono font-bold text-xs text-blue-600">{crs.code}</span>
                  <p className="text-sm font-bold text-slate-800">{crs.title || crs.name}</p>
                  <p className="text-xs text-slate-400">{crs.credits} Credits • {crs.category || 'CORE'}</p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 block">Required Prerequisite</span>
                  <span className={`text-xs font-mono font-bold ${(crs.prerequisite || crs.prerequisites || 'None') === 'None' ? 'text-slate-400' : 'text-indigo-600'}`}>
                    {crs.prerequisite || crs.prerequisites || 'None'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7. Credit Structure View */}
      {activeTab === 'credits' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-2 text-blue-600">Standard Undergraduate</h3>
            <p className="text-3xl font-black text-slate-900">130</p>
            <p className="text-xs text-slate-500 mt-1">Total Graduation Credits Required</p>
            <div className="mt-4 pt-4 border-t border-slate-100 space-y-2 text-xs">
              <div className="flex justify-between"><span>Minimum Term Load:</span><span className="font-semibold">12 Credits</span></div>
              <div className="flex justify-between"><span>Maximum Term Load:</span><span className="font-semibold">18 Credits</span></div>
              <div className="flex justify-between"><span>Overload Cap (CGPA ≥ 3.5):</span><span className="font-semibold">21 Credits</span></div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-2 text-indigo-600">Postgraduate Masters</h3>
            <p className="text-3xl font-black text-slate-900">36</p>
            <p className="text-xs text-slate-500 mt-1">Graduate Credits (Includes 6-Credit Thesis)</p>
            <div className="mt-4 pt-4 border-t border-slate-100 space-y-2 text-xs">
              <div className="flex justify-between"><span>Minimum Term Load:</span><span className="font-semibold">9 Credits</span></div>
              <div className="flex justify-between"><span>Maximum Term Load:</span><span className="font-semibold">12 Credits</span></div>
              <div className="flex justify-between"><span>Thesis Defense Period:</span><span className="font-semibold">Final Term</span></div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-2 text-emerald-600">Grading Weight Model</h3>
            <p className="text-3xl font-black text-slate-900">4.0</p>
            <p className="text-xs text-slate-500 mt-1">Maximum GPA Scale Weighting</p>
            <div className="mt-4 pt-4 border-t border-slate-100 space-y-2 text-xs">
              <div className="flex justify-between"><span>A / A+ Grade Points:</span><span className="font-semibold">4.00</span></div>
              <div className="flex justify-between"><span>B+ Grade Points:</span><span className="font-semibold">3.50</span></div>
              <div className="flex justify-between"><span>B Grade Points:</span><span className="font-semibold">3.00</span></div>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={`${isEditMode ? 'Edit' : 'Add'} Academic ${modalType.toUpperCase()}`}
        subtitle="Specify academic curriculum or class parameters"
        footer={
          <>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveModal}
              className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs"
            >
              Confirm & Save
            </button>
          </>
        }
      >
        <form onSubmit={handleSaveModal} className="space-y-4">
          {modalType === 'course' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Course Code</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. CS302"
                  value={formData.code || ''}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Credits</label>
                <input
                  type="number"
                  required
                  value={formData.credits ?? 3}
                  onChange={(e) => setFormData({ ...formData, credits: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Course Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Cloud Computing & Kubernetes"
                  value={formData.title || ''}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Prerequisite</label>
                <input
                  type="text"
                  placeholder="e.g. CS201 or None"
                  value={formData.prerequisite || ''}
                  onChange={(e) => setFormData({ ...formData, prerequisite: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Category</label>
                <select
                  value={formData.category || 'CORE'}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                >
                  <option value="CORE">Major Core</option>
                  <option value="ELEC">Major Elective</option>
                  <option value="GENED">General Education</option>
                  <option value="CAP">Capstone / Thesis</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Lecture Hours</label>
                <input
                  type="number"
                  value={formData.lectureHours ?? 3}
                  onChange={(e) => setFormData({ ...formData, lectureHours: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Lab Hours</label>
                <input
                  type="number"
                  value={formData.labHours ?? 0}
                  onChange={(e) => setFormData({ ...formData, labHours: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>
            </div>
          )}

          {modalType === 'class' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {!isEditMode && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Course</label>
                  <select
                    value={formData.courseId || ''}
                    onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  >
                    {courses.map(c => <option key={c.id} value={c.id}>[{c.code}] {c.title || c.name}</option>)}
                  </select>
                </div>
              )}
              <div className={isEditMode ? 'sm:col-span-2' : ''}>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Section Name</label>
                <input
                  type="text"
                  placeholder="e.g. SEC-A"
                  value={formData.section || ''}
                  onChange={(e) => setFormData({ ...formData, section: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Assigned Instructor</label>
                <select
                  value={formData.teacherId || ''}
                  onChange={(e) => setFormData({ ...formData, teacherId: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                >
                  {teachers.map(t => <option key={t.id} value={t.id}>{t.name} ({t.designation || 'Faculty'})</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Classroom / Lab</label>
                <select
                  value={formData.roomId || ''}
                  onChange={(e) => setFormData({ ...formData, roomId: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                >
                  {rooms.map(r => <option key={r.id} value={r.id}>{r.name} (Cap: {r.capacity})</option>)}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Weekly Schedule Slot</label>
                <input
                  type="text"
                  placeholder="e.g. Mon/Wed 09:00 - 10:30"
                  value={formData.schedule || ''}
                  onChange={(e) => setFormData({ ...formData, schedule: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Max Capacity</label>
                <input
                  type="number"
                  value={formData.maxCapacity ?? 40}
                  onChange={(e) => setFormData({ ...formData, maxCapacity: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>
            </div>
          )}

          {modalType === 'year' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Academic Year Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 2026-2027 or Academic Year 2026-2027"
                  value={formData.name || ''}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Commencement Date</label>
                <input
                  type="date"
                  required
                  value={formData.startDate || ''}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Conclusion Date</label>
                <input
                  type="date"
                  required
                  value={formData.endDate || ''}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Status</label>
                <select
                  value={formData.status || 'Planning'}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                >
                  <option value="Planning">Planning</option>
                  <option value="Active">Active</option>
                  <option value="Archived">Archived</option>
                </select>
              </div>
              <div className="flex items-center gap-2 pt-6">
                <input
                  type="checkbox"
                  id="isCurrentYear"
                  checked={Boolean(formData.isCurrent)}
                  onChange={(e) => setFormData({ ...formData, isCurrent: e.target.checked })}
                  className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300"
                />
                <label htmlFor="isCurrentYear" className="text-xs font-semibold text-slate-700">Set as Current Active Academic Year</label>
              </div>
            </div>
          )}

          {modalType === 'semester' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Academic Year</label>
                <select
                  value={formData.academicYearId || (academicYears[0]?.id || '')}
                  onChange={(e) => setFormData({ ...formData, academicYearId: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                >
                  {academicYears.map(ay => (
                    <option key={ay.id} value={ay.id}>{ay.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Semester Code</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. FA26 or SP27"
                  value={formData.code || ''}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Semester Term Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Fall Semester 2026"
                  value={formData.name || ''}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Start Date</label>
                <input
                  type="date"
                  required
                  value={formData.startDate || ''}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">End Date</label>
                <input
                  type="date"
                  required
                  value={formData.endDate || ''}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>
              <div className="flex items-center gap-2 pt-2 sm:col-span-2">
                <input
                  type="checkbox"
                  id="isCurrentSem"
                  checked={Boolean(formData.isCurrent)}
                  onChange={(e) => setFormData({ ...formData, isCurrent: e.target.checked })}
                  className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300"
                />
                <label htmlFor="isCurrentSem" className="text-xs font-semibold text-slate-700">Set as Current Active Semester Term</label>
              </div>
            </div>
          )}

          {modalType === 'category' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Category Code</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. ELEC"
                  value={formData.code || ''}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Min Required Credits</label>
                <input
                  type="number"
                  required
                  value={formData.minCredits ?? 12}
                  onChange={(e) => setFormData({ ...formData, minCredits: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Category Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Major Electives & Specialization"
                  value={formData.name || ''}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Description</label>
                <textarea
                  rows={2}
                  placeholder="Description of required courses for this category..."
                  value={formData.description || ''}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>
            </div>
          )}
        </form>
      </Modal>
    </div>
  );
};

export default AcademicManagement;

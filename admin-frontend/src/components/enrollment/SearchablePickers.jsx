import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Search, Check, ChevronDown, BookOpen, User, X, Building2 } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

/**
 * Searchable Course Picker with real-time instant search, code/title filtering,
 * and comprehensive course details (credits, department, prerequisites).
 */
export const SearchableCoursePicker = ({
  courses = [],
  value = '',
  onChange,
  label = 'ជ្រើសរើសមុខវិជ្ជា *',
  required = true
}) => {
  const { t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState('ALL');
  const dropdownRef = useRef(null);
  const searchInputRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Auto-focus search input when opening
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    }
  }, [isOpen]);

  // Find currently selected course object
  const selectedCourse = useMemo(() => {
    if (!value) return null;
    return courses.find(c => c.code === value || c.id === value) || null;
  }, [courses, value]);

  // Extract unique departments for quick filter pills
  const departments = useMemo(() => {
    const depts = new Set();
    courses.forEach(c => {
      if (c.department) depts.add(c.department);
    });
    return Array.from(depts);
  }, [courses]);

  // Filtered courses based on search query and department filter
  const filteredCourses = useMemo(() => {
    return courses.filter(c => {
      const q = searchQuery.toLowerCase().trim();
      const code = (c.code || '').toLowerCase();
      const title = (c.title || c.name || '').toLowerCase();
      const dept = (c.department || '').toLowerCase();
      const matchesSearch = !q || code.includes(q) || title.includes(q) || dept.includes(q);
      const matchesDept = selectedDept === 'ALL' || c.department === selectedDept;
      return matchesSearch && matchesDept;
    });
  }, [courses, searchQuery, selectedDept]);

  const handleSelect = (course) => {
    onChange(course.code || course.id);
    setIsOpen(false);
    setSearchQuery('');
  };

  return (
    <div className="relative w-full" ref={dropdownRef}>
      {label && (
        <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-blue-600" />
            {typeof label === 'string' ? t(label) : label}
          </span>
          {selectedCourse && (
            <span className="text-[11px] font-medium text-blue-600 normal-case bg-blue-50 px-2 py-0.5 rounded-md">
              {selectedCourse.credits} {t('Credits') || 'Credits'}
            </span>
          )}
        </label>
      )}

      {/* Main trigger button displaying current selection */}
      <div
        onClick={() => setIsOpen(!isOpen)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setIsOpen(!isOpen);
          }
        }}
        className={`w-full p-2.5 text-left bg-white border rounded-xl transition-all duration-150 cursor-pointer flex items-center justify-between gap-3 shadow-2xs ${
          isOpen
            ? 'border-blue-500 ring-3 ring-blue-500/15'
            : selectedCourse
            ? 'border-blue-200 bg-blue-50/20 hover:border-blue-400'
            : 'border-slate-200 hover:border-slate-300'
        }`}
      >
        {selectedCourse ? (
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div className="px-2 py-1 bg-blue-600 text-white rounded-lg text-xs font-bold font-mono tracking-tight shrink-0 shadow-xs">
              {selectedCourse.code}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold text-slate-900 truncate flex items-center gap-2">
                <span>{selectedCourse.title || selectedCourse.name}</span>
              </div>
              <div className="text-xs text-slate-500 truncate flex items-center gap-2 mt-0.5">
                <span className="flex items-center gap-1">
                  <Building2 className="w-3 h-3 text-slate-400" />
                  {selectedCourse.department || 'Faculty'}
                </span>
                <span>•</span>
                <span className="text-slate-600 font-medium">
                  {selectedCourse.credits} Cr
                </span>
                {selectedCourse.prerequisite && selectedCourse.prerequisite !== 'None' && (
                  <>
                    <span>•</span>
                    <span className="text-amber-600 font-medium">
                      Prereq: {selectedCourse.prerequisite}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-slate-400 text-sm py-1">
            <Search className="w-4 h-4 text-slate-400" />
            <span>{t('Search or select a course...') || 'ស្វែងរក ឬជ្រើសរើសមុខវិជ្ជា...'}</span>
          </div>
        )}

        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-[11px] font-semibold text-blue-600 hover:text-blue-700 bg-blue-50 px-2 py-1 rounded-lg">
            {isOpen ? t('Close') || 'បិទ' : t('Change') || 'ជ្រើសរើស'}
          </span>
          <ChevronDown
            className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
              isOpen ? 'rotate-180 text-blue-600' : ''
            }`}
          />
        </div>
      </div>

      {/* Dropdown Menu with Instant Search Box */}
      {isOpen && (
        <div className="absolute left-0 right-0 z-50 mt-1.5 bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden animate-in fade-in-0 zoom-in-98 duration-150">
          {/* Search Header */}
          <div className="p-3 bg-slate-50/80 border-b border-slate-100 space-y-2">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('Search by code or title... (e.g. CS101, Python)') || 'ស្វែងរកតាមកូដ ឬឈ្មោះមុខវិជ្ជា...'}
                className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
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

            {/* Department Quick Filter Pills */}
            {departments.length > 1 && (
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 pt-1 text-[11px]">
                <button
                  type="button"
                  onClick={() => setSelectedDept('ALL')}
                  className={`px-2.5 py-1 rounded-lg font-medium shrink-0 transition-colors ${
                    selectedDept === 'ALL'
                      ? 'bg-blue-600 text-white font-bold'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {t('All Faculties') || 'ទាំងអស់'} ({courses.length})
                </button>
                {departments.map((dept) => (
                  <button
                    key={dept}
                    type="button"
                    onClick={() => setSelectedDept(dept)}
                    className={`px-2.5 py-1 rounded-lg font-medium shrink-0 transition-colors ${
                      selectedDept === dept
                        ? 'bg-blue-600 text-white font-bold'
                        : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {dept}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Results List */}
          <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 p-1">
            {filteredCourses.length > 0 ? (
              filteredCourses.map((c) => {
                const isSelected = (c.code || c.id) === value;
                return (
                  <div
                    key={c.id || c.code}
                    onClick={() => handleSelect(c)}
                    className={`p-2.5 rounded-xl cursor-pointer transition-all duration-150 flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'bg-blue-50 text-blue-900 font-medium border border-blue-200'
                        : 'hover:bg-slate-50 text-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div
                        className={`px-2 py-1 rounded-lg text-xs font-mono font-bold shrink-0 shadow-2xs ${
                          isSelected
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-100 text-slate-700 border border-slate-200'
                        }`}
                      >
                        {c.code}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs sm:text-sm font-semibold truncate">
                          {c.title || c.name}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate flex items-center gap-2 mt-0.5">
                          <span>{c.department || 'Faculty'}</span>
                          <span>•</span>
                          <span className="font-semibold text-slate-700">{c.credits} Credits</span>
                          {c.prerequisite && c.prerequisite !== 'None' && (
                            <>
                              <span>•</span>
                              <span className="text-amber-600">Prereq: {c.prerequisite}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {isSelected ? (
                      <div className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
                        <Check className="w-3.5 h-3.5" />
                      </div>
                    ) : (
                      <span className="text-[11px] text-slate-400 group-hover:text-blue-600 shrink-0">
                        {t('Select') || 'ជ្រើសរើស'}
                      </span>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="py-8 text-center text-xs text-slate-500">
                <BookOpen className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p className="font-medium text-slate-700">
                  {t('No courses found matching')} "{searchQuery}"
                </p>
                <p className="text-slate-400 mt-1">
                  {t('Try searching with a course code like CS101 or keyword')}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedDept('ALL');
                  }}
                  className="mt-3 px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-semibold text-xs transition-colors"
                >
                  {t('Reset Search') || 'សម្អាតការស្វែងរក'}
                </button>
              </div>
            )}
          </div>

          {/* Footer note */}
          <div className="px-3 py-2 bg-slate-50 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-between">
            <span>
              {t('Total courses') || 'មុខវិជ្ជាសរុប'}: <b>{filteredCourses.length}</b> / {courses.length}
            </span>
            <span className="text-slate-400">
              {t('Click any course to select') || 'ចុចលើមុខវិជ្ជាដើម្បីជ្រើសរើស'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * Searchable Student Picker with instant live search by Student Name, ID, or Major.
 */
export const SearchableStudentPicker = ({
  students = [],
  value = '',
  onChange,
  label = 'ជ្រើសរើសនិស្សិត *',
  required = true
}) => {
  const { t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef(null);
  const searchInputRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Auto-focus search input when opening
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    }
  }, [isOpen]);

  // Find currently selected student object
  const selectedStudent = useMemo(() => {
    if (!value) return null;
    return students.find(s => (s.studentId || s.id) === value || s.id === value) || null;
  }, [students, value]);

  // Filter students based on search query
  const filteredStudents = useMemo(() => {
    if (!searchQuery.trim()) return students;
    const q = searchQuery.toLowerCase().trim();
    return students.filter(s => {
      const name = (s.name || `${s.firstName || ''} ${s.lastName || ''}`).toLowerCase();
      const sid = (s.studentId || s.id || '').toLowerCase();
      const prog = (s.programName || s.departmentName || '').toLowerCase();
      return name.includes(q) || sid.includes(q) || prog.includes(q);
    });
  }, [students, searchQuery]);

  const handleSelect = (student) => {
    onChange(student.studentId || student.id);
    setIsOpen(false);
    setSearchQuery('');
  };

  const getStudentName = (s) => s.name || `${s.firstName || ''} ${s.lastName || ''}`.trim() || 'Student';

  return (
    <div className="relative w-full" ref={dropdownRef}>
      {label && (
        <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <User className="w-3.5 h-3.5 text-blue-600" />
            {typeof label === 'string' ? t(label) : label}
          </span>
          {selectedStudent && (
            <span className="text-[11px] font-medium text-slate-500 normal-case">
              {selectedStudent.programName || 'Degree Program'}
            </span>
          )}
        </label>
      )}

      {/* Main trigger button */}
      <div
        onClick={() => setIsOpen(!isOpen)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setIsOpen(!isOpen);
          }
        }}
        className={`w-full p-2.5 text-left bg-white border rounded-xl transition-all duration-150 cursor-pointer flex items-center justify-between gap-3 shadow-2xs ${
          isOpen
            ? 'border-blue-500 ring-3 ring-blue-500/15'
            : selectedStudent
            ? 'border-blue-200 bg-blue-50/20 hover:border-blue-400'
            : 'border-slate-200 hover:border-slate-300'
        }`}
      >
        {selectedStudent ? (
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="w-9 h-9 rounded-full bg-blue-100 border border-blue-200 overflow-hidden shrink-0 flex items-center justify-center font-bold text-xs text-blue-700">
              {selectedStudent.avatar ? (
                <img
                  src={selectedStudent.avatar}
                  alt={getStudentName(selectedStudent)}
                  className="w-full h-full object-cover"
                />
              ) : (
                getStudentName(selectedStudent).substring(0, 2).toUpperCase()
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold text-slate-900 truncate flex items-center gap-2">
                <span>{getStudentName(selectedStudent)}</span>
                <span className="px-1.5 py-0.5 bg-slate-100 text-slate-700 font-mono text-[11px] rounded font-bold">
                  {selectedStudent.studentId || selectedStudent.id}
                </span>
              </div>
              <div className="text-xs text-slate-500 truncate mt-0.5">
                {selectedStudent.programName || selectedStudent.departmentName || 'Undergraduate'}
                {selectedStudent.cgpa ? ` • CGPA: ${selectedStudent.cgpa}` : ''}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-slate-400 text-sm py-1">
            <Search className="w-4 h-4 text-slate-400" />
            <span>{t('Search or select student...') || 'ស្វែងរក ឬជ្រើសរើសនិស្សិត...'}</span>
          </div>
        )}

        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-[11px] font-semibold text-blue-600 hover:text-blue-700 bg-blue-50 px-2 py-1 rounded-lg">
            {isOpen ? t('Close') || 'បិទ' : t('Change') || 'ជ្រើសរើស'}
          </span>
          <ChevronDown
            className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
              isOpen ? 'rotate-180 text-blue-600' : ''
            }`}
          />
        </div>
      </div>

      {/* Dropdown Menu with Instant Search Box */}
      {isOpen && (
        <div className="absolute left-0 right-0 z-50 mt-1.5 bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden animate-in fade-in-0 zoom-in-98 duration-150">
          {/* Search Header */}
          <div className="p-3 bg-slate-50/80 border-b border-slate-100">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('Search student by name or ID... (e.g. Borey, BELTEI-2026)') || 'ស្វែងរកតាមឈ្មោះ ឬអត្តលេខនិស្សិត...'}
                className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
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
          </div>

          {/* Results List */}
          <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 p-1">
            {filteredStudents.length > 0 ? (
              filteredStudents.map((s) => {
                const sId = s.studentId || s.id;
                const isSelected = sId === value;
                const name = getStudentName(s);
                return (
                  <div
                    key={s.id || sId}
                    onClick={() => handleSelect(s)}
                    className={`p-2.5 rounded-xl cursor-pointer transition-all duration-150 flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'bg-blue-50 text-blue-900 font-medium border border-blue-200'
                        : 'hover:bg-slate-50 text-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center font-bold text-xs text-slate-700">
                        {s.avatar ? (
                          <img src={s.avatar} alt={name} className="w-full h-full object-cover" />
                        ) : (
                          name.substring(0, 2).toUpperCase()
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs sm:text-sm font-semibold truncate flex items-center gap-2">
                          <span>{name}</span>
                          <span className="px-1.5 py-0.5 bg-slate-100 text-slate-600 font-mono text-[10px] rounded font-bold">
                            {sId}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 truncate mt-0.5">
                          {s.programName || s.departmentName || 'Degree Program'}
                        </div>
                      </div>
                    </div>

                    {isSelected ? (
                      <div className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
                        <Check className="w-3.5 h-3.5" />
                      </div>
                    ) : (
                      <span className="text-[11px] text-slate-400 shrink-0">
                        {t('Select') || 'ជ្រើសរើស'}
                      </span>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="py-8 text-center text-xs text-slate-500">
                <User className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p className="font-medium text-slate-700">
                  {t('No students found matching')} "{searchQuery}"
                </p>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="mt-3 px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-semibold text-xs transition-colors"
                >
                  {t('Reset Search') || 'សម្អាតការស្វែងរក'}
                </button>
              </div>
            )}
          </div>

          {/* Footer note */}
          <div className="px-3 py-2 bg-slate-50 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-between">
            <span>
              {t('Total students') || 'និស្សិតសរុប'}: <b>{filteredStudents.length}</b> / {students.length}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

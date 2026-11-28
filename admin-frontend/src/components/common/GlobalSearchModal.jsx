import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, GraduationCap, UserCheck, BookOpen, FileText, Settings, X, ArrowRight } from 'lucide-react';
import { useUniversity } from '../../context/UniversityContext';
import { useLanguage } from '../../context/LanguageContext';

export const GlobalSearchModal = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const { students, teachers, courses, admissions } = useUniversity();
  const { t, isKhmer } = useLanguage();
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (onClose) onClose();
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Filter entities
  const q = query.toLowerCase().trim();
  const matchedStudents = q
    ? students.filter(s => s.name?.toLowerCase().includes(q) || s.studentId?.toLowerCase().includes(q) || s.email?.toLowerCase().includes(q)).slice(0, 3)
    : [];
  const matchedTeachers = q
    ? teachers.filter(t => t.name?.toLowerCase().includes(q) || t.specialization?.toLowerCase().includes(q)).slice(0, 3)
    : [];
  const matchedCourses = q
    ? courses.filter(c => c.title?.toLowerCase().includes(q) || c.code?.toLowerCase().includes(q)).slice(0, 3)
    : [];
  const matchedAdmissions = q
    ? admissions.filter(a => a.applicantName?.toLowerCase().includes(q) || a.applicationNumber?.toLowerCase().includes(q)).slice(0, 3)
    : [];

  const quickPages = [
    { label: 'Admin Dashboard', path: '/dashboard', icon: BookOpen },
    { label: 'Student Management', path: '/students', icon: GraduationCap },
    { label: 'Faculty & Teachers', path: '/teachers', icon: UserCheck },
    { label: 'Admissions Pipeline', path: '/admission', icon: FileText },
    { label: 'Financial Management', path: '/finance', icon: FileText },
    { label: 'System Settings', path: '/settings', icon: Settings },
  ];

  const handleSelect = (path) => {
    navigate(path);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity" onClick={onClose} />

      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-10 animate-in fade-in-0 zoom-in-95 duration-150">
        {/* Search Input */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-100 bg-slate-50/50">
          <Search className="w-5 h-5 text-blue-600 shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={isKhmer ? "ស្វែងរកនិស្សិត សាស្ត្រាចារ្យ មុខវិជ្ជា ពាក្យសុំ ឬទំព័រ (Cmd+K)..." : "Search students, faculty, courses, applications, pages (Cmd+K)..."}
            className="w-full bg-transparent text-sm sm:text-base text-slate-800 placeholder-slate-400 focus:outline-none"
          />
          <kbd className="hidden sm:inline-block px-2 py-0.5 text-[11px] font-semibold text-slate-400 bg-slate-200/60 rounded-md">
            ESC
          </kbd>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 sm:hidden">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Results Area */}
        <div className="max-h-[60vh] overflow-y-auto p-4 space-y-4">
          {query.trim() === '' ? (
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2 px-2">
                {isKhmer ? 'ផ្លូវកាត់រហ័ស' : 'Quick Navigation'}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {quickPages.map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={idx}
                      onClick={() => handleSelect(item.path)}
                      className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-blue-50 text-slate-700 hover:text-blue-700 text-left text-sm font-medium transition-colors cursor-pointer"
                    >
                      <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4 text-slate-600" />
                      </div>
                      <span>{t(item.label)}</span>
                      <ArrowRight className="w-3.5 h-3.5 ml-auto text-slate-400" />
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {matchedStudents.length > 0 && (
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 px-2">
                    {t('Students')}
                  </p>
                  {matchedStudents.map((stu) => (
                    <div
                      key={stu.id}
                      onClick={() => handleSelect('/students')}
                      className="flex items-center justify-between p-2.5 rounded-xl hover:bg-blue-50 cursor-pointer text-slate-700"
                    >
                      <div className="flex items-center gap-3">
                        <img src={stu.avatar} alt="" className="w-8 h-8 rounded-full object-cover" />
                        <div>
                          <p className="text-sm font-semibold text-slate-800">{stu.name}</p>
                          <p className="text-xs text-slate-400">{stu.studentId} • {stu.programName}</p>
                        </div>
                      </div>
                      <span className="text-xs text-blue-600 font-semibold">{isKhmer ? 'មើលព័ត៌មាន →' : 'View Student →'}</span>
                    </div>
                  ))}
                </div>
              )}

              {matchedTeachers.length > 0 && (
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 px-2">
                    {t('Faculty & Teachers')}
                  </p>
                  {matchedTeachers.map((tch) => (
                    <div
                      key={tch.id}
                      onClick={() => handleSelect('/teachers')}
                      className="flex items-center justify-between p-2.5 rounded-xl hover:bg-blue-50 cursor-pointer text-slate-700"
                    >
                      <div className="flex items-center gap-3">
                        <img src={tch.avatar} alt="" className="w-8 h-8 rounded-full object-cover" />
                        <div>
                          <p className="text-sm font-semibold text-slate-800">{tch.name}</p>
                          <p className="text-xs text-slate-400">{tch.designation} • {tch.departmentName}</p>
                        </div>
                      </div>
                      <span className="text-xs text-blue-600 font-semibold">{isKhmer ? 'មើលព័ត៌មាន →' : 'View Faculty →'}</span>
                    </div>
                  ))}
                </div>
              )}

              {matchedCourses.length > 0 && (
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 px-2">
                    {t('Courses')}
                  </p>
                  {matchedCourses.map((crs) => (
                    <div
                      key={crs.id}
                      onClick={() => handleSelect('/academic')}
                      className="flex items-center justify-between p-2.5 rounded-xl hover:bg-blue-50 cursor-pointer text-slate-700"
                    >
                      <div>
                        <p className="text-sm font-semibold text-slate-800">[{crs.code}] {crs.title}</p>
                        <p className="text-xs text-slate-400">{crs.credits} Credits • {crs.category}</p>
                      </div>
                      <span className="text-xs text-blue-600 font-semibold">{isKhmer ? 'បើកមុខវិជ្ជា →' : 'Open Course →'}</span>
                    </div>
                  ))}
                </div>
              )}

              {matchedAdmissions.length > 0 && (
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 px-2">
                    {t('Admissions')}
                  </p>
                  {matchedAdmissions.map((adm) => (
                    <div
                      key={adm.id}
                      onClick={() => handleSelect('/admission')}
                      className="flex items-center justify-between p-2.5 rounded-xl hover:bg-blue-50 cursor-pointer text-slate-700"
                    >
                      <div>
                        <p className="text-sm font-semibold text-slate-800">{adm.applicantName}</p>
                        <p className="text-xs text-slate-400">{adm.applicationNumber} • {adm.status}</p>
                      </div>
                      <span className="text-xs text-blue-600 font-semibold">{isKhmer ? 'មើលពាក្យសុំ →' : 'View App →'}</span>
                    </div>
                  ))}
                </div>
              )}

              {matchedStudents.length === 0 &&
                matchedTeachers.length === 0 &&
                matchedCourses.length === 0 &&
                matchedAdmissions.length === 0 && (
                  <div className="py-8 text-center text-slate-400 text-sm">
                    {isKhmer ? `រកមិនឃើញលទ្ធផលសម្រាប់ "${query}"` : `No results found for "${query}"`}
                  </div>
                )}
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between text-[11px] text-slate-400">
          <span>{isKhmer ? 'ស្វែងរកទិន្នន័យទូទាំងប្រព័ន្ធសាកលវិទ្យាល័យ' : 'Search university database & modules'}</span>
          <span>Apex ERP v2.4</span>
        </div>
      </div>
    </div>
  );
};

export default GlobalSearchModal;

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  LayoutDashboard,
  User,
  CreditCard,
  BookOpen,
  ClipboardList,
  Calendar,
  CheckSquare,
  FileText,
  FileCheck2,
  BarChart2,
  DollarSign,
  GraduationCap,
  BookMarked,
  Files,
  Bell,
  ArrowRight
} from 'lucide-react';
import { Modal } from './Modal';

const studentNavLinks = [
  { title: 'Dashboard', desc: 'Overview, timetable, and academic GPA metrics', icon: LayoutDashboard, path: '/dashboard', category: 'General' },
  { title: 'My Profile', desc: 'Personal biodata, advisor & emergency contacts', icon: User, path: '/profile', category: 'General' },
  { title: 'Digital Student ID', desc: 'Dual-sided printable official student ID card', icon: CreditCard, path: '/student-id', category: 'Identity' },
  { title: 'My Courses', desc: 'Enrolled Fall 2025 classes & completed syllabi', icon: BookOpen, path: '/courses', category: 'Academics' },
  { title: 'Course Registration', desc: 'Enroll in upcoming terms & add/drop courses', icon: ClipboardList, path: '/registration', category: 'Academics' },
  { title: 'Class Schedule', desc: 'Weekly timetable, hall locations & iCal export', icon: Calendar, path: '/schedule', category: 'Academics' },
  { title: 'Attendance Audit', desc: 'Daily attendance logs & exam eligibility', icon: CheckSquare, path: '/attendance', category: 'Academics' },
  { title: 'Assignments', desc: 'Homework tasks, upload solutions & instructor feedback', icon: FileText, path: '/assignments', category: 'Assessment' },
  { title: 'Examinations', desc: 'Midterm & final exam hall allocations & marks', icon: FileCheck2, path: '/exams', category: 'Assessment' },
  { title: 'Grades & Transcript', desc: 'Semester marks, GPA, CGPA & official transcript', icon: BarChart2, path: '/grades', category: 'Assessment' },
  { title: 'Tuition & Finance', desc: 'Fee invoices, online payment & bursar receipts', icon: DollarSign, path: '/finance', category: 'Services' },
  { title: 'Graduation Clearance', desc: 'Degree audit, 4-pillar clearance & certificate', icon: GraduationCap, path: '/graduation', category: 'Services' },
  { title: 'Campus Library', desc: 'Search catalog, active borrowed books & renewals', icon: BookMarked, path: '/library', category: 'Services' },
  { title: 'Official Documents', desc: 'Transcripts, enrollment certificates & receipts', icon: Files, path: '/documents', category: 'Services' },
  { title: 'Notifications Center', desc: 'Academic alerts, reminders & deadline warnings', icon: Bell, path: '/notifications', category: 'Services' }
];

export const GlobalSearchModal = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) {
          if (onClose) onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const filteredLinks = studentNavLinks.filter((item) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      item.title.toLowerCase().includes(q) ||
      item.desc.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q)
    );
  });

  const handleSelect = (path) => {
    navigate(path);
    if (onClose) onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Student Navigation Search"
      subtitle="Quickly jump to any course, assignment, gradebook, or document (Cmd + K)"
      maxWidth="max-w-xl"
    >
      <div className="space-y-4">
        <div className="relative">
          <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type to search (e.g. Grades, Finance, Schedule, Transcript)..."
            className="w-full pl-11 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          />
        </div>

        <div className="max-h-80 overflow-y-auto space-y-1 pr-1">
          {filteredLinks.length === 0 ? (
            <p className="text-center py-6 text-sm text-slate-400">No matching student sections found.</p>
          ) : (
            filteredLinks.map((item, idx) => {
              const Icon = item.icon;
              return (
                <button
                  key={idx}
                  onClick={() => handleSelect(item.path)}
                  className="w-full flex items-center justify-between p-2.5 rounded-xl text-left hover:bg-indigo-50/80 group transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-slate-100 text-slate-600 group-hover:bg-indigo-100 group-hover:text-indigo-700 transition-colors">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800 group-hover:text-indigo-950">
                        {item.title}
                      </p>
                      <p className="text-xs text-slate-400 group-hover:text-indigo-700/80">{item.desc}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] uppercase font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-500 group-hover:bg-indigo-200/60 group-hover:text-indigo-800">
                      {item.category}
                    </span>
                    <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-all" />
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </Modal>
  );
};

export default GlobalSearchModal;

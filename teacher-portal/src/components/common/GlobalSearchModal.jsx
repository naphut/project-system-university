import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  LayoutDashboard,
  User,
  BookOpen,
  GraduationCap,
  Calendar,
  CheckSquare,
  FileText,
  ClipboardList,
  BarChart2,
  FolderArchive,
  Bell,
  Megaphone,
  ArrowRight
} from 'lucide-react';
import { Modal } from './Modal';

const searchLinks = [
  { title: 'Dashboard', desc: 'Faculty overview, timetable & KPIs', icon: LayoutDashboard, path: '/dashboard', category: 'General' },
  { title: 'My Profile', desc: 'Faculty bio, qualifications & publications', icon: User, path: '/profile', category: 'General' },
  { title: 'My Courses', desc: 'Active semester syllabi & course credits', icon: BookOpen, path: '/courses', category: 'Academic' },
  { title: 'My Classes & Sections', desc: 'Student lists, class info & room allocations', icon: GraduationCap, path: '/classes', category: 'Academic' },
  { title: 'Weekly Schedule', desc: 'Lecture timetable, labs & office hours', icon: Calendar, path: '/schedule', category: 'Academic' },
  { title: 'Take Attendance', desc: 'Mark roll call & check student attendance history', icon: CheckSquare, path: '/attendance', category: 'Classroom' },
  { title: 'Assignments Desk', desc: 'Create tasks, student submissions & grading', icon: FileText, path: '/assignments', category: 'Classroom' },
  { title: 'Examinations', desc: 'Midterm & final exam rosters and score entry', icon: ClipboardList, path: '/exams', category: 'Assessment' },
  { title: 'Gradebook & Calculations', desc: 'Component weights & registrar submission', icon: BarChart2, path: '/grades', category: 'Assessment' },
  { title: 'Learning Materials', desc: 'Lecture slides, recorded videos & datasets', icon: FolderArchive, path: '/materials', category: 'Resources' },
  { title: 'Class Announcements', desc: 'Broadcast notices to course sections', icon: Megaphone, path: '/announcements', category: 'Communication' },
  { title: 'Notifications Center', desc: 'System alerts, submissions & calendar warnings', icon: Bell, path: '/notifications', category: 'Communication' }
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

  const filteredLinks = searchLinks.filter((item) => {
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
      title="Universal Faculty Search"
      subtitle="Quickly navigate to any course, grading tool, or schedule (Cmd + K)"
      maxWidth="max-w-xl"
    >
      <div className="space-y-4">
        {/* Search input */}
        <div className="relative">
          <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command or module name (e.g. Grades, Attendance, CS-301)..."
            className="w-full pl-11 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
          />
        </div>

        {/* Results List */}
        <div className="max-h-80 overflow-y-auto space-y-1 pr-1">
          {filteredLinks.length === 0 ? (
            <p className="text-center py-6 text-sm text-slate-400">No matching sections found.</p>
          ) : (
            filteredLinks.map((item, idx) => {
              const Icon = item.icon;
              return (
                <button
                  key={idx}
                  onClick={() => handleSelect(item.path)}
                  className="w-full flex items-center justify-between p-2.5 rounded-xl text-left hover:bg-emerald-50/80 group transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-slate-100 text-slate-600 group-hover:bg-emerald-100 group-hover:text-emerald-700 transition-colors">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800 group-hover:text-emerald-900">
                        {item.title}
                      </p>
                      <p className="text-xs text-slate-400 group-hover:text-emerald-700/80">{item.desc}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] uppercase font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-500 group-hover:bg-emerald-200/60 group-hover:text-emerald-800">
                      {item.category}
                    </span>
                    <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all" />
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

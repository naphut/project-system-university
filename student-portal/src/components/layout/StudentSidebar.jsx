import React from 'react';
import { NavLink } from 'react-router-dom';
import {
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
  Bell
} from 'lucide-react';
import { useStudentPortal } from '../../context/StudentPortalContext';

export const StudentSidebar = ({ isCollapsed }) => {
  const { universityInfo, notifications, assignments } = useStudentPortal();

  const unreadNotifs = notifications.filter((n) => !n.read).length;
  const pendingAssignments = assignments.filter((a) => a.status === 'Pending').length;

  const navItems = [
    {
      group: 'PORTAL HOME',
      items: [
        { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
        { label: 'My Profile', path: '/profile', icon: User },
        { label: 'Student ID', path: '/student-id', icon: CreditCard }
      ]
    },
    {
      group: 'ACADEMICS',
      items: [
        { label: 'My Courses', path: '/courses', icon: BookOpen },
        { label: 'Course Registration', path: '/registration', icon: ClipboardList },
        { label: 'My Schedule', path: '/schedule', icon: Calendar },
        { label: 'My Attendance', path: '/attendance', icon: CheckSquare }
      ]
    },
    {
      group: 'ASSESSMENT',
      items: [
        {
          label: 'Assignments',
          path: '/assignments',
          icon: FileText,
          badge: pendingAssignments > 0 ? `${pendingAssignments} Due` : null,
          badgeColor: 'bg-amber-100 text-amber-800'
        },
        { label: 'Exams', path: '/exams', icon: FileCheck2 },
        { label: 'Grades', path: '/grades', icon: BarChart2 }
      ]
    },
    {
      group: 'STUDENT SERVICES',
      items: [
        { label: 'Finance', path: '/finance', icon: DollarSign },
        { label: 'Graduation', path: '/graduation', icon: GraduationCap },
        { label: 'Library', path: '/library', icon: BookMarked },
        { label: 'Documents', path: '/documents', icon: Files },
        {
          label: 'Notifications',
          path: '/notifications',
          icon: Bell,
          badge: unreadNotifs > 0 ? unreadNotifs : null,
          badgeColor: 'bg-rose-500 text-white'
        }
      ]
    }
  ];

  return (
    <aside
      className={`fixed lg:sticky top-0 left-0 z-40 h-screen bg-slate-900 text-slate-300 flex flex-col transition-all duration-300 ${
        isCollapsed ? 'w-20' : 'w-64'
      } border-r border-slate-800`}
    >
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-slate-800 bg-slate-950/60">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="w-10 h-10 rounded-xl bg-white p-1 flex items-center justify-center shadow-lg border border-indigo-500/30 flex-shrink-0 overflow-hidden">
            <img
              src={universityInfo?.logo || '/beltei_logo.png'}
              alt={universityInfo?.name || 'University Logo'}
              className="w-full h-full object-contain"
              onError={(e) => { e.currentTarget.style.display = 'none'; }}
            />
          </div>
          {!isCollapsed && (
            <div className="min-w-0">
              <h1 className="text-xs font-extrabold text-white tracking-wide truncate uppercase">
                {universityInfo?.name || 'BELTEI International University'}
              </h1>
              <p className="text-[10px] text-indigo-400 font-semibold uppercase tracking-wider">
                Student Portal
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {navItems.map((section, sIdx) => (
          <div key={sIdx}>
            {!isCollapsed && (
              <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-3 mb-2">
                {section.group}
              </h3>
            )}
            <ul className="space-y-1">
              {section.items.map((item, iIdx) => {
                const Icon = item.icon;
                return (
                  <li key={iIdx}>
                    <NavLink
                      to={item.path}
                      title={isCollapsed ? item.label : undefined}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                          isActive
                            ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                            : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
                        } ${isCollapsed ? 'justify-center px-2' : ''}`
                      }
                    >
                      <Icon className="w-4 h-4 flex-shrink-0" />
                      {!isCollapsed && <span className="flex-1">{item.label}</span>}
                      {!isCollapsed && item.badge && (
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${item.badgeColor}`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      {/* Footer / Status */}
      <div className="p-3 border-t border-slate-800 bg-slate-950/40">
        {!isCollapsed ? (
          <div className="flex items-center justify-between text-[11px] text-slate-400 px-2">
            <span>Student Portal v2.4</span>
            <span className="text-indigo-400 font-medium">Online</span>
          </div>
        ) : (
          <div className="flex justify-center">
            <span className="w-2 h-2 rounded-full bg-indigo-400"></span>
          </div>
        )}
      </div>
    </aside>
  );
};

export default StudentSidebar;

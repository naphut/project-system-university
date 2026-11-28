import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  User,
  BookOpen,
  Calendar,
  CheckSquare,
  BarChart2,
  DollarSign,
  Megaphone,
  Bell
} from 'lucide-react';
import { useParentPortal } from '../../context/ParentPortalContext';

export const ParentSidebar = ({ isCollapsed }) => {
  const { universityInfo, childrenList = [], notifications = [], activeChild } = useParentPortal();

  const unreadNotifs = notifications.filter((n) => n.unread || !n.read).length;
  const childCount = childrenList.length;
  const childAttRate = Number(activeChild?.attendanceRate ?? 0);
  const childBalance = Number(activeChild?.tuitionBalance ?? 0);
  const childCgpa = Number(activeChild?.cgpa ?? 0);

  const navItems = [
    {
      group: 'GUARDIAN DESK',
      items: [
        { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
        { label: 'My Children', path: '/children', icon: Users, badge: `${childCount} ${childCount === 1 ? 'Student' : 'Students'}`, badgeColor: 'bg-teal-950 text-teal-300 border border-teal-800' },
        { label: 'Student Profile', path: '/student-profile', icon: User }
      ]
    },
    {
      group: 'ACADEMIC MONITORING',
      items: [
        { label: 'Courses', path: '/courses', icon: BookOpen },
        { label: 'Schedule', path: '/schedule', icon: Calendar },
        { label: 'Attendance', path: '/attendance', icon: CheckSquare, badge: `${childAttRate}%`, badgeColor: 'bg-emerald-950 text-emerald-300 border border-emerald-800' },
        { label: 'Academic Result', path: '/academic-result', icon: BarChart2 }
      ]
    },
    {
      group: 'SERVICES & BULLETINS',
      items: [
        {
          label: 'Finance',
          path: '/finance',
          icon: DollarSign,
          badge: childBalance <= 0 ? 'Cleared' : `$${childBalance.toFixed(0)} Due`,
          badgeColor: childBalance <= 0 ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' : 'bg-rose-950 text-rose-300 border border-rose-800'
        },
        { label: 'Announcements', path: '/announcements', icon: Megaphone },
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
          <div className="w-10 h-10 rounded-xl bg-white p-1 flex items-center justify-center shadow-lg border border-teal-500/30 flex-shrink-0 overflow-hidden">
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
              <p className="text-[10px] text-teal-400 font-semibold uppercase tracking-wider">
                Parent & Guardian Portal
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Active Child Mini Card in Sidebar */}
      {!isCollapsed && activeChild && activeChild.id && (
        <div className="mx-3 my-3 p-3 bg-slate-950/60 border border-slate-800/80 rounded-2xl flex items-center gap-3">
          <img
            src={activeChild.avatar}
            alt={activeChild.name}
            className="w-9 h-9 rounded-xl object-cover ring-1 ring-teal-500/40"
          />
          <div className="min-w-0 flex-1">
            <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider block">Viewing Record</span>
            <p className="text-xs font-bold text-white truncate">{activeChild.name}</p>
            <p className="text-[10px] text-teal-400 font-mono">CGPA: {childCgpa.toFixed(2)}</p>
          </div>
        </div>
      )}

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-6">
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
                            ? 'bg-teal-600 text-white shadow-md shadow-teal-600/30'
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
            <span>Parent SIS v2.4</span>
            <span className="text-teal-400 font-medium">Online</span>
          </div>
        ) : (
          <div className="flex justify-center">
            <span className="w-2 h-2 rounded-full bg-teal-400"></span>
          </div>
        )}
      </div>
    </aside>
  );
};

export default ParentSidebar;

import React, { useState, useEffect } from 'react';
import { Outlet, useLocation, Link } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import GlobalSearchModal from '../common/GlobalSearchModal';
import { ChevronRight, Home } from 'lucide-react';
import { useLanguage, phraseMap, phraseMapLower } from '../../context/LanguageContext';

export const AdminLayout = () => {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const location = useLocation();
  const { language, t } = useLanguage();

  // Generate breadcrumb items
  const pathSegments = location.pathname.split('/').filter(Boolean);

  const getBreadcrumbLabel = (seg) => {
    const labels = {
      dashboard: t('Dashboard'),
      university: t('University Management'),
      academic: t('Academic Management'),
      students: t('Student Management'),
      teachers: t('Teacher Management'),
      admission: t('Admissions Pipeline'),
      enrollment: t('Course Enrollment'),
      schedule: t('Class Schedules'),
      attendance: t('Attendance'),
      examination: t('Examinations'),
      grades: t('Grade Management'),
      finance: t('Finance Management'),
      library: t('Library Management'),
      hr: t('HR Management'),
      graduation: t('Graduation Clearance'),
      communication: t('Communication'),
      documents: t('Document Center'),
      reports: t('Analytical Reports'),
      users: t('Users & Permissions'),
      settings: t('System Settings'),
      profile: t('Admin Profile')
    };
    return labels[seg] || t(seg.charAt(0).toUpperCase() + seg.slice(1));
  };

  // Universal Layout Translator Effect:
  // Automatically translates static titles, descriptions, and buttons inside <main>
  useEffect(() => {
    const mainEl = document.querySelector('main');
    if (!mainEl) return;

    const translateTree = (node) => {
      if (!node) return;
      if (node.nodeType === Node.TEXT_NODE) {
        const raw = node.textContent;
        const text = raw.trim();
        if (!text) return;

        if (language === 'km') {
          if (phraseMap[text]) {
            if (!node.__origText) node.__origText = raw;
            node.textContent = raw.replace(text, phraseMap[text]);
          } else {
            const lower = text.toLowerCase();
            if (phraseMapLower[lower]) {
              if (!node.__origText) node.__origText = raw;
              node.textContent = raw.replace(text, phraseMapLower[lower]);
            }
          }
        } else if (node.__origText) {
          node.textContent = node.__origText;
        }
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        if (
          node.tagName === 'SCRIPT' ||
          node.tagName === 'STYLE' ||
          node.tagName === 'INPUT' ||
          node.tagName === 'TEXTAREA' ||
          node.classList?.contains('recharts-surface')
        ) {
          return;
        }
        node.childNodes.forEach(translateTree);
      }
    };

    translateTree(mainEl);

    // Watch for dynamically rendered elements (modals, sub-tabs, tables)
    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        for (const addedNode of mutation.addedNodes) {
          translateTree(addedNode);
        }
      }
    });

    observer.observe(mainEl, { childList: true, subtree: true });

    return () => observer.disconnect();
  }, [location.pathname, language]);

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Collapsible Multi-Module Sidebar */}
      <Sidebar isMobileOpen={isMobileOpen} setIsMobileOpen={setIsMobileOpen} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:pl-72 min-w-0">
        {/* Sticky Top Navbar */}
        <Navbar
          onOpenSidebar={() => setIsMobileOpen(true)}
          onOpenSearch={() => setIsSearchOpen(true)}
        />

        {/* Breadcrumb strip */}
        <div className="bg-white/60 border-b border-slate-200/60 px-4 sm:px-6 py-2.5 flex items-center gap-2 text-xs text-slate-500">
          <Link to="/dashboard" className="flex items-center gap-1 hover:text-blue-600 transition-colors">
            <Home className="w-3.5 h-3.5" />
            <span>{t('Admin')}</span>
          </Link>
          {pathSegments.map((seg, idx) => (
            <React.Fragment key={idx}>
              <ChevronRight className="w-3 h-3 text-slate-400" />
              <span className={`font-medium ${idx === pathSegments.length - 1 ? 'text-slate-800 font-semibold' : 'hover:text-blue-600'}`}>
                {getBreadcrumbLabel(seg)}
              </span>
            </React.Fragment>
          ))}
        </div>

        {/* Nested Page Outlet */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          <Outlet />
        </main>
      </div>

      {/* Quick Global Command Palette / Search */}
      <GlobalSearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </div>
  );
};

export default AdminLayout;

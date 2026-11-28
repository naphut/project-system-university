import React from 'react';
import { useLanguage } from '../../context/LanguageContext';

const statusColorMap = {
  // Green / Success
  active: 'bg-emerald-50 text-emerald-700 border-emerald-200 ring-emerald-600/20',
  approved: 'bg-emerald-50 text-emerald-700 border-emerald-200 ring-emerald-600/20',
  paid: 'bg-emerald-50 text-emerald-700 border-emerald-200 ring-emerald-600/20',
  present: 'bg-emerald-50 text-emerald-700 border-emerald-200 ring-emerald-600/20',
  completed: 'bg-emerald-50 text-emerald-700 border-emerald-200 ring-emerald-600/20',
  available: 'bg-emerald-50 text-emerald-700 border-emerald-200 ring-emerald-600/20',
  enrolled: 'bg-emerald-50 text-emerald-700 border-emerald-200 ring-emerald-600/20',
  good_standing: 'bg-emerald-50 text-emerald-700 border-emerald-200 ring-emerald-600/20',
  cleared: 'bg-emerald-50 text-emerald-700 border-emerald-200 ring-emerald-600/20',
  disbursed: 'bg-emerald-50 text-emerald-700 border-emerald-200 ring-emerald-600/20',

  // Amber / Warning / Pending
  pending: 'bg-amber-50 text-amber-700 border-amber-200 ring-amber-600/20',
  under_review: 'bg-amber-50 text-amber-700 border-amber-200 ring-amber-600/20',
  pending_approval: 'bg-amber-50 text-amber-700 border-amber-200 ring-amber-600/20',
  pending_dues: 'bg-amber-50 text-amber-700 border-amber-200 ring-amber-600/20',
  late: 'bg-amber-50 text-amber-700 border-amber-200 ring-amber-600/20',
  partial: 'bg-amber-50 text-amber-700 border-amber-200 ring-amber-600/20',
  in_use: 'bg-amber-50 text-amber-700 border-amber-200 ring-amber-600/20',
  low_stock: 'bg-amber-50 text-amber-700 border-amber-200 ring-amber-600/20',
  planning: 'bg-amber-50 text-amber-700 border-amber-200 ring-amber-600/20',

  // Red / Danger
  rejected: 'bg-rose-50 text-rose-700 border-rose-200 ring-rose-600/20',
  absent: 'bg-rose-50 text-rose-700 border-rose-200 ring-rose-600/20',
  overdue: 'bg-rose-50 text-rose-700 border-rose-200 ring-rose-600/20',
  probation: 'bg-rose-50 text-rose-700 border-rose-200 ring-rose-600/20',
  suspended: 'bg-rose-50 text-rose-700 border-rose-200 ring-rose-600/20',
  failed: 'bg-rose-50 text-rose-700 border-rose-200 ring-rose-600/20',
  withdrawn: 'bg-rose-50 text-rose-700 border-rose-200 ring-rose-600/20',
  maintenance: 'bg-rose-50 text-rose-700 border-rose-200 ring-rose-600/20',

  // Blue / Info
  scheduled: 'bg-blue-50 text-blue-700 border-blue-200 ring-blue-600/20',
  in_progress: 'bg-blue-50 text-blue-700 border-blue-200 ring-blue-600/20',
  upcoming: 'bg-sky-50 text-sky-700 border-sky-200 ring-sky-600/20',
  borrowed: 'bg-sky-50 text-sky-700 border-sky-200 ring-sky-600/20',
  excused: 'bg-indigo-50 text-indigo-700 border-indigo-200 ring-indigo-600/20',
  interview_scheduled: 'bg-blue-50 text-blue-700 border-blue-200 ring-blue-600/20',
  exam_scheduled: 'bg-indigo-50 text-indigo-700 border-indigo-200 ring-indigo-600/20',

  // Purple / Specialized
  graduated: 'bg-purple-50 text-purple-700 border-purple-200 ring-purple-600/20',
  returned: 'bg-purple-50 text-purple-700 border-purple-200 ring-purple-600/20',
  archived: 'bg-slate-100 text-slate-700 border-slate-200 ring-slate-600/20'
};

export const Badge = ({ children, status, color, size = 'md', className = '' }) => {
  const { t } = useLanguage();
  const rawKey = status || (typeof children === 'string' ? children : '');
  const normKey = rawKey ? String(rawKey).toLowerCase().replace(/[\s-]/g, '_') : '';
  const colorClass = color || statusColorMap[normKey] || 'bg-slate-100 text-slate-700 border-slate-200 ring-slate-600/10';

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-[11px] font-medium',
    md: 'px-2.5 py-1 text-xs font-semibold',
    lg: 'px-3 py-1.5 text-sm font-semibold'
  };

  const rawDisplay = children || status;
  const textContent = typeof rawDisplay === 'string' ? t(rawDisplay) : rawDisplay;

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border shadow-xs ring-1 ring-inset ${colorClass} ${sizeClasses[size]} ${className}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70"></span>
      {textContent}
    </span>
  );
};

export default Badge;

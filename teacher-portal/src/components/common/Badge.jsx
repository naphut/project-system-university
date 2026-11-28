import React from 'react';

const colorMap = {
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200 ring-emerald-600/10',
  teal: 'bg-teal-50 text-teal-700 border-teal-200 ring-teal-600/10',
  blue: 'bg-blue-50 text-blue-700 border-blue-200 ring-blue-600/10',
  indigo: 'bg-indigo-50 text-indigo-700 border-indigo-200 ring-indigo-600/10',
  amber: 'bg-amber-50 text-amber-700 border-amber-200 ring-amber-600/10',
  purple: 'bg-purple-50 text-purple-700 border-purple-200 ring-purple-600/10',
  rose: 'bg-rose-50 text-rose-700 border-rose-200 ring-rose-600/10',
  red: 'bg-red-50 text-red-700 border-red-200 ring-red-600/10',
  slate: 'bg-slate-100 text-slate-700 border-slate-200 ring-slate-600/10',
  gray: 'bg-gray-100 text-gray-700 border-gray-200 ring-gray-600/10'
};

const statusAutoMap = {
  active: 'emerald',
  published: 'emerald',
  graded: 'emerald',
  completed: 'emerald',
  present: 'emerald',
  good: 'emerald',
  'deans list': 'purple',
  'dean\'s list': 'purple',
  submitted: 'blue',
  scheduled: 'blue',
  lecture: 'blue',
  draft: 'slate',
  upcoming: 'amber',
  late: 'amber',
  important: 'amber',
  unexcused: 'red',
  absent: 'red',
  urgent: 'rose',
  'attendance warning (<80%)': 'rose',
  warning: 'rose',
  normal: 'slate',
  excused: 'purple',
  'office hours': 'purple',
  'lab session': 'teal',
  'department meeting': 'amber'
};

export const Badge = ({ children, color, status, className = '' }) => {
  let resolvedColor = color;
  if (!resolvedColor && (status || typeof children === 'string')) {
    const key = (status || children).toString().toLowerCase().trim();
    resolvedColor = statusAutoMap[key] || 'slate';
  }
  const colorClass = colorMap[resolvedColor] || colorMap.slate;

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ring-1 ring-inset ${colorClass} ${className}`}
    >
      <span className="w-1.5 h-1.5 mr-1.5 rounded-full bg-current opacity-70"></span>
      {children}
    </span>
  );
};

export default Badge;

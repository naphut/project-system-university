import React from 'react';

export const Badge = ({ children, variant = 'default', className = '' }) => {
  const variantStyles = {
    default: 'bg-slate-800 text-slate-300 border-slate-700',
    teal: 'bg-teal-950/60 text-teal-300 border-teal-800/80',
    cyan: 'bg-cyan-950/60 text-cyan-300 border-cyan-800/80',
    emerald: 'bg-emerald-950/60 text-emerald-300 border-emerald-800/80',
    success: 'bg-emerald-950/60 text-emerald-300 border-emerald-800/80',
    amber: 'bg-amber-950/60 text-amber-300 border-amber-800/80',
    warning: 'bg-amber-950/60 text-amber-300 border-amber-800/80',
    rose: 'bg-rose-950/60 text-rose-300 border-rose-800/80',
    danger: 'bg-rose-950/60 text-rose-300 border-rose-800/80',
    indigo: 'bg-indigo-950/60 text-indigo-300 border-indigo-800/80',
    purple: 'bg-purple-950/60 text-purple-300 border-purple-800/80'
  };

  const style = variantStyles[variant] || variantStyles.default;

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${style} ${className}`}
    >
      {children}
    </span>
  );
};

export default Badge;

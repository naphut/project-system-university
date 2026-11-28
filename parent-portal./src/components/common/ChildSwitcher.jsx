import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check, GraduationCap } from 'lucide-react';
import { useParentPortal } from '../../context/ParentPortalContext';

export const ChildSwitcher = ({ variant = 'default' }) => {
  const { childrenList, activeChild, switchActiveChild } = useParentPortal();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-3 px-3 py-1.5 rounded-2xl border transition-all ${
          variant === 'navbar'
            ? 'bg-slate-800/90 border-slate-700 hover:border-teal-500/50'
            : 'bg-teal-950/40 border-teal-800/60 hover:bg-teal-950/60'
        }`}
      >
        <div className="relative">
          <img
            src={activeChild.avatar}
            alt={activeChild.name}
            className="w-8 h-8 rounded-xl object-cover ring-2 ring-teal-500/50"
          />
          <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-500 border-2 border-slate-900 rounded-full" />
        </div>

        <div className="text-left">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-white tracking-tight">{activeChild.name}</span>
            <span className="text-[10px] text-teal-400 font-semibold px-1.5 py-0.2 bg-teal-950 rounded border border-teal-800/80 whitespace-nowrap">
              {(activeChild.yearLevel || '').split('(')[0].trim() || 'Student'}
            </span>
          </div>
          <p className="text-[10px] text-slate-400 font-mono">ID: {activeChild.studentId}</p>
        </div>

        <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown menu */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-72 bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl z-50 overflow-hidden backdrop-blur-xl animate-fadeIn">
          <div className="p-3 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Select Child Dossier</span>
            <span className="text-[10px] bg-teal-950 text-teal-300 px-2 py-0.5 rounded-full border border-teal-800">
              {childrenList.length} Enrolled
            </span>
          </div>

          <div className="p-2 space-y-1">
            {childrenList.map((child) => {
              const isSelected = child.id === activeChild.id;
              return (
                <button
                  key={child.id}
                  onClick={() => {
                    switchActiveChild(child.id);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left transition-all ${
                    isSelected
                      ? 'bg-teal-900/40 border border-teal-700/60 text-white'
                      : 'hover:bg-slate-800/70 text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={child.avatar}
                      alt={child.name}
                      className="w-9 h-9 rounded-xl object-cover"
                    />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-white">{child.name}</span>
                        {isSelected && <Check className="w-3.5 h-3.5 text-teal-400" />}
                      </div>
                      <p className="text-[10px] text-slate-400">{child.program.split('(')[0]}</p>
                      <p className="text-[10px] text-teal-400 font-mono">CGPA: {child.cgpa.toFixed(2)}</p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 font-mono block">{child.studentId}</span>
                    <span className="text-[9px] text-emerald-400 bg-emerald-950/80 px-1.5 py-0.5 rounded border border-emerald-800/60 block mt-1">
                      {child.attendanceRate}% Attn
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="p-2.5 bg-slate-950/60 border-t border-slate-800 text-center">
            <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
              <GraduationCap className="w-3.5 h-3.5 text-teal-400" />
              <span>Institutional Guardian Authority Active</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChildSwitcher;

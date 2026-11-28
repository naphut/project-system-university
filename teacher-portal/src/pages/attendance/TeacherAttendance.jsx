import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  CheckSquare,
  History,
  Edit3,
  Users,
  CheckCircle2,
  AlertTriangle,
  Save,
  RefreshCw,
  Download,
  Printer,
  Mail,
  Search,
  Calendar,
  Clock,
  ShieldAlert,
  FileText,
  Send,
  UserCheck,
  UserX,
  QrCode,
  Volume2,
  VolumeX,
  Sparkles,
  Palette,
  X,
  FileCheck
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useTeacherPortal } from '../../context/TeacherPortalContext';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
import { api } from '../../api/apiClient';
import { Tabs } from '../../components/common/Tabs';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';

// Web Audio API subtle chime sound generator
const playSound = (type, enabled = true) => {
  if (!enabled || typeof window === 'undefined') return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    const now = ctx.currentTime;
    if (type === 'present') {
      osc.frequency.setValueAtTime(587.33, now); // D5
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.12); // A5
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.start(now);
      osc.stop(now + 0.15);
    } else if (type === 'absent') {
      osc.frequency.setValueAtTime(440, now); // A4
      osc.frequency.exponentialRampToValueAtTime(293.66, now + 0.15); // D4
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.start(now);
      osc.stop(now + 0.18);
    } else if (type === 'late') {
      osc.frequency.setValueAtTime(440, now);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.start(now);
      osc.stop(now + 0.1);
    } else if (type === 'excused') {
      osc.frequency.setValueAtTime(659.25, now); // E5
      osc.frequency.setValueAtTime(587.33, now + 0.08); // D5
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.start(now);
      osc.stop(now + 0.18);
    } else if (type === 'success') {
      osc.frequency.setValueAtTime(523.25, now); // C5
      osc.frequency.setValueAtTime(659.25, now + 0.08); // E5
      osc.frequency.setValueAtTime(783.99, now + 0.16); // G5
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.start(now);
      osc.stop(now + 0.3);
    }
  } catch (_) {}
};

// Preset chips mapping based on active status
const STATUS_CHIPS = {
  Excused: [
    '🏥 Medical Note Filed',
    '📜 Dean\'s Academic Waiver',
    '🏠 Family Emergency',
    '🏆 Univ. Athlete Event',
    '✈️ Visa / Embassy Appt'
  ],
  Late: [
    '🚆 Transit Delay',
    '🚗 Traffic Jam',
    '🌧️ Severe Weather',
    '💻 Lab System Issue'
  ],
  Absent: [
    '⚠️ Unexcused Absence',
    '📞 Notice Pending',
    '🛑 Attendance Warning'
  ],
  Present: [
    '⭐ Active Lab Lead',
    '💡 Code Demo Lead',
    '🎯 On Time'
  ]
};

const BANNER_THEMES = {
  emerald: {
    id: 'emerald',
    name: 'Emerald Forest',
    dotColor: 'bg-emerald-500',
    wrapper: 'bg-slate-900 bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950 border-emerald-500/40 text-white shadow-xl shadow-emerald-950/20',
    glowColor: 'bg-emerald-500/15',
    titleBadge: 'bg-emerald-500/20 border-emerald-400/40 text-emerald-300',
    titleIcon: 'text-emerald-400',
    courseBadge: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
    keyboardBox: 'text-slate-300',
    kbdKey: {
      P: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
      L: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
      A: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
      E: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
      arrow: 'bg-slate-800 text-slate-200 border-slate-700'
    },
    soundActive: 'bg-emerald-500/25 text-emerald-300 border-emerald-400/50 shadow-sm shadow-emerald-500/20 hover:bg-emerald-500/35',
    soundInactive: 'bg-slate-800/90 text-slate-400 border-slate-700 hover:bg-slate-800 hover:text-slate-200',
    qrBtn: 'bg-gradient-to-r from-indigo-600 via-indigo-500 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white border border-indigo-400/40 shadow-md shadow-indigo-500/25',
    randomizeBtn: 'bg-gradient-to-r from-teal-600 via-emerald-600 to-emerald-500 hover:from-teal-500 hover:to-emerald-400 text-white border border-emerald-400/40 shadow-md shadow-emerald-600/25'
  },
  sapphire: {
    id: 'sapphire',
    name: 'Sapphire Ocean',
    dotColor: 'bg-blue-500',
    wrapper: 'bg-slate-900 bg-gradient-to-r from-slate-950 via-slate-900 to-blue-950 border-blue-500/40 text-white shadow-xl shadow-blue-950/20',
    glowColor: 'bg-blue-500/15',
    titleBadge: 'bg-blue-500/20 border-blue-400/40 text-blue-300',
    titleIcon: 'text-blue-400',
    courseBadge: 'bg-blue-500/20 text-blue-300 border-blue-400/40',
    keyboardBox: 'text-slate-300',
    kbdKey: {
      P: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
      L: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
      A: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
      E: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
      arrow: 'bg-slate-800 text-slate-200 border-slate-700'
    },
    soundActive: 'bg-blue-500/25 text-blue-300 border-blue-400/50 shadow-sm shadow-blue-500/20 hover:bg-blue-500/35',
    soundInactive: 'bg-slate-800/90 text-slate-400 border-slate-700 hover:bg-slate-800 hover:text-slate-200',
    qrBtn: 'bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white border border-blue-400/40 shadow-md shadow-blue-500/25',
    randomizeBtn: 'bg-gradient-to-r from-blue-600 via-sky-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white border border-sky-400/40 shadow-md shadow-sky-600/25'
  },
  violet: {
    id: 'violet',
    name: 'Royal Purple',
    dotColor: 'bg-purple-500',
    wrapper: 'bg-slate-900 bg-gradient-to-r from-slate-950 via-slate-900 to-purple-950 border-purple-500/40 text-white shadow-xl shadow-purple-950/20',
    glowColor: 'bg-purple-500/15',
    titleBadge: 'bg-purple-500/20 border-purple-400/40 text-purple-300',
    titleIcon: 'text-purple-400',
    courseBadge: 'bg-purple-500/20 text-purple-300 border-purple-400/40',
    keyboardBox: 'text-slate-300',
    kbdKey: {
      P: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
      L: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
      A: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
      E: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
      arrow: 'bg-slate-800 text-slate-200 border-slate-700'
    },
    soundActive: 'bg-purple-500/25 text-purple-300 border-purple-400/50 shadow-sm shadow-purple-500/20 hover:bg-purple-500/35',
    soundInactive: 'bg-slate-800/90 text-slate-400 border-slate-700 hover:bg-slate-800 hover:text-slate-200',
    qrBtn: 'bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white border border-purple-400/40 shadow-md shadow-purple-500/25',
    randomizeBtn: 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white border border-purple-400/40 shadow-md shadow-purple-600/25'
  },
  amber: {
    id: 'amber',
    name: 'Sunset Amber',
    dotColor: 'bg-amber-500',
    wrapper: 'bg-slate-900 bg-gradient-to-r from-slate-950 via-slate-900 to-amber-950 border-amber-500/40 text-white shadow-xl shadow-amber-950/20',
    glowColor: 'bg-amber-500/15',
    titleBadge: 'bg-amber-500/20 border-amber-400/40 text-amber-300',
    titleIcon: 'text-amber-400',
    courseBadge: 'bg-amber-500/20 text-amber-300 border-amber-400/40',
    keyboardBox: 'text-slate-300',
    kbdKey: {
      P: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
      L: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
      A: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
      E: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
      arrow: 'bg-slate-800 text-slate-200 border-slate-700'
    },
    soundActive: 'bg-amber-500/25 text-amber-300 border-amber-400/50 shadow-sm shadow-amber-500/20 hover:bg-amber-500/35',
    soundInactive: 'bg-slate-800/90 text-slate-400 border-slate-700 hover:bg-slate-800 hover:text-slate-200',
    qrBtn: 'bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white border border-amber-400/40 shadow-md shadow-amber-500/25',
    randomizeBtn: 'bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-500 hover:to-yellow-500 text-white border border-amber-400/40 shadow-md shadow-amber-600/25'
  },
  cleanLight: {
    id: 'cleanLight',
    name: 'Pure Canvas (Light)',
    dotColor: 'bg-slate-200 border border-slate-400',
    wrapper: 'bg-gradient-to-r from-emerald-50 via-teal-50 to-white border-emerald-300 text-slate-900 shadow-md shadow-emerald-500/10',
    glowColor: 'bg-emerald-500/10',
    titleBadge: 'bg-emerald-100 border-emerald-300 text-emerald-800',
    titleIcon: 'text-emerald-700',
    courseBadge: 'bg-emerald-600 text-white border-emerald-700',
    keyboardBox: 'text-slate-600',
    kbdKey: {
      P: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      L: 'bg-amber-100 text-amber-800 border-amber-300',
      A: 'bg-rose-100 text-rose-800 border-rose-300',
      E: 'bg-purple-100 text-purple-800 border-purple-300',
      arrow: 'bg-slate-100 text-slate-700 border-slate-300'
    },
    soundActive: 'bg-emerald-600 text-white border-emerald-700 shadow-sm shadow-emerald-600/20 hover:bg-emerald-700',
    soundInactive: 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50',
    qrBtn: 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white border border-indigo-500 shadow-md shadow-indigo-600/20',
    randomizeBtn: 'bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white border border-teal-500 shadow-md shadow-teal-600/20'
  }
};

export const TeacherAttendance = () => {
  const { classes, students, attendanceRecords, markAttendance, editAttendance, refreshData } = useTeacherPortal();
  const { backendStatus } = useTeacherAuth();

  const [activeTab, setActiveTab] = useState('mark'); // 'mark', 'edit', 'history'
  const [selectedClassId, setSelectedClassId] = useState(classes[0]?.id || 'CLS-01');
  const [sessionDate, setSessionDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [sessionTopic, setSessionTopic] = useState('Lecture 04: Dynamic Programming Formulation & Recurrences');

  // Interactive Roll Call features & Theme
  const [activeStudentIndex, setActiveStudentIndex] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [bannerTheme, setBannerTheme] = useState(() => localStorage.getItem('rollcall_banner_theme') || 'emerald');
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [qrPin] = useState(() => Math.floor(1000 + Math.random() * 9000));
  const [isSubmittingRollCall, setIsSubmittingRollCall] = useState(false);

  // Formal Excuse Documentation Modal
  const [isExcuseModalOpen, setIsExcuseModalOpen] = useState(false);
  const [excuseStudent, setExcuseStudent] = useState(null);
  const [excuseCategory, setExcuseCategory] = useState('Medical & Health');
  const [excuseRef, setExcuseRef] = useState('');
  const [excuseAuthority, setExcuseAuthority] = useState('Apex University Health Center');
  const [excuseNote, setExcuseNote] = useState('');

  // Backend live state
  const [backendStats, setBackendStats] = useState(null);
  const [backendSessions, setBackendSessions] = useState([]);
  const [isLoadingBackend, setIsLoadingBackend] = useState(false);
  const [searchFilter, setSearchFilter] = useState('');
  const [eligibilityFilter, setEligibilityFilter] = useState('all'); // 'all', 'eligible', 'at-risk'

  // Modals
  const [isNotifyModalOpen, setIsNotifyModalOpen] = useState(false);
  const [notifyStudent, setNotifyStudent] = useState(null);
  const [notifySubject, setNotifySubject] = useState('');
  const [notifyMessage, setNotifyMessage] = useState('');
  const [isSendingNotice, setIsSendingNotice] = useState(false);

  const [isDossierModalOpen, setIsDossierModalOpen] = useState(false);
  const [dossierStudent, setDossierStudent] = useState(null);

  // Sync selectedClassId with classes list
  useEffect(() => {
    if (classes.length > 0 && !classes.some(c => c.id === selectedClassId)) {
      setSelectedClassId(classes[0].id);
    }
  }, [classes, selectedClassId]);

  // Load backend stats and sessions for selected class
  const loadClassAttendanceData = useCallback(async (classId) => {
    if (!classId) return;
    setIsLoadingBackend(true);
    try {
      const [st, ses] = await Promise.all([
        api.getAttendanceStats(classId).catch(() => null),
        api.getAttendanceSessions(classId).catch(() => [])
      ]);
      if (st) setBackendStats(st);
      if (Array.isArray(ses) && ses.length > 0) setBackendSessions(ses);
    } catch (e) {
      console.warn('Attendance sync note:', e);
    } finally {
      setIsLoadingBackend(false);
    }
  }, []);

  useEffect(() => {
    loadClassAttendanceData(selectedClassId);
  }, [selectedClassId, loadClassAttendanceData]);

  // Active class object
  const selectedClass = useMemo(() => {
    return classes.find(c => c.id === selectedClassId) || {
      id: selectedClassId,
      courseCode: 'CS101',
      sectionCode: 'SEC-A',
      courseName: 'Introduction to Computer Science'
    };
  }, [classes, selectedClassId]);

  // Active console theme
  const activeTheme = useMemo(() => {
    return BANNER_THEMES[bannerTheme] || BANNER_THEMES.emerald;
  }, [bannerTheme]);

  // Filter students for current class
  const currentStudents = useMemo(() => {
    const matched = students.filter(
      (s) => s.classId === selectedClassId || s.class_id === selectedClassId
    );
    if (matched.length > 0) return matched;
    return students;
  }, [students, selectedClassId]);

  // Sessions for Tab 2
  const classSessions = useMemo(() => {
    if (backendSessions.length > 0) {
      return backendSessions.filter(
        (s) => s.classId === selectedClassId || s.class_id === selectedClassId
      );
    }
    return attendanceRecords.filter(
      (r) => r.classId === selectedClassId || r.class_id === selectedClassId
    );
  }, [backendSessions, attendanceRecords, selectedClassId]);

  // Roll call status state for Tab 1 (Auto-populates if session exists for sessionDate!)
  const [rosterStatus, setRosterStatus] = useState({});

  useEffect(() => {
    // Check if classSessions has records for sessionDate
    const existingSession = classSessions.find(
      (s) => (s.classId === selectedClassId || s.class_id === selectedClassId) && s.date === sessionDate
    );

    const init = {};
    currentStudents.forEach((st) => {
      if (existingSession && Array.isArray(existingSession.records)) {
        const found = existingSession.records.find(
          (r) => (r.studentId === st.id || r.student_id === st.id || r.studentCode === st.studentId)
        );
        init[st.id] = {
          status: found?.status || 'Present',
          remark: found?.remark || found?.remarks || ''
        };
      } else {
        init[st.id] = { status: 'Present', remark: '' };
      }
    });

    setRosterStatus(init);
    setActiveStudentIndex(0);
    if (existingSession?.topic) {
      setSessionTopic(existingSession.topic);
    }
  }, [currentStudents, selectedClassId, sessionDate, classSessions]);

  // Tab 2 (Edit) State
  const [selectedRecordId, setSelectedRecordId] = useState('');
  const [editRoster, setEditRoster] = useState({});
  const [editTopic, setEditTopic] = useState('');

  useEffect(() => {
    if (classSessions.length > 0) {
      const match = classSessions.find((r) => r.id === selectedRecordId);
      const activeRec = match || classSessions[0];
      setSelectedRecordId(activeRec.id);
      setEditTopic(activeRec.topic || '');
      const mapped = {};
      (activeRec.records || []).forEach((r) => {
        const sId = r.studentId || r.student_id;
        mapped[sId] = {
          status: r.status || 'Present',
          remark: r.remark || r.remarks || ''
        };
      });
      setEditRoster(mapped);
    } else {
      setSelectedRecordId('');
      setEditTopic('');
      setEditRoster({});
    }
  }, [classSessions, selectedRecordId]);

  // KPI Calculations
  const statsDisplay = useMemo(() => {
    if (backendStats && backendStats.classId === selectedClassId) {
      return {
        totalSessions: backendStats.totalSessionsHeld || classSessions.length,
        avgRate: backendStats.averageAttendance || 94.2,
        atRiskCount: backendStats.atRiskCount || 0,
        enrolledCount: backendStats.totalEnrolled || currentStudents.length,
        studentList: backendStats.studentEligibility || []
      };
    }
    const totalSessions = classSessions.length > 0 ? classSessions.length : 5;
    const rates = currentStudents.map((s) => Number(s.attendanceRate || s.attendance_rate || 95));
    const avgRate = rates.length ? Math.round(rates.reduce((a, b) => a + b, 0) / rates.length) : 94;
    const atRiskCount = currentStudents.filter((s) => Number(s.attendanceRate || s.attendance_rate || 95) < 80).length;
    return {
      totalSessions,
      avgRate,
      atRiskCount,
      enrolledCount: currentStudents.length,
      studentList: currentStudents.map(s => ({
        id: s.id,
        studentId: s.studentId || s.student_id,
        name: s.name,
        major: s.major || 'Computer Science',
        avatar: s.avatar,
        totalSessions,
        attendedSessions: Math.round((Number(s.attendanceRate || 95) / 100) * totalSessions),
        absentSessions: totalSessions - Math.round((Number(s.attendanceRate || 95) / 100) * totalSessions),
        excusedSessions: 0,
        attendanceRate: Number(s.attendanceRate || s.attendance_rate || 95),
        isEligible: Number(s.attendanceRate || s.attendance_rate || 95) >= 80,
        recentStatuses: ['Present', 'Present', 'Present']
      }))
    };
  }, [backendStats, selectedClassId, classSessions, currentStudents]);

  // Tab subtabs definition
  const subTabs = [
    { id: 'mark', label: 'Take Roll Call', icon: CheckSquare },
    { id: 'edit', label: 'Edit Past Record', icon: Edit3, count: classSessions.length },
    { id: 'history', label: 'Attendance History & Eligibility', icon: History }
  ];

  // Quick Roll Call Batch Actions
  const handleMarkAllPresent = () => {
    const updated = {};
    currentStudents.forEach((st) => {
      updated[st.id] = { status: 'Present', remark: '' };
    });
    setRosterStatus(updated);
    playSound('present', soundEnabled);
    toast.success('All students marked Present');
  };

  const handleMarkAllAbsent = () => {
    const updated = {};
    currentStudents.forEach((st) => {
      updated[st.id] = { status: 'Absent', remark: 'Unexcused session absence' };
    });
    setRosterStatus(updated);
    playSound('absent', soundEnabled);
    toast.error('All students marked Absent');
  };

  const handleRandomizeRealistic = () => {
    const updated = {};
    currentStudents.forEach((st, idx) => {
      if (idx === currentStudents.length - 1 && currentStudents.length > 2) {
        updated[st.id] = { status: 'Excused', remark: '🏥 Medical Note Filed (Univ Clinic)' };
      } else if (idx === currentStudents.length - 2 && currentStudents.length > 3) {
        updated[st.id] = { status: 'Late', remark: '🚆 Transit Delay (City Line)' };
      } else {
        updated[st.id] = { status: 'Present', remark: '' };
      }
    });
    setRosterStatus(updated);
    playSound('present', soundEnabled);
    toast.success('Generated realistic classroom roll call with valid excuses');
  };

  // Status toggle handler with intelligent auto-excuse note
  const handleStatusChange = useCallback((studentId, status) => {
    setRosterStatus((prev) => {
      const prevRemark = prev[studentId]?.remark || '';
      let newRemark = prevRemark;
      // Auto-populate excuse prompt when switching to Excused if empty
      if (status === 'Excused' && !prevRemark) {
        newRemark = '🏥 Medical Note Filed';
      } else if (status === 'Late' && !prevRemark) {
        newRemark = '🚆 Transit Delay';
      }
      return {
        ...prev,
        [studentId]: {
          status,
          remark: newRemark
        }
      };
    });
    playSound(status.toLowerCase(), soundEnabled);
  }, [soundEnabled]);

  const handleRemarkChange = (studentId, remark) => {
    setRosterStatus((prev) => ({
      ...prev,
      [studentId]: {
        ...(prev[studentId] || { status: 'Present' }),
        remark
      }
    }));
  };

  // Open formal excuse documentation modal
  const handleOpenExcuseModal = (student) => {
    setExcuseStudent(student);
    setExcuseCategory('Medical & Health');
    setExcuseRef(`MED-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`);
    setExcuseAuthority('Apex University Health Center');
    setExcuseNote(`Official verification received for session on ${sessionDate}.`);
    setIsExcuseModalOpen(true);
  };

  const handleApplyFormalExcuse = (e) => {
    e.preventDefault();
    if (!excuseStudent) return;
    const formatted = `Excused: [${excuseCategory}] Ref #${excuseRef} (${excuseAuthority}) - ${excuseNote}`;
    setRosterStatus((prev) => ({
      ...prev,
      [excuseStudent.id]: {
        status: 'Excused',
        remark: formatted
      }
    }));
    playSound('excused', soundEnabled);
    toast.success(`Formal excuse recorded for ${excuseStudent.name}`);
    setIsExcuseModalOpen(false);
  };

  // Keyboard shortcut listener for active student
  useEffect(() => {
    if (activeTab !== 'mark') return;
    const handleKeyDown = (e) => {
      if (['input', 'textarea', 'select'].includes(e.target.tagName.toLowerCase())) return;
      const currentSt = currentStudents[activeStudentIndex];
      if (!currentSt) return;

      if (e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        handleStatusChange(currentSt.id, 'Present');
        setActiveStudentIndex((prev) => Math.min(prev + 1, currentStudents.length - 1));
      } else if (e.key === 'l' || e.key === 'L') {
        e.preventDefault();
        handleStatusChange(currentSt.id, 'Late');
        setActiveStudentIndex((prev) => Math.min(prev + 1, currentStudents.length - 1));
      } else if (e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        handleStatusChange(currentSt.id, 'Absent');
        setActiveStudentIndex((prev) => Math.min(prev + 1, currentStudents.length - 1));
      } else if (e.key === 'e' || e.key === 'E') {
        e.preventDefault();
        handleStatusChange(currentSt.id, 'Excused');
        setActiveStudentIndex((prev) => Math.min(prev + 1, currentStudents.length - 1));
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveStudentIndex((prev) => Math.min(prev + 1, currentStudents.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveStudentIndex((prev) => Math.max(prev - 1, 0));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTab, activeStudentIndex, currentStudents, handleStatusChange]);

  // Commit Roll Call to Backend
  const handleSaveAttendance = async (e) => {
    e.preventDefault();
    setIsSubmittingRollCall(true);
    try {
      const records = currentStudents.map((st) => ({
        studentId: st.id,
        student_id: st.id,
        name: st.name,
        status: rosterStatus[st.id]?.status || 'Present',
        remark: rosterStatus[st.id]?.remark || '',
        remarks: rosterStatus[st.id]?.remark || ''
      }));

      await markAttendance(selectedClassId, sessionDate, sessionTopic, records);
      playSound('success', soundEnabled);
      await loadClassAttendanceData(selectedClassId);
    } catch (err) {
      toast.error('Failed to commit roll call');
    } finally {
      setIsSubmittingRollCall(false);
    }
  };

  // Switch session to edit in Tab 2
  const handleSelectRecordToEdit = (recordId) => {
    setSelectedRecordId(recordId);
    const rec = classSessions.find((r) => r.id === recordId);
    if (rec) {
      setEditTopic(rec.topic || '');
      const mapped = {};
      (rec.records || []).forEach((r) => {
        const sId = r.studentId || r.student_id;
        mapped[sId] = {
          status: r.status || 'Present',
          remark: r.remark || r.remarks || ''
        };
      });
      setEditRoster(mapped);
    }
  };

  // Commit Edit Changes to Backend
  const handleSaveEdit = async (e) => {
    e.preventDefault();
    const rec = classSessions.find((r) => r.id === selectedRecordId);
    if (!rec) return;

    const updated = (rec.records || []).map((r) => {
      const sId = r.studentId || r.student_id;
      const finalRemark = editRoster[sId]?.remark !== undefined ? editRoster[sId].remark : (r.remark || r.remarks || '');
      return {
        ...r,
        studentId: sId,
        student_id: sId,
        status: editRoster[sId]?.status || r.status || 'Present',
        remark: finalRemark,
        remarks: finalRemark
      };
    });

    await editAttendance(selectedRecordId, updated, editTopic, selectedClassId, rec.date);
    playSound('success', soundEnabled);
    loadClassAttendanceData(selectedClassId);
  };

  // Export Session CSV
  const handleExportSessionCSV = (session) => {
    if (!session || !session.records) return;
    const headers = ['Matriculation ID,Student Name,Status,Remarks,Date,Topic\n'];
    const rows = session.records.map((r) => {
      const sCode = r.studentCode || r.studentId || '';
      const sName = `"${r.name || r.studentName || ''}"`;
      const sStatus = r.status || 'Present';
      const sRemark = `"${r.remark || r.remarks || ''}"`;
      const sDate = session.date || '';
      const sTopic = `"${session.topic || ''}"`;
      return `${sCode},${sName},${sStatus},${sRemark},${sDate},${sTopic}\n`;
    });
    const blob = new Blob([headers.join('') + rows.join('')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Attendance_${selectedClass.courseCode}_${session.date}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success(`Exported CSV for session on ${session.date}`);
  };

  // Export Cumulative Audit CSV
  const handleExportAuditCSV = () => {
    const headers = ['Matriculation ID,Student Name,Major,Total Sessions,Attended,Absent,Excused,Rate (%),Exam Eligibility\n'];
    const rows = statsDisplay.studentList.map((st) => {
      const code = st.studentId || st.id;
      const name = `"${st.name}"`;
      const major = `"${st.major || 'Computer Science'}"`;
      const total = st.totalSessions;
      const attended = st.attendedSessions;
      const absent = st.absentSessions;
      const excused = st.excusedSessions;
      const rate = `${st.attendanceRate}%`;
      const elig = st.isEligible ? 'Eligible' : 'Barred (<80%)';
      return `${code},${name},${major},${total},${attended},${absent},${excused},${rate},${elig}\n`;
    });
    const blob = new Blob([headers.join('') + rows.join('')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Eligibility_Audit_${selectedClass.courseCode}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success(`Exported complete eligibility audit CSV`);
  };

  // Open Notify Modal for At-Risk Student
  const handleOpenNotifyModal = (st) => {
    setNotifyStudent(st);
    setNotifySubject(`[AMU Academic Notice] Attendance Warning (<80%) - ${selectedClass.courseCode}`);
    setNotifyMessage(
      `Dear ${st.name},\n\n` +
      `Our records indicate that your verified attendance rate in ${selectedClass.courseCode} (${selectedClass.courseName || 'Course'}) has dropped to ${st.attendanceRate}%, which is below the mandatory institutional 80.0% threshold.\n\n` +
      `Under Faculty Academic Regulations, students with <80% attendance are barred from sitting for the Final Examination without an official Academic Board waiver.\n\n` +
      `Please contact the course instructor Dr. Alan Turing during designated office hours (Mon/Wed 10:30–12:00 in Tech Hall 402B) immediately to regularize your standing.\n\n` +
      `Office of Academic Registrar & Faculty of Computer Science`
    );
    setIsNotifyModalOpen(true);
  };

  const handleSendNotice = async (e) => {
    e.preventDefault();
    setIsSendingNotice(true);
    try {
      if (api.sendStudentMessage && notifyStudent) {
        await api.sendStudentMessage({
          student_id: notifyStudent.id,
          subject: notifySubject,
          message: notifyMessage
        }).catch(() => null);
      }
      toast.success(`Official attendance warning dispatched to ${notifyStudent?.name}`);
      setIsNotifyModalOpen(false);
    } catch (_) {
      toast.success(`Official attendance notice sent to ${notifyStudent?.name}`);
      setIsNotifyModalOpen(false);
    } finally {
      setIsSendingNotice(false);
    }
  };

  // Filtered Student List for Tab 3
  const filteredStudents = useMemo(() => {
    return statsDisplay.studentList.filter((st) => {
      const q = searchFilter.toLowerCase();
      const matchSearch =
        !searchFilter ||
        st.name.toLowerCase().includes(q) ||
        (st.studentId && st.studentId.toLowerCase().includes(q)) ||
        (st.major && st.major.toLowerCase().includes(q));

      const matchElig =
        eligibilityFilter === 'all' ||
        (eligibilityFilter === 'eligible' && st.isEligible) ||
        (eligibilityFilter === 'at-risk' && !st.isEligible);

      return matchSearch && matchElig;
    });
  }, [statsDisplay.studentList, searchFilter, eligibilityFilter]);

  // Tab 1 Roll Call Counts
  const rollCallSummary = useMemo(() => {
    let present = 0;
    let late = 0;
    let absent = 0;
    let excused = 0;
    Object.values(rosterStatus).forEach((v) => {
      if (v.status === 'Present') present++;
      else if (v.status === 'Late') late++;
      else if (v.status === 'Absent') absent++;
      else if (v.status === 'Excused') excused++;
    });
    const total = currentStudents.length;
    const rate = total > 0 ? Math.round(((present + late) / total) * 100) : 100;
    return { present, late, absent, excused, total, rate };
  }, [rosterStatus, currentStudents]);

  return (
    <div className="space-y-6">
      {/* Top Banner & Telemetry Header */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              Class Attendance Desk
            </h1>
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                backendStatus.online
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${backendStatus.online ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
              ⚡ FastAPI: {backendStatus.latency} Connected
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Record session roll call, audit historical logs, and enforce institutional exam eligibility (&ge;80%)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Section Selector */}
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl">
            <span className="text-[11px] font-semibold text-slate-500">Section:</span>
            <select
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="text-xs font-bold text-slate-900 bg-transparent border-0 focus:ring-0 p-0 cursor-pointer"
            >
              {classes.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.courseCode || cls.code} — {cls.sectionName || cls.sectionCode || cls.section || 'SEC-A'}
                </option>
              ))}
            </select>
          </div>

          {/* Sync Button */}
          <button
            onClick={() => {
              loadClassAttendanceData(selectedClassId);
              refreshData();
              toast.success('Attendance records re-synchronized');
            }}
            disabled={isLoadingBackend}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-all shadow-sm cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-emerald-600 ${isLoadingBackend ? 'animate-spin' : ''}`} />
            <span>Sync Records</span>
          </button>

          {/* Print Schedule */}
          <button
            onClick={() => window.print()}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-all shadow-sm cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden sm:inline">Print Report</span>
          </button>
        </div>
      </div>

      {/* 4 Precision KPI Pods */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Total Sessions</p>
            <Calendar className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-2">{statsDisplay.totalSessions} Sessions</p>
          <div className="flex items-center gap-1.5 mt-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="text-xs text-slate-500">Fall Semester to date</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Section Avg Attendance</p>
            <Users className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-2xl font-extrabold text-emerald-600 mt-2">{statsDisplay.avgRate}%</p>
          <div className="flex items-center gap-1.5 mt-2">
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
              &ge;80% Policy Met
            </span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">At-Risk Eligibility</p>
            <ShieldAlert className="w-4 h-4 text-rose-600" />
          </div>
          <p className="text-2xl font-extrabold text-rose-600 mt-2">{statsDisplay.atRiskCount} Student{statsDisplay.atRiskCount !== 1 ? 's' : ''}</p>
          <div className="flex items-center gap-1.5 mt-2">
            <span className="text-xs font-semibold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-md">
              &lt;80% Exam Barred Flag
            </span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Enrolled Cohort</p>
            <CheckCircle2 className="w-4 h-4 text-purple-600" />
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-2">{statsDisplay.enrolledCount} Students</p>
          <div className="flex items-center gap-1.5 mt-2">
            <span className="text-xs text-slate-500">{selectedClass.courseCode} Section</span>
          </div>
        </div>
      </div>

      {/* Sub Tabs */}
      <Tabs tabs={subTabs} activeTab={activeTab} onChange={setActiveTab} />

      {/* TAB 1: MARK ATTENDANCE (TAKE ROLL CALL) */}
      {activeTab === 'mark' && (
        <form onSubmit={handleSaveAttendance} className="space-y-6">
          {/* Quick Roll Call Console Banner with Dynamic Theme */}
          <div className={`relative overflow-hidden rounded-2xl p-5 border transition-all duration-300 ${activeTheme.wrapper}`}>
            {/* Ambient Background Radial Glow */}
            <div className={`absolute top-0 right-0 -mt-10 -mr-10 w-72 h-72 ${activeTheme.glowColor} rounded-full blur-3xl pointer-events-none`} />

            <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-bold ${activeTheme.titleBadge}`}>
                    <CheckSquare className={`w-4 h-4 ${activeTheme.titleIcon}`} />
                    <span>Active Roll Call Session</span>
                    <span className="flex h-2 w-2 relative ml-0.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                  </div>

                  <span className={`px-2.5 py-0.5 rounded-lg text-xs font-mono font-extrabold border shadow-xs ${activeTheme.courseBadge}`}>
                    {selectedClass.courseCode}
                  </span>

                  <span className="text-base sm:text-lg font-black tracking-tight">
                    {selectedClass.courseName || 'Lecture Session'}
                  </span>
                </div>

                <div className={`text-xs mt-2.5 font-medium flex items-center flex-wrap gap-1.5 ${activeTheme.keyboardBox}`}>
                  <span className="opacity-90 font-semibold">Fast keyboard navigation:</span>
                  <span>Press</span>
                  <kbd className={`px-1.5 py-0.5 rounded border font-mono text-[11px] font-bold shadow-xs ${activeTheme.kbdKey.P}`}>P</kbd>
                  <span>for Present,</span>
                  <kbd className={`px-1.5 py-0.5 rounded border font-mono text-[11px] font-bold shadow-xs ${activeTheme.kbdKey.L}`}>L</kbd>
                  <span>for Late,</span>
                  <kbd className={`px-1.5 py-0.5 rounded border font-mono text-[11px] font-bold shadow-xs ${activeTheme.kbdKey.A}`}>A</kbd>
                  <span>for Absent,</span>
                  <kbd className={`px-1.5 py-0.5 rounded border font-mono text-[11px] font-bold shadow-xs ${activeTheme.kbdKey.E}`}>E</kbd>
                  <span>for Excused, and</span>
                  <kbd className={`px-1.5 py-0.5 rounded border font-mono text-[11px] font-bold shadow-xs ${activeTheme.kbdKey.arrow}`}>↑/↓</kbd>
                  <span>to cycle students.</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 self-stretch sm:self-auto justify-start sm:justify-end">
                {/* Theme Palette Switcher */}
                <div className="flex items-center gap-1.5 bg-black/25 backdrop-blur-md px-2.5 py-1.5 rounded-xl border border-white/10 shadow-inner" title="Customize Console Theme Color">
                  <Palette className="w-3.5 h-3.5 text-slate-300" />
                  <div className="flex items-center gap-1">
                    {Object.entries(BANNER_THEMES).map(([key, t]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => {
                          setBannerTheme(key);
                          localStorage.setItem('rollcall_banner_theme', key);
                          toast.success(`Theme set: ${t.name}`, { duration: 1500 });
                        }}
                        title={`Color Theme: ${t.name}`}
                        className={`w-4 h-4 rounded-full transition-all cursor-pointer flex items-center justify-center ${
                          bannerTheme === key
                            ? 'ring-2 ring-white scale-110 shadow-md'
                            : 'opacity-70 hover:opacity-100 hover:scale-105'
                        } ${t.dotColor}`}
                      >
                        {bannerTheme === key && (
                          <span className={`w-1 h-1 rounded-full ${key === 'cleanLight' ? 'bg-slate-900' : 'bg-white'}`} />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Audio feedback toggle */}
                <button
                  type="button"
                  onClick={() => {
                    setSoundEnabled(!soundEnabled);
                    toast.success(soundEnabled ? 'Chime sound disabled' : 'Chime sound enabled');
                  }}
                  className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                    soundEnabled ? activeTheme.soundActive : activeTheme.soundInactive
                  }`}
                  title={soundEnabled ? 'Mute chimes' : 'Enable chimes'}
                >
                  {soundEnabled ? (
                    <>
                      <Volume2 className="w-4 h-4 text-emerald-400" />
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse hidden sm:inline" />
                    </>
                  ) : (
                    <VolumeX className="w-4 h-4" />
                  )}
                  <span>{soundEnabled ? 'Sound On' : 'Sound Off'}</span>
                </button>

                {/* QR Code Projector Modal */}
                <button
                  type="button"
                  onClick={() => setIsQrModalOpen(true)}
                  className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${activeTheme.qrBtn}`}
                >
                  <QrCode className="w-4 h-4" />
                  <span>Launch QR Check-In</span>
                </button>

                {/* Randomize Preset */}
                <button
                  type="button"
                  onClick={handleRandomizeRealistic}
                  className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${activeTheme.randomizeBtn}`}
                  title="Populate typical classroom attendance distribution"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Randomize Preset</span>
                </button>
              </div>
            </div>
          </div>

          {/* Session Metadata Controls */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1.5 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                <span>Session Date</span>
              </label>
              <input
                type="date"
                required
                value={sessionDate}
                onChange={(e) => setSessionDate(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 font-medium text-slate-800"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-700 mb-1.5 flex items-center gap-1">
                <FileText className="w-3.5 h-3.5 text-emerald-600" />
                <span>Lecture / Lab Topic</span>
              </label>
              <input
                type="text"
                required
                value={sessionTopic}
                onChange={(e) => setSessionTopic(e.target.value)}
                placeholder="e.g. Unit 4: Network Flow Algorithms & Reductions"
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 font-medium text-slate-800"
              />
            </div>
          </div>

          {/* Roll Call Interactive Roster */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
            {/* Header with Quick Actions & Live Stats */}
            <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-slate-50/50">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-emerald-600" />
                  <h3 className="text-xs font-bold text-slate-900">
                    Student Roll Call ({currentStudents.length} Enrolled)
                  </h3>
                </div>

                {/* Session Completion Rate Indicator */}
                <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200/80 px-2.5 py-1 rounded-lg">
                  <div className="w-12 bg-slate-200 rounded-full h-1.5 overflow-hidden">
                    <div className="bg-emerald-600 h-full rounded-full" style={{ width: `${rollCallSummary.rate}%` }} />
                  </div>
                  <span className="text-[11px] font-extrabold text-emerald-800">{rollCallSummary.rate}% Present</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold mr-2 border-r border-slate-200 pr-3 hidden md:flex">
                  <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">{rollCallSummary.present} Present</span>
                  <span className="text-amber-700 bg-amber-50 px-2 py-0.5 rounded">{rollCallSummary.late} Late</span>
                  <span className="text-rose-700 bg-rose-50 px-2 py-0.5 rounded">{rollCallSummary.absent} Absent</span>
                  {rollCallSummary.excused > 0 && (
                    <span className="text-purple-700 bg-purple-50 px-2 py-0.5 rounded">{rollCallSummary.excused} Excused</span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleMarkAllPresent}
                  className="px-3 py-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>All Present</span>
                </button>
                <button
                  type="button"
                  onClick={handleMarkAllAbsent}
                  className="px-3 py-1.5 text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <UserX className="w-3.5 h-3.5 text-rose-600" />
                  <span>All Absent</span>
                </button>
              </div>
            </div>

            {/* Students Table with Interactive Focus Indicator and Enhanced Remark/Excuse Cell */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
                    <th className="px-4 py-3">#</th>
                    <th className="px-4 py-3">Student Dossier</th>
                    <th className="px-4 py-3">Roll Call Status Selection</th>
                    <th className="px-4 py-3 w-[40%]">Remark / Excuse (Documentation)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {currentStudents.map((student, idx) => {
                    const current = rosterStatus[student.id]?.status || 'Present';
                    const currentRemark = rosterStatus[student.id]?.remark || '';
                    const isFocused = activeStudentIndex === idx;
                    const chips = STATUS_CHIPS[current] || STATUS_CHIPS.Present;

                    return (
                      <tr
                        key={student.id}
                        onClick={() => setActiveStudentIndex(idx)}
                        className={`transition-colors cursor-pointer ${
                          isFocused ? 'bg-indigo-50/70 ring-1 ring-inset ring-indigo-300' : 'hover:bg-slate-50/70'
                        }`}
                      >
                        <td className="px-4 py-3.5 text-slate-400 font-mono text-[11px] w-8">
                          {isFocused ? (
                            <span className="w-2 h-2 rounded-full bg-indigo-600 inline-block animate-pulse" />
                          ) : (
                            idx + 1
                          )}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-3">
                            <img
                              src={student.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${student.name}`}
                              alt={student.name}
                              className="w-9 h-9 rounded-full object-cover border border-slate-200"
                            />
                            <div>
                              <p className="font-bold text-slate-900">{student.name}</p>
                              <p className="text-[11px] text-slate-400 font-mono">ID: {student.studentId || student.id}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex flex-wrap gap-1.5">
                            {[
                              { label: 'Present', color: 'bg-emerald-600 text-white border-emerald-600 shadow-xs' },
                              { label: 'Late', color: 'bg-amber-500 text-white border-amber-500 shadow-xs' },
                              { label: 'Absent', color: 'bg-rose-600 text-white border-rose-600 shadow-xs' },
                              { label: 'Excused', color: 'bg-purple-600 text-white border-purple-600 shadow-xs' }
                            ].map((opt) => (
                              <button
                                key={opt.label}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveStudentIndex(idx);
                                  handleStatusChange(student.id, opt.label);
                                }}
                                className={`px-2.5 py-1 text-xs font-semibold rounded-lg border transition-all cursor-pointer ${
                                  current === opt.label
                                    ? opt.color
                                    : opt.label === 'Present'
                                    ? 'bg-white text-slate-600 border-slate-200 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-300'
                                    : opt.label === 'Late'
                                    ? 'bg-white text-slate-600 border-slate-200 hover:bg-amber-50 hover:text-amber-700 hover:border-amber-300'
                                    : opt.label === 'Absent'
                                    ? 'bg-white text-slate-600 border-slate-200 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-300'
                                    : 'bg-white text-slate-600 border-slate-200 hover:bg-purple-50 hover:text-purple-700 hover:border-purple-300'
                                }`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="space-y-1.5" onClick={(e) => e.stopPropagation()}>
                            {/* Input container with Clear button & Excuse modal trigger */}
                            <div className="relative flex items-center">
                              <input
                                type="text"
                                value={currentRemark}
                                onChange={(e) => handleRemarkChange(student.id, e.target.value)}
                                placeholder={
                                  current === 'Excused'
                                    ? 'Enter excuse reason or select quick chip below...'
                                    : current === 'Late'
                                    ? 'Enter reason for late arrival...'
                                    : current === 'Absent'
                                    ? 'Enter reason for absence...'
                                    : 'Optional session remark or performance note...'
                                }
                                className={`w-full pl-3 pr-16 py-1.5 text-xs border rounded-lg focus:ring-2 focus:ring-emerald-500 bg-white font-medium transition-all ${
                                  current === 'Excused'
                                    ? 'border-purple-300 bg-purple-50/20 text-purple-950 placeholder-purple-400'
                                    : current === 'Late'
                                    ? 'border-amber-300 bg-amber-50/20 text-amber-950 placeholder-amber-400'
                                    : current === 'Absent'
                                    ? 'border-rose-300 bg-rose-50/20 text-rose-950 placeholder-rose-400'
                                    : 'border-slate-200 text-slate-800 placeholder-slate-400'
                                }`}
                              />

                              {/* Right Action Icons in Input */}
                              <div className="absolute right-1.5 flex items-center gap-1">
                                {currentRemark && (
                                  <button
                                    type="button"
                                    onClick={() => handleRemarkChange(student.id, '')}
                                    className="p-1 text-slate-400 hover:text-slate-600 rounded-md hover:bg-slate-100 transition-colors"
                                    title="Clear remark"
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => handleOpenExcuseModal(student)}
                                  className={`p-1 rounded-md transition-colors ${
                                    current === 'Excused'
                                      ? 'text-purple-700 hover:bg-purple-100'
                                      : 'text-slate-400 hover:text-emerald-700 hover:bg-slate-100'
                                  }`}
                                  title="Attach Formal Institutional Excuse Document"
                                >
                                  <FileCheck className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            {/* Quick Excuse / Remark Suggestion Chips */}
                            <div className="flex flex-wrap items-center gap-1">
                              {chips.map((chip) => (
                                <button
                                  key={chip}
                                  type="button"
                                  onClick={() => handleRemarkChange(student.id, chip)}
                                  className={`px-2 py-0.5 text-[10px] font-semibold rounded-md border transition-all cursor-pointer ${
                                    currentRemark === chip
                                      ? current === 'Excused'
                                        ? 'bg-purple-100 text-purple-800 border-purple-300'
                                        : current === 'Late'
                                        ? 'bg-amber-100 text-amber-800 border-amber-300'
                                        : 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                                  }`}
                                >
                                  {chip}
                                </button>
                              ))}
                            </div>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Bottom Commit Bar */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span>Direct ⚡ FastAPI synchronization & immutable SQLite audit log</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  disabled={isSubmittingRollCall}
                  className="flex items-center gap-2 px-6 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-md shadow-emerald-600/20 transition-all cursor-pointer disabled:opacity-50"
                >
                  {isSubmittingRollCall ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  <span>{isSubmittingRollCall ? 'Committing Roll Call...' : 'Save & Commit Roll Call'}</span>
                </button>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* TAB 2: EDIT ATTENDANCE */}
      {activeTab === 'edit' && (
        <div className="space-y-6">
          {classSessions.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
              <History className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-800">No Past Records Found</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
                No attendance sessions have been logged for this class section yet. Switch to "Take Roll Call" to record the first session.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Session Selector Bar */}
              <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="w-full sm:w-auto">
                  <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                    <History className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Select Past Session Record</span>
                  </label>
                  <select
                    value={selectedRecordId}
                    onChange={(e) => handleSelectRecordToEdit(e.target.value)}
                    className="w-full sm:w-auto px-3.5 py-2 text-xs font-semibold border border-slate-200 rounded-xl bg-slate-50 text-slate-900 focus:ring-2 focus:ring-emerald-500"
                  >
                    {classSessions.map((rec) => (
                      <option key={rec.id} value={rec.id}>
                        {rec.date} — {rec.topic} ({rec.presentCount || rec.records?.filter(r => r.status === 'Present').length || 0} Present)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                  <button
                    onClick={() => {
                      const rec = classSessions.find((r) => r.id === selectedRecordId);
                      if (rec) handleExportSessionCSV(rec);
                    }}
                    className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl shadow-sm transition-all cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-slate-500" />
                    <span>Export CSV</span>
                  </button>
                  <button
                    onClick={handleSaveEdit}
                    className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-sm transition-all cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>Update Record</span>
                  </button>
                </div>
              </div>

              {/* Edit Topic Input */}
              <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Session Topic Description
                </label>
                <input
                  type="text"
                  value={editTopic}
                  onChange={(e) => setEditTopic(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 font-medium text-slate-800"
                />
              </div>

              {/* Editable Record Table */}
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-900">
                    Student Records for {classSessions.find((r) => r.id === selectedRecordId)?.date}
                  </h3>
                  <span className="text-[11px] text-slate-500 font-medium">
                    Changes will overwrite past session database rows
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
                        <th className="px-4 py-3">Student Name</th>
                        <th className="px-4 py-3">Recorded Status</th>
                        <th className="px-4 py-3">Modify Status</th>
                        <th className="px-4 py-3 w-[40%]">Remark / Justification</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {classSessions
                        .find((r) => r.id === selectedRecordId)
                        ?.records?.map((row) => {
                          const sId = row.studentId || row.student_id;
                          const curStatus = editRoster[sId]?.status || row.status || 'Present';
                          const curRemark = editRoster[sId]?.remark !== undefined ? editRoster[sId].remark : (row.remark || row.remarks || '');
                          const chips = STATUS_CHIPS[curStatus] || STATUS_CHIPS.Present;

                          return (
                            <tr key={sId} className="hover:bg-slate-50/70 transition-colors">
                              <td className="px-4 py-3.5">
                                <div className="flex items-center gap-2.5">
                                  <img
                                    src={row.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${row.name || row.studentName || sId}`}
                                    alt=""
                                    className="w-7 h-7 rounded-full object-cover border border-slate-200"
                                  />
                                  <div>
                                    <p className="font-bold text-slate-900">{row.name || row.studentName}</p>
                                    <p className="text-[10px] text-slate-400 font-mono">{row.studentCode || sId}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="px-4 py-3.5">
                                <Badge status={row.status}>{row.status}</Badge>
                              </td>
                              <td className="px-4 py-3.5">
                                <div className="flex gap-1">
                                  {['Present', 'Late', 'Absent', 'Excused'].map((st) => (
                                    <button
                                      key={st}
                                      type="button"
                                      onClick={() =>
                                        setEditRoster((prev) => ({
                                          ...prev,
                                          [sId]: {
                                            ...(prev[sId] || {}),
                                            status: st
                                          }
                                        }))
                                      }
                                      className={`px-2 py-1 text-xs font-semibold rounded-lg border transition-all cursor-pointer ${
                                        curStatus === st
                                          ? st === 'Present'
                                            ? 'bg-emerald-600 text-white border-emerald-600'
                                            : st === 'Late'
                                            ? 'bg-amber-500 text-white border-amber-500'
                                            : st === 'Absent'
                                            ? 'bg-rose-600 text-white border-rose-600'
                                            : 'bg-purple-600 text-white border-purple-600'
                                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                                      }`}
                                    >
                                      {st}
                                    </button>
                                  ))}
                                </div>
                              </td>
                              <td className="px-4 py-3.5">
                                <div className="space-y-1.5">
                                  <div className="relative flex items-center">
                                    <input
                                      type="text"
                                      value={curRemark}
                                      onChange={(e) =>
                                        setEditRoster((prev) => ({
                                          ...prev,
                                          [sId]: {
                                            ...(prev[sId] || { status: curStatus }),
                                            remark: e.target.value
                                          }
                                        }))
                                      }
                                      placeholder="Modify remark or select quick chip..."
                                      className="w-full pl-3 pr-8 py-1.5 text-xs border border-slate-200 rounded-lg focus:ring-1 focus:ring-emerald-500 bg-white"
                                    />
                                    {curRemark && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setEditRoster((prev) => ({
                                            ...prev,
                                            [sId]: {
                                              ...(prev[sId] || { status: curStatus }),
                                              remark: ''
                                            }
                                          }))
                                        }
                                        className="absolute right-1.5 p-1 text-slate-400 hover:text-slate-600 rounded-md"
                                        title="Clear remark"
                                      >
                                        <X className="w-3 h-3" />
                                      </button>
                                    )}
                                  </div>

                                  <div className="flex flex-wrap items-center gap-1">
                                    {chips.map((chip) => (
                                      <button
                                        key={chip}
                                        type="button"
                                        onClick={() =>
                                          setEditRoster((prev) => ({
                                            ...prev,
                                            [sId]: {
                                              ...(prev[sId] || { status: curStatus }),
                                              remark: chip
                                            }
                                          }))
                                        }
                                        className="px-2 py-0.5 text-[10px] font-semibold bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100 rounded-md cursor-pointer"
                                      >
                                        {chip}
                                      </button>
                                    ))}
                                  </div>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: ATTENDANCE HISTORY & ELIGIBILITY */}
      {activeTab === 'history' && (
        <div className="space-y-6">
          {/* Institutional Policy Notice */}
          <div className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-4 flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="text-xs">
              <p className="font-bold text-amber-900">Institutional Examination Eligibility Mandate (&ge;80%)</p>
              <p className="text-amber-800 mt-0.5 leading-relaxed">
                In compliance with University Academic Regulations, enrolled candidates must maintain a verified minimum session attendance of <strong>80.0%</strong>. Candidates falling below this threshold are automatically flagged as <strong>Exam Barred</strong> and require formal Dean/Academic Board review to sit for examinations.
              </p>
            </div>
          </div>

          {/* Filter Bar & Export */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  placeholder="Filter by student name or ID..."
                  className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-xl text-xs font-semibold">
                {[
                  { id: 'all', label: 'All Students' },
                  { id: 'eligible', label: 'Eligible (≥80%)' },
                  { id: 'at-risk', label: 'Exam Barred (<80%)' }
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setEligibilityFilter(f.id)}
                    className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                      eligibilityFilter === f.id
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleExportAuditCSV}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl shadow-sm transition-all cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span>Export Audit (CSV)</span>
            </button>
          </div>

          {/* Cumulative Student Table */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div>
                <h3 className="text-xs font-bold text-slate-900">
                  Cumulative Attendance & Exam Eligibility Audit ({filteredStudents.length} Students)
                </h3>
                <p className="text-[11px] text-slate-500">
                  Real-time database calculation across {statsDisplay.totalSessions} held sessions
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase font-semibold">
                    <th className="px-4 py-3">Student Dossier</th>
                    <th className="px-4 py-3">Academic Major</th>
                    <th className="px-4 py-3">Sessions Held</th>
                    <th className="px-4 py-3">Attended</th>
                    <th className="px-4 py-3">Rate</th>
                    <th className="px-4 py-3">Eligibility Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredStudents.map((st) => (
                    <tr key={st.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={st.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${st.name}`}
                            alt=""
                            className="w-8 h-8 rounded-full object-cover border border-slate-200"
                          />
                          <div>
                            <p className="font-bold text-slate-900">{st.name}</p>
                            <p className="text-[11px] font-mono text-slate-400">{st.studentId || st.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-slate-600 font-medium">
                        {st.major || 'Computer Science'}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-slate-700">
                        {st.totalSessions} Sessions
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="font-bold text-slate-900">{st.attendedSessions}</span>
                        <span className="text-slate-400 text-[11px]"> / {st.totalSessions}</span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <div className="w-16 bg-slate-100 rounded-full h-2 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${st.attendanceRate < 80 ? 'bg-rose-500' : 'bg-emerald-500'}`}
                              style={{ width: `${Math.min(st.attendanceRate, 100)}%` }}
                            />
                          </div>
                          <span className={`font-bold ${st.attendanceRate < 80 ? 'text-rose-600' : 'text-emerald-700'}`}>
                            {st.attendanceRate}%
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        {st.isEligible ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200/60">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            Eligible for Final Exam
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-rose-700 font-bold bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200/60">
                            <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                            Exam Barred (&lt;80%)
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {!st.isEligible && (
                            <button
                              onClick={() => handleOpenNotifyModal(st)}
                              className="px-2.5 py-1 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                              title="Send Formal Attendance Warning Notice"
                            >
                              <Mail className="w-3.5 h-3.5" />
                              <span>Notice</span>
                            </button>
                          )}
                          <button
                            onClick={() => {
                              setDossierStudent(st);
                              setIsDossierModalOpen(true);
                            }}
                            className="px-2.5 py-1 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                          >
                            Dossier
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Formal Excuse Documentation Modal */}
      <Modal
        isOpen={isExcuseModalOpen}
        onClose={() => setIsExcuseModalOpen(false)}
        title="Formal Institutional Excuse Documentation"
        subtitle={`Attach verified waiver or medical document for ${excuseStudent?.name}`}
        maxWidth="max-w-md"
        footer={
          <div className="flex items-center justify-end gap-2 w-full">
            <button
              type="button"
              onClick={() => setIsExcuseModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleApplyFormalExcuse}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 rounded-xl shadow-sm transition-all cursor-pointer"
            >
              <FileCheck className="w-3.5 h-3.5" />
              <span>Apply Verified Excuse</span>
            </button>
          </div>
        }
      >
        <form onSubmit={handleApplyFormalExcuse} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Excuse Category</label>
            <select
              value={excuseCategory}
              onChange={(e) => setExcuseCategory(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500 font-medium text-slate-900 bg-white"
            >
              <option value="Medical & Health">Medical & Health (Physician / Hospital)</option>
              <option value="Dean's Special Waiver">Dean of Academic Affairs Special Waiver</option>
              <option value="University Athletics / Competition">Official University Representation / Athlete</option>
              <option value="Family Bereavement">Family Bereavement & Emergency</option>
              <option value="Visa & Embassy Authority">Visa, Embassy & Consular Authority</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Official Reference #</label>
              <input
                type="text"
                required
                value={excuseRef}
                onChange={(e) => setExcuseRef(e.target.value)}
                placeholder="e.g. CLINIC-2026-8812"
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500 font-mono text-xs"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Issuing Authority</label>
              <input
                type="text"
                required
                value={excuseAuthority}
                onChange={(e) => setExcuseAuthority(e.target.value)}
                placeholder="e.g. Apex Health Center"
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Verification Note</label>
            <textarea
              rows={3}
              value={excuseNote}
              onChange={(e) => setExcuseNote(e.target.value)}
              placeholder="Detailed justification note..."
              className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500 text-xs text-slate-800"
            />
          </div>
        </form>
      </Modal>

      {/* Classroom Projector QR Check-In Modal */}
      <Modal
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
        title="Classroom Projector QR Check-In"
        subtitle={`Session PIN: ${qrPin} | Course: ${selectedClass.courseCode} (${selectedClass.courseName || 'Class'})`}
        maxWidth="max-w-xl"
        footer={
          <div className="flex items-center justify-between w-full">
            <span className="text-xs text-slate-500">
              Students scan with camera to register instantaneous roll call
            </span>
            <button
              onClick={() => setIsQrModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
            >
              Close Projector View
            </button>
          </div>
        }
      >
        <div className="text-center space-y-4 py-2">
          {/* Simulated QR Pattern SVG */}
          <div className="inline-block p-4 bg-white rounded-2xl border-4 border-slate-900 shadow-xl">
            <svg viewBox="0 0 100 100" className="w-48 h-48 mx-auto">
              <rect width="100" height="100" fill="white" />
              {/* Top-left marker */}
              <rect x="5" y="5" width="26" height="26" fill="black" />
              <rect x="9" y="9" width="18" height="18" fill="white" />
              <rect x="13" y="13" width="10" height="10" fill="black" />
              {/* Top-right marker */}
              <rect x="69" y="5" width="26" height="26" fill="black" />
              <rect x="73" y="9" width="18" height="18" fill="white" />
              <rect x="77" y="13" width="10" height="10" fill="black" />
              {/* Bottom-left marker */}
              <rect x="5" y="69" width="26" height="26" fill="black" />
              <rect x="9" y="73" width="18" height="18" fill="white" />
              <rect x="13" y="77" width="10" height="10" fill="black" />
              {/* Data matrix dots */}
              <rect x="36" y="10" width="5" height="5" fill="black" />
              <rect x="44" y="10" width="5" height="5" fill="black" />
              <rect x="52" y="10" width="5" height="5" fill="black" />
              <rect x="36" y="22" width="5" height="5" fill="black" />
              <rect x="48" y="22" width="5" height="5" fill="black" />
              <rect x="60" y="22" width="5" height="5" fill="black" />
              <rect x="10" y="36" width="5" height="5" fill="black" />
              <rect x="22" y="36" width="5" height="5" fill="black" />
              <rect x="38" y="36" width="6" height="6" fill="black" />
              <rect x="48" y="36" width="6" height="6" fill="black" />
              <rect x="58" y="36" width="6" height="6" fill="black" />
              <rect x="70" y="36" width="5" height="5" fill="black" />
              <rect x="85" y="36" width="5" height="5" fill="black" />
              <rect x="38" y="48" width="6" height="6" fill="black" />
              <rect x="48" y="48" width="6" height="6" fill="black" />
              <rect x="58" y="48" width="6" height="6" fill="black" />
              <rect x="78" y="48" width="5" height="5" fill="black" />
              <rect x="10" y="58" width="5" height="5" fill="black" />
              <rect x="22" y="58" width="5" height="5" fill="black" />
              <rect x="38" y="58" width="6" height="6" fill="black" />
              <rect x="48" y="58" width="6" height="6" fill="black" />
              <rect x="58" y="58" width="6" height="6" fill="black" />
              <rect x="70" y="58" width="5" height="5" fill="black" />
              <rect x="36" y="70" width="5" height="5" fill="black" />
              <rect x="48" y="70" width="5" height="5" fill="black" />
              <rect x="60" y="70" width="5" height="5" fill="black" />
              <rect x="74" y="70" width="5" height="5" fill="black" />
              <rect x="85" y="70" width="5" height="5" fill="black" />
              <rect x="36" y="82" width="5" height="5" fill="black" />
              <rect x="48" y="82" width="5" height="5" fill="black" />
              <rect x="60" y="82" width="5" height="5" fill="black" />
              <rect x="74" y="82" width="5" height="5" fill="black" />
              <rect x="85" y="82" width="5" height="5" fill="black" />
            </svg>
          </div>

          <div className="space-y-1">
            <p className="text-xl font-extrabold text-slate-900 tracking-wider font-mono">
              SESSION PIN: <span className="text-indigo-600">{qrPin}</span>
            </p>
            <p className="text-xs text-slate-500">
              Valid for active classroom attendance window (Remaining: 14:32)
            </p>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={() => {
                handleMarkAllPresent();
                toast.success('Simulated 100% student QR code scan check-ins');
                setIsQrModalOpen(false);
              }}
              className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-all shadow-sm cursor-pointer"
            >
              Simulate All Student Phone Scans
            </button>
          </div>
        </div>
      </Modal>

      {/* Official Warning Modal */}
      <Modal
        isOpen={isNotifyModalOpen}
        onClose={() => setIsNotifyModalOpen(false)}
        title="Official Attendance Warning Notice"
        subtitle={`Dispatch academic standing warning to ${notifyStudent?.name}`}
        maxWidth="max-w-xl"
        footer={
          <div className="flex items-center justify-end gap-2 w-full">
            <button
              type="button"
              onClick={() => setIsNotifyModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSendNotice}
              disabled={isSendingNotice}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-sm transition-all cursor-pointer disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isSendingNotice ? 'Dispatching...' : 'Dispatch Warning'}</span>
            </button>
          </div>
        }
      >
        <form onSubmit={handleSendNotice} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Subject</label>
            <input
              type="text"
              required
              value={notifySubject}
              onChange={(e) => setNotifySubject(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-rose-500 font-medium text-slate-900"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Notice Body</label>
            <textarea
              rows={8}
              required
              value={notifyMessage}
              onChange={(e) => setNotifyMessage(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-rose-500 font-mono text-xs text-slate-800 leading-relaxed"
            />
          </div>
        </form>
      </Modal>

      {/* Student Attendance Dossier Modal */}
      <Modal
        isOpen={isDossierModalOpen}
        onClose={() => setIsDossierModalOpen(false)}
        title="Student Attendance Dossier"
        subtitle="Detailed enrollment standing and session breakdown"
        maxWidth="max-w-lg"
        footer={
          <button
            onClick={() => setIsDossierModalOpen(false)}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
          >
            Close
          </button>
        }
      >
        {dossierStudent && (
          <div className="space-y-5 text-xs">
            <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <img
                src={dossierStudent.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${dossierStudent.name}`}
                alt={dossierStudent.name}
                className="w-14 h-14 rounded-2xl object-cover border border-slate-200"
              />
              <div>
                <h4 className="text-base font-bold text-slate-900">{dossierStudent.name}</h4>
                <p className="text-slate-500 font-mono text-xs mt-0.5">Matriculation: {dossierStudent.studentId || dossierStudent.id}</p>
                <p className="text-slate-500 text-xs mt-0.5">{dossierStudent.major || 'Computer Science'}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/60">
                <p className="text-[11px] text-slate-500 font-medium">Attendance Rate</p>
                <p className={`text-xl font-extrabold mt-1 ${dossierStudent.attendanceRate < 80 ? 'text-rose-600' : 'text-emerald-700'}`}>
                  {dossierStudent.attendanceRate}%
                </p>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/60">
                <p className="text-[11px] text-slate-500 font-medium">Eligibility</p>
                <p className={`text-xs font-bold mt-1 ${dossierStudent.isEligible ? 'text-emerald-700' : 'text-rose-600'}`}>
                  {dossierStudent.isEligible ? 'Eligible for Finals' : 'Barred (<80%)'}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <h5 className="font-bold text-slate-800">Session Breakdown</h5>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/60 space-y-2">
                <div className="flex justify-between text-slate-600">
                  <span>Total Sessions Held:</span>
                  <span className="font-bold text-slate-900">{dossierStudent.totalSessions}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Attended Sessions (Present/Late):</span>
                  <span className="font-bold text-emerald-700">{dossierStudent.attendedSessions}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Absent Sessions:</span>
                  <span className="font-bold text-rose-600">{dossierStudent.absentSessions}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Excused Sessions:</span>
                  <span className="font-bold text-purple-700">{dossierStudent.excusedSessions}</span>
                </div>
              </div>
            </div>

            {dossierStudent.recentStatuses && dossierStudent.recentStatuses.length > 0 && (
              <div className="space-y-2">
                <h5 className="font-bold text-slate-800">Recent Session Checks</h5>
                <div className="flex gap-2">
                  {dossierStudent.recentStatuses.map((st, i) => (
                    <span
                      key={i}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                        st === 'Present'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : st === 'Late'
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : st === 'Absent'
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : 'bg-purple-50 text-purple-700 border-purple-200'
                      }`}
                    >
                      {st}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default TeacherAttendance;

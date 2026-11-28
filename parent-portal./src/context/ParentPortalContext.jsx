import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { api } from '../api/apiClient';
import { useParentAuth } from './ParentAuthContext';

const ParentPortalContext = createContext();

const EMPTY_CHILD = {
  id: '',
  dbId: '',
  studentId: '',
  name: 'Loading Student...',
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  gender: '—',
  dob: '—',
  bloodGroup: '—',
  admissionDate: '—',
  expectedGraduation: '—',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
  program: '—',
  department: '—',
  faculty: '—',
  yearLevel: '—',
  academicStatus: '—',
  cgpa: 0,
  creditsEarned: 0,
  totalRequiredCredits: 132,
  attendanceRate: 0,
  tuitionBalance: 0,
  academicAdvisor: {
    name: 'Assigned Academic Advisor',
    email: 'academic@beltei.edu.kh',
    office: 'Faculty Office',
    phone: '+855 23 999 992'
  },
  dormitory: {
    residence: 'Phnom Penh Residence',
    room: 'Standard'
  },
  schedule: [],
  currentCourses: [],
  attendanceLogs: [],
  assignments: [],
  publishedGrades: [],
  academicHistory: [],
  finance: {
    currentBalance: 0,
    termTuitionTotal: 0,
    scholarshipWaiver: 0,
    netAmountDue: 0,
    invoices: [],
    payments: []
  }
};

const buildChildFromBackend = (k) => {
  const fullName = k.full_name || `${k.first_name || ''} ${k.last_name || ''}`.trim() || 'Student';
  return {
    ...EMPTY_CHILD,
    id: k.id,
    dbId: k.id,
    studentId: k.student_id || k.id,
    name: fullName,
    firstName: k.first_name || fullName.split(' ')[0] || '',
    lastName: k.last_name || fullName.split(' ').slice(1).join(' ') || '',
    email: k.email || '',
    phone: k.phone || '',
    gender: k.gender || '—',
    dob: k.dob || '—',
    bloodGroup: k.blood_group || '—',
    admissionDate: k.admission_date || '—',
    expectedGraduation: k.expected_graduation || '—',
    avatar: k.avatar || EMPTY_CHILD.avatar,
    program: k.program_name || 'Undergraduate Program',
    department: k.department_name || 'Academic Department',
    faculty: k.faculty_name || 'University Faculty',
    yearLevel: k.year_level || 'Year 1',
    academicStatus: k.academic_status || 'Good Standing',
    cgpa: typeof k.cgpa === 'number' ? k.cgpa : (parseFloat(k.cgpa) || 0),
    creditsEarned: Number(k.credits_earned || 0),
    totalRequiredCredits: Number(k.total_required_credits || 132),
    attendanceRate: typeof k.attendance_rate === 'number' ? k.attendance_rate : (parseFloat(k.attendance_rate) || 0),
    academicAdvisor: {
      name: k.academic_advisor?.name || 'Department Academic Advisor',
      email: k.academic_advisor?.email || 'academic@beltei.edu.kh',
      office: k.academic_advisor?.office || 'Faculty Office',
      phone: k.academic_advisor?.phone || '+855 23 999 992'
    },
    dormitory: {
      residence: k.dormitory?.residence || 'Phnom Penh Residence',
      room: k.dormitory?.room || 'Standard'
    },
    schedule: Array.isArray(k.schedule) ? k.schedule : [],
    tuitionBalance: 0,
    currentCourses: [],
    attendanceLogs: [],
    assignments: [],
    publishedGrades: [],
    academicHistory: [],
    finance: {
      currentBalance: 0,
      termTuitionTotal: 0,
      scholarshipWaiver: 0,
      netAmountDue: 0,
      invoices: [],
      payments: []
    }
  };
};

export const ParentPortalProvider = ({ children }) => {
  const { parent, isAuthenticated } = useParentAuth();

  const [universityInfo, setUniversityInfo] = useState({
    name: 'BELTEI International University',
    code: 'BIU',
    logo: '/beltei_logo.png',
    term: 'Semester 2 (2025-2026)'
  });

  const [childrenList, setChildrenList] = useState([]);
  const [activeChildId, setActiveChildIdState] = useState('');
  const [announcements, setAnnouncements] = useState([]);
  const [notifications, setNotifications] = useState([]);

  // Sync University branding & browser title dynamically
  useEffect(() => {
    api.getUniversityInfo()
      .then((info) => {
        if (info && info.name) {
          setUniversityInfo(info);
          if (typeof document !== 'undefined') {
            document.title = `${info.name} | Parent Portal`;
            if (info.logo) {
              document.querySelectorAll("link[rel*='icon']").forEach((l) => { l.href = info.logo; });
            }
          }
        }
      })
      .catch(() => {});
  }, []);

  const hydrateChildDetails = useCallback(async (childObj) => {
    const targetId = childObj.dbId || childObj.id;
    const [coursesRes, gradesRes, attRes, asgnRes, invRes, payRes] = await Promise.allSettled([
      api.getChildCourses(targetId),
      api.getChildGrades(targetId),
      api.getChildAttendance(targetId),
      api.getChildAssignments(targetId),
      api.getChildInvoices(targetId),
      api.getChildPayments(targetId)
    ]);

    const next = { ...childObj };

    if (coursesRes.status === 'fulfilled' && Array.isArray(coursesRes.value)) {
      next.currentCourses = coursesRes.value.map((c) => ({
        id: c.id || c.class_id || c.code,
        code: c.code || c.course_code || 'COURSE',
        name: c.name || c.course_name || 'Enrolled Course',
        instructor: c.instructor || c.teacher_name || 'Faculty Instructor',
        credits: c.credits || 3,
        room: c.room || 'Assigned Room',
        schedule: c.schedule || 'TBA',
        attendanceRate: c.attendance_rate ?? c.attendanceRate ?? next.attendanceRate,
        midtermScore: c.midterm_score ?? c.midtermScore ?? null,
        publishedGrade: c.publishedGrade || null,
        publishedTotal: c.publishedTotal ?? null,
        status: c.status || 'Active',
        syllabus: c.syllabus || ''
      }));
    }

    if (gradesRes.status === 'fulfilled' && Array.isArray(gradesRes.value)) {
      next.publishedGrades = gradesRes.value;
      const gradeByCode = {};
      gradesRes.value.forEach((g) => {
        if (g.course_code) gradeByCode[g.course_code] = g;
      });
      if (next.currentCourses.length > 0) {
        next.currentCourses = next.currentCourses.map((c) => {
          const matched = gradeByCode[c.code];
          if (!matched) return c;
          return {
            ...c,
            midtermScore: matched.midterm ?? c.midtermScore,
            publishedGrade: matched.grade || c.publishedGrade,
            publishedTotal: matched.total ?? c.publishedTotal
          };
        });
      }
      if (gradesRes.value.length > 0) {
        const totalCr = gradesRes.value.reduce((acc, g) => acc + (Number(g.credits) || 3), 0);
        const totalQp = gradesRes.value.reduce((acc, g) => acc + ((Number(g.credits) || 3) * (Number(g.grade_point) || 0)), 0);
        const termGpa = totalCr > 0 ? Number((totalQp / totalCr).toFixed(2)) : next.cgpa;
        next.academicHistory = [
          {
            semester: 'Semester 2 (2025-2026) — Published',
            termGpa,
            cumulativeGpa: next.cgpa || termGpa,
            credits: totalCr,
            status: next.academicStatus || 'Good Standing',
            courses: gradesRes.value.map((g) => ({
              code: g.course_code,
              name: g.course_name,
              credits: g.credits || 3,
              grade: g.grade || 'N/A',
              points: Number(g.grade_point ?? 0),
              total: g.total,
              status: g.status
            }))
          }
        ];
      } else {
        next.academicHistory = [];
      }
    }

    if (attRes.status === 'fulfilled' && attRes.value) {
      const att = attRes.value;
      if (typeof att.overall_rate === 'number') {
        next.attendanceRate = att.overall_rate;
      }
      if (Array.isArray(att.records)) {
        next.attendanceLogs = att.records.map((r) => ({
          id: r.id,
          date: r.date,
          course: r.course_code || r.course || 'Class Session',
          status: r.status,
          time: r.time_slot || 'Scheduled',
          topic: r.remarks || ''
        }));
      }
    }

    if (asgnRes.status === 'fulfilled' && Array.isArray(asgnRes.value)) {
      next.assignments = asgnRes.value;
    }

    const mappedPayments = (payRes.status === 'fulfilled' && Array.isArray(payRes.value))
      ? payRes.value.map((p) => ({
          id: p.id,
          receiptNo: p.receipt_no || `RCP-${p.transaction_id || p.id}`,
          invoiceNo: p.invoice_number || p.invoice_id || '',
          date: (p.paid_at || '').slice(0, 10) || '—',
          method: p.payment_method || 'ABA KHQR',
          amount: Number(p.amount || 0),
          status: p.status === 'Completed' ? 'Cleared' : (p.status || 'Cleared')
        }))
      : [];

    if (invRes.status === 'fulfilled' && Array.isArray(invRes.value)) {
      const mappedInvoices = invRes.value.map((inv) => ({
        id: inv.id,
        invoiceNo: inv.invoice_number || inv.id,
        term: inv.term || 'Semester 2 (2025-2026)',
        dueDate: inv.due_date || '',
        subtotal: Number(inv.subtotal ?? inv.total_amount ?? 0),
        scholarshipAmount: Number(inv.scholarship_amount ?? inv.discount_amount ?? 0),
        amount: Number(inv.total_amount || 0),
        paidAmount: Number(inv.paid_amount || 0),
        balance: Number(inv.balance || 0),
        status: inv.status === 'Paid' ? 'Paid in Full' : (inv.status || 'Unpaid'),
        description: inv.title || 'Tuition & Fees'
      }));
      const totalBal = mappedInvoices.reduce((acc, inv) => acc + (inv.status === 'Paid in Full' ? 0 : inv.balance), 0);
      const grossTuition = mappedInvoices.reduce((acc, inv) => acc + inv.subtotal, 0);
      const totalWaiver = mappedInvoices.reduce((acc, inv) => acc + inv.scholarshipAmount, 0);
      const totalPaid = mappedInvoices.reduce((acc, inv) => acc + inv.paidAmount, 0);
      next.tuitionBalance = totalBal;
      next.finance = {
        currentBalance: totalBal,
        termTuitionTotal: grossTuition,
        scholarshipWaiver: totalWaiver,
        netAmountDue: totalPaid,
        invoices: mappedInvoices,
        payments: mappedPayments
      };
    } else {
      next.finance = { ...next.finance, payments: mappedPayments };
    }

    return next;
  }, []);

  // Live FastAPI Backend Synchronization whenever Parent logs in or switches account
  const syncParentData = useCallback(async () => {
    if (!isAuthenticated || !localStorage.getItem('access_token')) return;
    try {
      const [kidsRes, notifsRes, annsRes] = await Promise.allSettled([
        api.getChildren(),
        api.getNotifications(),
        api.getAnnouncements()
      ]);

      if (kidsRes.status === 'fulfilled' && Array.isArray(kidsRes.value)) {
        const baseList = kidsRes.value.map((k) => buildChildFromBackend(k));
        const hydrated = await Promise.all(baseList.map((child) => hydrateChildDetails(child)));
        setChildrenList(hydrated);
        if (hydrated.length > 0) {
          setActiveChildIdState((prevId) =>
            hydrated.some((c) => c.id === prevId || c.studentId === prevId) ? prevId : hydrated[0].id
          );
        } else {
          setActiveChildIdState('');
        }
      }

      if (annsRes.status === 'fulfilled' && Array.isArray(annsRes.value)) {
        setAnnouncements(annsRes.value.map((a) => ({
          id: a.id,
          title: a.title,
          content: a.content,
          body: a.content,
          category: a.category || 'Academic',
          priority: a.priority || 'Normal',
          date: a.date || '',
          author: a.author || 'University Administration',
          audience: a.target_audience || a.targetAudience || 'All Campus',
          pinned: Boolean(a.is_pinned ?? a.isPinned)
        })));
      }

      if (notifsRes.status === 'fulfilled' && Array.isArray(notifsRes.value)) {
        setNotifications(
          notifsRes.value.map((n) => ({
            id: n.id,
            title: n.title,
            message: n.message,
            category: n.category || n.type || 'academic',
            time: n.time || 'Just now',
            unread: !n.is_read,
            read: Boolean(n.is_read),
            link: n.link || '/dashboard'
          }))
        );
      }
    } catch (err) {
      console.warn('Parent backend sync warning:', err.message);
    }
  }, [isAuthenticated, hydrateChildDetails]);

  useEffect(() => {
    if (isAuthenticated) {
      syncParentData();
    } else {
      setChildrenList([]);
      setActiveChildIdState('');
      setNotifications([]);
      setAnnouncements([]);
    }
  }, [isAuthenticated, parent?.id, syncParentData]);

  // Current active child (strictly from live backend childrenList)
  const activeChild =
    childrenList.find((c) => c.id === activeChildId || c.studentId === activeChildId) ||
    childrenList[0] ||
    EMPTY_CHILD;

  const switchActiveChild = (childId) => {
    const target = childrenList.find((c) => c.id === childId || c.studentId === childId);
    if (target) {
      setActiveChildIdState(target.id);
      toast.success(`Switched active view to ${target.name} (${target.yearLevel})`);
    }
  };

  // Pay invoice for active child (real backend persistence — never fake success on error)
  const payChildInvoice = async (invoiceNo, method) => {
    const invoiceTarget = activeChild?.finance?.invoices?.find((i) => i.invoiceNo === invoiceNo || i.id === invoiceNo);
    const amountToPay = invoiceTarget?.balance || invoiceTarget?.amount || 0;
    if (!invoiceTarget || amountToPay <= 0) {
      toast.error('No payable balance found for this invoice.');
      return false;
    }

    try {
      await api.payInvoice({
        invoice_id: invoiceTarget.id,
        student_id: activeChild.dbId || activeChild.id,
        amount: amountToPay,
        payment_method: method || 'Credit Card (Visa)'
      });
      toast.success(`Payment authorized for ${invoiceNo} ($${amountToPay}). Synced with University Bursar!`);
      await syncParentData();
      return true;
    } catch (e) {
      toast.error(e?.message || 'Payment authorization failed. Please contact the Bursar office.');
      return false;
    }
  };

  const markNotificationRead = async (notifId) => {
    try {
      await api.markNotificationRead(notifId);
    } catch (_) {}
    setNotifications((prev) => prev.map((n) => (n.id === notifId ? { ...n, unread: false, read: true } : n)));
  };

  const markAllNotificationsAsRead = async () => {
    try {
      await api.markAllNotificationsRead();
    } catch (_) {}
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false, read: true })));
    toast.success('All notifications marked as read.');
  };

  return (
    <ParentPortalContext.Provider
      value={{
        universityInfo,
        childrenList,
        activeChild,
        activeChildId,
        switchActiveChild,
        payChildInvoice,
        announcements,
        notifications,
        markNotificationRead,
        markAllNotificationsRead: markAllNotificationsAsRead,
        markAllNotificationsAsRead,
        syncParentData
      }}
    >
      {children}
    </ParentPortalContext.Provider>
  );
};

export const useParentPortal = () => {
  const context = useContext(ParentPortalContext);
  if (!context) {
    throw new Error('useParentPortal must be used within a ParentPortalProvider');
  }
  return context;
};

export default ParentPortalContext;

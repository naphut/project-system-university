import React, { useState, useMemo } from 'react';
import {
  Users,
  CalendarCheck,
  CircleDollarSign,
  Award,
  Plus,
  Download,
  Search,
  Edit2,
  Trash2,
  XCircle,
  Clock,
  Building,
  Calendar,
  Star,
  AlertCircle,
  UserCheck,
  FileSpreadsheet,
  Check
} from 'lucide-react';
import { useUniversity } from '../../context/UniversityContext';
import Tabs from '../../components/common/Tabs';
import DataTable from '../../components/common/DataTable';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import StatCard from '../../components/common/StatCard';
import toast from 'react-hot-toast';

export const HRManagement = () => {
  const {
    employees,
    leaves,
    payrolls,
    appraisals,
    addEmployee,
    updateEmployee,
    deleteEmployee,
    requestLeave,
    approveLeave,
    rejectLeave,
    deleteLeave,
    createPayroll,
    disbursePayroll,
    deletePayroll,
    addAppraisal,
    updateAppraisal,
    deleteAppraisal
  } = useUniversity();

  const [activeTab, setActiveTab] = useState('employees');

  // Filter States - Employees
  const [staffSearch, setStaffSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Filter States - Leaves
  const [leaveSearch, setLeaveSearch] = useState('');
  const [leaveStatusFilter, setLeaveStatusFilter] = useState('ALL');
  const [leaveTypeFilter, setLeaveTypeFilter] = useState('ALL');

  // Filter States - Payrolls
  const [payrollSearch, setPayrollSearch] = useState('');
  const [payrollStatusFilter, setPayrollStatusFilter] = useState('ALL');

  // Filter States - Appraisals
  const [appraisalSearch, setAppraisalSearch] = useState('');
  const [appraisalRatingFilter, setAppraisalRatingFilter] = useState('ALL');

  // Modal Visibility States
  const [addEmpModalOpen, setAddEmpModalOpen] = useState(false);
  const [editEmpModalOpen, setEditEmpModalOpen] = useState(false);
  const [leaveModalOpen, setLeaveModalOpen] = useState(false);
  const [payrollModalOpen, setPayrollModalOpen] = useState(false);
  const [addAppraisalModalOpen, setAddAppraisalModalOpen] = useState(false);
  const [editAppraisalModalOpen, setEditAppraisalModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  // Selected Records for Editing/Deleting
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [selectedAppraisal, setSelectedAppraisal] = useState(null);
  const [itemToDelete, setItemToDelete] = useState(null); // { type: 'employee' | 'leave' | 'payroll' | 'appraisal', id: string, name: string }

  // Form States
  const initialEmpFormData = {
    name: '',
    email: '',
    phone: '',
    department: 'School of Engineering',
    position: 'Assistant Professor',
    type: 'Faculty',
    salary: 85000,
    joinDate: new Date().toISOString().split('T')[0],
    status: 'Active'
  };
  const [empFormData, setEmpFormData] = useState(initialEmpFormData);

  const initialLeaveFormData = {
    employeeId: '',
    employeeName: '',
    department: '',
    type: 'Annual Leave',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
    days: 7,
    reason: ''
  };
  const [leaveFormData, setLeaveFormData] = useState(initialLeaveFormData);

  const initialPayrollFormData = {
    month: 'March 2026',
    totalEmployees: employees.length || 480,
    totalDisbursed: 2840000,
    status: 'Disbursed',
    disbursementDate: new Date().toISOString().split('T')[0],
    paymentMethod: 'Direct Deposit ACH / Automated Wire',
    notes: 'Regular monthly faculty & staff compensation cycle'
  };
  const [payrollFormData, setPayrollFormData] = useState(initialPayrollFormData);

  const initialAppraisalFormData = {
    employeeId: '',
    employeeName: '',
    department: 'School of Engineering',
    position: 'Professor',
    period: 'Academic Year 2025-2026',
    rating: 'Exceeds Expectations',
    score: 4.8,
    researchOutput: 'Peer-reviewed journal publications & faculty mentorship',
    studentEvaluation: 4.7,
    notes: 'Commendable dedication to student success and departmental research'
  };
  const [appraisalFormData, setAppraisalFormData] = useState(initialAppraisalFormData);

  // Departments List
  const departments = useMemo(() => {
    const set = new Set([
      'School of Engineering',
      'School of Business',
      'School of Medicine',
      'Faculty of Law',
      'College of Arts & Sciences',
      'University Administration',
      'Information Technology',
      'Academic Affairs'
    ]);
    employees.forEach(e => { if (e.department) set.add(e.department); });
    return Array.from(set);
  }, [employees]);

  // Metrics Calculations
  const totalStaff = employees.length;
  const activeStaff = useMemo(() => employees.filter(e => (e.status || 'Active').toLowerCase() === 'active').length, [employees]);
  const pendingLeaves = useMemo(() => leaves.filter(l => (l.status || 'Pending').toLowerCase() === 'pending').length, [leaves]);
  const monthlyPayrollBudget = useMemo(() => {
    if (payrolls.length > 0) {
      return Number(payrolls[0].totalDisbursed ?? payrolls[0].total_disbursed ?? 2840000);
    }
    return Math.round(employees.reduce((acc, e) => acc + (Number(e.salary || 75000) / 12), 0));
  }, [payrolls, employees]);

  // Tabs Configuration
  const tabs = [
    { id: 'employees', label: 'Faculty & Staff Directory', icon: Users, count: employees.length },
    { id: 'leaves', label: 'Leave Requests & Approvals', icon: CalendarCheck, count: pendingLeaves > 0 ? pendingLeaves : leaves.length },
    { id: 'payrolls', label: 'Payroll & Compensation', icon: CircleDollarSign, count: payrolls.length },
    { id: 'performance', label: 'Performance Appraisals', icon: Award, count: appraisals.length }
  ];

  // Filtered Lists
  const filteredEmployees = useMemo(() => {
    return employees.filter(e => {
      const matchSearch = !staffSearch ||
        (e.name || '').toLowerCase().includes(staffSearch.toLowerCase()) ||
        (e.email || '').toLowerCase().includes(staffSearch.toLowerCase()) ||
        (e.position || '').toLowerCase().includes(staffSearch.toLowerCase()) ||
        (e.employeeCode || e.employee_code || e.id || '').toLowerCase().includes(staffSearch.toLowerCase());

      const matchDept = deptFilter === 'ALL' || e.department === deptFilter;
      const matchType = typeFilter === 'ALL' || (e.type || 'Faculty').toLowerCase() === typeFilter.toLowerCase();
      const matchStatus = statusFilter === 'ALL' || (e.status || 'Active').toLowerCase() === statusFilter.toLowerCase();

      return matchSearch && matchDept && matchType && matchStatus;
    });
  }, [employees, staffSearch, deptFilter, typeFilter, statusFilter]);

  const filteredLeaves = useMemo(() => {
    return leaves.filter(l => {
      const matchSearch = !leaveSearch ||
        (l.employeeName || l.employee_name || '').toLowerCase().includes(leaveSearch.toLowerCase()) ||
        (l.department || '').toLowerCase().includes(leaveSearch.toLowerCase()) ||
        (l.reason || '').toLowerCase().includes(leaveSearch.toLowerCase());

      const matchStatus = leaveStatusFilter === 'ALL' || (l.status || 'Pending').toLowerCase() === leaveStatusFilter.toLowerCase();
      const matchType = leaveTypeFilter === 'ALL' || l.type === leaveTypeFilter;

      return matchSearch && matchStatus && matchType;
    });
  }, [leaves, leaveSearch, leaveStatusFilter, leaveTypeFilter]);

  const filteredPayrolls = useMemo(() => {
    return payrolls.filter(p => {
      const matchSearch = !payrollSearch ||
        (p.month || '').toLowerCase().includes(payrollSearch.toLowerCase()) ||
        (p.id || '').toLowerCase().includes(payrollSearch.toLowerCase()) ||
        (p.paymentMethod || p.payment_method || '').toLowerCase().includes(payrollSearch.toLowerCase());

      const matchStatus = payrollStatusFilter === 'ALL' || (p.status || 'Disbursed').toLowerCase() === payrollStatusFilter.toLowerCase();

      return matchSearch && matchStatus;
    });
  }, [payrolls, payrollSearch, payrollStatusFilter]);

  const filteredAppraisals = useMemo(() => {
    return appraisals.filter(a => {
      const matchSearch = !appraisalSearch ||
        (a.employeeName || a.employee_name || '').toLowerCase().includes(appraisalSearch.toLowerCase()) ||
        (a.department || '').toLowerCase().includes(appraisalSearch.toLowerCase()) ||
        (a.position || '').toLowerCase().includes(appraisalSearch.toLowerCase()) ||
        (a.period || '').toLowerCase().includes(appraisalSearch.toLowerCase());

      const matchRating = appraisalRatingFilter === 'ALL' || a.rating === appraisalRatingFilter;

      return matchSearch && matchRating;
    });
  }, [appraisals, appraisalSearch, appraisalRatingFilter]);

  // Modal Handlers - Employee
  const handleOpenAddEmployee = () => {
    setEmpFormData(initialEmpFormData);
    setAddEmpModalOpen(true);
  };

  const handleSaveAddEmployee = async (e) => {
    e.preventDefault();
    if (!empFormData.name || !empFormData.email) {
      toast.error('Please provide staff name and valid email');
      return;
    }
    await addEmployee(empFormData);
    setAddEmpModalOpen(false);
  };

  const handleOpenEditEmployee = (emp) => {
    setSelectedEmployee(emp);
    setEmpFormData({
      name: emp.name || '',
      email: emp.email || '',
      phone: emp.phone || '',
      department: emp.department || 'School of Engineering',
      position: emp.position || 'Assistant Professor',
      type: emp.type || 'Faculty',
      salary: Number(emp.salary ?? 85000),
      joinDate: emp.joinDate || emp.join_date || new Date().toISOString().split('T')[0],
      status: emp.status || 'Active'
    });
    setEditEmpModalOpen(true);
  };

  const handleSaveEditEmployee = async (e) => {
    e.preventDefault();
    if (!selectedEmployee) return;
    await updateEmployee(selectedEmployee.id, empFormData);
    setEditEmpModalOpen(false);
    setSelectedEmployee(null);
  };

  // Modal Handlers - Leave
  const handleOpenRequestLeave = (emp = null) => {
    if (emp) {
      setLeaveFormData({
        ...initialLeaveFormData,
        employeeId: emp.id || emp.employeeCode || emp.employee_code,
        employeeName: emp.name,
        department: emp.department || 'University Administration'
      });
    } else if (employees.length > 0) {
      setLeaveFormData({
        ...initialLeaveFormData,
        employeeId: employees[0].id || employees[0].employeeCode,
        employeeName: employees[0].name,
        department: employees[0].department || 'University Administration'
      });
    } else {
      setLeaveFormData(initialLeaveFormData);
    }
    setLeaveModalOpen(true);
  };

  const handleSaveRequestLeave = async (e) => {
    e.preventDefault();
    if (!leaveFormData.employeeName) {
      toast.error('Please select an employee for the leave request');
      return;
    }
    await requestLeave(leaveFormData);
    setLeaveModalOpen(false);
  };

  // Modal Handlers - Payroll
  const handleOpenCreatePayroll = () => {
    const currentMonth = new Date().toLocaleString('default', { month: 'long', year: 'numeric' });
    setPayrollFormData({
      ...initialPayrollFormData,
      month: currentMonth,
      totalEmployees: employees.length || 480,
      totalDisbursed: monthlyPayrollBudget || 2840000
    });
    setPayrollModalOpen(true);
  };

  const handleSaveCreatePayroll = async (e) => {
    e.preventDefault();
    await createPayroll(payrollFormData);
    setPayrollModalOpen(false);
  };

  // Modal Handlers - Appraisal
  const handleOpenAddAppraisal = (emp = null) => {
    if (emp) {
      setAppraisalFormData({
        ...initialAppraisalFormData,
        employeeId: emp.id || emp.employeeCode || emp.employee_code,
        employeeName: emp.name,
        department: emp.department || 'School of Engineering',
        position: emp.position || 'Professor'
      });
    } else if (employees.length > 0) {
      setAppraisalFormData({
        ...initialAppraisalFormData,
        employeeId: employees[0].id || employees[0].employeeCode,
        employeeName: employees[0].name,
        department: employees[0].department || 'School of Engineering',
        position: employees[0].position || 'Professor'
      });
    } else {
      setAppraisalFormData(initialAppraisalFormData);
    }
    setAddAppraisalModalOpen(true);
  };

  const handleSaveAddAppraisal = async (e) => {
    e.preventDefault();
    if (!appraisalFormData.employeeName) {
      toast.error('Please select an employee for the performance appraisal');
      return;
    }
    await addAppraisal(appraisalFormData);
    setAddAppraisalModalOpen(false);
  };

  const handleOpenEditAppraisal = (app) => {
    setSelectedAppraisal(app);
    setAppraisalFormData({
      employeeId: app.employeeId || app.employee_id || '',
      employeeName: app.employeeName || app.employee_name || '',
      department: app.department || 'School of Engineering',
      position: app.position || 'Professor',
      period: app.period || 'Academic Year 2025-2026',
      rating: app.rating || 'Exceeds Expectations',
      score: Number(app.score ?? 4.8),
      researchOutput: app.researchOutput || app.research_output || '',
      studentEvaluation: Number(app.studentEvaluation ?? app.student_evaluation ?? 4.8),
      notes: app.notes || ''
    });
    setEditAppraisalModalOpen(true);
  };

  const handleSaveEditAppraisal = async (e) => {
    e.preventDefault();
    if (!selectedAppraisal) return;
    await updateAppraisal(selectedAppraisal.id, appraisalFormData);
    setEditAppraisalModalOpen(false);
    setSelectedAppraisal(null);
  };

  // Delete Handlers
  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;
    const { type, id } = itemToDelete;

    if (type === 'employee') {
      await deleteEmployee(id);
    } else if (type === 'leave') {
      await deleteLeave(id);
    } else if (type === 'payroll') {
      await deletePayroll(id);
    } else if (type === 'appraisal') {
      await deleteAppraisal(id);
    }

    setDeleteModalOpen(false);
    setItemToDelete(null);
  };

  // CSV Export Functions
  const exportStaffCSV = () => {
    const headers = ['Employee Code', 'Full Name', 'Official Email', 'Phone', 'Department', 'Position', 'Classification', 'Annual Salary', 'Join Date', 'Status'];
    const rows = employees.map(e => [
      `"${e.employeeCode || e.employee_code || e.id}"`,
      `"${e.name}"`,
      `"${e.email || ''}"`,
      `"${e.phone || ''}"`,
      `"${e.department || ''}"`,
      `"${e.position || ''}"`,
      `"${e.type || 'Faculty'}"`,
      Number(e.salary ?? 0),
      `"${e.joinDate || e.join_date || ''}"`,
      `"${e.status || 'Active'}"`
    ]);

    downloadCSV(headers, rows, `Apex_Staff_Directory_${new Date().toISOString().split('T')[0]}.csv`);
    toast.success('Staff directory exported to CSV');
  };

  const exportLeavesCSV = () => {
    const headers = ['Leave ID', 'Staff Name', 'Department', 'Leave Type', 'Start Date', 'End Date', 'Days', 'Reason', 'Status', 'Approved By'];
    const rows = leaves.map(l => [
      `"${l.id}"`,
      `"${l.employeeName || l.employee_name || ''}"`,
      `"${l.department || ''}"`,
      `"${l.type || ''}"`,
      `"${l.startDate || l.start_date || ''}"`,
      `"${l.endDate || l.end_date || ''}"`,
      Number(l.days ?? 1),
      `"${(l.reason || '').replace(/"/g, '""')}"`,
      `"${l.status || 'Pending'}"`,
      `"${l.approvedBy || l.approved_by || '-'}"`
    ]);

    downloadCSV(headers, rows, `Apex_Leave_Petitions_${new Date().toISOString().split('T')[0]}.csv`);
    toast.success('Leave requests exported to CSV');
  };

  const exportPayrollCSV = (specificCycle = null) => {
    const dataToExport = specificCycle ? [specificCycle] : payrolls;
    const headers = ['Cycle ID', 'Payroll Month', 'Staff Headcount', 'Total Disbursed ($)', 'Disbursement Date', 'Payment Method', 'Status', 'Notes'];
    const rows = dataToExport.map(p => [
      `"${p.id}"`,
      `"${p.month}"`,
      Number(p.totalEmployees ?? p.total_employees ?? 0),
      Number(p.totalDisbursed ?? p.total_disbursed ?? 0),
      `"${p.disbursementDate || p.disbursement_date || ''}"`,
      `"${p.paymentMethod || p.payment_method || ''}"`,
      `"${p.status || 'Disbursed'}"`,
      `"${(p.notes || '').replace(/"/g, '""')}"`
    ]);

    const filename = specificCycle
      ? `Apex_Direct_Deposit_Manifest_${specificCycle.month.replace(/\s+/g, '_')}.csv`
      : `Apex_Payroll_Cycles_${new Date().toISOString().split('T')[0]}.csv`;

    downloadCSV(headers, rows, filename);
    toast.success('Direct Deposit manifest exported');
  };

  const exportAppraisalsCSV = () => {
    const headers = ['Appraisal ID', 'Staff Name', 'Department', 'Position', 'Academic Period', 'Overall Score', 'Performance Rating', 'Student Eval Score', 'Research Output', 'Notes'];
    const rows = appraisals.map(a => [
      `"${a.id}"`,
      `"${a.employeeName || a.employee_name || ''}"`,
      `"${a.department || ''}"`,
      `"${a.position || ''}"`,
      `"${a.period || ''}"`,
      Number(a.score ?? 0),
      `"${a.rating || ''}"`,
      Number(a.studentEvaluation ?? a.student_evaluation ?? 0),
      `"${(a.researchOutput || a.research_output || '').replace(/"/g, '""')}"`,
      `"${(a.notes || '').replace(/"/g, '""')}"`
    ]);

    downloadCSV(headers, rows, `Apex_Performance_Appraisals_${new Date().toISOString().split('T')[0]}.csv`);
    toast.success('Performance appraisals exported to CSV');
  };

  const downloadCSV = (headers, rows, filename) => {
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Staff Table Column Definitions
  const employeeColumns = [
    {
      header: 'Staff Member',
      accessor: 'name',
      render: (r) => {
        const initials = (r.name || 'Staff')
          .split(' ')
          .map(n => n[0])
          .slice(0, 2)
          .join('')
          .toUpperCase();
        return (
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-bold text-xs flex items-center justify-center shadow-xs shrink-0">
              {initials}
            </div>
            <div>
              <span className="font-bold text-slate-900 block text-sm leading-tight">{r.name}</span>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="font-mono text-[11px] text-blue-600 font-semibold bg-blue-50 px-1.5 py-0.2 rounded border border-blue-100/60">
                  {r.employeeCode || r.employee_code || r.id}
                </span>
                <span className="text-xs text-slate-400">{r.email}</span>
              </div>
            </div>
          </div>
        );
      }
    },
    {
      header: 'Department & Role',
      accessor: 'department',
      render: (r) => (
        <div>
          <span className="font-semibold text-slate-800 text-xs block">{r.position}</span>
          <span className="text-slate-500 text-[11px] flex items-center gap-1 mt-0.5">
            <Building className="w-3 h-3 text-slate-400" />
            {r.department}
          </span>
        </div>
      )
    },
    {
      header: 'Classification',
      accessor: 'type',
      render: (r) => {
        const type = r.type || 'Faculty';
        const badgeColors = {
          Faculty: 'bg-indigo-50 text-indigo-700 border-indigo-200 ring-indigo-600/20',
          Administrative: 'bg-emerald-50 text-emerald-700 border-emerald-200 ring-emerald-600/20',
          Executive: 'bg-purple-50 text-purple-700 border-purple-200 ring-purple-600/20',
          Technical: 'bg-cyan-50 text-cyan-700 border-cyan-200 ring-cyan-600/20',
          Support: 'bg-slate-100 text-slate-700 border-slate-200 ring-slate-600/20'
        };
        return (
          <span className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${badgeColors[type] || 'bg-slate-100 text-slate-700'}`}>
            {type}
          </span>
        );
      }
    },
    {
      header: 'Compensation',
      accessor: 'salary',
      render: (r) => {
        const annual = Number(r.salary || 0);
        const monthly = Math.round(annual / 12);
        return (
          <div>
            <span className="font-mono font-bold text-slate-900 text-xs block">
              ${annual.toLocaleString()} <span className="text-slate-400 font-normal">/ yr</span>
            </span>
            <span className="text-[11px] text-slate-400 font-mono">
              ~${monthly.toLocaleString()} / mo
            </span>
          </div>
        );
      }
    },
    {
      header: 'Status',
      accessor: 'status',
      render: (r) => {
        const s = r.status || 'Active';
        if (s === 'On Leave') {
          return (
            <span className="px-2.5 py-1 rounded-lg text-xs font-bold border bg-amber-50 text-amber-700 border-amber-200 ring-amber-600/20 inline-flex items-center gap-1">
              <Clock className="w-3 h-3 text-amber-600" />
              On Leave
            </span>
          );
        }
        return <Badge status={s} />;
      }
    },
    {
      header: 'Actions',
      accessor: 'id',
      render: (r) => (
        <div className="flex items-center justify-end gap-1.5">
          <button
            onClick={() => handleOpenRequestLeave(r)}
            title="Request Leave for Staff"
            className="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-amber-50 transition-colors"
          >
            <Calendar className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleOpenAddAppraisal(r)}
            title="Record Appraisal"
            className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
          >
            <Star className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleOpenEditEmployee(r)}
            title="Edit Staff Member"
            className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => {
              setItemToDelete({
                type: 'employee',
                id: r.id,
                name: `${r.name} (${r.employeeCode || r.employee_code || r.id})`
              });
              setDeleteModalOpen(true);
            }}
            title="Delete Staff Member"
            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">HR Management</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Faculty & staff directory, annual/sabbatical leave petitions, monthly payroll disbursements, and performance appraisals
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              if (activeTab === 'leaves') exportLeavesCSV();
              else if (activeTab === 'payrolls') exportPayrollCSV();
              else if (activeTab === 'performance') exportAppraisalsCSV();
              else exportStaffCSV();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors shadow-xs"
          >
            <Download className="w-4 h-4 text-slate-500" />
            <span>Export CSV</span>
          </button>

          {activeTab === 'leaves' && (
            <button
              onClick={() => handleOpenRequestLeave()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-xs shadow-amber-500/20 transition-colors"
            >
              <CalendarCheck className="w-4 h-4" />
              <span>Submit Leave Request</span>
            </button>
          )}

          {activeTab === 'payrolls' && (
            <button
              onClick={handleOpenCreatePayroll}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs shadow-emerald-500/20 transition-colors"
            >
              <CircleDollarSign className="w-4 h-4" />
              <span>Run Payroll Cycle</span>
            </button>
          )}

          {activeTab === 'performance' && (
            <button
              onClick={() => handleOpenAddAppraisal()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold shadow-xs shadow-purple-500/20 transition-colors"
            >
              <Award className="w-4 h-4" />
              <span>Conduct Appraisal</span>
            </button>
          )}

          <button
            onClick={handleOpenAddEmployee}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs shadow-blue-500/20 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add Staff Member</span>
          </button>
        </div>
      </div>

      {/* 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Total University Workforce"
          value={totalStaff.toLocaleString()}
          subtitle={`${employees.filter(e => (e.type || 'Faculty') === 'Faculty').length} Faculty • ${employees.filter(e => (e.type || 'Faculty') !== 'Faculty').length} Support Staff`}
          icon={Users}
          iconBg="bg-blue-50 text-blue-600"
          gradient="from-blue-500 to-indigo-600"
          onClick={() => setActiveTab('employees')}
        />

        <StatCard
          title="Active Staff on Duty"
          value={activeStaff.toLocaleString()}
          subtitle={`${totalStaff - activeStaff} on leave or inactive`}
          icon={UserCheck}
          iconBg="bg-emerald-50 text-emerald-600"
          gradient="from-emerald-500 to-teal-600"
          onClick={() => setActiveTab('employees')}
        />

        <StatCard
          title="Pending Leave Petitions"
          value={pendingLeaves.toString()}
          subtitle={pendingLeaves > 0 ? "Requires Academic HR approval" : "All leave petitions processed"}
          icon={CalendarCheck}
          iconBg={pendingLeaves > 0 ? "bg-amber-50 text-amber-600" : "bg-slate-50 text-slate-600"}
          gradient={pendingLeaves > 0 ? "from-amber-500 to-orange-600" : "from-slate-400 to-slate-500"}
          onClick={() => setActiveTab('leaves')}
        />

        <StatCard
          title="Monthly Payroll Budget"
          value={`$${(monthlyPayrollBudget / 1000000).toFixed(2)}M`}
          subtitle={`${payrolls.length} recorded cycles • Direct Deposit ACH`}
          icon={CircleDollarSign}
          iconBg="bg-indigo-50 text-indigo-600"
          gradient="from-indigo-500 to-purple-600"
          onClick={() => setActiveTab('payrolls')}
        />
      </div>

      {/* Navigation Tabs */}
      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {/* TAB 1: FACULTY & STAFF DIRECTORY */}
      {activeTab === 'employees' && (
        <div className="space-y-4">
          {/* Search & Filter Toolbar */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={staffSearch}
                onChange={(e) => setStaffSearch(e.target.value)}
                placeholder="Search staff by name, code, title, or email..."
                className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="ALL">All Departments</option>
                {departments.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>

              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="ALL">All Classifications</option>
                <option value="Faculty">Faculty</option>
                <option value="Administrative">Administrative</option>
                <option value="Executive">Executive</option>
                <option value="Technical">Technical</option>
                <option value="Support">Support</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="ALL">All Statuses</option>
                <option value="Active">Active</option>
                <option value="On Leave">On Leave</option>
                <option value="Inactive">Inactive</option>
              </select>

              {(staffSearch || deptFilter !== 'ALL' || typeFilter !== 'ALL' || statusFilter !== 'ALL') && (
                <button
                  onClick={() => {
                    setStaffSearch('');
                    setDeptFilter('ALL');
                    setTypeFilter('ALL');
                    setStatusFilter('ALL');
                  }}
                  className="px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* Directory DataTable */}
          <DataTable
            columns={employeeColumns}
            data={filteredEmployees}
            searchPlaceholder="Search filtered staff..."
          />
        </div>
      )}

      {/* TAB 2: LEAVE REQUESTS & APPROVALS */}
      {activeTab === 'leaves' && (
        <div className="space-y-4">
          {/* Search & Filter Toolbar */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={leaveSearch}
                onChange={(e) => setLeaveSearch(e.target.value)}
                placeholder="Search leaves by staff name, department, or reason..."
                className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={leaveStatusFilter}
                onChange={(e) => setLeaveStatusFilter(e.target.value)}
                className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="ALL">All Statuses</option>
                <option value="Pending">Pending Review</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>

              <select
                value={leaveTypeFilter}
                onChange={(e) => setLeaveTypeFilter(e.target.value)}
                className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="ALL">All Leave Types</option>
                <option value="Annual Leave">Annual Leave</option>
                <option value="Sabbatical Leave">Sabbatical Leave</option>
                <option value="Medical Leave">Medical Leave</option>
                <option value="Academic Research">Academic Research</option>
                <option value="Maternity / Paternity">Maternity / Paternity</option>
              </select>

              {(leaveSearch || leaveStatusFilter !== 'ALL' || leaveTypeFilter !== 'ALL') && (
                <button
                  onClick={() => {
                    setLeaveSearch('');
                    setLeaveStatusFilter('ALL');
                    setLeaveTypeFilter('ALL');
                  }}
                  className="px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* Leaves Cards / Ledger */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                Staff Leave Petitions & Absence Workflows ({filteredLeaves.length})
              </h3>
              <button
                onClick={() => handleOpenRequestLeave()}
                className="inline-flex items-center gap-1 px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 text-xs font-bold rounded-xl transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Submit Petition</span>
              </button>
            </div>

            {filteredLeaves.length === 0 ? (
              <div className="py-12 text-center text-slate-400">
                <CalendarCheck className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                <p className="font-semibold text-sm">No leave records match the filters</p>
                <p className="text-xs text-slate-400 mt-1">Submit a new leave petition or adjust search parameters.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 text-xs">
                {filteredLeaves.map((l) => (
                  <div key={l.id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm">{l.employeeName || l.employee_name}</span>
                        <span className="font-mono text-[10px] text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-100">
                          {l.id}
                        </span>
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 text-slate-700">
                          {l.type}
                        </span>
                      </div>
                      <p className="text-slate-500 text-xs">
                        <span className="font-medium text-slate-700">{l.department}</span> • {l.startDate || l.start_date} to {l.endDate || l.end_date} (
                        <span className="font-bold text-slate-800">{l.days} days</span>)
                      </p>
                      {l.reason && (
                        <p className="text-slate-600 italic text-xs bg-slate-50 p-2 rounded-lg border border-slate-100 mt-1">
                          "{l.reason}"
                        </p>
                      )}
                      {(l.approvedBy || l.approved_by) && (
                        <p className="text-[11px] text-emerald-600 font-medium">
                          ✓ Signed by: {l.approvedBy || l.approved_by}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 self-start md:self-center shrink-0">
                      <Badge status={l.status} />

                      {l.status === 'Pending' && (
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => approveLeave(l.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg transition-colors shadow-xs"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Approve</span>
                          </button>
                          <button
                            onClick={() => rejectLeave(l.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg transition-colors shadow-xs"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Reject</span>
                          </button>
                        </div>
                      )}

                      <button
                        onClick={() => {
                          setItemToDelete({
                            type: 'leave',
                            id: l.id,
                            name: `Leave petition ${l.id} for ${l.employeeName || l.employee_name}`
                          });
                          setDeleteModalOpen(true);
                        }}
                        title="Delete Petition"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: PAYROLL & COMPENSATION */}
      {activeTab === 'payrolls' && (
        <div className="space-y-5">
          {/* Header Action Card */}
          <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded-2xl p-6 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-300">Automated Direct Deposit Engine</span>
              <h2 className="text-xl font-black tracking-tight">University Payroll & Compensation Ledger</h2>
              <p className="text-xs text-slate-300">
                Monthly disbursement cycles, automated ACH manifests, and faculty benefits reconciliation
              </p>
            </div>
            <button
              onClick={handleOpenCreatePayroll}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 transition-all self-start md:self-auto"
            >
              <CircleDollarSign className="w-4 h-4" />
              <span>Launch Payroll Run</span>
            </button>
          </div>

          {/* Payroll Search & Filter Toolbar */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={payrollSearch}
                onChange={(e) => setPayrollSearch(e.target.value)}
                placeholder="Search payroll cycles by month, reference ID, or payment channel..."
                className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={payrollStatusFilter}
                onChange={(e) => setPayrollStatusFilter(e.target.value)}
                className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="ALL">All Statuses</option>
                <option value="Disbursed">Disbursed</option>
                <option value="Draft">Draft / Scheduled</option>
              </select>

              {(payrollSearch || payrollStatusFilter !== 'ALL') && (
                <button
                  onClick={() => {
                    setPayrollSearch('');
                    setPayrollStatusFilter('ALL');
                  }}
                  className="px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* Payroll Cycles Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredPayrolls.map((p) => {
              const totalDisb = Number(p.totalDisbursed ?? p.total_disbursed ?? 0);
              const headcount = Number(p.totalEmployees ?? p.total_employees ?? 0);
              const isDisbursed = p.status === 'Disbursed';

              return (
                <div key={p.id} className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between hover:shadow-md transition-shadow">
                  <div>
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                      <div>
                        <h3 className="text-base font-bold text-slate-900">{p.month} Payroll Cycle</h3>
                        <span className="font-mono text-[11px] text-slate-400">ID: {p.id}</span>
                      </div>
                      <Badge status={p.status} />
                    </div>

                    <div className="mt-4 space-y-2.5 text-xs">
                      <div className="flex justify-between items-center">
                        <span className="text-slate-500">Staff Headcount:</span>
                        <span className="font-bold text-slate-800">{headcount} Personnel</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-slate-500">Disbursement Date:</span>
                        <span className="font-bold text-slate-800">{p.disbursementDate || p.disbursement_date}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-slate-500">Settlement Method:</span>
                        <span className="font-medium text-slate-700">{p.paymentMethod || p.payment_method}</span>
                      </div>
                      {p.notes && (
                        <div className="pt-1">
                          <p className="text-[11px] text-slate-500 italic bg-slate-50 p-2 rounded-lg border border-slate-100">
                            {p.notes}
                          </p>
                        </div>
                      )}
                      <div className="flex justify-between items-center pt-2 border-t border-slate-100 text-sm font-black text-emerald-600">
                        <span>Total Cycle Disbursed:</span>
                        <span className="text-base">${totalDisb.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 pt-3 border-t border-slate-100 flex items-center justify-between">
                    {!isDisbursed ? (
                      <button
                        onClick={() => disbursePayroll(p.id)}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg transition-colors shadow-xs"
                      >
                        Authorize & Disburse
                      </button>
                    ) : (
                      <button
                        onClick={() => exportPayrollCSV(p)}
                        className="text-xs text-blue-600 font-bold hover:underline inline-flex items-center gap-1"
                      >
                        <FileSpreadsheet className="w-3.5 h-3.5" />
                        <span>Direct Deposit ACH Manifest →</span>
                      </button>
                    )}

                    <button
                      onClick={() => {
                        setItemToDelete({
                          type: 'payroll',
                          id: p.id,
                          name: `${p.month} Payroll Cycle (${p.id})`
                        });
                        setDeleteModalOpen(true);
                      }}
                      title="Delete Payroll Cycle"
                      className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: PERFORMANCE APPRAISALS */}
      {activeTab === 'performance' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={appraisalSearch}
                onChange={(e) => setAppraisalSearch(e.target.value)}
                placeholder="Search evaluations by staff name, department, or period..."
                className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={appraisalRatingFilter}
                onChange={(e) => setAppraisalRatingFilter(e.target.value)}
                className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="ALL">All Performance Ratings</option>
                <option value="Outstanding Leadership">Outstanding Leadership</option>
                <option value="Exceeds Expectations">Exceeds Expectations</option>
                <option value="Meets Expectations">Meets Expectations</option>
                <option value="Needs Development">Needs Development</option>
              </select>

              {(appraisalSearch || appraisalRatingFilter !== 'ALL') && (
                <button
                  onClick={() => {
                    setAppraisalSearch('');
                    setAppraisalRatingFilter('ALL');
                  }}
                  className="px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* Appraisal Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredAppraisals.map((a) => {
              const score = Number(a.score ?? 4.5);
              const studentScore = Number(a.studentEvaluation ?? a.student_evaluation ?? 4.5);

              return (
                <div key={a.id} className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between hover:shadow-md transition-shadow">
                  <div>
                    <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
                      <div>
                        <span className="font-bold text-slate-900 text-base block">{a.employeeName || a.employee_name}</span>
                        <span className="text-xs text-slate-500">{a.position} • {a.department}</span>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="font-mono text-lg font-black text-indigo-600 block">{score.toFixed(1)} / 5.0</span>
                        <span className="font-mono text-[10px] text-slate-400">{a.period}</span>
                      </div>
                    </div>

                    <div className="mt-4 space-y-3 text-xs">
                      <div>
                        <span className="px-2.5 py-1 rounded-md text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 inline-block">
                          ★ {a.rating}
                        </span>
                      </div>

                      <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-2">
                        <div>
                          <span className="font-semibold text-slate-700 block">Research Output & Scholarly Contributions:</span>
                          <p className="text-slate-600 mt-0.5">{a.researchOutput || a.research_output || 'Active scholarship'}</p>
                        </div>
                        <div className="flex justify-between items-center pt-1 border-t border-slate-200/60">
                          <span className="text-slate-500">Student Course Evaluation:</span>
                          <span className="font-bold text-slate-800">{studentScore.toFixed(1)} / 5.0</span>
                        </div>
                      </div>

                      {a.notes && (
                        <p className="text-slate-600 italic text-xs">
                          Reviewer notes: "{a.notes}"
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="font-mono text-[10px] text-slate-400">ID: {a.id}</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleOpenEditAppraisal(a)}
                        title="Edit Appraisal"
                        className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          setItemToDelete({
                            type: 'appraisal',
                            id: a.id,
                            name: `Appraisal for ${a.employeeName || a.employee_name} (${a.period})`
                          });
                          setDeleteModalOpen(true);
                        }}
                        title="Delete Appraisal"
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MODAL 1: ADD EMPLOYEE */}
      <Modal
        isOpen={addEmpModalOpen}
        onClose={() => setAddEmpModalOpen(false)}
        title="Register Faculty & Staff Member"
        subtitle="Create official personnel file and payroll record"
        size="lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setAddEmpModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveAddEmployee}
              className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition-colors"
            >
              Register Employee
            </button>
          </>
        }
      >
        <form onSubmit={handleSaveAddEmployee} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Full Legal Name *
              </label>
              <input
                type="text"
                required
                value={empFormData.name}
                onChange={(e) => setEmpFormData({ ...empFormData, name: e.target.value })}
                placeholder="Dr. Jordan Henderson"
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Official University Email *
              </label>
              <input
                type="email"
                required
                value={empFormData.email}
                onChange={(e) => setEmpFormData({ ...empFormData, email: e.target.value })}
                placeholder="jordan.henderson@apex.edu"
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Direct Contact Phone
              </label>
              <input
                type="text"
                value={empFormData.phone}
                onChange={(e) => setEmpFormData({ ...empFormData, phone: e.target.value })}
                placeholder="+1 (555) 234-5678"
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Department
              </label>
              <select
                value={empFormData.department}
                onChange={(e) => setEmpFormData({ ...empFormData, department: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              >
                {departments.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Position / Designation *
              </label>
              <input
                type="text"
                required
                value={empFormData.position}
                onChange={(e) => setEmpFormData({ ...empFormData, position: e.target.value })}
                placeholder="Associate Professor of Robotics"
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Personnel Classification
              </label>
              <select
                value={empFormData.type}
                onChange={(e) => setEmpFormData({ ...empFormData, type: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              >
                <option value="Faculty">Faculty (Academic / Teaching)</option>
                <option value="Administrative">Administrative Officer</option>
                <option value="Executive">Executive Leadership</option>
                <option value="Technical">Technical & Lab Support</option>
                <option value="Support">Campus Operations & Support</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Annual Salary ($) *
              </label>
              <input
                type="number"
                min="0"
                step="1000"
                required
                value={empFormData.salary}
                onChange={(e) => setEmpFormData({ ...empFormData, salary: Number(e.target.value) })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Join Date
              </label>
              <input
                type="date"
                required
                value={empFormData.joinDate}
                onChange={(e) => setEmpFormData({ ...empFormData, joinDate: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Employment Status
              </label>
              <select
                value={empFormData.status}
                onChange={(e) => setEmpFormData({ ...empFormData, status: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              >
                <option value="Active">Active</option>
                <option value="On Leave">On Leave</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>
        </form>
      </Modal>

      {/* MODAL 2: EDIT EMPLOYEE */}
      <Modal
        isOpen={editEmpModalOpen}
        onClose={() => setEditEmpModalOpen(false)}
        title="Edit Staff Profile"
        subtitle={`Updating details for ${selectedEmployee?.name || 'Staff'}`}
        size="lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setEditEmpModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveEditEmployee}
              className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition-colors"
            >
              Save Profile Changes
            </button>
          </>
        }
      >
        <form onSubmit={handleSaveEditEmployee} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Full Name *</label>
              <input
                type="text"
                required
                value={empFormData.name}
                onChange={(e) => setEmpFormData({ ...empFormData, name: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Official Email *</label>
              <input
                type="email"
                required
                value={empFormData.email}
                onChange={(e) => setEmpFormData({ ...empFormData, email: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Phone Number</label>
              <input
                type="text"
                value={empFormData.phone}
                onChange={(e) => setEmpFormData({ ...empFormData, phone: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Department</label>
              <select
                value={empFormData.department}
                onChange={(e) => setEmpFormData({ ...empFormData, department: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              >
                {departments.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Position / Title</label>
              <input
                type="text"
                required
                value={empFormData.position}
                onChange={(e) => setEmpFormData({ ...empFormData, position: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Classification</label>
              <select
                value={empFormData.type}
                onChange={(e) => setEmpFormData({ ...empFormData, type: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              >
                <option value="Faculty">Faculty</option>
                <option value="Administrative">Administrative</option>
                <option value="Executive">Executive</option>
                <option value="Technical">Technical</option>
                <option value="Support">Support</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Annual Salary ($)</label>
              <input
                type="number"
                required
                value={empFormData.salary}
                onChange={(e) => setEmpFormData({ ...empFormData, salary: Number(e.target.value) })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Join Date</label>
              <input
                type="date"
                required
                value={empFormData.joinDate}
                onChange={(e) => setEmpFormData({ ...empFormData, joinDate: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Status</label>
              <select
                value={empFormData.status}
                onChange={(e) => setEmpFormData({ ...empFormData, status: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              >
                <option value="Active">Active</option>
                <option value="On Leave">On Leave</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>
        </form>
      </Modal>

      {/* MODAL 3: SUBMIT LEAVE REQUEST */}
      <Modal
        isOpen={leaveModalOpen}
        onClose={() => setLeaveModalOpen(false)}
        title="Submit Leave Petition"
        subtitle="Request absence, sabbatical, or medical leave for university staff"
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setLeaveModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveRequestLeave}
              className="px-4 py-2 text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-xl shadow-xs transition-colors"
            >
              Submit Petition
            </button>
          </>
        }
      >
        <form onSubmit={handleSaveRequestLeave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Select Staff Member *
            </label>
            <select
              value={leaveFormData.employeeId}
              onChange={(e) => {
                const selectedId = e.target.value;
                const emp = employees.find(em => em.id === selectedId || em.employeeCode === selectedId);
                if (emp) {
                  setLeaveFormData({
                    ...leaveFormData,
                    employeeId: selectedId,
                    employeeName: emp.name,
                    department: emp.department
                  });
                }
              }}
              className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600"
            >
              <option value="">-- Choose Employee --</option>
              {employees.map((em) => (
                <option key={em.id} value={em.id}>
                  {em.name} ({em.position} - {em.department})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Leave Classification
              </label>
              <select
                value={leaveFormData.type}
                onChange={(e) => setLeaveFormData({ ...leaveFormData, type: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600"
              >
                <option value="Annual Leave">Annual Leave</option>
                <option value="Sabbatical Leave">Sabbatical Leave</option>
                <option value="Medical Leave">Medical Leave</option>
                <option value="Academic Research">Academic Research</option>
                <option value="Maternity / Paternity">Maternity / Paternity</option>
                <option value="Bereavement">Bereavement</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Total Work Days
              </label>
              <input
                type="number"
                min="1"
                required
                value={leaveFormData.days}
                onChange={(e) => setLeaveFormData({ ...leaveFormData, days: Number(e.target.value) })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Start Date
              </label>
              <input
                type="date"
                required
                value={leaveFormData.startDate}
                onChange={(e) => setLeaveFormData({ ...leaveFormData, startDate: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                End Date
              </label>
              <input
                type="date"
                required
                value={leaveFormData.endDate}
                onChange={(e) => setLeaveFormData({ ...leaveFormData, endDate: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Reason / Academic Justification
            </label>
            <textarea
              rows="3"
              value={leaveFormData.reason}
              onChange={(e) => setLeaveFormData({ ...leaveFormData, reason: e.target.value })}
              placeholder="e.g. Attending international conference and field research..."
              className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600"
            />
          </div>
        </form>
      </Modal>

      {/* MODAL 4: CREATE PAYROLL CYCLE */}
      <Modal
        isOpen={payrollModalOpen}
        onClose={() => setPayrollModalOpen(false)}
        title="Launch Monthly Payroll Run"
        subtitle="Generate direct deposit manifest and calculate disbursements"
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setPayrollModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveCreatePayroll}
              className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs transition-colors"
            >
              Execute & Disburse
            </button>
          </>
        }
      >
        <form onSubmit={handleSaveCreatePayroll} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Payroll Cycle Month *
              </label>
              <input
                type="text"
                required
                value={payrollFormData.month}
                onChange={(e) => setPayrollFormData({ ...payrollFormData, month: e.target.value })}
                placeholder="March 2026"
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Total Staff Headcount
              </label>
              <input
                type="number"
                required
                value={payrollFormData.totalEmployees}
                onChange={(e) => setPayrollFormData({ ...payrollFormData, totalEmployees: Number(e.target.value) })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Total Disbursed Amount ($)
              </label>
              <input
                type="number"
                min="0"
                step="1000"
                required
                value={payrollFormData.totalDisbursed}
                onChange={(e) => setPayrollFormData({ ...payrollFormData, totalDisbursed: Number(e.target.value) })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Disbursement Date
              </label>
              <input
                type="date"
                required
                value={payrollFormData.disbursementDate}
                onChange={(e) => setPayrollFormData({ ...payrollFormData, disbursementDate: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Settlement Channel
            </label>
            <input
              type="text"
              required
              value={payrollFormData.paymentMethod}
              onChange={(e) => setPayrollFormData({ ...payrollFormData, paymentMethod: e.target.value })}
              className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Cycle Notes & Compliance Reference
            </label>
            <textarea
              rows="2"
              value={payrollFormData.notes}
              onChange={(e) => setPayrollFormData({ ...payrollFormData, notes: e.target.value })}
              className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
            />
          </div>
        </form>
      </Modal>

      {/* MODAL 5: ADD APPRAISAL */}
      <Modal
        isOpen={addAppraisalModalOpen}
        onClose={() => setAddAppraisalModalOpen(false)}
        title="Conduct Annual Faculty/Staff Appraisal"
        subtitle="Evaluate academic research output, teaching quality, and institutional service"
        size="lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setAddAppraisalModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveAddAppraisal}
              className="px-4 py-2 text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 rounded-xl shadow-xs transition-colors"
            >
              Save Appraisal
            </button>
          </>
        }
      >
        <form onSubmit={handleSaveAddAppraisal} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Staff / Faculty Member *
              </label>
              <select
                value={appraisalFormData.employeeId}
                onChange={(e) => {
                  const selectedId = e.target.value;
                  const emp = employees.find(em => em.id === selectedId || em.employeeCode === selectedId);
                  if (emp) {
                    setAppraisalFormData({
                      ...appraisalFormData,
                      employeeId: selectedId,
                      employeeName: emp.name,
                      department: emp.department,
                      position: emp.position
                    });
                  }
                }}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600"
              >
                <option value="">-- Choose Employee --</option>
                {employees.map((em) => (
                  <option key={em.id} value={em.id}>
                    {em.name} ({em.position} - {em.department})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Evaluation Period
              </label>
              <input
                type="text"
                required
                value={appraisalFormData.period}
                onChange={(e) => setAppraisalFormData({ ...appraisalFormData, period: e.target.value })}
                placeholder="Academic Year 2025-2026"
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Overall Score (0 - 5.0)
              </label>
              <input
                type="number"
                min="0"
                max="5.0"
                step="0.1"
                required
                value={appraisalFormData.score}
                onChange={(e) => setAppraisalFormData({ ...appraisalFormData, score: Number(e.target.value) })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Student Evaluation Score
              </label>
              <input
                type="number"
                min="0"
                max="5.0"
                step="0.1"
                required
                value={appraisalFormData.studentEvaluation}
                onChange={(e) => setAppraisalFormData({ ...appraisalFormData, studentEvaluation: Number(e.target.value) })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Performance Rating
              </label>
              <select
                value={appraisalFormData.rating}
                onChange={(e) => setAppraisalFormData({ ...appraisalFormData, rating: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600"
              >
                <option value="Outstanding Leadership">Outstanding Leadership</option>
                <option value="Exceeds Expectations">Exceeds Expectations</option>
                <option value="Meets Expectations">Meets Expectations</option>
                <option value="Needs Development">Needs Development</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Research Output & Grants Secured
            </label>
            <input
              type="text"
              value={appraisalFormData.researchOutput}
              onChange={(e) => setAppraisalFormData({ ...appraisalFormData, researchOutput: e.target.value })}
              placeholder="e.g. Published 4 IEEE papers, secured $450k NSF grant"
              className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Appraisal Notes & Mentorship Review
            </label>
            <textarea
              rows="3"
              value={appraisalFormData.notes}
              onChange={(e) => setAppraisalFormData({ ...appraisalFormData, notes: e.target.value })}
              placeholder="Detailed feedback from Dean or Department Chair..."
              className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600"
            />
          </div>
        </form>
      </Modal>

      {/* MODAL 6: EDIT APPRAISAL */}
      <Modal
        isOpen={editAppraisalModalOpen}
        onClose={() => setEditAppraisalModalOpen(false)}
        title="Edit Performance Appraisal"
        subtitle={`Appraisal record for ${selectedAppraisal?.employeeName || selectedAppraisal?.employee_name || 'Staff'}`}
        size="lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setEditAppraisalModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveEditAppraisal}
              className="px-4 py-2 text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 rounded-xl shadow-xs transition-colors"
            >
              Update Appraisal
            </button>
          </>
        }
      >
        <form onSubmit={handleSaveEditAppraisal} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Staff Name
              </label>
              <input
                type="text"
                disabled
                value={appraisalFormData.employeeName}
                className="w-full px-3.5 py-2 text-sm bg-slate-100 border border-slate-200 rounded-xl text-slate-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Evaluation Period
              </label>
              <input
                type="text"
                required
                value={appraisalFormData.period}
                onChange={(e) => setAppraisalFormData({ ...appraisalFormData, period: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Overall Score (0 - 5.0)
              </label>
              <input
                type="number"
                min="0"
                max="5.0"
                step="0.1"
                required
                value={appraisalFormData.score}
                onChange={(e) => setAppraisalFormData({ ...appraisalFormData, score: Number(e.target.value) })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Student Evaluation
              </label>
              <input
                type="number"
                min="0"
                max="5.0"
                step="0.1"
                required
                value={appraisalFormData.studentEvaluation}
                onChange={(e) => setAppraisalFormData({ ...appraisalFormData, studentEvaluation: Number(e.target.value) })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Rating
              </label>
              <select
                value={appraisalFormData.rating}
                onChange={(e) => setAppraisalFormData({ ...appraisalFormData, rating: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600"
              >
                <option value="Outstanding Leadership">Outstanding Leadership</option>
                <option value="Exceeds Expectations">Exceeds Expectations</option>
                <option value="Meets Expectations">Meets Expectations</option>
                <option value="Needs Development">Needs Development</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Research Output & Grants Secured
            </label>
            <input
              type="text"
              value={appraisalFormData.researchOutput}
              onChange={(e) => setAppraisalFormData({ ...appraisalFormData, researchOutput: e.target.value })}
              className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Appraisal Notes
            </label>
            <textarea
              rows="3"
              value={appraisalFormData.notes}
              onChange={(e) => setAppraisalFormData({ ...appraisalFormData, notes: e.target.value })}
              className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600"
            />
          </div>
        </form>
      </Modal>

      {/* MODAL 7: DELETE CONFIRMATION */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Confirm Deletion"
        subtitle="This action cannot be undone"
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setDeleteModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirmDelete}
              className="px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-xs transition-colors"
            >
              Delete Record
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <div className="flex items-center gap-3 p-3 bg-rose-50 rounded-xl border border-rose-100 text-rose-800">
            <AlertCircle className="w-5 h-5 shrink-0 text-rose-600" />
            <div className="text-xs">
              <p className="font-bold">Are you sure you want to delete this record?</p>
              <p className="mt-0.5 text-rose-700">{itemToDelete?.name}</p>
            </div>
          </div>
          <p className="text-xs text-slate-500">
            This will permanently remove the record from both the user interface and backend SQLite database.
          </p>
        </div>
      </Modal>
    </div>
  );
};

export default HRManagement;

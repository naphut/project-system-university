import React, { useState, useMemo } from 'react';
import {
  CircleDollarSign,
  Receipt,
  FileCheck,
  Printer,
  Plus,
  Download,
  AlertCircle,
  Search,
  Filter,
  Edit2,
  Trash2,
  Bell,
  CheckCircle,
  Clock,
  DollarSign
} from 'lucide-react';

import { useUniversity } from '../../context/UniversityContext';
import Tabs from '../../components/common/Tabs';
import DataTable from '../../components/common/DataTable';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import toast from 'react-hot-toast';

export const FinanceManagement = () => {
  const {
    invoices,
    feeStructures,
    scholarships,
    students,
    createInvoice,
    updateInvoice,
    deleteInvoice,
    recordPayment,
    sendPaymentReminder,
    addFeeStructure,
    updateFeeStructure,
    deleteFeeStructure,
    university
  } = useUniversity();

  const [activeTab, setActiveTab] = useState('invoices');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [termFilter, setTermFilter] = useState('ALL');

  // Modals state
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);
  const [editInvoiceModalOpen, setEditInvoiceModalOpen] = useState(false);
  const [receiptModalOpen, setReceiptModalOpen] = useState(false);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [feeModalOpen, setFeeModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [selectedFee, setSelectedFee] = useState(null);
  const [itemToDelete, setItemToDelete] = useState(null); // { type: 'invoice' | 'fee', id: string, name: string }

  // Payment form state
  const [paymentAmount, setPaymentAmount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('Direct Bank Wire');
  const [paymentNotes, setPaymentNotes] = useState('');

  // New Invoice Form State
  const [newInvData, setNewInvData] = useState({
    studentId: '',
    term: 'Spring 2026',
    title: 'Spring 2026 Tuition & Instructional Fees',
    dueDate: '2026-02-15',
    totalAmount: 7220,
    paymentMethod: 'Direct Bank Wire',
    remarks: 'Standard undergraduate tuition & campus fees'
  });

  // Edit Invoice Form State
  const [editInvData, setEditInvData] = useState({
    id: '',
    status: 'Pending',
    totalAmount: 7220,
    paidAmount: 0,
    dueDate: '',
    paymentMethod: '',
    remarks: ''
  });

  // Fee Structure Form State
  const [feeData, setFeeData] = useState({
    id: '',
    programName: '',
    creditHourFee: 450,
    labFeePerTerm: 350,
    libraryFee: 150,
    activitiesFee: 120,
    totalPerTerm: 7220
  });

  // Metrics calculation
  const totalInvoiced = useMemo(() => invoices.reduce((acc, inv) => acc + Number(inv.totalAmount || 0), 0), [invoices]);
  const totalCollected = useMemo(() => invoices.reduce((acc, inv) => acc + Number(inv.paidAmount || 0), 0), [invoices]);
  const totalOutstanding = useMemo(() => invoices.reduce((acc, inv) => acc + Number(inv.balance || 0), 0), [invoices]);
  const collectionRate = totalInvoiced > 0 ? Math.round((totalCollected / totalInvoiced) * 100) : 100;
  const totalScholarshipBudget = useMemo(() => scholarships.reduce((acc, s) => acc + Number(s.annualBudget || 0), 0), [scholarships]);

  // Filtered invoices
  const filteredInvoices = useMemo(() => {
    return invoices.filter(inv => {
      const q = searchTerm.toLowerCase();
      const matchSearch =
        (inv.invoiceNumber || inv.id || '').toLowerCase().includes(q) ||
        (inv.studentName || '').toLowerCase().includes(q) ||
        (inv.studentId || inv.studentCode || '').toLowerCase().includes(q) ||
        (inv.status || '').toLowerCase().includes(q);

      const matchStatus = statusFilter === 'ALL' || inv.status === statusFilter;
      const matchTerm = termFilter === 'ALL' || inv.term === termFilter;
      return matchSearch && matchStatus && matchTerm;
    });
  }, [invoices, searchTerm, statusFilter, termFilter]);

  // Students with outstanding balance
  const debtors = useMemo(() => {
    return invoices.filter(inv => Number(inv.balance || 0) > 0);
  }, [invoices]);

  const tabs = [
    { id: 'invoices', label: 'Tuition Invoices', icon: Receipt, count: invoices.length },
    { id: 'structures', label: 'Fee Schedules', icon: CircleDollarSign, count: feeStructures.length },
    { id: 'scholarships', label: 'Scholarships & Aid', icon: FileCheck, count: scholarships.length },
    { id: 'balances', label: 'Student Balances', icon: AlertCircle, count: debtors.length },
    { id: 'reports', label: 'Financial Audit', icon: Download }
  ];

  // Actions
  const handleOpenCreateInvoice = () => {
    const defaultStudent = students[0];
    setNewInvData({
      studentId: defaultStudent ? defaultStudent.id : '',
      term: 'Spring 2026',
      title: 'Spring 2026 Tuition & Instructional Fees',
      dueDate: '2026-02-15',
      totalAmount: 7220,
      paymentMethod: 'Direct Bank Wire',
      remarks: 'Standard undergraduate tuition & campus fees'
    });
    setInvoiceModalOpen(true);
  };

  const handleCreateInvoiceSubmit = async (e) => {
    e.preventDefault();
    const stu = students.find(s => s.id === newInvData.studentId) || students[0];
    await createInvoice({
      studentId: stu ? stu.id : newInvData.studentId,
      studentName: stu ? stu.name : 'Student',
      studentCode: stu ? (stu.student_id || stu.studentId) : '',
      term: newInvData.term,
      title: newInvData.title,
      dueDate: newInvData.dueDate,
      totalAmount: Number(newInvData.totalAmount),
      paymentMethod: newInvData.paymentMethod,
      remarks: newInvData.remarks
    });
    setInvoiceModalOpen(false);
  };

  const handleOpenEditInvoice = (inv) => {
    setSelectedInvoice(inv);
    setEditInvData({
      id: inv.id,
      status: inv.status || 'Pending',
      totalAmount: inv.totalAmount || 0,
      paidAmount: inv.paidAmount || 0,
      dueDate: inv.dueDate || '2026-02-15',
      paymentMethod: inv.paymentMethod || 'Direct Bank Wire',
      remarks: inv.remarks || ''
    });
    setEditInvoiceModalOpen(true);
  };

  const handleEditInvoiceSubmit = async (e) => {
    e.preventDefault();
    if (!selectedInvoice) return;
    await updateInvoice(selectedInvoice.id, {
      status: editInvData.status,
      totalAmount: Number(editInvData.totalAmount),
      paidAmount: Number(editInvData.paidAmount),
      dueDate: editInvData.dueDate,
      paymentMethod: editInvData.paymentMethod,
      remarks: editInvData.remarks
    });
    setEditInvoiceModalOpen(false);
  };

  const handleOpenPayment = (inv) => {
    setSelectedInvoice(inv);
    setPaymentAmount(inv.balance || inv.totalAmount);
    setPaymentMethod(inv.paymentMethod || 'Direct Bank Wire');
    setPaymentNotes(`Settlement on invoice ${inv.invoiceNumber || inv.id}`);
    setPaymentModalOpen(true);
  };

  const handleRecordPaymentSubmit = async (e) => {
    e.preventDefault();
    if (!selectedInvoice) return;
    const amt = Number(paymentAmount);
    if (amt <= 0) {
      toast.error('Payment amount must be greater than $0');
      return;
    }
    await recordPayment(selectedInvoice.id, amt, paymentMethod, paymentNotes);
    setPaymentModalOpen(false);
  };

  const handleOpenReceipt = (inv) => {
    setSelectedInvoice(inv);
    setReceiptModalOpen(true);
  };

  const handleSendReminder = async (inv) => {
    await sendPaymentReminder(inv.id);
  };

  const handleOpenAddFee = () => {
    setSelectedFee(null);
    setFeeData({
      id: '',
      programName: '',
      creditHourFee: 450,
      labFeePerTerm: 350,
      libraryFee: 150,
      activitiesFee: 120,
      totalPerTerm: 7220
    });
    setFeeModalOpen(true);
  };

  const handleOpenEditFee = (fee) => {
    setSelectedFee(fee);
    setFeeData({
      id: fee.id,
      programName: fee.programName,
      creditHourFee: fee.creditHourFee,
      labFeePerTerm: fee.labFeePerTerm,
      libraryFee: fee.libraryFee,
      activitiesFee: fee.activitiesFee,
      totalPerTerm: fee.totalPerTerm
    });
    setFeeModalOpen(true);
  };

  const handleFeeSubmit = async (e) => {
    e.preventDefault();
    const cr = Number(feeData.creditHourFee || 450);
    const lab = Number(feeData.labFeePerTerm || 350);
    const lib = Number(feeData.libraryFee || 150);
    const act = Number(feeData.activitiesFee || 120);
    const calculatedTotal = cr * 15 + lab + lib + act;

    const payload = {
      programName: feeData.programName,
      creditHourFee: cr,
      labFeePerTerm: lab,
      libraryFee: lib,
      activitiesFee: act,
      totalPerTerm: Number(feeData.totalPerTerm) || calculatedTotal
    };

    if (selectedFee) {
      await updateFeeStructure(selectedFee.id, payload);
    } else {
      await addFeeStructure(payload);
    }
    setFeeModalOpen(false);
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    if (itemToDelete.type === 'invoice') {
      await deleteInvoice(itemToDelete.id);
    } else if (itemToDelete.type === 'fee') {
      await deleteFeeStructure(itemToDelete.id);
    }
    setDeleteModalOpen(false);
    setItemToDelete(null);
  };

  const exportInvoicesCSV = () => {
    const headers = ['Invoice Number', 'Student Name', 'Student ID', 'Term', 'Total Due', 'Amount Paid', 'Balance', 'Status', 'Due Date', 'Payment Method'];
    const rows = invoices.map(i => [
      i.invoiceNumber || i.id,
      i.studentName || '',
      i.studentCode || i.studentId || '',
      i.term || '',
      i.totalAmount || 0,
      i.paidAmount || 0,
      i.balance || 0,
      i.status || '',
      i.dueDate || '',
      i.paymentMethod || ''
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Apex_Finance_Invoices_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Invoices exported to CSV successfully!');
  };

  const invoiceColumns = [
    {
      header: 'Invoice ID',
      accessor: 'invoiceNumber',
      render: (r) => (
        <div>
          <span className="font-mono font-bold text-xs text-blue-600 block">{r.invoiceNumber || r.id}</span>
          <span className="text-[11px] text-slate-400">{r.term}</span>
        </div>
      )
    },
    {
      header: 'Student Name',
      accessor: 'studentName',
      render: (r) => (
        <div>
          <span className="font-bold text-slate-900 block">{r.studentName}</span>
          <span className="text-xs text-slate-500 font-mono">{r.studentCode || r.studentId}</span>
        </div>
      )
    },
    {
      header: 'Total Due',
      accessor: 'totalAmount',
      render: (r) => <span className="font-mono font-bold text-slate-900">${Number(r.totalAmount || 0).toLocaleString()}</span>
    },
    {
      header: 'Settled',
      accessor: 'paidAmount',
      render: (r) => <span className="font-mono font-bold text-emerald-600">${Number(r.paidAmount || 0).toLocaleString()}</span>
    },
    {
      header: 'Balance',
      accessor: 'balance',
      render: (r) => (
        <span className={`font-mono font-bold ${Number(r.balance || 0) > 0 ? 'text-rose-600' : 'text-slate-400'}`}>
          ${Number(r.balance || 0).toLocaleString()}
        </span>
      )
    },
    {
      header: 'Status',
      accessor: 'status',
      render: (r) => <Badge status={r.status} />
    },
    {
      header: 'Due Date',
      accessor: 'dueDate',
      render: (r) => <span className="text-xs text-slate-600">{r.dueDate}</span>
    },
    {
      header: 'Actions',
      accessor: 'id',
      render: (r) => (
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => handleOpenReceipt(r)}
            title="Official Tax Receipt"
            className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
          >
            <Receipt className="w-4 h-4" />
          </button>
          {Number(r.balance || 0) > 0 && (
            <>
              <button
                onClick={() => handleOpenPayment(r)}
                title="Post Payment"
                className="px-2 py-1 text-xs font-bold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg transition-colors inline-flex items-center gap-1"
              >
                <DollarSign className="w-3.5 h-3.5" />
                <span>Pay</span>
              </button>
              <button
                onClick={() => handleSendReminder(r)}
                title="Send Payment Reminder"
                className="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-amber-50 transition-colors"
              >
                <Bell className="w-4 h-4" />
              </button>
            </>
          )}
          <button
            onClick={() => handleOpenEditInvoice(r)}
            title="Edit Invoice"
            className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => {
              setItemToDelete({ type: 'invoice', id: r.id, name: `${r.invoiceNumber || r.id} (${r.studentName})` });
              setDeleteModalOpen(true);
            }}
            title="Delete Invoice"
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
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Finance & Bursar Management</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Tuition fee schedules, invoice ledger, payment reconciliations, scholarship disbursements, and certified bursar receipts
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={exportInvoicesCSV}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors shadow-xs"
          >
            <Download className="w-4 h-4 text-slate-500" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={handleOpenCreateInvoice}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs shadow-blue-500/20 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Issue Tuition Invoice</span>
          </button>
        </div>
      </div>

      {/* 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Invoiced</span>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
              <Receipt className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-black text-slate-900 mt-2">${totalInvoiced.toLocaleString()}</p>
          <p className="text-xs text-slate-400 mt-1">{invoices.length} active fee accounts</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Collected Revenue</span>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
              <CheckCircle className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-black text-emerald-600 mt-2">${totalCollected.toLocaleString()}</p>
          <div className="flex items-center gap-1.5 mt-1">
            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
              {collectionRate}%
            </span>
            <span className="text-xs text-slate-400">collection clearance rate</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Outstanding Accounts</span>
            <div className="p-2 bg-amber-50 text-amber-600 rounded-xl">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-black text-amber-600 mt-2">${totalOutstanding.toLocaleString()}</p>
          <p className="text-xs text-amber-600 font-semibold mt-1">{debtors.length} accounts with pending balance</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Scholarships Budget</span>
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
              <FileCheck className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-black text-indigo-600 mt-2">${totalScholarshipBudget.toLocaleString()}</p>
          <p className="text-xs text-slate-400 mt-1">{scholarships.length} active endowment funds</p>
        </div>
      </div>

      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {/* Tab 1: Invoices */}
      {activeTab === 'invoices' && (
        <div className="space-y-4">
          {/* Controls Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-xs">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search invoice number, student..."
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="flex items-center gap-1 text-xs text-slate-500">
                <Filter className="w-3.5 h-3.5" />
                <span>Status:</span>
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="ALL">All Statuses</option>
                <option value="Paid">Paid (Settled)</option>
                <option value="Partial">Partial</option>
                <option value="Pending">Pending</option>
                <option value="Overdue">Overdue</option>
              </select>

              <select
                value={termFilter}
                onChange={(e) => setTermFilter(e.target.value)}
                className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="ALL">All Terms</option>
                <option value="Spring 2026">Spring 2026</option>
                <option value="Summer 2026">Summer 2026</option>
                <option value="Fall 2025">Fall 2025</option>
              </select>
            </div>
          </div>

          <DataTable
            columns={invoiceColumns}
            data={filteredInvoices}
            searchPlaceholder="Search invoices..."
          />
        </div>
      )}

      {/* Tab 2: Fee Structures */}
      {activeTab === 'structures' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-slate-500">
              Approved standard credit hour rates and compulsory term surcharges per degree program.
            </p>
            <button
              onClick={handleOpenAddFee}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Fee Schedule</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {feeStructures.map((f) => (
              <div key={f.id} className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs relative group">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">{f.programName}</h3>
                    <span className="font-mono text-xs font-bold text-blue-600">{f.id}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEditFee(f)}
                      title="Edit Schedule"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        setItemToDelete({ type: 'fee', id: f.id, name: `${f.programName} (${f.id})` });
                        setDeleteModalOpen(true);
                      }}
                      title="Delete Schedule"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="space-y-2.5 text-xs">
                  <div className="flex justify-between py-1 border-b border-slate-50">
                    <span className="text-slate-500">Credit Hour Rate:</span>
                    <span className="font-bold text-slate-800">${f.creditHourFee} / Credit</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-50">
                    <span className="text-slate-500">Laboratory & Equipment Fee:</span>
                    <span className="font-bold text-slate-800">${f.labFeePerTerm} / term</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-50">
                    <span className="text-slate-500">Digital Library & Electronic Journals:</span>
                    <span className="font-bold text-slate-800">${f.libraryFee} / term</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-50">
                    <span className="text-slate-500">Campus Athletics & Student Services:</span>
                    <span className="font-bold text-slate-800">${f.activitiesFee} / term</span>
                  </div>
                  <div className="flex justify-between pt-3 text-sm font-black text-blue-600">
                    <span>Standard Term Total (15 Cr):</span>
                    <span>${Number(f.totalPerTerm || 0).toLocaleString()}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Scholarships */}
      {activeTab === 'scholarships' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {scholarships.map((s) => (
            <div key={s.id} className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between">
              <div>
                <span className="font-mono text-xs font-bold text-indigo-600">{s.id}</span>
                <h3 className="font-bold text-slate-900 text-base mt-1">{s.name}</h3>
                <div className="mt-3 p-3 rounded-xl bg-indigo-50/80 border border-indigo-100 text-xs font-bold text-indigo-900">
                  {s.coverage}
                </div>
                <p className="text-xs text-slate-500 mt-3 leading-relaxed">
                  <b className="text-slate-700">Eligibility Criteria:</b> {s.criteria}
                </p>
              </div>
              <div className="mt-6 pt-3 border-t border-slate-100 flex justify-between text-xs font-semibold">
                <span className="text-slate-400">{s.recipientsCount} Active Scholars</span>
                <span className="text-slate-800 font-bold">${Number(s.annualBudget || 0).toLocaleString()} / Yr</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 4: Student Balances */}
      {activeTab === 'balances' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-slate-900">Outstanding Bursar Receivables</h3>
              <p className="text-xs text-slate-500">Students with unpaid or partial tuition fee balances requiring collection</p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
              {debtors.length} Pending Accounts
            </span>
          </div>

          {debtors.length === 0 ? (
            <div className="py-12 text-center text-slate-400">
              <CheckCircle className="w-10 h-10 mx-auto text-emerald-500 mb-2" />
              <p className="text-sm font-bold text-slate-700">All Student Accounts Settled</p>
              <p className="text-xs">There are no outstanding tuition balances in the active semester.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 text-xs">
              {debtors.map((d) => (
                <div key={d.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-sm">{d.studentName}</span>
                      <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-600">{d.studentCode || d.studentId}</span>
                    </div>
                    <span className="text-slate-500 text-xs block mt-1">
                      {d.term} • Invoice {d.invoiceNumber || d.id} • Due: {d.dueDate}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 self-end sm:self-auto">
                    <div className="text-right">
                      <span className="font-mono font-bold text-rose-600 text-base block">${Number(d.balance || 0).toLocaleString()} Due</span>
                      <span className="text-[11px] text-slate-400">Paid: ${Number(d.paidAmount || 0).toLocaleString()} / ${Number(d.totalAmount || 0).toLocaleString()}</span>
                    </div>
                    <button
                      onClick={() => handleOpenPayment(d)}
                      className="px-3 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors shadow-xs"
                    >
                      Post Payment
                    </button>
                    <button
                      onClick={() => handleSendReminder(d)}
                      className="px-3 py-1.5 text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors"
                    >
                      Remind
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 5: Reports */}
      {activeTab === 'reports' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
            <h3 className="text-base font-bold text-slate-900">Bursar & Comptroller Ledger Breakdown</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-500 font-semibold block">Total Revenue Expected</span>
                <span className="text-xl font-mono font-bold text-slate-900 mt-1 block">${totalInvoiced.toLocaleString()}</span>
                <span className="text-[11px] text-slate-400">Spring 2026 registered cohort</span>
              </div>
              <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-100">
                <span className="text-emerald-700 font-semibold block">Collected to Date</span>
                <span className="text-xl font-mono font-bold text-emerald-700 mt-1 block">${totalCollected.toLocaleString()}</span>
                <span className="text-[11px] text-emerald-600">{collectionRate}% collection efficiency</span>
              </div>
              <div className="p-4 rounded-xl bg-rose-50/60 border border-rose-100">
                <span className="text-rose-700 font-semibold block">Uncollected Balance</span>
                <span className="text-xl font-mono font-bold text-rose-700 mt-1 block">${totalOutstanding.toLocaleString()}</span>
                <span className="text-[11px] text-rose-600">Receivable arrears</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center space-y-4 shadow-xs">
            <CircleDollarSign className="w-12 h-12 text-blue-600 mx-auto" />
            <h3 className="text-base font-bold text-slate-900">Financial Audit & General Ledger Export</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Generate certified statements of tuition revenue, scholarship disbursements, bad debts, and treasury ledger accounts.
            </p>
            <button
              onClick={exportInvoicesCSV}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 shadow-xs transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Export Complete Financial Statement (.CSV)</span>
            </button>
          </div>
        </div>
      )}

      {/* Official Payment Receipt Modal */}
      {selectedInvoice && (
        <Modal
          isOpen={receiptModalOpen}
          onClose={() => setReceiptModalOpen(false)}
          title="Official Bursar Payment Receipt"
          subtitle="Certified tax invoice & tuition settlement verification"
          size="lg"
          footer={
            <>
              <button
                type="button"
                onClick={() => setReceiptModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Close
              </button>
              <button
                onClick={() => {
                  window.print();
                  toast.success("Printing official receipt...");
                }}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs"
              >
                <Printer className="w-4 h-4" />
                <span>Print Official Receipt</span>
              </button>
            </>
          }
        >
          <div className="p-6 bg-white border border-slate-200 rounded-2xl space-y-6 text-slate-800 text-xs sm:text-sm">
            <div className="flex items-center justify-between border-b-2 border-slate-800 pb-4">
              <div>
                <h2 className="text-base font-black tracking-tight uppercase text-slate-900">{university.name}</h2>
                <p className="text-[10px] text-slate-500">OFFICE OF THE BURSAR & TREASURY • TAX INVOICE RECEIPT</p>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-mono text-slate-400 block">RECEIPT NO:</span>
                <span className="text-xs font-mono font-bold text-blue-600">RCP-{selectedInvoice.invoiceNumber || selectedInvoice.id}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100 text-xs">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase">Paid By Student:</span>
                <span className="font-bold text-slate-900 text-sm">{selectedInvoice.studentName}</span>
                <span className="text-slate-500 block text-[11px] font-mono">ID: {selectedInvoice.studentCode || selectedInvoice.studentId}</span>
                <span className="text-slate-500 block text-[11px]">{selectedInvoice.program || 'Undergraduate Degree'}</span>
              </div>
              <div className="text-right">
                <span className="text-slate-400 block text-[10px] uppercase">Settlement Details:</span>
                <span className="font-semibold text-slate-800 block">{selectedInvoice.paymentMethod || 'Direct Bank Wire'}</span>
                <span className="text-slate-500 block text-[11px]">Issued: {selectedInvoice.issueDate}</span>
                <span className="text-slate-500 block text-[11px]">Term: {selectedInvoice.term}</span>
              </div>
            </div>

            <div className="divide-y divide-slate-100 text-xs">
              <div className="py-2 flex justify-between font-semibold text-slate-500 text-[11px] uppercase">
                <span>Fee Item Description</span>
                <span>Amount</span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span>Tuition & Instructional Credits ({selectedInvoice.term})</span>
                <span className="font-mono font-bold text-slate-900">${(Number(selectedInvoice.totalAmount || 0) - 620).toLocaleString()}</span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span>Laboratory Equipment & Software Licensing</span>
                <span className="font-mono text-slate-900">$350.00</span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span>Digital Library Subscriptions & JSTOR Access</span>
                <span className="font-mono text-slate-900">$150.00</span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span>Student Health, Athletics & Campus Activities</span>
                <span className="font-mono text-slate-900">$120.00</span>
              </div>
              <div className="py-2.5 flex justify-between font-bold border-t border-slate-200">
                <span>Total Invoiced Amount</span>
                <span className="font-mono">${Number(selectedInvoice.totalAmount || 0).toLocaleString()}</span>
              </div>
              <div className="py-2.5 flex justify-between text-emerald-600 font-bold">
                <span>Amount Settled to Date</span>
                <span className="font-mono">${Number(selectedInvoice.paidAmount || 0).toLocaleString()}</span>
              </div>
              <div className="py-2.5 flex justify-between font-black text-sm text-slate-900">
                <span>Remaining Account Balance</span>
                <span className="font-mono">${Number(selectedInvoice.balance || 0).toLocaleString()}</span>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
              <div>
                <p className="font-bold text-slate-800">David Vance-Cooper</p>
                <p className="text-[10px] text-slate-400">Chief Bursar & Comptroller • Apex Global University</p>
              </div>
              <div className="p-2.5 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 font-bold text-[11px] inline-flex items-center gap-1.5">
                <CheckCircle className="w-3.5 h-3.5" />
                <span>OFFICIAL BURSAR SETTLEMENT VERIFIED</span>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* Record Payment Modal */}
      {selectedInvoice && (
        <Modal
          isOpen={paymentModalOpen}
          onClose={() => setPaymentModalOpen(false)}
          title={`Record Payment for ${selectedInvoice.studentName}`}
          subtitle={`Invoice: ${selectedInvoice.invoiceNumber || selectedInvoice.id} • Balance: $${Number(selectedInvoice.balance || 0).toLocaleString()}`}
          size="md"
          footer={
            <>
              <button
                type="button"
                onClick={() => setPaymentModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleRecordPaymentSubmit}
                className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs"
              >
                Post Payment
              </button>
            </>
          }
        >
          <form onSubmit={handleRecordPaymentSubmit} className="space-y-4">
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
              <div>
                <span className="text-[11px] text-slate-400 block uppercase">Outstanding Balance:</span>
                <span className="text-lg font-mono font-black text-rose-600">${Number(selectedInvoice.balance || 0).toLocaleString()}</span>
              </div>
              <button
                type="button"
                onClick={() => setPaymentAmount(selectedInvoice.balance)}
                className="px-3 py-1.5 text-xs font-bold bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
              >
                Pay Full Balance
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Payment Amount ($)
              </label>
              <input
                type="number"
                required
                min="1"
                max={selectedInvoice.balance}
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Payment Method
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              >
                <option value="Direct Bank Wire">Direct Bank Wire</option>
                <option value="Credit Card (Stripe)">Credit Card (Stripe)</option>
                <option value="Installment Plan">Installment Plan</option>
                <option value="PromptPay">PromptPay QR</option>
                <option value="Merit Scholarship (100%)">Scholarship Grant</option>
                <option value="Cash / Bursar Counter">Cash / Bursar Counter</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Payment Reference / Notes
              </label>
              <input
                type="text"
                value={paymentNotes}
                onChange={(e) => setPaymentNotes(e.target.value)}
                placeholder="e.g. Bank Transaction ID or Receipt No"
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
          </form>
        </Modal>
      )}

      {/* Issue Invoice Modal */}
      <Modal
        isOpen={invoiceModalOpen}
        onClose={() => setInvoiceModalOpen(false)}
        title="Issue New Tuition Invoice"
        subtitle="Generate formal bursar statement for student registration"
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setInvoiceModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              onClick={handleCreateInvoiceSubmit}
              className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs"
            >
              Generate Invoice
            </button>
          </>
        }
      >
        <form onSubmit={handleCreateInvoiceSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Student</label>
            <select
              value={newInvData.studentId}
              onChange={(e) => setNewInvData({ ...newInvData, studentId: e.target.value })}
              className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
            >
              {students.map(s => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.student_id || s.studentId})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Academic Term</label>
              <select
                value={newInvData.term}
                onChange={(e) => setNewInvData({ ...newInvData, term: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              >
                <option value="Spring 2026">Spring 2026</option>
                <option value="Summer 2026">Summer 2026</option>
                <option value="Fall 2026">Fall 2026</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Total Amount ($)</label>
              <input
                type="number"
                required
                value={newInvData.totalAmount}
                onChange={(e) => setNewInvData({ ...newInvData, totalAmount: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Invoice Title</label>
            <input
              type="text"
              required
              value={newInvData.title}
              onChange={(e) => setNewInvData({ ...newInvData, title: e.target.value })}
              className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Due Date</label>
              <input
                type="date"
                required
                value={newInvData.dueDate}
                onChange={(e) => setNewInvData({ ...newInvData, dueDate: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Default Payment Method</label>
              <select
                value={newInvData.paymentMethod}
                onChange={(e) => setNewInvData({ ...newInvData, paymentMethod: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              >
                <option value="Direct Bank Wire">Direct Bank Wire</option>
                <option value="Credit Card (Stripe)">Credit Card (Stripe)</option>
                <option value="Installment Plan">Installment Plan</option>
                <option value="PromptPay">PromptPay</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Remarks / Ledger Notes</label>
            <textarea
              rows={2}
              value={newInvData.remarks}
              onChange={(e) => setNewInvData({ ...newInvData, remarks: e.target.value })}
              className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
            />
          </div>
        </form>
      </Modal>

      {/* Edit Invoice Modal */}
      {selectedInvoice && (
        <Modal
          isOpen={editInvoiceModalOpen}
          onClose={() => setEditInvoiceModalOpen(false)}
          title={`Edit Invoice ${selectedInvoice.invoiceNumber || selectedInvoice.id}`}
          subtitle={`Student: ${selectedInvoice.studentName}`}
          size="md"
          footer={
            <>
              <button
                type="button"
                onClick={() => setEditInvoiceModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleEditInvoiceSubmit}
                className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs"
              >
                Save Changes
              </button>
            </>
          }
        >
          <form onSubmit={handleEditInvoiceSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Status</label>
                <select
                  value={editInvData.status}
                  onChange={(e) => setEditInvData({ ...editInvData, status: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                >
                  <option value="Paid">Paid</option>
                  <option value="Partial">Partial</option>
                  <option value="Pending">Pending</option>
                  <option value="Overdue">Overdue</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Due Date</label>
                <input
                  type="date"
                  value={editInvData.dueDate}
                  onChange={(e) => setEditInvData({ ...editInvData, dueDate: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Total Amount ($)</label>
                <input
                  type="number"
                  value={editInvData.totalAmount}
                  onChange={(e) => setEditInvData({ ...editInvData, totalAmount: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Amount Settled ($)</label>
                <input
                  type="number"
                  value={editInvData.paidAmount}
                  onChange={(e) => setEditInvData({ ...editInvData, paidAmount: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Payment Method</label>
              <select
                value={editInvData.paymentMethod}
                onChange={(e) => setEditInvData({ ...editInvData, paymentMethod: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              >
                <option value="Direct Bank Wire">Direct Bank Wire</option>
                <option value="Credit Card (Stripe)">Credit Card (Stripe)</option>
                <option value="Installment Plan">Installment Plan</option>
                <option value="Merit Scholarship (100%)">Merit Scholarship (100%)</option>
                <option value="PromptPay">PromptPay</option>
                <option value="Cash / Bursar Counter">Cash / Bursar Counter</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Remarks</label>
              <textarea
                rows={2}
                value={editInvData.remarks}
                onChange={(e) => setEditInvData({ ...editInvData, remarks: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
          </form>
        </Modal>
      )}

      {/* Add / Edit Fee Structure Modal */}
      <Modal
        isOpen={feeModalOpen}
        onClose={() => setFeeModalOpen(false)}
        title={selectedFee ? 'Edit Degree Fee Schedule' : 'Add Degree Fee Schedule'}
        subtitle="Configure program tuition rates and mandatory term fees"
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setFeeModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              onClick={handleFeeSubmit}
              className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs"
            >
              {selectedFee ? 'Save Changes' : 'Create Schedule'}
            </button>
          </>
        }
      >
        <form onSubmit={handleFeeSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Program Name
            </label>
            <input
              type="text"
              required
              value={feeData.programName}
              onChange={(e) => setFeeData({ ...feeData, programName: e.target.value })}
              placeholder="e.g. B.Sc. in Data Science"
              className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Credit Hour Rate ($)
              </label>
              <input
                type="number"
                required
                value={feeData.creditHourFee}
                onChange={(e) => setFeeData({ ...feeData, creditHourFee: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Lab Fee ($ / term)
              </label>
              <input
                type="number"
                required
                value={feeData.labFeePerTerm}
                onChange={(e) => setFeeData({ ...feeData, labFeePerTerm: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Library Fee ($ / term)
              </label>
              <input
                type="number"
                required
                value={feeData.libraryFee}
                onChange={(e) => setFeeData({ ...feeData, libraryFee: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Activities Fee ($ / term)
              </label>
              <input
                type="number"
                required
                value={feeData.activitiesFee}
                onChange={(e) => setFeeData({ ...feeData, activitiesFee: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Standard Term Total ($ - 15 credits)
            </label>
            <input
              type="number"
              value={feeData.totalPerTerm}
              onChange={(e) => setFeeData({ ...feeData, totalPerTerm: e.target.value })}
              className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
            />
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Confirm Record Deletion"
        subtitle="This action will remove the record from the financial ledger."
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setDeleteModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              onClick={confirmDelete}
              className="px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-xs"
            >
              Delete Record
            </button>
          </>
        }
      >
        <div className="py-2 text-xs text-slate-600">
          Are you sure you want to delete <span className="font-bold text-slate-900">{itemToDelete?.name}</span>? This change will be synchronized with the backend ledger.
        </div>
      </Modal>
    </div>
  );
};

export default FinanceManagement;


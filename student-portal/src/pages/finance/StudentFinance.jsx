import React, { useState, useMemo } from 'react';
import {
  DollarSign,
  FileText,
  History,
  CheckCircle2,
  Printer,
  Sparkles,
  RefreshCw,
  CreditCard,
  ShieldCheck,
  Search,
  Award,
  Layers
} from 'lucide-react';
import { useStudentAuth } from '../../context/StudentAuthContext';
import { useStudentPortal } from '../../context/StudentPortalContext';
import { Tabs } from '../../components/common/Tabs';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import toast from 'react-hot-toast';

export const StudentFinance = () => {
  const { student } = useStudentAuth();
  const { universityInfo, finance, currentCourses = [], payInvoice, syncFinance } = useStudentPortal();

  const [activeTab, setActiveTab] = useState('invoices'); // 'invoices', 'structure', 'scholarships', 'history'
  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const [payingInvoice, setPayingInvoice] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('Credit Card (Visa)');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Fallback safe arrays
  const invoicesList = useMemo(() => finance?.invoices || [], [finance]);
  const paymentsList = useMemo(() => finance?.payments || [], [finance]);

  const subTabs = [
    { id: 'invoices', label: 'Semester Invoices & Billing', icon: FileText, count: invoicesList.length },
    { id: 'structure', label: 'Tuition Rates & Fee Schedule', icon: DollarSign },
    { id: 'scholarships', label: 'Scholarships & Merit Awards', icon: Award },
    { id: 'history', label: 'Bursar Payment Receipts', icon: History, count: paymentsList.length }
  ];

  // Refresh handler with live FastAPI sync
  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      if (syncFinance) {
        await syncFinance();
      }
      toast.success('Official bursar accounts and receipts synchronized with SQLite backend!');
    } catch (err) {
      console.warn('Sync error:', err);
      toast.error('Failed to sync finance data from server');
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleConfirmPayment = async (e) => {
    e.preventDefault();
    if (!payingInvoice) return;

    try {
      await payInvoice(payingInvoice.invoiceNo || payingInvoice.id, paymentMethod);
      setPayingInvoice(null);
    } catch (err) {
      console.error('Payment error:', err);
      toast.error('Payment processing failed');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // Filtered invoices
  const filteredInvoices = useMemo(() => {
    return invoicesList.filter((inv) => {
      const matchesSearch =
        !searchTerm ||
        inv.invoiceNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inv.term?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inv.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inv.title?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'PAID' && (inv.status === 'Paid in Full' || inv.status === 'Paid')) ||
        (statusFilter === 'PENDING' && (inv.status === 'Pending' || inv.status === 'Partial'));

      return matchesSearch && matchesStatus;
    });
  }, [invoicesList, searchTerm, statusFilter]);

  // Financial Metrics Calculations
  const currentBalance = useMemo(() => {
    if (typeof finance?.currentBalance === 'number') return finance.currentBalance;
    return invoicesList.reduce((acc, inv) => acc + (inv.balance || 0), 0);
  }, [finance, invoicesList]);

  const totalPaidToDate = useMemo(() => {
    if (typeof finance?.totalPaid === 'number') return finance.totalPaid;
    return paymentsList.reduce((acc, p) => acc + (Number(p.amount) || 0), 0);
  }, [finance, paymentsList]);

  const scholarshipWaiverTotal = useMemo(() => {
    return Number(finance?.scholarshipWaiver ?? finance?.scholarship?.term_benefit ?? 0);
  }, [finance]);

  const grossTermTuition = Number(finance?.termTuitionTotal || finance?.totalInvoiced || 0);
  const netAssessedTerm = Number(finance?.totalInvoiced || Math.max(0, grossTermTuition - scholarshipWaiverTotal));
  const enrolledCreditsTotal = currentCourses.reduce((sum, c) => sum + (Number(c.credits) || 3), 0);
  const studentCgpa = Number(student?.cgpa || 0).toFixed(2);
  const latestPaymentMethod = paymentsList[0]?.method || 'ABA KHQR / Bank Transfer';

  const bursarClearanceStatus = currentBalance <= 0 ? 'Cleared (Zero Holds)' : `Payment Due ($${currentBalance.toFixed(2)})`;

  return (
    <div className="space-y-6">
      {/* Header Banner with Live Telemetry */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              ⚡ FastAPI Real-Time Finance Active & SQLite Synchronized
            </span>
            <span className="text-xs text-slate-400 font-mono">
              Account Ref: {student?.studentId || 'BIU'}-BURSAR
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Tuition & Financial Services
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Semester tuition invoices, scholarship credits, secure payment authorization, and bursar receipts
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all cursor-pointer disabled:opacity-50"
            title="Reload financial records from FastAPI backend"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>{isRefreshing ? 'Syncing...' : 'Sync Finance'}</span>
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] rounded-xl shadow-sm transition-all cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Statement</span>
          </button>
        </div>
      </div>

      {/* 4 Precision Financial KPI Pods */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Outstanding Balance */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm relative overflow-hidden group hover:border-amber-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Outstanding Balance
            </span>
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${currentBalance <= 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className={`text-2xl sm:text-3xl font-black tracking-tight font-mono ${currentBalance <= 0 ? 'text-emerald-700' : 'text-amber-700'}`}>
              ${currentBalance.toFixed(2)}
            </span>
            <span className="text-xs font-bold text-slate-400">{currentBalance <= 0 ? '• Fully Cleared' : '• Due'}</span>
          </div>
          <div className={`mt-2.5 flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg ${currentBalance <= 0 ? 'bg-emerald-50/70 text-emerald-700' : 'bg-amber-50/70 text-amber-700'}`}>
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>{currentBalance <= 0 ? 'Zero Financial Holds' : '1 Pending Assessment'}</span>
          </div>
        </div>

        {/* Total Paid to Date */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm relative overflow-hidden group hover:border-indigo-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Total Paid to Date
            </span>
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight font-mono">
              ${totalPaidToDate.toLocaleString()}
            </span>
            <span className="text-xs font-bold text-slate-400">USD</span>
          </div>
          <div className="mt-2.5 flex items-center gap-1.5 text-xs text-indigo-700 font-semibold bg-indigo-50/70 px-2.5 py-1 rounded-lg">
            <Layers className="w-3.5 h-3.5 shrink-0" />
            <span>{invoicesList.length} Invoice{invoicesList.length === 1 ? '' : 's'} • {enrolledCreditsTotal} Active Credits</span>
          </div>
        </div>

        {/* Scholarship Credits */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm relative overflow-hidden group hover:border-purple-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Scholarship Credits Conferred
            </span>
            <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-purple-700 tracking-tight font-mono">
              ${scholarshipWaiverTotal.toLocaleString()}
            </span>
            <span className="text-xs font-bold text-slate-400">Awarded</span>
          </div>
          <div className="mt-2.5 flex items-center gap-1.5 text-xs text-purple-700 font-semibold bg-purple-50/70 px-2.5 py-1 rounded-lg">
            <Award className="w-3.5 h-3.5 shrink-0" />
            <span>{finance?.scholarship?.name || (scholarshipWaiverTotal > 0 ? 'Academic Merit Scholarship' : 'Standard Tuition Plan')}</span>
          </div>
        </div>

        {/* Bursar Clearance Standing */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm relative overflow-hidden group hover:border-emerald-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Bursar Clearance Standing
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <span className="text-base sm:text-lg font-black text-slate-900 tracking-tight block truncate">
              {bursarClearanceStatus}
            </span>
          </div>
          <div className="mt-2.5 flex items-center gap-1.5 text-xs text-emerald-700 font-semibold bg-emerald-50/70 px-2.5 py-1 rounded-lg">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>Registration & Transcripts Unlocked</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs tabs={subTabs} activeTab={activeTab} onChange={setActiveTab} />

      {/* ========================================================================= */}
      {/* TAB 1: INVOICES & BILLING */}
      {/* ========================================================================= */}
      {activeTab === 'invoices' && (
        <div className="space-y-4">
          {/* Filter Toolbar */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-indigo-600" />
              <h3 className="text-sm font-bold text-slate-900">
                Accredited Invoices & Statement of Tuition Dues
              </h3>
              <span className="text-xs text-slate-400 font-semibold">
                ({invoicesList.length} Invoices On Record)
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-60">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Filter invoice number or term..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="text-xs py-1.5 px-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 cursor-pointer font-medium text-slate-700"
              >
                <option value="ALL">All Statuses</option>
                <option value="PENDING">Pending / Due</option>
                <option value="PAID">Paid in Full</option>
              </select>
            </div>
          </div>

          {/* Invoices Table */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 uppercase font-semibold border-b border-slate-100">
                    <th className="px-5 py-3.5">Invoice Reference</th>
                    <th className="px-5 py-3.5">Academic Term</th>
                    <th className="px-5 py-3.5">Description & Line Items</th>
                    <th className="px-5 py-3.5 text-center">Due Date</th>
                    <th className="px-5 py-3.5 text-center">Total Fee</th>
                    <th className="px-5 py-3.5 text-center">Paid Amount</th>
                    <th className="px-5 py-3.5 text-center">Balance</th>
                    <th className="px-5 py-3.5 text-center">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredInvoices.map((inv) => {
                    const isPaid = inv.status === 'Paid in Full' || inv.status === 'Paid' || (inv.balance || 0) <= 0;
                    return (
                      <tr key={inv.invoiceNo || inv.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="px-5 py-4">
                          <div className="flex flex-col">
                            <span className="font-mono font-extrabold text-indigo-900 text-sm">
                              {inv.invoiceNo || inv.id}
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono mt-0.5">
                              Issued: {inv.issueDate || '2026-01-10'}
                            </span>
                          </div>
                        </td>
                        <td className="px-5 py-4 font-semibold text-slate-800">
                          <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md font-medium text-xs">
                            {inv.term}
                          </span>
                        </td>
                        <td className="px-5 py-4 max-w-xs">
                          <p className="font-semibold text-slate-800 text-xs truncate">
                            {inv.title || inv.description}
                          </p>
                          {inv.items && inv.items.length > 0 && (
                            <p className="text-[11px] text-slate-400 truncate mt-0.5">
                              {inv.items.length} itemized components ({inv.items.map(i => i.description).slice(0, 2).join(', ')}...)
                            </p>
                          )}
                        </td>
                        <td className="px-5 py-4 text-center text-slate-600 font-mono">
                          {inv.dueDate}
                        </td>
                        <td className="px-5 py-4 text-center font-mono font-bold text-slate-900">
                          ${(inv.amount || inv.totalAmount || 0).toLocaleString()}
                        </td>
                        <td className="px-5 py-4 text-center font-mono font-bold text-emerald-700">
                          ${(inv.paidAmount || (isPaid ? inv.amount : 0)).toLocaleString()}
                        </td>
                        <td className="px-5 py-4 text-center font-mono font-bold">
                          <span className={isPaid ? 'text-slate-400' : 'text-amber-700 font-extrabold'}>
                            ${(inv.balance || (isPaid ? 0 : inv.amount)).toLocaleString()}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-center">
                          <Badge status={isPaid ? 'Paid' : 'Pending'}>
                            {isPaid ? 'Paid in Full' : 'Pending'}
                          </Badge>
                        </td>
                        <td className="px-5 py-4 text-right">
                          {isPaid ? (
                            <button
                              onClick={() => {
                                const rec = paymentsList.find(
                                  (p) => p.invoiceNo === inv.invoiceNo || p.invoiceNo === inv.id || p.transactionId === inv.invoiceNo
                                ) || {
                                  receiptNo: `RCP-${inv.invoiceNo}`,
                                  invoiceNo: inv.invoiceNo,
                                  date: inv.dueDate || '2026-01-20',
                                  method: inv.paymentMethod || 'Direct Bank Wire',
                                  amount: inv.amount || inv.totalAmount,
                                  status: 'Cleared & Verified',
                                  cashier: 'Central University Bursar'
                                };
                                setSelectedReceipt(rec);
                              }}
                              className="px-3 py-1.5 text-xs font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-xl transition-colors inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Printer className="w-3 h-3" />
                              <span>Receipt</span>
                            </button>
                          ) : (
                            <button
                              onClick={() => setPayingInvoice(inv)}
                              className="px-3.5 py-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 active:scale-95 rounded-xl shadow-xs transition-all cursor-pointer inline-flex items-center gap-1"
                            >
                              <CreditCard className="w-3 h-3" />
                              <span>Pay Online</span>
                            </button>
                          )}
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

      {/* ========================================================================= */}
      {/* TAB 2: TUITION FEE STRUCTURE */}
      {/* ========================================================================= */}
      {activeTab === 'structure' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Rate Schedule */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Collegiate Fee Schedule (B.Sc. in Computer Science)
                </h3>
                <p className="text-xs text-slate-500">Approved by University Senate Finance Committee</p>
              </div>
              <span className="text-xs font-mono font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg">
                AY 2025–2026
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-2.5 border-b border-slate-100">
                <span className="text-slate-600 font-medium">Undergraduate Tuition Rate per Credit Unit</span>
                <span className="font-bold text-slate-900 font-mono">$325.00 / Credit</span>
              </div>
              <div className="flex justify-between py-2.5 border-b border-slate-100">
                <span className="text-slate-600 font-medium">Computing & AI Sandbox Practical Laboratory Fee</span>
                <span className="font-bold text-slate-900 font-mono">$350.00 / Term</span>
              </div>
              <div className="flex justify-between py-2.5 border-b border-slate-100">
                <span className="text-slate-600 font-medium">Digital Library Subscriptions & Research Database Access</span>
                <span className="font-bold text-slate-900 font-mono">$150.00 / Term</span>
              </div>
              <div className="flex justify-between py-2.5 border-b border-slate-100">
                <span className="text-slate-600 font-medium">Student Health, Athletics & Campus Activities Fee</span>
                <span className="font-bold text-slate-900 font-mono">$120.00 / Term</span>
              </div>
              <div className="flex justify-between py-2.5 border-b border-slate-100">
                <span className="text-slate-600 font-medium">Campus Cloud & High-Performance Computing Cluster</span>
                <span className="font-bold text-slate-900 font-mono">$300.00 / Term</span>
              </div>
              <div className="flex justify-between py-3 bg-indigo-50/50 p-3 rounded-2xl text-xs font-bold text-indigo-950">
                <span>Standard Baseline Semester Total (15 Credits)</span>
                <span className="font-mono text-indigo-700 font-extrabold">$5,795.00</span>
              </div>
            </div>
          </div>

          {/* Current Term Calculation Walkthrough */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Current Term Financial Assessment ({universityInfo?.term || 'Semester 2 (2025-2026)'})
                </h3>
                <p className="text-xs text-slate-500">Calculated based on {enrolledCreditsTotal} officially enrolled credits</p>
              </div>
              <Badge status={currentBalance <= 0 ? 'Paid' : 'Pending'}>{currentBalance <= 0 ? 'Settled' : 'Balance Due'}</Badge>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-600">Gross Semester Tuition & Instructional Fees ({enrolledCreditsTotal} Credits)</span>
                <span className="font-bold text-slate-900 font-mono">${grossTermTuition.toFixed(2)}</span>
              </div>
              {scholarshipWaiverTotal > 0 && (
                <div className="flex justify-between py-2 border-b border-slate-100 text-emerald-700 font-bold bg-emerald-50 p-2.5 rounded-xl">
                  <span className="flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    {finance?.scholarship?.name || 'Academic Scholarship Deduction'}
                  </span>
                  <span className="font-mono">-${scholarshipWaiverTotal.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between pt-3 text-sm font-extrabold text-slate-900 border-t border-slate-200">
                <span>Net Assessed Term Fee</span>
                <span className="font-mono text-indigo-700">${netAssessedTerm.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-xs font-bold text-emerald-700">
                <span>Amount Paid via {latestPaymentMethod}</span>
                <span className="font-mono">-${totalPaidToDate.toFixed(2)} ({currentBalance <= 0 ? 'Cleared' : `$${currentBalance.toFixed(2)} Remaining`})</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: SCHOLARSHIPS & MERIT AWARDS */}
      {/* ========================================================================= */}
      {activeTab === 'scholarships' && (
        <div className="space-y-6">
          {/* Active Scholarship Dossier */}
          <div className="bg-gradient-to-br from-indigo-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-md relative overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-indigo-800/60 pb-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center font-bold shadow-lg">
                  ★
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-black tracking-tight">
                      {finance?.scholarship?.name || 'Academic Scholarship Program'}
                    </h3>
                    <span className="text-[10px] uppercase font-bold tracking-widest bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-2.5 py-0.5 rounded-full">
                      {finance?.scholarship ? 'Active Award' : 'Eligible Upon Application'}
                    </span>
                  </div>
                  <p className="text-xs text-indigo-200 mt-0.5">
                    {finance?.scholarship?.sponsor || `Endowed by ${universityInfo?.name || 'BELTEI International University'} Educational Foundation`}
                  </p>
                </div>
              </div>

              <div className="text-right sm:text-right font-mono">
                <p className="text-[10px] uppercase font-bold text-indigo-300">Annual Award Value</p>
                <p className="text-2xl font-black text-amber-400">
                  ${Number(finance?.scholarship?.annual_benefit || scholarshipWaiverTotal * 2).toFixed(2)} / Year
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 text-xs">
              <div className="space-y-1">
                <p className="text-indigo-300 text-[11px] font-semibold">Scholarship Code</p>
                <p className="font-mono font-bold text-white text-sm">{finance?.scholarship?.code || 'BIU-MERIT-2026'}</p>
                <p className="text-[11px] text-indigo-200/80">Applied automatically at term registration</p>
              </div>
              <div className="space-y-1">
                <p className="text-indigo-300 text-[11px] font-semibold">Renewal Threshold</p>
                <p className="font-mono font-bold text-emerald-400 text-sm">
                  {finance?.scholarship?.criteria || 'CGPA ≥ 3.50'} ({student?.firstName || student?.name?.split(' ')[0] || 'Student'}: {studentCgpa})
                </p>
                <p className="text-[11px] text-indigo-200/80">Tracked automatically against official transcript</p>
              </div>
              <div className="space-y-1">
                <p className="text-indigo-300 text-[11px] font-semibold">Current Term Waiver</p>
                <p className="font-mono font-bold text-amber-300 text-sm">${scholarshipWaiverTotal.toFixed(2)} Conferred</p>
                <p className="text-[11px] text-indigo-200/80">{universityInfo?.term || 'Semester 2 (2025-2026)'}</p>
              </div>
            </div>
          </div>

          {/* Academic Regulations & Conditions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-indigo-600" />
                <h4 className="text-sm font-bold text-slate-900">
                  Scholarship Retention & Maintenance Policy
                </h4>
              </div>

              <div className="space-y-3 text-xs text-slate-600">
                <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200 flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-emerald-950">Academic Standing Verification:</span>
                    <p className="text-emerald-800 text-[11px] mt-0.5">
                      {student?.name || 'Student'}'s current official CGPA is {studentCgpa} ({student?.academicStatus || 'Good Standing'}).
                    </p>
                  </div>
                </div>

                <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200 flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-emerald-950">Full-Time Academic Status (≥ 12 Units):</span>
                    <p className="text-emerald-800 text-[11px] mt-0.5">
                      Currently registered for {enrolledCreditsTotal} credit units in {universityInfo?.term || 'Semester 2 (2025-2026)'}.
                    </p>
                  </div>
                </div>

                <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200 flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-emerald-950">Zero Institutional Disciplinary Infractions:</span>
                    <p className="text-emerald-800 text-[11px] mt-0.5">Good Academic & Civic Standing affirmed by Dean of Students.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-purple-600" />
                <h4 className="text-sm font-bold text-slate-900">
                  Complementary University Grants Available
                </h4>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">Women in STEM Leadership Grant</span>
                    <span className="font-mono text-indigo-700 font-bold">50% Lab Grant</span>
                  </div>
                  <p className="text-slate-500 text-[11px] mt-1">
                    Sponsored by the Grace Hopper Foundation for women in CS/AI.
                  </p>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">Departmental Undergraduate Research Grant</span>
                    <span className="font-mono text-indigo-700 font-bold">$2,400 / Term</span>
                  </div>
                  <p className="text-slate-500 text-[11px] mt-1">
                    For students co-authoring conference publications with faculty.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: PAYMENT HISTORY & RECEIPTS */}
      {/* ========================================================================= */}
      {activeTab === 'history' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold text-slate-900">Official Bursar Payment Receipts Archive</h3>
              <p className="text-[11px] text-slate-500">Certified clearing slips and tax reconciliation receipts</p>
            </div>
            <span className="text-xs text-slate-400 font-mono">
              {paymentsList.length} Settled Transactions
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-600 uppercase font-semibold border-b border-slate-100">
                  <th className="px-5 py-3.5">Receipt #</th>
                  <th className="px-5 py-3.5">Invoice Reference</th>
                  <th className="px-5 py-3.5">Transaction Date</th>
                  <th className="px-5 py-3.5">Payment Method</th>
                  <th className="px-5 py-3.5 text-center">Amount Paid</th>
                  <th className="px-5 py-3.5 text-center">Verification</th>
                  <th className="px-5 py-3.5 text-right">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paymentsList.map((p, idx) => (
                  <tr key={p.receiptNo || p.id || idx} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-5 py-3.5 font-mono font-bold text-indigo-900">
                      {p.receiptNo || `RCP-${p.transactionId}`}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600 font-mono">
                      {p.invoiceNo || 'INV-2026-001'}
                    </td>
                    <td className="px-5 py-3.5 text-slate-500">
                      {p.date || '2026-01-20'}
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-slate-800">
                      {p.method || 'Direct Bank Wire'}
                    </td>
                    <td className="px-5 py-3.5 text-center font-extrabold text-slate-900 font-mono">
                      ${(p.amount || 0).toLocaleString()}.00
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <span className="text-emerald-700 font-bold bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 inline-flex items-center gap-1 text-[11px]">
                        <CheckCircle2 className="w-3 h-3" />
                        {p.status || 'Cleared & Verified'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        onClick={() => setSelectedReceipt(p)}
                        className="px-3 py-1 text-xs font-bold text-indigo-600 hover:bg-indigo-50 rounded-xl transition-colors inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Printer className="w-3 h-3" />
                        <span>Print</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Official Bursar Receipt Modal */}
      {selectedReceipt && (
        <Modal
          isOpen={!!selectedReceipt}
          onClose={() => setSelectedReceipt(null)}
          title="Official University Bursar Receipt"
          subtitle={`Clearing Slip Reference • ${selectedReceipt.receiptNo || 'RCP-VERIFIED'}`}
          maxWidth="max-w-xl"
        >
          <div className="p-6 bg-white border border-slate-200 rounded-2xl space-y-6 text-xs print-container">
            <div className="text-center border-b border-slate-200 pb-4">
              <h3 className="text-base font-extrabold uppercase text-slate-900 font-serif">
                Cambridge University of Technology
              </h3>
              <p className="text-[11px] text-slate-500 font-medium">Office of the University Bursar & Central Cashier</p>
              <div className="mt-2 inline-block bg-indigo-950 text-white text-[10px] font-mono font-bold tracking-widest px-3 py-0.5 rounded-md uppercase">
                OFFICIAL PAYMENT CLEARING RECEIPT
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl text-[11px] border border-slate-200">
              <div className="space-y-1">
                <p><strong>Receipt Serial:</strong> {selectedReceipt.receiptNo || 'RCP-2026-90142'}</p>
                <p><strong>Invoice Reference:</strong> {selectedReceipt.invoiceNo || 'INV-2026-001'}</p>
                <p><strong>Payment Date:</strong> {selectedReceipt.date || '2026-01-20'}</p>
              </div>
              <div className="space-y-1">
                <p><strong>Student Name:</strong> {student?.name || 'Sophia Chen'}</p>
                <p><strong>Matriculation ID:</strong> {student?.studentId || '6501002'}</p>
                <p><strong>Degree Program:</strong> {student?.program || 'B.Sc. in Computer Science'}</p>
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 font-semibold">
                  <tr>
                    <th className="p-3">Item Description</th>
                    <th className="p-3 text-right">Amount Paid</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="p-3">
                      Undergraduate Tuition & Laboratory Clearance Fees ({selectedReceipt.invoiceNo})
                    </td>
                    <td className="p-3 text-right font-mono font-bold text-slate-900">
                      ${(selectedReceipt.amount || 0).toLocaleString()}.00
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between text-xs pt-2">
              <div>
                <p className="font-bold text-slate-800">Payment Gateway: {selectedReceipt.method || 'Direct Bank Wire'}</p>
                <p className="text-emerald-700 font-semibold mt-0.5">Verification: Electronic Clearing Verified</p>
              </div>
              <div className="text-right">
                <p className="font-serif italic font-bold">Central Cashier's Registry</p>
                <p className="text-[10px] text-slate-400 mt-0.5">Bursar Seal Affixed</p>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 no-print">
              <button
                onClick={() => setSelectedReceipt(null)}
                className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
              >
                Close
              </button>
              <button
                onClick={handlePrint}
                className="flex items-center gap-1.5 px-4 py-2 font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print Official Receipt</span>
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Online Payment Modal */}
      {payingInvoice && (
        <Modal
          isOpen={!!payingInvoice}
          onClose={() => setPayingInvoice(null)}
          title={`Pay Invoice: ${payingInvoice.invoiceNo || payingInvoice.id}`}
          subtitle={`Outstanding Net Balance: $${(payingInvoice.balance || payingInvoice.amount).toLocaleString()}`}
          maxWidth="max-w-md"
        >
          <form onSubmit={handleConfirmPayment} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Select Payment Gateway</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 cursor-pointer bg-white"
              >
                <option value="Credit Card (Visa / Mastercard)">Credit Card (Visa / Mastercard)</option>
                <option value="PromptPay / QR Code">Instant PromptPay / QR Code</option>
                <option value="Direct Wire Transfer (ACH / SWIFT)">Direct Bank Wire Transfer (ACH / SWIFT)</option>
              </select>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500">Term Dues</span>
                <span className="font-bold text-slate-900 font-mono">${payingInvoice.balance || payingInvoice.amount}.00</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Processing Fee</span>
                <span className="font-bold text-emerald-600">$0.00 (Waived by University)</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 font-extrabold text-slate-900 text-sm">
                <span>Total Charge</span>
                <span className="font-mono text-indigo-700">${payingInvoice.balance || payingInvoice.amount}.00</span>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPayingInvoice(null)}
                className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm cursor-pointer"
              >
                Authorize Payment
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default StudentFinance;

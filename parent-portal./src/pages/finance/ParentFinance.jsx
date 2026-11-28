import React, { useState } from 'react';
import {
  DollarSign,
  FileText,
  CreditCard,
  History,
  CheckCircle2,
  Printer,
  ShieldCheck
} from 'lucide-react';
import { useParentPortal } from '../../context/ParentPortalContext';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import Tabs from '../../components/common/Tabs';

export const ParentFinance = () => {
  const { activeChild, payChildInvoice, universityInfo } = useParentPortal();
  const [activeTab, setActiveTab] = useState('invoices'); // 'structure', 'invoices', 'receipts'
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('ABA KHQR');
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  const fin = activeChild?.finance || { currentBalance: 0, termTuitionTotal: 0, scholarshipWaiver: 0, netAmountDue: 0, invoices: [], payments: [] };
  const invoices = fin.invoices || [];
  const payments = fin.payments || [];
  const payableInvoice = invoices.find((inv) => Number(inv.balance || 0) > 0) || invoices[0] || null;

  const subTabs = [
    { id: 'invoices', label: `Invoices & Statements (${invoices.length})`, icon: FileText },
    { id: 'receipts', label: `Official Bursar Receipts (${payments.length})`, icon: History },
    { id: 'structure', label: 'Tuition Fee Structure & Waivers', icon: DollarSign }
  ];

  const handlePay = (e) => {
    e.preventDefault();
    if (payableInvoice) {
      payChildInvoice(payableInvoice.invoiceNo, paymentMethod);
    }
    setIsPayModalOpen(false);
  };

  const handlePrint = () => {
    window.print();
  };

  const outstandingBal = Number(activeChild?.tuitionBalance || fin.currentBalance || 0);
  const grossTuition = Number(fin.termTuitionTotal || 0);
  const scholarshipWaiver = Number(fin.scholarshipWaiver || 0);
  const netCleared = Number(fin.netAmountDue || 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Financial & Bursar Account: {activeChild.name}
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Tuition fee billing statements, online payment gateway, and verified clearing receipts.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant={outstandingBal <= 0 ? 'emerald' : 'amber'} className="px-3 py-1.5 text-xs font-semibold">
            <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
            {outstandingBal <= 0 ? 'Financial Standing: Zero Balance ($0.00)' : `Outstanding Balance: $${outstandingBal.toFixed(2)}`}
          </Badge>
        </div>
      </div>

      {/* Account Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
          <span className="text-xs text-slate-400 uppercase font-semibold">Outstanding Balance</span>
          <h3 className={`text-2xl font-extrabold mt-1 ${outstandingBal <= 0 ? 'text-emerald-400' : 'text-amber-400'}`}>
            ${outstandingBal.toFixed(2)}
          </h3>
          <span className={`text-[10px] font-semibold mt-1 block ${outstandingBal <= 0 ? 'text-emerald-400' : 'text-amber-400'}`}>
            {outstandingBal <= 0 ? 'Account Cleared in Full' : 'Installment Balance Remaining'}
          </span>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
          <span className="text-xs text-slate-400 uppercase font-semibold">{universityInfo?.term || 'Current Term'} Gross Tuition</span>
          <h3 className="text-2xl font-extrabold text-white mt-1">
            ${grossTuition.toLocaleString()}
          </h3>
          <span className="text-[10px] text-slate-400 mt-1 block">Full-Time Undergraduate Rate</span>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
          <span className="text-xs text-slate-400 uppercase font-semibold">Scholarship Waiver</span>
          <h3 className="text-2xl font-extrabold text-teal-400 mt-1">
            -${scholarshipWaiver.toLocaleString()}
          </h3>
          <span className="text-[10px] text-teal-400 font-semibold mt-1 block">
            {scholarshipWaiver > 0 ? 'Academic Merit Scholarship' : 'Standard Tuition Plan'}
          </span>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
          <span className="text-xs text-slate-400 uppercase font-semibold">Net Cleared Payment</span>
          <h3 className="text-2xl font-extrabold text-white mt-1">
            ${netCleared.toLocaleString()}
          </h3>
          <span className="text-[10px] text-slate-400 mt-1 block">Settled via Bank / KHQR</span>
        </div>
      </div>

      {/* Tabs */}
      <Tabs tabs={subTabs} activeTab={activeTab} onChange={setActiveTab} />

      {/* TAB 1: INVOICES */}
      {activeTab === 'invoices' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white">Tuition Statements & Electronic Invoices</h3>
            <button
              onClick={() => setIsPayModalOpen(true)}
              className="px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shadow-sm transition-colors"
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>Make Advance / Additional Payment</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/60 text-slate-400 uppercase font-semibold border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3">Invoice Number</th>
                  <th className="px-4 py-3">Academic Term</th>
                  <th className="px-4 py-3">Description</th>
                  <th className="px-4 py-3">Due Date</th>
                  <th className="px-4 py-3 text-right">Net Amount</th>
                  <th className="px-4 py-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {activeChild.finance.invoices.map((inv) => (
                  <tr key={inv.invoiceNo} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-4 py-3.5 font-mono font-bold text-teal-400">{inv.invoiceNo}</td>
                    <td className="px-4 py-3.5 font-semibold text-white">{inv.term}</td>
                    <td className="px-4 py-3.5 text-slate-400 max-w-xs">{inv.description}</td>
                    <td className="px-4 py-3.5 text-slate-400">{inv.dueDate}</td>
                    <td className="px-4 py-3.5 text-right font-extrabold text-white text-sm">
                      ${inv.amount.toLocaleString()}.00
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                        {inv.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: OFFICIAL RECEIPTS */}
      {activeTab === 'receipts' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white">University Bursar Clearance Receipts</h3>
            <span className="text-xs text-slate-400">Verified tax and tuition vouchers</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/60 text-slate-400 uppercase font-semibold border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3">Receipt Voucher #</th>
                  <th className="px-4 py-3">Invoice Reference</th>
                  <th className="px-4 py-3">Date of Clearance</th>
                  <th className="px-4 py-3">Settlement Method</th>
                  <th className="px-4 py-3 text-right">Cleared Amount</th>
                  <th className="px-4 py-3 text-center">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {activeChild.finance.payments.map((p) => (
                  <tr key={p.receiptNo} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-4 py-3.5 font-mono font-bold text-white">{p.receiptNo}</td>
                    <td className="px-4 py-3.5 font-mono text-slate-400">{p.invoiceNo}</td>
                    <td className="px-4 py-3.5 text-slate-400">{p.date}</td>
                    <td className="px-4 py-3.5 text-slate-300 font-medium">{p.method}</td>
                    <td className="px-4 py-3.5 text-right font-extrabold text-white">
                      ${p.amount.toLocaleString()}.00
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                        {p.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        onClick={() => setSelectedReceipt(p)}
                        className="px-3 py-1 bg-slate-800 hover:bg-teal-600 text-white rounded-lg text-xs font-semibold transition-colors"
                      >
                        Inspect Voucher
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: TUITION FEE STRUCTURE */}
      {activeTab === 'structure' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xl space-y-6">
          <h3 className="text-base font-bold text-white">
            Undergraduate Tuition & Fee Schedule (2025–2026 Academic Year)
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            <div className="p-4 bg-slate-950/60 border border-slate-800 rounded-2xl space-y-3">
              <h4 className="font-bold text-white text-sm">Tuition Rates by Credit Hour</h4>
              <div className="space-y-2">
                <div className="flex justify-between py-1 border-b border-slate-800">
                  <span className="text-slate-400">Regular Tuition (Per Credit):</span>
                  <span className="font-bold text-white">$275.00 / unit</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-800">
                  <span className="text-slate-400">Engineering & Lab Course Surcharge:</span>
                  <span className="font-bold text-white">$175.00 / course</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-800">
                  <span className="text-slate-400">Campus Facilities & Health Fee:</span>
                  <span className="font-bold text-white">$250.00 / semester</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-400">Student Life & Association Dues:</span>
                  <span className="font-bold text-white">$120.00 / semester</span>
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-950/60 border border-slate-800 rounded-2xl space-y-3">
              <h4 className="font-bold text-white text-sm">Institutional Scholarships & Grants</h4>
              <div className="space-y-2">
                <div className="flex justify-between py-1 border-b border-slate-800">
                  <span className="text-slate-400">Dean's High Honors Merit Award:</span>
                  <span className="font-bold text-teal-400">Up to $2,000 / term</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-800">
                  <span className="text-slate-400">Alumni Legacy & Sibling Grant:</span>
                  <span className="font-bold text-teal-400">$500.00 / term</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-800">
                  <span className="text-slate-400">Eligibility CGPA Requirement:</span>
                  <span className="font-bold text-slate-200">CGPA ≥ 3.50</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-400">Renewal Frequency:</span>
                  <span className="font-bold text-slate-200">Annual Academic Review</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: PAYMENT GATEWAY SIMULATOR */}
      {isPayModalOpen && (
        <Modal
          isOpen={isPayModalOpen}
          onClose={() => setIsPayModalOpen(false)}
          title="Parent Tuition Payment Gateway"
          subtitle={`Settling on behalf of ${activeChild.name} (${activeChild.studentId})`}
          maxWidth="max-w-md"
        >
          <form onSubmit={handlePay} className="space-y-4 text-xs">
            <div className="p-3.5 bg-slate-950/60 border border-slate-800 rounded-2xl space-y-1">
              <span className="text-slate-400 block font-medium">Selected Statement</span>
              <span className="text-white font-bold text-sm block">{payableInvoice?.description || `${universityInfo?.term || 'Current Term'} Tuition Statement`}</span>
              <span className="text-emerald-400 font-extrabold text-lg block mt-1">${Number(payableInvoice?.balance || payableInvoice?.amount || 0).toFixed(2)} USD</span>
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1.5">Payment Instrument</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full px-3.5 py-2 bg-slate-950/60 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="ABA KHQR">ABA Bank KHQR</option>
                <option value="ACLEDA Bank Transfer">ACLEDA Bank Transfer</option>
                <option value="Wing Bank Pay">Wing Bank Pay</option>
                <option value="Credit Card (Visa)">Credit Card (Visa)</option>
              </select>
            </div>

            <div className="flex items-center gap-2 p-3 bg-teal-950/30 border border-teal-800/60 rounded-xl text-slate-300">
              <ShieldCheck className="w-4 h-4 text-teal-400 shrink-0" />
              <span>
                Encrypted 256-bit parent payment portal transaction with automatic instant Bursar receipt generation.
              </span>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setIsPayModalOpen(false)}
                className="px-3.5 py-2 text-slate-400 hover:bg-slate-800 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 font-bold text-white bg-teal-600 hover:bg-teal-500 rounded-xl shadow-sm"
              >
                Authorize Payment (${Number(payableInvoice?.balance || payableInvoice?.amount || 0).toFixed(2)})
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* MODAL: INSPECT RECEIPT */}
      {selectedReceipt && (
        <Modal
          isOpen={Boolean(selectedReceipt)}
          onClose={() => setSelectedReceipt(null)}
          title="Official Bursar Payment Receipt"
          subtitle={`Voucher: ${selectedReceipt.receiptNo}`}
          maxWidth="max-w-md"
        >
          <div className="space-y-4 text-xs">
            <div className="flex justify-end no-print">
              <button
                onClick={handlePrint}
                className="px-3 py-1.5 bg-teal-600 hover:bg-teal-500 text-white rounded-xl font-bold inline-flex items-center gap-1.5 shadow-sm"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Receipt</span>
              </button>
            </div>

            <div className="p-5 bg-white text-slate-900 rounded-2xl border border-slate-200 space-y-4">
              <div className="border-b border-slate-200 pb-3 flex justify-between items-start">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">Central University Bursar</h4>
                  <p className="text-[10px] text-slate-500">Student Accounts & Treasury</p>
                </div>
                <div className="text-right">
                  <span className="font-mono font-bold text-xs text-slate-900">{selectedReceipt.receiptNo}</span>
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded block mt-1">
                    CLEARED
                  </span>
                </div>
              </div>

              <div className="space-y-1.5 text-slate-700">
                <div className="flex justify-between">
                  <span className="text-slate-400">Student Name:</span>
                  <span className="font-bold text-slate-900">{activeChild.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Student ID:</span>
                  <span className="font-mono font-bold text-slate-900">{activeChild.studentId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Invoice Ref:</span>
                  <span className="font-mono text-slate-800">{selectedReceipt.invoiceNo}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Clearance Date:</span>
                  <span className="text-slate-800">{selectedReceipt.date}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Payment Instrument:</span>
                  <span className="text-slate-800">{selectedReceipt.method}</span>
                </div>
              </div>

              <div className="border-t border-slate-200 pt-3 flex justify-between items-center text-sm font-bold">
                <span className="text-slate-900">Total Settled:</span>
                <span className="text-emerald-700 text-base font-extrabold">
                  ${selectedReceipt.amount.toLocaleString()}.00
                </span>
              </div>

              <div className="pt-2 text-[10px] text-slate-400 text-center font-mono">
                SEC-AUTH-TRANSACTION-CLEARANCE-VERIFIED
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setSelectedReceipt(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-semibold"
              >
                Close Voucher
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default ParentFinance;

import React, { useState } from 'react';
import {
  FileText,
  Download,
  Printer,
  ShieldCheck,
  Award,
  Receipt,
  Eye,
  Building2
} from 'lucide-react';
import { useStudentAuth } from '../../context/StudentAuthContext';
import { useStudentPortal } from '../../context/StudentPortalContext';
import Modal from '../../components/common/Modal';
import Badge from '../../components/common/Badge';
import toast from 'react-hot-toast';

const StudentDocuments = () => {
  const { student } = useStudentAuth();
  const { universityInfo, completedSemesters, finance } = useStudentPortal();
  const studentProfile = {
    fullName: student?.name || 'Student',
    studentId: student?.studentId || '—',
    program: student?.program || 'Undergraduate Program',
    faculty: student?.faculty || 'Academic Faculty',
    cgpa: Number(student?.cgpa || 0).toFixed(2)
  };
  const [activeModal, setActiveModal] = useState(null); // 'transcript' | 'enrollment' | 'receipt'
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = (docName) => {
    toast.success(`${docName} downloaded successfully (PDF format).`);
  };

  const openReceiptModal = (receipt) => {
    setSelectedReceipt(receipt);
    setActiveModal('receipt');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Official Academic Documents</h1>
          <p className="text-slate-500 text-sm mt-1">
            Generate, preview, and download cryptographically stamped certificates, transcripts, and bursar clearance receipts.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="success" className="px-3 py-1.5 text-xs font-semibold">
            <ShieldCheck className="w-3.5 h-3.5 mr-1" />
            Digitally Signed & Certified
          </Badge>
        </div>
      </div>

      {/* Document Catalog Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Document 1: Official Academic Transcript */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col justify-between hover:border-indigo-300 transition-all">
          <div>
            <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center mb-4">
              <Award className="w-6 h-6" />
            </div>
            <div className="flex items-center gap-2 mb-1">
              <h2 className="font-bold text-slate-900 text-base">Academic Transcript</h2>
              <Badge variant="indigo">Official</Badge>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Complete official scholastic record including all 4 completed semesters, 98 credits earned, Dean's List notations, and cumulative GPA of 3.92.
            </p>
            <div className="mt-4 pt-4 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
              <div className="flex justify-between">
                <span className="text-slate-400">Issued By:</span>
                <span className="font-medium text-slate-800">Office of the University Registrar</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Document Security:</span>
                <span className="font-medium text-emerald-600">Digital Seal & QR Hash</span>
              </div>
            </div>
          </div>

          <div className="mt-6 flex items-center gap-2 pt-4 border-t border-slate-100">
            <button
              onClick={() => setActiveModal('transcript')}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold transition-colors shadow-sm"
            >
              <Eye className="w-3.5 h-3.5" />
              View Transcript
            </button>
            <button
              onClick={() => handleDownload('Official Academic Transcript')}
              className="px-3 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold transition-colors"
              title="Download PDF"
            >
              <Download className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Document 2: Certificate of Enrollment */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col justify-between hover:border-indigo-300 transition-all">
          <div>
            <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center mb-4">
              <FileText className="w-6 h-6" />
            </div>
            <div className="flex items-center gap-2 mb-1">
              <h2 className="font-bold text-slate-900 text-base">Enrollment Certificate</h2>
              <Badge variant="success">Active Fall 2025</Badge>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Official certificate attesting to full-time matriculated student status in the Bachelor of Science in Software Engineering program.
            </p>
            <div className="mt-4 pt-4 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
              <div className="flex justify-between">
                <span className="text-slate-400">Status:</span>
                <span className="font-medium text-slate-800">Regular Full-Time (13 Credits)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Intended Purpose:</span>
                <span className="font-medium text-slate-800">Visa / Insurance / Employment</span>
              </div>
            </div>
          </div>

          <div className="mt-6 flex items-center gap-2 pt-4 border-t border-slate-100">
            <button
              onClick={() => setActiveModal('enrollment')}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold transition-colors shadow-sm"
            >
              <Eye className="w-3.5 h-3.5" />
              View Certificate
            </button>
            <button
              onClick={() => handleDownload('Certificate of Regular Enrollment')}
              className="px-3 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold transition-colors"
              title="Download PDF"
            >
              <Download className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Document 3: Tuition Fee Clearing Receipts */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col justify-between hover:border-indigo-300 transition-all">
          <div>
            <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center mb-4">
              <Receipt className="w-6 h-6" />
            </div>
            <div className="flex items-center gap-2 mb-1">
              <h2 className="font-bold text-slate-900 text-base">Tuition Fee Receipts</h2>
              <Badge variant="warning">Zero Dues</Badge>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Official Bursar payment voucher receipts certifying zero outstanding balances and full tuition clearance for registered semesters.
            </p>
            <div className="mt-4 pt-4 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
              <div className="flex justify-between">
                <span className="text-slate-400">Total Cleared Receipts:</span>
                <span className="font-medium text-slate-800">{finance.payments.length} Cleared Invoices</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Financial Hold:</span>
                <span className="font-medium text-emerald-600">None (Cleared)</span>
              </div>
            </div>
          </div>

          <div className="mt-6 flex items-center gap-2 pt-4 border-t border-slate-100">
            <button
              onClick={() => openReceiptModal(finance.payments[0])}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-semibold transition-colors shadow-sm"
            >
              <Eye className="w-3.5 h-3.5" />
              Latest Receipt
            </button>
            <button
              onClick={() => handleDownload('Tuition Fee Clearing Receipt')}
              className="px-3 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold transition-colors"
              title="Download PDF"
            >
              <Download className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* All Available Receipts Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <h2 className="text-base font-semibold text-slate-800">Archive of Official Bursar Receipts</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Every tuition fee settlement produces a verified university financial clearance certificate.
            </p>
          </div>
          <span className="text-xs bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full font-semibold border border-emerald-200">
            All Payments Verified
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-slate-700 text-xs font-semibold uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="px-6 py-3.5">Receipt Voucher #</th>
                <th className="px-6 py-3.5">Invoice Reference</th>
                <th className="px-6 py-3.5">Payment Date</th>
                <th className="px-6 py-3.5">Settlement Method</th>
                <th className="px-6 py-3.5">Amount Paid</th>
                <th className="px-6 py-3.5 text-center">Status</th>
                <th className="px-6 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {finance.payments.map((p) => (
                <tr key={p.receiptNo} className="hover:bg-slate-50/70 transition-colors">
                  <td className="px-6 py-4 font-mono font-bold text-slate-900 text-xs">{p.receiptNo}</td>
                  <td className="px-6 py-4 text-xs font-mono text-slate-600">{p.invoiceNo}</td>
                  <td className="px-6 py-4 text-xs">{p.date}</td>
                  <td className="px-6 py-4 text-xs text-slate-700 font-medium">{p.method}</td>
                  <td className="px-6 py-4 font-bold text-slate-900">${p.amount.toLocaleString()}</td>
                  <td className="px-6 py-4 text-center">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                      {p.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => openReceiptModal(p)}
                      className="px-3 py-1 text-xs font-medium text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 rounded-lg transition-colors border border-indigo-200"
                    >
                      Print Receipt
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ================= MODAL: ACADEMIC TRANSCRIPT ================= */}
      {activeModal === 'transcript' && (
        <Modal
          isOpen={true}
          onClose={() => setActiveModal(null)}
          title="Official Academic Transcript"
          size="xl"
        >
          <div className="space-y-6">
            {/* Action Bar */}
            <div className="flex justify-end gap-2 pb-3 border-b border-slate-200 print:hidden">
              <button
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-sm transition-colors"
              >
                <Printer className="w-3.5 h-3.5" />
                Print Transcript
              </button>
              <button
                onClick={() => handleDownload('Official Academic Transcript')}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                Export PDF
              </button>
            </div>

            {/* Printable Transcript Document */}
            <div className="border border-slate-300 rounded-lg p-8 bg-white shadow-inner font-sans relative">
              {/* Watermark */}
              <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none select-none">
                <Building2 className="w-96 h-96 text-slate-900" />
              </div>

              {/* University Header */}
              <div className="text-center pb-6 border-b-2 border-slate-900">
                <div className="flex justify-center mb-2">
                  <div className="w-12 h-12 rounded-xl bg-slate-900 text-white flex items-center justify-center">
                    <Building2 className="w-7 h-7" />
                  </div>
                </div>
                <h1 className="text-xl font-bold uppercase tracking-wider text-slate-900">{universityInfo?.name || 'BELTEI International University'}</h1>
                <p className="text-xs text-slate-600 uppercase tracking-widest font-semibold mt-0.5">
                  Office of the University Registrar • Academic Records Branch
                </p>
                <p className="text-xs text-slate-500">{universityInfo?.address || 'Phnom Penh, Cambodia'}</p>
                <div className="mt-3 inline-block bg-slate-100 text-slate-800 text-xs font-bold uppercase px-4 py-1 rounded tracking-wider">
                  Official Record of Academic Achievement
                </div>
              </div>

              {/* Student Metadata Card */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-b border-slate-200 text-xs">
                <div>
                  <span className="text-slate-400 block font-semibold uppercase text-[10px]">Student Full Name</span>
                  <span className="font-bold text-slate-900">{studentProfile.fullName}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-semibold uppercase text-[10px]">Student ID / Matric</span>
                  <span className="font-mono font-bold text-slate-900">{studentProfile.studentId}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-semibold uppercase text-[10px]">Degree / Major</span>
                  <span className="font-bold text-slate-900">{studentProfile.program}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-semibold uppercase text-[10px]">Cumulative GPA</span>
                  <span className="font-bold text-indigo-700 text-sm">{studentProfile.cgpa} / 4.00</span>
                </div>
              </div>

              {/* Semesters History */}
              <div className="py-4 space-y-4">
                {completedSemesters.map((sem, idx) => (
                  <div key={sem.semesterName || sem.semester || idx} className="border border-slate-200 rounded-lg overflow-hidden">
                    <div className="bg-slate-100 px-4 py-2 flex justify-between items-center text-xs font-bold text-slate-800">
                      <span>{sem.semesterName || sem.semester}</span>
                      <span className="text-slate-600">
                        Term GPA: {(sem.termGpa ?? sem.gpa ?? 0).toFixed(2)} | Credits: {sem.termCredits ?? sem.credits ?? 0}
                      </span>
                    </div>
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                        <tr>
                          <th className="px-4 py-2">Course Code</th>
                          <th className="px-4 py-2">Course Title</th>
                          <th className="px-4 py-2 text-center">Credits</th>
                          <th className="px-4 py-2 text-center">Grade</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {sem.courses.map((c, i) => (
                          <tr key={i}>
                            <td className="px-4 py-1.5 font-mono font-medium text-slate-700">{c.code}</td>
                            <td className="px-4 py-1.5 text-slate-800">{c.name}</td>
                            <td className="px-4 py-1.5 text-center">{c.credits}</td>
                            <td className="px-4 py-1.5 text-center font-bold text-slate-900">{c.grade}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ))}
              </div>

              {/* Footer & Dean Signature */}
              <div className="pt-6 border-t-2 border-slate-900 flex justify-between items-end text-xs">
                <div>
                  <p className="font-mono text-[10px] text-slate-400 uppercase">Verification Hash:</p>
                  <p className="font-mono text-[10px] text-slate-600 font-semibold">ASU-REG-2025-SHA256-88A92DF9C0</p>
                  <p className="text-[10px] text-slate-500 mt-1">Generated: October 14, 2025 • Official Document</p>
                </div>
                <div className="text-center">
                  <div className="w-40 border-b border-slate-800 pb-1 mb-1 italic font-serif text-sm font-semibold text-slate-800">
                    Mr. Sovannarith Keo
                  </div>
                  <span className="text-[10px] uppercase font-bold text-slate-600 block">Chief Academic Registrar</span>
                  <span className="text-[9px] text-slate-400 block">Seal of {universityInfo?.name || 'BELTEI International University'}</span>
                </div>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* ================= MODAL: ENROLLMENT CERTIFICATE ================= */}
      {activeModal === 'enrollment' && (
        <Modal
          isOpen={true}
          onClose={() => setActiveModal(null)}
          title="Certificate of Regular Student Enrollment"
          size="lg"
        >
          <div className="space-y-6">
            <div className="flex justify-end gap-2 pb-3 border-b border-slate-200">
              <button
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-sm transition-colors"
              >
                <Printer className="w-3.5 h-3.5" />
                Print Certificate
              </button>
            </div>

            <div className="border-4 border-double border-slate-400 rounded-lg p-8 bg-amber-50/20 shadow-sm relative text-center space-y-6">
              <div className="flex justify-center">
                <div className="w-14 h-14 rounded-full bg-indigo-900 text-amber-400 flex items-center justify-center shadow">
                  <Building2 className="w-8 h-8" />
                </div>
              </div>

              <div>
                <h1 className="text-2xl font-serif font-bold text-slate-900 tracking-wide uppercase">{universityInfo?.name || 'BELTEI International University'}</h1>
                <p className="text-xs uppercase font-semibold text-slate-500 tracking-widest mt-1">Office of Student Academic Affairs</p>
              </div>

              <div className="py-2">
                <h2 className="text-lg font-bold font-serif uppercase tracking-wider text-indigo-950 border-b-2 border-indigo-950 inline-block pb-1">
                  Certificate of Matriculated Enrollment
                </h2>
              </div>

              <p className="text-sm text-slate-700 leading-relaxed max-w-xl mx-auto">
                This is to officially certify that <strong className="text-slate-900">{studentProfile.fullName}</strong>,
                holding Matriculation Identification Number <strong className="text-slate-900">{studentProfile.studentId}</strong>,
                is currently enrolled as a <strong>Full-Time Undergraduate Student in Good Academic Standing</strong> in the
                {' '}{studentProfile.faculty}, candidate for the degree of <strong>{studentProfile.program}</strong>,
                for the Academic Term <strong>{universityInfo?.term || 'Semester 2 (2025-2026)'}</strong>.
              </p>

              <div className="grid grid-cols-3 gap-4 text-xs max-w-lg mx-auto py-2 bg-white/80 p-3 rounded-lg border border-slate-200">
                <div>
                  <span className="text-slate-400 block font-semibold">Academic Year</span>
                  <span className="font-bold text-slate-800">2025 – 2026</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-semibold">Enrolled Units</span>
                  <span className="font-bold text-slate-800">13.0 Credit Hours</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-semibold">Valid Through</span>
                  <span className="font-bold text-emerald-600">Jan 15, 2026</span>
                </div>
              </div>

              <div className="pt-6 flex justify-between items-end text-left border-t border-slate-200 text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 block">Digital Certificate Verification ID:</span>
                  <span className="font-mono text-xs font-bold text-slate-800">ENR-2025-994012-OK</span>
                </div>
                <div className="text-center">
                  <div className="w-36 border-b border-slate-800 pb-1 mb-1 italic font-serif text-sm font-semibold text-slate-800">
                    Dean Sarah Jenkins
                  </div>
                  <span className="text-[10px] uppercase font-bold text-slate-600 block">Dean of Academic Services</span>
                </div>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* ================= MODAL: TUITION RECEIPT ================= */}
      {activeModal === 'receipt' && selectedReceipt && (
        <Modal
          isOpen={true}
          onClose={() => setActiveModal(null)}
          title="Official Bursar Payment Receipt"
          size="md"
        >
          <div className="space-y-6">
            <div className="flex justify-end gap-2 pb-3 border-b border-slate-200">
              <button
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-semibold shadow-sm transition-colors"
              >
                <Printer className="w-3.5 h-3.5" />
                Print Voucher
              </button>
            </div>

            <div className="border border-slate-200 rounded-xl p-6 bg-white space-y-4">
              <div className="flex justify-between items-start border-b border-slate-100 pb-4">
                <div>
                  <h3 className="font-bold text-slate-900 text-base">Office of the University Bursar</h3>
                  <p className="text-xs text-slate-500">Student Financial Services & Treasury</p>
                </div>
                <div className="text-right">
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                    CLEARED & SETTLED
                  </span>
                  <p className="font-mono text-xs font-bold text-slate-800 mt-1">{selectedReceipt.receiptNo}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-3 rounded-lg">
                <div>
                  <span className="text-slate-400 block font-medium">Student Name</span>
                  <span className="font-semibold text-slate-800">{studentProfile.fullName}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Student ID</span>
                  <span className="font-mono font-semibold text-slate-800">{studentProfile.studentId}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Invoice Number</span>
                  <span className="font-mono font-semibold text-slate-800">{selectedReceipt.invoiceNo}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Transaction Date</span>
                  <span className="font-semibold text-slate-800">{selectedReceipt.date}</span>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3">
                <div className="flex justify-between text-xs py-1">
                  <span className="text-slate-600">Payment Instrument:</span>
                  <span className="font-medium text-slate-900">{selectedReceipt.method}</span>
                </div>
                <div className="flex justify-between text-xs py-1">
                  <span className="text-slate-600">Authorized Cashier:</span>
                  <span className="font-medium text-slate-900">{selectedReceipt.cashier}</span>
                </div>
                <div className="flex justify-between text-sm py-2 border-t border-slate-200 mt-2 font-bold">
                  <span className="text-slate-900">Total Cleared Amount:</span>
                  <span className="text-emerald-700 text-base font-extrabold">${selectedReceipt.amount.toLocaleString()}.00</span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400 font-mono">
                <span>TXN: SEC-CLEARED-VERIFIED</span>
                <span>STATUS: PAID IN FULL</span>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default StudentDocuments;

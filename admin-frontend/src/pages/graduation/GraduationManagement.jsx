import React, { useState, useMemo, useEffect } from 'react';
import {
  CheckCircle2,
  XCircle,
  Award,
  Printer,
  ShieldCheck,
  GraduationCap,
  Plus,
  Download,
  Search,
  Edit,
  Trash2,
  RefreshCw,
  Sparkles,
  AlertCircle,
  UserCheck
} from 'lucide-react';
import { useUniversity } from '../../context/UniversityContext';
import { api } from '../../api/apiClient';
import DataTable from '../../components/common/DataTable';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import toast from 'react-hot-toast';

export const GraduationManagement = () => {
  const {
    graduations,
    students,
    invoices,
    university,
    approveGraduation,
    addGraduation,
    updateGraduation,
    deleteGraduation
  } = useUniversity();

  // Modal States
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [clearanceModalOpen, setClearanceModalOpen] = useState(false);
  const [certModalOpen, setCertModalOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [candidateToDelete, setCandidateToDelete] = useState(null);
  const [diplomaData, setDiplomaData] = useState(null);
  const [loadingDiploma, setLoadingDiploma] = useState(false);

  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTerm, setSelectedTerm] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedHonors, setSelectedHonors] = useState('All');

  // Form States for Add / Edit
  const [formData, setFormData] = useState({
    studentId: '',
    expectedTerm: 'Spring 2026',
    degreeAwarded: 'Bachelor of Science in Computer Science',
    creditsRequired: 130,
    creditsCompleted: 130,
    creditsSatisfied: true,
    gpaMinimum: 2.0,
    gpaActual: 3.8,
    gpaSatisfied: true,
    feeOutstanding: 0,
    feeSatisfied: true,
    libraryUnreturnedBooks: 0,
    libraryFines: 0,
    librarySatisfied: true,
    departmentApproval: true,
    gownSize: 'M',
    attendingCeremony: true,
    honors: 'None',
    remarks: ''
  });

  // Dossier editable state for clearance modal
  const [dossierState, setDossierState] = useState(null);

  useEffect(() => {
    if (selectedCandidate) {
      // Dynamically cross-check live invoices for any unpaid balance
      const stuId = selectedCandidate.studentId || selectedCandidate.student_id;
      const stuName = selectedCandidate.studentName || selectedCandidate.student_name;
      const matchingInvoices = (invoices || []).filter(i => 
        (i.studentId === stuId || i.student_id === stuId || i.studentName === stuName)
      );
      const calculatedUnpaid = matchingInvoices.reduce((sum, inv) => sum + (Number(inv.balance) || 0), 0);
      const isFeeCleared = matchingInvoices.length > 0 ? (calculatedUnpaid === 0) : (selectedCandidate.feeClearance?.satisfied ?? true);

      // Dynamically cross-check student profile for current CGPA and credits
      const matchedStudent = (students || []).find(s => s.id === stuId || s.studentId === stuId || s.name === stuName);
      const liveCgpa = matchedStudent ? (matchedStudent.cgpa ?? 3.8) : (selectedCandidate.gpaCheck?.actual ?? 3.8);
      const liveCredits = matchedStudent ? (matchedStudent.creditsCompleted ?? 130) : (selectedCandidate.creditCheck?.completed ?? 130);

      setDossierState({
        creditsCompleted: liveCredits,
        creditsSatisfied: liveCredits >= (selectedCandidate.creditCheck?.required ?? 120),
        gpaActual: liveCgpa,
        gpaSatisfied: liveCgpa >= (selectedCandidate.gpaCheck?.minimum ?? 2.0),
        feeOutstanding: calculatedUnpaid,
        feeSatisfied: isFeeCleared,
        libraryUnreturnedBooks: selectedCandidate.libraryClearance?.unreturnedBooks ?? selectedCandidate.library_unreturned_books ?? 0,
        libraryFines: selectedCandidate.libraryClearance?.fines ?? selectedCandidate.library_fines ?? 0,
        librarySatisfied: selectedCandidate.libraryClearance?.satisfied ?? selectedCandidate.library_satisfied ?? true,
        departmentApproval: selectedCandidate.departmentApproval ?? selectedCandidate.department_approval ?? true,
        gownSize: selectedCandidate.gownSize || selectedCandidate.gown_size || 'M',
        attendingCeremony: selectedCandidate.attendingCeremony ?? selectedCandidate.attending_ceremony ?? true,
        honors: selectedCandidate.honors || 'None',
        remarks: selectedCandidate.remarks || ''
      });
    }
  }, [selectedCandidate, invoices, students]);

  // Distinct terms
  const termsList = useMemo(() => {
    const s = new Set(['Spring 2026', 'Fall 2025', 'Spring 2025']);
    graduations.forEach(g => {
      const t = g.expectedTerm || g.expected_term;
      if (t) s.add(t);
    });
    return Array.from(s);
  }, [graduations]);

  // Filtered Candidates
  const filteredCandidates = useMemo(() => {
    return graduations.filter(g => {
      const name = (g.studentName || g.student_name || '').toLowerCase();
      const code = (g.studentId || g.studentCode || g.student_code || '').toLowerCase();
      const prog = (g.program || g.degreeAwarded || '').toLowerCase();
      const hon = (g.honors || '').toLowerCase();
      const term = g.expectedTerm || g.expected_term || '';
      const status = g.overallStatus || g.status || '';

      const matchesSearch = !searchQuery ||
        name.includes(searchQuery.toLowerCase()) ||
        code.includes(searchQuery.toLowerCase()) ||
        prog.includes(searchQuery.toLowerCase()) ||
        hon.includes(searchQuery.toLowerCase());

      const matchesTerm = selectedTerm === 'All' || term === selectedTerm;
      const matchesStatus = selectedStatus === 'All' || status === selectedStatus || (selectedStatus === 'Approved for Graduation' && g.registrarApproval);
      const matchesHonors = selectedHonors === 'All' || (selectedHonors === 'Honors Only' ? (g.honors && g.honors !== 'None') : g.honors === selectedHonors);

      return matchesSearch && matchesTerm && matchesStatus && matchesHonors;
    });
  }, [graduations, searchQuery, selectedTerm, selectedStatus, selectedHonors]);

  // Summary Metrics
  const metrics = useMemo(() => {
    const total = graduations.length;
    const approved = graduations.filter(g => g.registrarApproval || (g.overallStatus || g.status || '').includes('Approved')).length;
    const pending = total - approved;
    const honorsCount = graduations.filter(g => g.honors && g.honors !== 'None').length;

    // Pillar Pass Counts
    const crPass = graduations.filter(g => g.creditCheck?.satisfied ?? g.credits_satisfied ?? true).length;
    const gpaPass = graduations.filter(g => g.gpaCheck?.satisfied ?? g.gpa_satisfied ?? true).length;
    const feePass = graduations.filter(g => g.feeClearance?.satisfied ?? g.fee_satisfied ?? true).length;
    const libPass = graduations.filter(g => g.libraryClearance?.satisfied ?? g.library_satisfied ?? true).length;

    return {
      total,
      approved,
      pending,
      honorsCount,
      approvalRate: total > 0 ? `${Math.round((approved / total) * 100)}%` : '0%',
      crRate: total > 0 ? Math.round((crPass / total) * 100) : 100,
      gpaRate: total > 0 ? Math.round((gpaPass / total) * 100) : 100,
      feeRate: total > 0 ? Math.round((feePass / total) * 100) : 100,
      libRate: total > 0 ? Math.round((libPass / total) * 100) : 100
    };
  }, [graduations]);

  // Handle Registrar Conferral
  const handleApprove = async (id) => {
    await approveGraduation(id);
    if (selectedCandidate && selectedCandidate.id === id) {
      setSelectedCandidate(prev => ({
        ...prev,
        registrarApproval: true,
        registrar_approval: true,
        overallStatus: 'Approved for Graduation',
        status: 'Approved for Graduation'
      }));
    }
  };

  // Open Degree Diploma with live verification
  const handleOpenDiploma = async (candidate) => {
    setSelectedCandidate(candidate);
    setLoadingDiploma(true);
    setCertModalOpen(true);
    try {
      const data = await api.getDiploma(candidate.id);
      setDiplomaData(data);
    } catch {
      // Fallback to candidate data
      setDiplomaData({
        id: candidate.id,
        studentName: candidate.studentName || candidate.student_name,
        studentId: candidate.studentId || candidate.studentCode || 'APEX-2026',
        program: candidate.program || candidate.degreeAwarded || 'Computer Science',
        degreeAwarded: candidate.degreeAwarded || candidate.program || 'Bachelor of Science',
        honors: candidate.honors || 'None',
        conferralDate: candidate.ceremonyDate || 'June 28, 2026',
        chancellorName: 'Dr. Arthur Pendelton',
        registrarName: 'Eleanor Whitmore',
        verificationCode: `APEX-DEG-${Math.floor(100000 + Math.random() * 900000)}`,
        status: candidate.overallStatus || 'Approved for Graduation'
      });
    } finally {
      setLoadingDiploma(false);
    }
  };

  // Save Dossier Changes from Modal
  const handleSaveDossier = async () => {
    if (!selectedCandidate || !dossierState) return;

    const updated = {
      creditCheck: {
        ...selectedCandidate.creditCheck,
        completed: Number(dossierState.creditsCompleted),
        satisfied: Boolean(dossierState.creditsSatisfied)
      },
      credits_completed: Number(dossierState.creditsCompleted),
      credits_satisfied: Boolean(dossierState.creditsSatisfied),
      gpaCheck: {
        ...selectedCandidate.gpaCheck,
        actual: Number(dossierState.gpaActual),
        satisfied: Boolean(dossierState.gpaSatisfied)
      },
      gpa_actual: Number(dossierState.gpaActual),
      gpa_satisfied: Boolean(dossierState.gpaSatisfied),
      feeClearance: {
        ...selectedCandidate.feeClearance,
        outstanding: Number(dossierState.feeOutstanding),
        satisfied: Boolean(dossierState.feeSatisfied)
      },
      fee_outstanding: Number(dossierState.feeOutstanding),
      fee_satisfied: Boolean(dossierState.feeSatisfied),
      libraryClearance: {
        ...selectedCandidate.libraryClearance,
        unreturnedBooks: Number(dossierState.libraryUnreturnedBooks),
        fines: Number(dossierState.libraryFines),
        satisfied: Boolean(dossierState.librarySatisfied)
      },
      library_unreturned_books: Number(dossierState.libraryUnreturnedBooks),
      library_fines: Number(dossierState.libraryFines),
      library_satisfied: Boolean(dossierState.librarySatisfied),
      departmentApproval: Boolean(dossierState.departmentApproval),
      department_approval: Boolean(dossierState.departmentApproval),
      gownSize: dossierState.gownSize,
      gown_size: dossierState.gownSize,
      attendingCeremony: Boolean(dossierState.attendingCeremony),
      attending_ceremony: Boolean(dossierState.attendingCeremony),
      honors: dossierState.honors,
      remarks: dossierState.remarks
    };

    await updateGraduation(selectedCandidate.id, updated);
    setSelectedCandidate(prev => ({ ...prev, ...updated }));
    setClearanceModalOpen(false);
  };

  // Open Add Modal
  const handleOpenAdd = () => {
    const firstStudent = students && students.length > 0 ? students[0] : null;
    setFormData({
      studentId: firstStudent ? firstStudent.id : '',
      expectedTerm: 'Spring 2026',
      degreeAwarded: firstStudent?.major || 'Bachelor of Science in Computer Science',
      creditsRequired: 130,
      creditsCompleted: 130,
      creditsSatisfied: true,
      gpaMinimum: 2.0,
      gpaActual: 3.8,
      gpaSatisfied: true,
      feeOutstanding: 0,
      feeSatisfied: true,
      libraryUnreturnedBooks: 0,
      libraryFines: 0,
      librarySatisfied: true,
      departmentApproval: true,
      gownSize: 'M',
      attendingCeremony: true,
      honors: 'None',
      remarks: ''
    });
    setAddModalOpen(true);
  };

  // Submit Add Candidate
  const handleCreateCandidate = async (e) => {
    e.preventDefault();
    if (!formData.studentId) {
      toast.error('Please select a student candidate');
      return;
    }

    const matchedStudent = students?.find(s => s.id === formData.studentId);

    const newCandidate = {
      student_id: formData.studentId,
      studentId: formData.studentId,
      student_name: matchedStudent?.name || 'Selected Student',
      studentName: matchedStudent?.name || 'Selected Student',
      student_code: matchedStudent?.studentId || matchedStudent?.student_code || 'APX-STU',
      studentCode: matchedStudent?.studentId || matchedStudent?.student_code || 'APX-STU',
      program: matchedStudent?.major || formData.degreeAwarded,
      degreeAwarded: formData.degreeAwarded,
      expectedTerm: formData.expectedTerm,
      expected_term: formData.expectedTerm,
      credits_required: Number(formData.creditsRequired),
      credits_completed: Number(formData.creditsCompleted),
      credits_satisfied: Boolean(formData.creditsSatisfied),
      creditCheck: {
        required: Number(formData.creditsRequired),
        completed: Number(formData.creditsCompleted),
        satisfied: Boolean(formData.creditsSatisfied)
      },
      gpa_minimum: Number(formData.gpaMinimum),
      gpa_actual: Number(formData.gpaActual),
      gpa_satisfied: Boolean(formData.gpaSatisfied),
      gpaCheck: {
        minimum: Number(formData.gpaMinimum),
        actual: Number(formData.gpaActual),
        satisfied: Boolean(formData.gpaSatisfied)
      },
      fee_outstanding: Number(formData.feeOutstanding),
      fee_satisfied: Boolean(formData.feeSatisfied),
      feeClearance: {
        outstanding: Number(formData.feeOutstanding),
        satisfied: Boolean(formData.feeSatisfied)
      },
      library_unreturned_books: Number(formData.libraryUnreturnedBooks),
      library_fines: Number(formData.libraryFines),
      library_satisfied: Boolean(formData.librarySatisfied),
      libraryClearance: {
        unreturnedBooks: Number(formData.libraryUnreturnedBooks),
        fines: Number(formData.libraryFines),
        satisfied: Boolean(formData.librarySatisfied)
      },
      departmentApproval: Boolean(formData.departmentApproval),
      department_approval: Boolean(formData.departmentApproval),
      registrarApproval: false,
      gownSize: formData.gownSize,
      gown_size: formData.gownSize,
      attendingCeremony: Boolean(formData.attendingCeremony),
      attending_ceremony: Boolean(formData.attendingCeremony),
      honors: formData.honors,
      status: 'Pending Requirements',
      overallStatus: 'Pending Requirements',
      remarks: formData.remarks
    };

    await addGraduation(newCandidate);
    setAddModalOpen(false);
  };

  // Open Edit Modal
  const handleOpenEdit = (cand) => {
    setSelectedCandidate(cand);
    setFormData({
      expectedTerm: cand.expectedTerm || cand.expected_term || 'Spring 2026',
      degreeAwarded: cand.degreeAwarded || cand.degree_awarded || cand.program || '',
      gownSize: cand.gownSize || cand.gown_size || 'M',
      attendingCeremony: cand.attendingCeremony ?? cand.attending_ceremony ?? true,
      honors: cand.honors || 'None',
      status: cand.overallStatus || cand.status || 'Pending Requirements',
      remarks: cand.remarks || ''
    });
    setEditModalOpen(true);
  };

  // Submit Edit Candidate
  const handleUpdateCandidate = async (e) => {
    e.preventDefault();
    if (!selectedCandidate) return;

    await updateGraduation(selectedCandidate.id, formData);
    setEditModalOpen(false);
  };

  // Delete candidate
  const confirmDelete = async () => {
    if (!candidateToDelete) return;
    await deleteGraduation(candidateToDelete.id);
    setDeleteModalOpen(false);
    setCandidateToDelete(null);
  };

  // Export CSV
  const handleExportCSV = () => {
    if (filteredCandidates.length === 0) {
      toast.error('No candidate data to export');
      return;
    }

    const headers = [
      'Candidate Name',
      'Student ID',
      'Program',
      'Term',
      'Status',
      'Latin Honors',
      'Credits Satisfied',
      'Credits Completed',
      'CGPA Satisfied',
      'Actual CGPA',
      'Tuition Satisfied',
      'Outstanding Tuition',
      'Library Satisfied',
      'Registrar Approved'
    ];

    const rows = filteredCandidates.map(c => [
      `"${c.studentName || c.student_name || ''}"`,
      `"${c.studentId || c.studentCode || ''}"`,
      `"${c.program || c.degreeAwarded || ''}"`,
      `"${c.expectedTerm || c.expected_term || ''}"`,
      `"${c.overallStatus || c.status || ''}"`,
      `"${c.honors || 'None'}"`,
      c.creditCheck?.satisfied ? 'YES' : 'NO',
      c.creditCheck?.completed || 0,
      c.gpaCheck?.satisfied ? 'YES' : 'NO',
      c.gpaCheck?.actual || 0,
      c.feeClearance?.satisfied ? 'YES' : 'NO',
      c.feeClearance?.outstanding || 0,
      c.libraryClearance?.satisfied ? 'YES' : 'NO',
      c.registrarApproval ? 'YES' : 'NO'
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Graduation_Clearance_Roster_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Graduation Clearance roster exported to CSV!');
  };

  // Columns definition
  const columns = [
    {
      header: 'Student Candidate',
      accessor: 'studentName',
      render: (r) => (
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 font-bold text-xs flex items-center justify-center border border-blue-200 shrink-0">
            {(r.studentName || r.student_name || 'S').slice(0, 1).toUpperCase()}
          </div>
          <div>
            <span className="font-bold text-slate-900 block text-xs">
              {r.studentName || r.student_name}
            </span>
            <span className="font-mono text-[11px] text-blue-600 font-semibold">
              {r.studentId || r.studentCode || r.student_id}
            </span>
          </div>
        </div>
      )
    },
    {
      header: 'Program & Term',
      accessor: 'program',
      render: (r) => (
        <div>
          <span className="font-semibold text-xs text-slate-800 block">
            {r.program || r.degreeAwarded}
          </span>
          <span className="text-[11px] text-slate-400 font-medium">
            {r.expectedTerm || r.expected_term || 'Spring 2026'}
          </span>
        </div>
      )
    },
    {
      header: 'Four-Pillar Clearance',
      accessor: 'creditCheck',
      render: (r) => {
        const crOk = r.creditCheck?.satisfied ?? r.credits_satisfied ?? true;
        const gpaOk = r.gpaCheck?.satisfied ?? r.gpa_satisfied ?? true;
        const feeOk = r.feeClearance?.satisfied ?? r.fee_satisfied ?? true;
        const libOk = r.libraryClearance?.satisfied ?? r.library_satisfied ?? true;

        return (
          <div className="flex items-center gap-1.5" title="Academic Credits, CGPA, Tuition Balance, Library Holds">
            <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${crOk ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'}`}>
              Cr: {crOk ? '✓' : '✗'}
            </span>
            <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${gpaOk ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'}`}>
              GPA: {r.gpaCheck?.actual ?? r.gpa_actual ?? '3.8'}
            </span>
            <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${feeOk ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'}`}>
              Fee: {feeOk ? '✓' : `$${r.feeClearance?.outstanding ?? r.fee_outstanding}`}
            </span>
            <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${libOk ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'}`}>
              Lib: {libOk ? '✓' : 'Hold'}
            </span>
          </div>
        );
      }
    },
    {
      header: 'Clearance Status',
      accessor: 'overallStatus',
      render: (r) => <Badge status={r.overallStatus || r.status} />
    },
    {
      header: 'Latin Honors',
      accessor: 'honors',
      render: (r) => {
        const hon = r.honors || 'None';
        if (hon === 'Summa Cum Laude') {
          return (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
              <Sparkles className="w-3 h-3 text-amber-600" />
              {hon}
            </span>
          );
        }
        if (hon === 'Magna Cum Laude') {
          return (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-purple-100 text-purple-900 border border-purple-200">
              <Sparkles className="w-3 h-3 text-purple-600" />
              {hon}
            </span>
          );
        }
        if (hon === 'Cum Laude') {
          return (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-800 border border-blue-200">
              {hon}
            </span>
          );
        }
        return <span className="text-xs text-slate-400 font-medium">None</span>;
      }
    },
    {
      header: 'Actions',
      accessor: 'id',
      render: (r) => (
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          {/* Dossier Audit */}
          <button
            onClick={() => {
              setSelectedCandidate(r);
              setClearanceModalOpen(true);
            }}
            title="View & Audit Clearance Dossier"
            className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
          >
            <ShieldCheck className="w-4 h-4" />
          </button>

          {/* Print Diploma (for Approved) */}
          {(r.registrarApproval || (r.overallStatus || r.status || '').includes('Approved')) && (
            <button
              onClick={() => handleOpenDiploma(r)}
              title="Print Ceremonial Degree Diploma"
              className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
            >
              <Award className="w-4 h-4" />
            </button>
          )}

          {/* Quick Registrar Approve */}
          {!r.registrarApproval && (
            <button
              onClick={() => handleApprove(r.id)}
              title="One-Click Registrar Approval"
              className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 transition-colors"
            >
              <UserCheck className="w-4 h-4" />
            </button>
          )}

          {/* Edit */}
          <button
            onClick={() => handleOpenEdit(r)}
            title="Edit Candidate Details"
            className="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-amber-50 transition-colors"
          >
            <Edit className="w-4 h-4" />
          </button>

          {/* Delete */}
          <button
            onClick={() => {
              setCandidateToDelete(r);
              setDeleteModalOpen(true);
            }}
            title="Remove Candidate"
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
      {/* Top Header & Actions Deck */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-500/30">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">Graduation & Clearance</h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Institutional degree candidate audit, four-pillar clearance matrix, registrar conferral, and ceremonial diploma printing
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold shadow-xs transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm shadow-blue-500/25 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Register Candidate</span>
          </button>
        </div>
      </div>

      {/* 4 Real-time Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Candidates */}
        <div className="p-4 rounded-2xl border border-slate-200/80 bg-white shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Candidates</span>
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
              <GraduationCap className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">{metrics.total}</span>
            <span className="text-[11px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
              {termsList.length} Active Terms
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Students enrolled in degree audit</p>
        </div>

        {/* Approved for Graduation */}
        <div className="p-4 rounded-2xl border border-slate-200/80 bg-white shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Approved Candidates</span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-emerald-700">{metrics.approved}</span>
            <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
              {metrics.approvalRate} Conferred
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Registrar signed degree conferrals</p>
        </div>

        {/* Pending Clearance */}
        <div className="p-4 rounded-2xl border border-slate-200/80 bg-white shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Pending Clearance</span>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
              <AlertCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-amber-700">{metrics.pending}</span>
            <span className="text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
              Holds Active
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Awaiting credit, GPA, or fees hold</p>
        </div>

        {/* Latin Honors Awardees */}
        <div className="p-4 rounded-2xl border border-slate-200/80 bg-white shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Latin Honors</span>
            <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-indigo-700">{metrics.honorsCount}</span>
            <span className="text-[11px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full">
              Cum Laude & Above
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">High academic distinction recipients</p>
        </div>
      </div>

      {/* Four-Pillars Quick Matrix Strip */}
      <div className="p-4 rounded-2xl border border-slate-200/80 bg-gradient-to-r from-slate-50 via-blue-50/20 to-slate-50">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-blue-600" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Institutional Four-Pillar Clearance Compliance
            </h3>
          </div>
          <span className="text-[11px] text-slate-500 font-medium">
            Campus-wide candidate verification rates
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {/* Pillar 1: Academic Credits */}
          <div className="p-3 rounded-xl bg-white border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-bold text-slate-700">1. Academic Credits</span>
              <span className="font-bold text-blue-600">{metrics.crRate}%</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-blue-600 h-1.5 rounded-full transition-all duration-500"
                style={{ width: `${metrics.crRate}%` }}
              />
            </div>
            <p className="text-[10px] text-slate-400 mt-1">Min 130 Units Required</p>
          </div>

          {/* Pillar 2: Cumulative GPA */}
          <div className="p-3 rounded-xl bg-white border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-bold text-slate-700">2. Cumulative GPA</span>
              <span className="font-bold text-emerald-600">{metrics.gpaRate}%</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-emerald-600 h-1.5 rounded-full transition-all duration-500"
                style={{ width: `${metrics.gpaRate}%` }}
              />
            </div>
            <p className="text-[10px] text-slate-400 mt-1">Min CGPA ≥ 2.00</p>
          </div>

          {/* Pillar 3: Bursar Tuition Balance */}
          <div className="p-3 rounded-xl bg-white border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-bold text-slate-700">3. Bursar Clearance</span>
              <span className="font-bold text-indigo-600">{metrics.feeRate}%</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-indigo-600 h-1.5 rounded-full transition-all duration-500"
                style={{ width: `${metrics.feeRate}%` }}
              />
            </div>
            <p className="text-[10px] text-slate-400 mt-1">Zero Financial Balance</p>
          </div>

          {/* Pillar 4: Library Holds */}
          <div className="p-3 rounded-xl bg-white border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-bold text-slate-700">4. Library Holds</span>
              <span className="font-bold text-amber-600">{metrics.libRate}%</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-amber-600 h-1.5 rounded-full transition-all duration-500"
                style={{ width: `${metrics.libRate}%` }}
              />
            </div>
            <p className="text-[10px] text-slate-400 mt-1">0 Books / $0 Fines</p>
          </div>
        </div>
      </div>

      {/* Filter Control Bar */}
      <div className="p-4 rounded-2xl border border-slate-200/80 bg-white shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[280px]">
          {/* Search */}
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search candidate by name, student code, program, or honors..."
              className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-colors"
            />
          </div>

          {/* Term Filter */}
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-slate-400 font-medium">Term:</span>
            <select
              value={selectedTerm}
              onChange={(e) => setSelectedTerm(e.target.value)}
              className="px-2.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 font-semibold text-xs focus:outline-none focus:border-blue-500"
            >
              <option value="All">All Terms</option>
              {termsList.map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-slate-400 font-medium">Status:</span>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-2.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 font-semibold text-xs focus:outline-none focus:border-blue-500"
            >
              <option value="All">All Statuses</option>
              <option value="Approved for Graduation">Approved for Graduation</option>
              <option value="Pending Requirements">Pending Requirements</option>
              <option value="Under Review">Under Review</option>
              <option value="Graduated">Graduated</option>
            </select>
          </div>

          {/* Latin Honors Filter */}
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-slate-400 font-medium">Honors:</span>
            <select
              value={selectedHonors}
              onChange={(e) => setSelectedHonors(e.target.value)}
              className="px-2.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 font-semibold text-xs focus:outline-none focus:border-blue-500"
            >
              <option value="All">All Latin Honors</option>
              <option value="Honors Only">Honors Only (Any)</option>
              <option value="Summa Cum Laude">Summa Cum Laude</option>
              <option value="Magna Cum Laude">Magna Cum Laude</option>
              <option value="Cum Laude">Cum Laude</option>
              <option value="None">None</option>
            </select>
          </div>
        </div>

        {/* Reset Filter Button */}
        {(searchQuery || selectedTerm !== 'All' || selectedStatus !== 'All' || selectedHonors !== 'All') && (
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedTerm('All');
              setSelectedStatus('All');
              setSelectedHonors('All');
            }}
            className="text-xs font-bold text-blue-600 hover:text-blue-700 hover:underline px-2"
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* Main Candidates DataTable */}
      <DataTable
        columns={columns}
        data={filteredCandidates}
        searchPlaceholder="Filter candidate records in table..."
        onRowClick={(cand) => {
          setSelectedCandidate(cand);
          setClearanceModalOpen(true);
        }}
      />

      {/* 1. Clearance Dossier Audit Modal */}
      {selectedCandidate && (
        <Modal
          isOpen={clearanceModalOpen}
          onClose={() => setClearanceModalOpen(false)}
          title={`Graduation Clearance Dossier: ${selectedCandidate.studentName || selectedCandidate.student_name}`}
          subtitle={`Program: ${selectedCandidate.program || selectedCandidate.degreeAwarded} • ID: ${selectedCandidate.studentId || selectedCandidate.studentCode}`}
          size="lg"
          footer={
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center gap-2">
                {!selectedCandidate.registrarApproval && (
                  <button
                    type="button"
                    onClick={() => handleApprove(selectedCandidate.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Confer Registrar Approval</span>
                  </button>
                )}

                {(selectedCandidate.registrarApproval || (selectedCandidate.overallStatus || '').includes('Approved')) && (
                  <button
                    type="button"
                    onClick={() => {
                      setClearanceModalOpen(false);
                      handleOpenDiploma(selectedCandidate);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-colors"
                  >
                    <Award className="w-4 h-4" />
                    <span>View Official Degree Diploma</span>
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setClearanceModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveDossier}
                  className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs"
                >
                  Save Dossier Updates
                </button>
              </div>
            </div>
          }
        >
          {dossierState && (
            <div className="space-y-4 text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <span className="font-bold uppercase tracking-wider text-slate-400">
                  Four-Pillar Institutional Clearance Matrix
                </span>
                <span className="text-slate-500">
                  Status: <b>{selectedCandidate.overallStatus || selectedCandidate.status}</b>
                </span>
              </div>

              {/* 4 Pillars Interactive Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Pillar 1: Academic Credits */}
                <div className={`p-3.5 rounded-xl border transition-colors ${dossierState.creditsSatisfied ? 'bg-emerald-50/50 border-emerald-200' : 'bg-rose-50/50 border-rose-200'}`}>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800">1. Academic Credits (≥ 130)</span>
                    {dossierState.creditsSatisfied ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-600" />
                    )}
                  </div>
                  <div className="mt-2.5 flex items-center gap-2">
                    <label className="text-[11px] text-slate-500">Completed Credits:</label>
                    <input
                      type="number"
                      value={dossierState.creditsCompleted}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value) || 0;
                        setDossierState(prev => ({
                          ...prev,
                          creditsCompleted: val,
                          creditsSatisfied: val >= 130
                        }));
                      }}
                      className="w-20 px-2 py-1 rounded-lg border border-slate-300 bg-white font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="crSat"
                      checked={dossierState.creditsSatisfied}
                      onChange={(e) => setDossierState(prev => ({ ...prev, creditsSatisfied: e.target.checked }))}
                      className="rounded text-emerald-600 focus:ring-emerald-500"
                    />
                    <label htmlFor="crSat" className="text-[11px] font-semibold text-slate-700 cursor-pointer">
                      Mark credits requirement as satisfied
                    </label>
                  </div>
                </div>

                {/* Pillar 2: Cumulative GPA */}
                <div className={`p-3.5 rounded-xl border transition-colors ${dossierState.gpaSatisfied ? 'bg-emerald-50/50 border-emerald-200' : 'bg-rose-50/50 border-rose-200'}`}>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800">2. Cumulative GPA (≥ 2.00)</span>
                    {dossierState.gpaSatisfied ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-600" />
                    )}
                  </div>
                  <div className="mt-2.5 flex items-center gap-2">
                    <label className="text-[11px] text-slate-500">CGPA Actual:</label>
                    <input
                      type="number"
                      step="0.01"
                      value={dossierState.gpaActual}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value) || 0;
                        setDossierState(prev => ({
                          ...prev,
                          gpaActual: val,
                          gpaSatisfied: val >= 2.0
                        }));
                      }}
                      className="w-20 px-2 py-1 rounded-lg border border-slate-300 bg-white font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="gpaSat"
                      checked={dossierState.gpaSatisfied}
                      onChange={(e) => setDossierState(prev => ({ ...prev, gpaSatisfied: e.target.checked }))}
                      className="rounded text-emerald-600 focus:ring-emerald-500"
                    />
                    <label htmlFor="gpaSat" className="text-[11px] font-semibold text-slate-700 cursor-pointer">
                      Mark GPA requirement as satisfied
                    </label>
                  </div>
                </div>

                {/* Pillar 3: Bursar Balance */}
                <div className={`p-3.5 rounded-xl border transition-colors ${dossierState.feeSatisfied ? 'bg-emerald-50/50 border-emerald-200' : 'bg-rose-50/50 border-rose-200'}`}>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800">3. Bursar Balance Clearance</span>
                    {dossierState.feeSatisfied ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-600" />
                    )}
                  </div>
                  <div className="mt-2.5 flex items-center gap-2">
                    <label className="text-[11px] text-slate-500">Outstanding ($):</label>
                    <input
                      type="number"
                      value={dossierState.feeOutstanding}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value) || 0;
                        setDossierState(prev => ({
                          ...prev,
                          feeOutstanding: val,
                          feeSatisfied: val <= 0
                        }));
                      }}
                      className="w-24 px-2 py-1 rounded-lg border border-slate-300 bg-white font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="feeSat"
                      checked={dossierState.feeSatisfied}
                      onChange={(e) => setDossierState(prev => ({ ...prev, feeSatisfied: e.target.checked }))}
                      className="rounded text-emerald-600 focus:ring-emerald-500"
                    />
                    <label htmlFor="feeSat" className="text-[11px] font-semibold text-slate-700 cursor-pointer">
                      Mark tuition balance cleared ($0.00)
                    </label>
                  </div>
                </div>

                {/* Pillar 4: Library Holds */}
                <div className={`p-3.5 rounded-xl border transition-colors ${dossierState.librarySatisfied ? 'bg-emerald-50/50 border-emerald-200' : 'bg-rose-50/50 border-rose-200'}`}>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800">4. Library Books & Fines</span>
                    {dossierState.librarySatisfied ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-600" />
                    )}
                  </div>
                  <div className="mt-2.5 flex items-center gap-3">
                    <div className="flex items-center gap-1.5">
                      <label className="text-[11px] text-slate-500">Books:</label>
                      <input
                        type="number"
                        value={dossierState.libraryUnreturnedBooks}
                        onChange={(e) => setDossierState(prev => ({ ...prev, libraryUnreturnedBooks: parseInt(e.target.value) || 0 }))}
                        className="w-14 px-2 py-1 rounded-lg border border-slate-300 bg-white font-bold text-slate-800 focus:outline-none"
                      />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <label className="text-[11px] text-slate-500">Fines ($):</label>
                      <input
                        type="number"
                        value={dossierState.libraryFines}
                        onChange={(e) => setDossierState(prev => ({ ...prev, libraryFines: parseFloat(e.target.value) || 0 }))}
                        className="w-16 px-2 py-1 rounded-lg border border-slate-300 bg-white font-bold text-slate-800 focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="libSat"
                      checked={dossierState.librarySatisfied}
                      onChange={(e) => setDossierState(prev => ({ ...prev, librarySatisfied: e.target.checked }))}
                      className="rounded text-emerald-600 focus:ring-emerald-500"
                    />
                    <label htmlFor="libSat" className="text-[11px] font-semibold text-slate-700 cursor-pointer">
                      Mark library clearance granted
                    </label>
                  </div>
                </div>
              </div>

              {/* Gown Size, Ceremony, and Latin Honors */}
              <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Gown Size</label>
                  <select
                    value={dossierState.gownSize}
                    onChange={(e) => setDossierState(prev => ({ ...prev, gownSize: e.target.value }))}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold focus:outline-none focus:border-blue-500"
                  >
                    <option value="S">S - Small</option>
                    <option value="M">M - Medium</option>
                    <option value="L">L - Large</option>
                    <option value="XL">XL - Extra Large</option>
                    <option value="XXL">XXL - Double XL</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Ceremony Attendance</label>
                  <select
                    value={dossierState.attendingCeremony ? 'true' : 'false'}
                    onChange={(e) => setDossierState(prev => ({ ...prev, attendingCeremony: e.target.value === 'true' }))}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold focus:outline-none focus:border-blue-500"
                  >
                    <option value="true">Attending Commencement</option>
                    <option value="false">In Absentia (Mailed)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Latin Honors Award</label>
                  <select
                    value={dossierState.honors}
                    onChange={(e) => setDossierState(prev => ({ ...prev, honors: e.target.value }))}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold focus:outline-none focus:border-blue-500"
                  >
                    <option value="None">None</option>
                    <option value="Cum Laude">Cum Laude (CGPA ≥ 3.50)</option>
                    <option value="Magna Cum Laude">Magna Cum Laude (CGPA ≥ 3.75)</option>
                    <option value="Summa Cum Laude">Summa Cum Laude (CGPA ≥ 3.90)</option>
                  </select>
                </div>
              </div>

              {/* Remarks */}
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Registrar Remarks / Notes</label>
                <input
                  type="text"
                  value={dossierState.remarks}
                  onChange={(e) => setDossierState(prev => ({ ...prev, remarks: e.target.value }))}
                  placeholder="e.g. All capstone requirements verified by departmental dean."
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>
          )}
        </Modal>
      )}

      {/* 2. Formal Ceremonial Degree Diploma Modal */}
      {selectedCandidate && (
        <Modal
          isOpen={certModalOpen}
          onClose={() => setCertModalOpen(false)}
          title="Ceremonial Degree Diploma"
          subtitle="Official institutional degree conferral scroll with Latin honors"
          size="xl"
          footer={
            <>
              <button
                type="button"
                onClick={() => setCertModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Close
              </button>
              <button
                onClick={() => {
                  window.print();
                  toast.success("Printing formal degree diploma...");
                }}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs"
              >
                <Printer className="w-4 h-4" />
                <span>Print Degree Diploma</span>
              </button>
            </>
          }
        >
          {loadingDiploma ? (
            <div className="py-12 text-center text-slate-500 text-xs">
              <RefreshCw className="w-6 h-6 animate-spin mx-auto text-blue-600 mb-2" />
              Verifying and retrieving diploma record...
            </div>
          ) : (
            <div className="p-8 sm:p-12 bg-amber-50/40 border-8 border-double border-amber-800/60 rounded-3xl text-center space-y-6 text-slate-800 shadow-2xl relative select-none">
              {/* University Seal Crest */}
              <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-amber-600 via-amber-500 to-yellow-400 text-white font-black text-2xl flex items-center justify-center mx-auto shadow-lg ring-4 ring-amber-200">
                A
              </div>

              {/* Institution Header */}
              <div className="space-y-1">
                <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 uppercase tracking-widest">
                  {university.name || 'Apex Global University'}
                </h2>
                <p className="text-xs font-serif italic text-slate-600">
                  By authority of the Board of Regents and the Academic Senate
                </p>
              </div>

              <p className="text-xs uppercase tracking-widest text-slate-500 font-semibold">
                BE IT KNOWN THAT
              </p>

              {/* Candidate Name */}
              <h3 className="text-2xl sm:text-4xl font-serif font-black text-blue-950 underline decoration-amber-500/50 underline-offset-8">
                {diplomaData?.studentName || selectedCandidate.studentName || selectedCandidate.student_name}
              </h3>

              <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
                has successfully fulfilled all academic curriculum, practical requirements, and research defense prescribed by law for the conferral of the Degree of
              </p>

              {/* Degree Awarded */}
              <h4 className="text-xl sm:text-2xl font-serif font-bold text-slate-900">
                {diplomaData?.degreeAwarded || diplomaData?.program || selectedCandidate.degreeAwarded || selectedCandidate.program}
              </h4>

              {/* Latin Honors */}
              {(diplomaData?.honors || selectedCandidate.honors) && (diplomaData?.honors || selectedCandidate.honors) !== 'None' && (
                <p className="font-serif italic font-bold text-amber-800 text-sm">
                  With the Honors of {diplomaData?.honors || selectedCandidate.honors}
                </p>
              )}

              {/* Signatures & Verification Code */}
              <div className="pt-8 border-t border-amber-900/20 grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs items-end">
                <div className="text-center">
                  <p className="font-serif italic text-base text-slate-800">
                    {diplomaData?.chancellorName || 'Dr. Arthur Pendelton'}
                  </p>
                  <div className="w-32 h-px bg-slate-400 mx-auto my-1" />
                  <p className="font-bold text-[11px] text-slate-700">Chancellor of the University</p>
                </div>

                <div className="text-center pb-1">
                  <span className="font-mono text-[10px] text-amber-900 font-bold px-2 py-0.5 rounded bg-amber-100/80 border border-amber-300/80">
                    {diplomaData?.verificationCode || `APEX-DEG-${Math.floor(100000 + Math.random() * 900000)}`}
                  </span>
                  <p className="text-[9px] text-slate-400 mt-1 uppercase tracking-wider">
                    Conferred: {diplomaData?.conferralDate || 'June 28, 2026'}
                  </p>
                </div>

                <div className="text-center">
                  <p className="font-serif italic text-base text-slate-800">
                    {diplomaData?.registrarName || 'Eleanor Whitmore'}
                  </p>
                  <div className="w-32 h-px bg-slate-400 mx-auto my-1" />
                  <p className="font-bold text-[11px] text-slate-700">Head University Registrar</p>
                </div>
              </div>
            </div>
          )}
        </Modal>
      )}

      {/* 3. Register Candidate Modal */}
      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Register Graduation Candidate"
        subtitle="Enlist an eligible student into the institutional clearance matrix"
        size="lg"
        footer={
          <div className="flex items-center justify-end gap-2 w-full">
            <button
              type="button"
              onClick={() => setAddModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleCreateCandidate}
              className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs"
            >
              Register Candidate
            </button>
          </div>
        }
      >
        <form onSubmit={handleCreateCandidate} className="space-y-4 text-xs">
          {/* Select Student */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Select Enrolled Student *
            </label>
            <select
              value={formData.studentId}
              onChange={(e) => {
                const sid = e.target.value;
                const match = students?.find(s => s.id === sid);
                setFormData(prev => ({
                  ...prev,
                  studentId: sid,
                  degreeAwarded: match?.major || prev.degreeAwarded
                }));
              }}
              required
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            >
              <option value="">-- Choose Student --</option>
              {students?.map(s => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.studentId || s.id}) - {s.major || 'Undergraduate'}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Degree / Program Awarded
              </label>
              <input
                type="text"
                value={formData.degreeAwarded}
                onChange={(e) => setFormData(prev => ({ ...prev, degreeAwarded: e.target.value }))}
                placeholder="Bachelor of Science in Computer Science"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Expected Graduation Term
              </label>
              <select
                value={formData.expectedTerm}
                onChange={(e) => setFormData(prev => ({ ...prev, expectedTerm: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="Spring 2026">Spring 2026</option>
                <option value="Fall 2025">Fall 2025</option>
                <option value="Spring 2025">Spring 2025</option>
              </select>
            </div>
          </div>

          {/* Initial 4 Pillar Check Values */}
          <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Clearance Benchmarks
            </h4>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Credits Completed</label>
                <input
                  type="number"
                  value={formData.creditsCompleted}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value) || 0;
                    setFormData(prev => ({
                      ...prev,
                      creditsCompleted: val,
                      creditsSatisfied: val >= (prev.creditsRequired || 130)
                    }));
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-bold text-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Actual CGPA</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.gpaActual}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value) || 0;
                    setFormData(prev => ({
                      ...prev,
                      gpaActual: val,
                      gpaSatisfied: val >= (prev.gpaMinimum || 2.0)
                    }));
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-bold text-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Tuition Balance ($)</label>
                <input
                  type="number"
                  value={formData.feeOutstanding}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value) || 0;
                    setFormData(prev => ({
                      ...prev,
                      feeOutstanding: val,
                      feeSatisfied: val <= 0
                    }));
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-bold text-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Library Books Unreturned</label>
                <input
                  type="number"
                  value={formData.libraryUnreturnedBooks}
                  onChange={(e) => {
                    const val = parseInt(e.target.value) || 0;
                    setFormData(prev => ({
                      ...prev,
                      libraryUnreturnedBooks: val,
                      librarySatisfied: val === 0 && (prev.libraryFines || 0) === 0
                    }));
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-bold text-slate-800"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Gown Size</label>
              <select
                value={formData.gownSize}
                onChange={(e) => setFormData(prev => ({ ...prev, gownSize: e.target.value }))}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold"
              >
                <option value="S">S - Small</option>
                <option value="M">M - Medium</option>
                <option value="L">L - Large</option>
                <option value="XL">XL - Extra Large</option>
                <option value="XXL">XXL - Double XL</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Ceremony Attendance</label>
              <select
                value={formData.attendingCeremony ? 'true' : 'false'}
                onChange={(e) => setFormData(prev => ({ ...prev, attendingCeremony: e.target.value === 'true' }))}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold"
              >
                <option value="true">Attending Commencement</option>
                <option value="false">In Absentia (Mailed)</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Latin Honors</label>
              <select
                value={formData.honors}
                onChange={(e) => setFormData(prev => ({ ...prev, honors: e.target.value }))}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold"
              >
                <option value="None">None</option>
                <option value="Cum Laude">Cum Laude</option>
                <option value="Magna Cum Laude">Magna Cum Laude</option>
                <option value="Summa Cum Laude">Summa Cum Laude</option>
              </select>
            </div>
          </div>
        </form>
      </Modal>

      {/* 4. Edit Candidate Modal */}
      {selectedCandidate && (
        <Modal
          isOpen={editModalOpen}
          onClose={() => setEditModalOpen(false)}
          title={`Edit Candidate: ${selectedCandidate.studentName || selectedCandidate.student_name}`}
          subtitle="Update candidate term, gown size, honors, or administrative remarks"
          size="md"
          footer={
            <div className="flex items-center justify-end gap-2 w-full">
              <button
                type="button"
                onClick={() => setEditModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleUpdateCandidate}
                className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs"
              >
                Save Changes
              </button>
            </div>
          }
        >
          <form onSubmit={handleUpdateCandidate} className="space-y-4 text-xs">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Expected Term</label>
              <select
                value={formData.expectedTerm}
                onChange={(e) => setFormData(prev => ({ ...prev, expectedTerm: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-medium text-slate-800"
              >
                <option value="Spring 2026">Spring 2026</option>
                <option value="Fall 2025">Fall 2025</option>
                <option value="Spring 2025">Spring 2025</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Degree Title</label>
              <input
                type="text"
                value={formData.degreeAwarded}
                onChange={(e) => setFormData(prev => ({ ...prev, degreeAwarded: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-medium text-slate-800"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Gown Size</label>
                <select
                  value={formData.gownSize}
                  onChange={(e) => setFormData(prev => ({ ...prev, gownSize: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-medium text-slate-800"
                >
                  <option value="S">S - Small</option>
                  <option value="M">M - Medium</option>
                  <option value="L">L - Large</option>
                  <option value="XL">XL - Extra Large</option>
                  <option value="XXL">XXL - Double XL</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Latin Honors</label>
                <select
                  value={formData.honors}
                  onChange={(e) => setFormData(prev => ({ ...prev, honors: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-medium text-slate-800"
                >
                  <option value="None">None</option>
                  <option value="Cum Laude">Cum Laude</option>
                  <option value="Magna Cum Laude">Magna Cum Laude</option>
                  <option value="Summa Cum Laude">Summa Cum Laude</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Overall Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-medium text-slate-800"
              >
                <option value="Approved for Graduation">Approved for Graduation</option>
                <option value="Pending Requirements">Pending Requirements</option>
                <option value="Under Review">Under Review</option>
                <option value="Graduated">Graduated</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Remarks</label>
              <textarea
                value={formData.remarks}
                onChange={(e) => setFormData(prev => ({ ...prev, remarks: e.target.value }))}
                rows={2}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-medium text-slate-800"
              />
            </div>
          </form>
        </Modal>
      )}

      {/* 5. Delete Confirmation Modal */}
      {candidateToDelete && (
        <Modal
          isOpen={deleteModalOpen}
          onClose={() => setDeleteModalOpen(false)}
          title="Confirm Candidate Removal"
          subtitle="Permanently remove student from graduation clearance registry"
          size="sm"
          footer={
            <div className="flex items-center justify-end gap-2 w-full">
              <button
                type="button"
                onClick={() => setDeleteModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-xs"
              >
                Confirm Delete
              </button>
            </div>
          }
        >
          <div className="text-xs text-slate-600 space-y-2">
            <p>
              Are you sure you want to remove <b>{candidateToDelete.studentName || candidateToDelete.student_name}</b> ({candidateToDelete.studentId || candidateToDelete.studentCode}) from graduation clearance?
            </p>
            <p className="text-[11px] text-slate-400">
              This action cannot be undone and will delete the candidate record from FastAPI and the university registry.
            </p>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default GraduationManagement;

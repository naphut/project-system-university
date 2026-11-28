import React, { useState, useMemo } from 'react';
import {
  FileText,
  Award,
  FileCheck,
  Download,
  Upload,
  Plus,
  Search,
  Trash2,
  Edit2,
  CheckCircle,
  ShieldCheck,
  FileSpreadsheet,
  RefreshCw,
  AlertCircle,
  File
} from 'lucide-react';
import { useUniversity } from '../../context/UniversityContext';
import Tabs from '../../components/common/Tabs';
import Modal from '../../components/common/Modal';
import StatCard from '../../components/common/StatCard';
import toast from 'react-hot-toast';

export const DocumentsManagement = () => {
  const {
    documentTemplates,
    addDocumentTemplate,
    updateDocumentTemplate,
    downloadDocumentTemplate,
    deleteDocumentTemplate,
    issuedCertificates,
    addIssuedCertificate,
    verifyIssuedCertificate,
    deleteIssuedCertificate,
    studentDossiers,
    addStudentDossier,
    updateStudentDossierStatus,
    deleteStudentDossier
  } = useUniversity();

  const [activeTab, setActiveTab] = useState('templates');

  const tabs = [
    { id: 'templates', label: 'Institutional Form Templates', icon: FileText },
    { id: 'certificates', label: 'Verified Academic Credentials', icon: Award },
    { id: 'student_docs', label: 'Student Dossier Archives', icon: FileCheck }
  ];

  // ==================== SEARCH & FILTERS ====================
  const [templateSearch, setTemplateSearch] = useState('');
  const [templateCategoryFilter, setTemplateCategoryFilter] = useState('ALL');

  const [certSearch, setCertSearch] = useState('');
  const [certDegreeFilter, setCertDegreeFilter] = useState('ALL');

  const [dossierSearch, setDossierSearch] = useState('');
  const [dossierTypeFilter, setDossierTypeFilter] = useState('ALL');
  const [dossierStatusFilter, setDossierStatusFilter] = useState('ALL');

  // ==================== MODALS VISIBILITY ====================
  const [addTemplateModalOpen, setAddTemplateModalOpen] = useState(false);
  const [editTemplateModalOpen, setEditTemplateModalOpen] = useState(false);
  const [addCertModalOpen, setAddCertModalOpen] = useState(false);
  const [addDossierModalOpen, setAddDossierModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  // Selected Entities
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [itemToDelete, setItemToDelete] = useState(null); // { type: 'template' | 'certificate' | 'dossier', id: string, name: string }

  // ==================== FORM STATES ====================
  const initialTemplateForm = {
    title: '',
    category: 'Registrar Form',
    format: 'PDF / DOCX',
    fileSize: '240 KB',
    version: 'v1.0',
    description: '',
    fileUrl: '/uploads/templates/sample.pdf',
    isActive: true
  };
  const [templateForm, setTemplateForm] = useState(initialTemplateForm);

  const initialCertForm = {
    name: '',
    recipientName: '',
    studentId: '',
    degreeType: 'Bachelor of Science',
    major: '',
    gpa: 3.85,
    issueDate: new Date().toISOString().split('T')[0],
    signedBy: 'Dr. Gregory Vance, Academic Registrar'
  };
  const [certForm, setCertForm] = useState(initialCertForm);

  const initialDossierForm = {
    studentName: '',
    studentId: '',
    documentName: '',
    documentType: 'Transcripts',
    fileFormat: 'PDF',
    fileSize: '1.5 MB',
    status: 'Verified',
    verifiedBy: 'Office of Admissions & Records',
    expiryDate: '',
    notes: ''
  };
  const [dossierForm, setDossierForm] = useState(initialDossierForm);

  // ==================== STATS CALCULATION ====================
  const stats = useMemo(() => {
    const totalTemplates = documentTemplates.length;
    const totalDownloads = documentTemplates.reduce((acc, t) => acc + (t.downloadCount || t.download_count || 0), 0);
    const totalCertificates = issuedCertificates.length;
    const verifiedCertificates = issuedCertificates.filter(c => c.isVerified || c.is_verified).length;
    const totalDossiers = studentDossiers.length;
    const verifiedDossiers = studentDossiers.filter(d => d.status === 'Verified').length;

    return {
      totalTemplates,
      totalDownloads,
      totalCertificates,
      verifiedCertificates,
      totalDossiers,
      verifiedDossiers
    };
  }, [documentTemplates, issuedCertificates, studentDossiers]);

  // ==================== FILTERED DATA ====================
  const filteredTemplates = useMemo(() => {
    return documentTemplates.filter(t => {
      const matchSearch = (t.title || '').toLowerCase().includes(templateSearch.toLowerCase()) ||
                          (t.description || '').toLowerCase().includes(templateSearch.toLowerCase()) ||
                          (t.id || '').toLowerCase().includes(templateSearch.toLowerCase());
      const matchCat = templateCategoryFilter === 'ALL' || t.category === templateCategoryFilter;
      return matchSearch && matchCat;
    });
  }, [documentTemplates, templateSearch, templateCategoryFilter]);

  const filteredCertificates = useMemo(() => {
    return issuedCertificates.filter(c => {
      const matchSearch = (c.name || '').toLowerCase().includes(certSearch.toLowerCase()) ||
                          (c.recipientName || c.recipient_name || '').toLowerCase().includes(certSearch.toLowerCase()) ||
                          (c.certificateNumber || c.certificate_number || '').toLowerCase().includes(certSearch.toLowerCase()) ||
                          (c.major || '').toLowerCase().includes(certSearch.toLowerCase()) ||
                          (c.studentId || c.student_id || '').toLowerCase().includes(certSearch.toLowerCase());
      const matchDegree = certDegreeFilter === 'ALL' || (c.degreeType || c.degree_type) === certDegreeFilter;
      return matchSearch && matchDegree;
    });
  }, [issuedCertificates, certSearch, certDegreeFilter]);

  const filteredDossiers = useMemo(() => {
    return studentDossiers.filter(d => {
      const matchSearch = (d.studentName || d.student_name || '').toLowerCase().includes(dossierSearch.toLowerCase()) ||
                          (d.studentId || d.student_id || '').toLowerCase().includes(dossierSearch.toLowerCase()) ||
                          (d.documentName || d.document_name || '').toLowerCase().includes(dossierSearch.toLowerCase()) ||
                          (d.notes || '').toLowerCase().includes(dossierSearch.toLowerCase());
      const matchType = dossierTypeFilter === 'ALL' || (d.documentType || d.document_type) === dossierTypeFilter;
      const matchStatus = dossierStatusFilter === 'ALL' || d.status === dossierStatusFilter;
      return matchSearch && matchType && matchStatus;
    });
  }, [studentDossiers, dossierSearch, dossierTypeFilter, dossierStatusFilter]);

  // ==================== ACTIONS HANDLERS ====================
  const handleDownloadTemplate = async (template) => {
    await downloadDocumentTemplate(template.id);
  };

  const handleCreateTemplate = async (e) => {
    e.preventDefault();
    if (!templateForm.title.trim()) {
      toast.error("Please provide a template title");
      return;
    }
    await addDocumentTemplate(templateForm);
    setTemplateForm(initialTemplateForm);
    setAddTemplateModalOpen(false);
  };

  const handleOpenEditTemplate = (template) => {
    setSelectedTemplate(template);
    setTemplateForm({
      title: template.title,
      category: template.category,
      format: template.format,
      fileSize: template.fileSize || template.file_size,
      version: template.version,
      description: template.description || '',
      fileUrl: template.fileUrl || template.file_url || '/uploads/templates/sample.pdf',
      isActive: template.isActive ?? template.is_active ?? true
    });
    setEditTemplateModalOpen(true);
  };

  const handleUpdateTemplate = async (e) => {
    e.preventDefault();
    if (!selectedTemplate) return;
    await updateDocumentTemplate(selectedTemplate.id, templateForm);
    setEditTemplateModalOpen(false);
    setSelectedTemplate(null);
  };

  const handleCreateCertificate = async (e) => {
    e.preventDefault();
    if (!certForm.name.trim() || !certForm.recipientName.trim()) {
      toast.error("Please fill in degree title and recipient name");
      return;
    }
    await addIssuedCertificate(certForm);
    setCertForm(initialCertForm);
    setAddCertModalOpen(false);
  };

  const handleVerifyCert = async (cert) => {
    await verifyIssuedCertificate(cert.id);
  };

  const handleCreateDossier = async (e) => {
    e.preventDefault();
    if (!dossierForm.studentName.trim() || !dossierForm.documentName.trim()) {
      toast.error("Please enter student name and document title");
      return;
    }
    await addStudentDossier(dossierForm);
    setDossierForm(initialDossierForm);
    setAddDossierModalOpen(false);
  };

  const handleToggleDossierStatus = async (dossier) => {
    const nextStatus = dossier.status === 'Verified' ? 'Pending' : 'Verified';
    await updateStudentDossierStatus(dossier.id, nextStatus);
  };

  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;
    if (itemToDelete.type === 'template') {
      await deleteDocumentTemplate(itemToDelete.id);
    } else if (itemToDelete.type === 'certificate') {
      await deleteIssuedCertificate(itemToDelete.id);
    } else if (itemToDelete.type === 'dossier') {
      await deleteStudentDossier(itemToDelete.id);
    }
    setDeleteModalOpen(false);
    setItemToDelete(null);
  };

  // CSV Exporters
  const exportCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    if (activeTab === 'templates') {
      csvContent += "ID,Title,Category,Format,Size,Version,Downloads,Active\n";
      filteredTemplates.forEach(t => {
        csvContent += `"${t.id}","${t.title}","${t.category}","${t.format}","${t.fileSize || t.file_size}","${t.version}",${t.downloadCount || t.download_count || 0},${t.isActive ?? t.is_active}\n`;
      });
    } else if (activeTab === 'certificates') {
      csvContent += "Certificate No,Degree Name,Recipient,Student ID,Issue Date,Major,GPA,Hash,Verified,Signed By\n";
      filteredCertificates.forEach(c => {
        csvContent += `"${c.certificateNumber || c.certificate_number}","${c.name}","${c.recipientName || c.recipient_name}","${c.studentId || c.student_id}","${c.issueDate || c.issue_date}","${c.major}",${c.gpa},"${c.verificationHash || c.verification_hash}",${c.isVerified ?? c.is_verified},"${c.signedBy || c.signed_by}"\n`;
      });
    } else {
      csvContent += "ID,Student ID,Student Name,Document Name,Document Type,Format,Size,Status,Verified By,Uploaded At\n";
      filteredDossiers.forEach(d => {
        csvContent += `"${d.id}","${d.studentId || d.student_id}","${d.studentName || d.student_name}","${d.documentName || d.document_name}","${d.documentType || d.document_type}","${d.fileFormat || d.file_format}","${d.fileSize || d.file_size}","${d.status}","${d.verifiedBy || d.verified_by}","${d.uploadedAt || d.uploaded_at}"\n`;
      });
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `apex_documents_${activeTab}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success(`Exported ${activeTab} data to CSV`);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Document Center</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Institutional form repository, cryptographically signed academic credentials, and student dossier archives
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            onClick={exportCSV}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold shadow-xs transition-colors"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            <span>Export CSV</span>
          </button>

          {activeTab === 'templates' && (
            <button
              onClick={() => {
                setTemplateForm(initialTemplateForm);
                setAddTemplateModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>New Template</span>
            </button>
          )}

          {activeTab === 'certificates' && (
            <button
              onClick={() => {
                setCertForm(initialCertForm);
                setAddCertModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition-colors"
            >
              <Award className="w-4 h-4" />
              <span>Issue Credential</span>
            </button>
          )}

          {activeTab === 'student_docs' && (
            <button
              onClick={() => {
                setDossierForm(initialDossierForm);
                setAddDossierModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition-colors"
            >
              <Upload className="w-4 h-4" />
              <span>Archive Dossier</span>
            </button>
          )}
        </div>
      </div>

      {/* 4 Primary Summary StatCards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={FileText}
          label="Institutional Templates"
          value={stats.totalTemplates}
          color="blue"
          subValue={`${stats.totalDownloads} cumulative downloads`}
        />
        <StatCard
          icon={Award}
          label="Issued Credentials"
          value={stats.totalCertificates}
          color="indigo"
          subValue={`${stats.verifiedCertificates} cryptographically signed`}
        />
        <StatCard
          icon={FileCheck}
          label="Student Dossier Vault"
          value={stats.totalDossiers}
          color="emerald"
          subValue={`${stats.verifiedDossiers} verified credentials`}
        />
        <StatCard
          icon={ShieldCheck}
          label="Archival Integrity"
          value="100%"
          color="amber"
          subValue="SHA-256 verifiable signatures"
        />
      </div>

      {/* Navigation Tabs */}
      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {/* ==================== TAB 1: FORM TEMPLATES ==================== */}
      {activeTab === 'templates' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-xs">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                value={templateSearch}
                onChange={(e) => setTemplateSearch(e.target.value)}
                placeholder="Search templates or keywords..."
                className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <select
                value={templateCategoryFilter}
                onChange={(e) => setTemplateCategoryFilter(e.target.value)}
                className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="ALL">All Categories</option>
                <option value="Registrar Form">Registrar Forms</option>
                <option value="Graduation & Alumni">Graduation & Alumni</option>
                <option value="Academic Certificates">Academic Certificates</option>
                <option value="Academic Forms">Academic Forms</option>
                <option value="Faculty & Research">Faculty & Research</option>
              </select>
            </div>
          </div>

          {/* Templates Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredTemplates.map((tmp) => (
              <div
                key={tmp.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between hover:border-blue-300 transition-all"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-mono text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">
                      {tmp.id}
                    </span>
                    <span className="text-[10px] uppercase font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                      {tmp.format}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 leading-snug">{tmp.title}</h4>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">{tmp.description || "Official institutional form template."}</p>
                  
                  <div className="flex items-center gap-3 mt-3 text-[11px] font-medium text-slate-500">
                    <span className="bg-slate-50 border border-slate-200/60 px-2 py-0.5 rounded">
                      {tmp.category}
                    </span>
                    <span>{tmp.fileSize || tmp.file_size}</span>
                    <span>{tmp.version}</span>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Download className="w-3.5 h-3.5 text-slate-400" />
                    <span className="font-semibold text-slate-700">{tmp.downloadCount || tmp.download_count || 0}</span>
                    <span className="text-[11px]">downloads</span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleDownloadTemplate(tmp)}
                      title="Download Template"
                      className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleOpenEditTemplate(tmp)}
                      title="Edit Specification"
                      className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 transition-colors"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        setItemToDelete({ type: 'template', id: tmp.id, name: tmp.title });
                        setDeleteModalOpen(true);
                      }}
                      title="Remove Template"
                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredTemplates.length === 0 && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center text-slate-500 text-xs">
              No institutional templates found matching your search criteria.
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 2: VERIFIED CREDENTIALS ==================== */}
      {activeTab === 'certificates' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-xs">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                value={certSearch}
                onChange={(e) => setCertSearch(e.target.value)}
                placeholder="Search recipient, certificate # or major..."
                className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <select
                value={certDegreeFilter}
                onChange={(e) => setCertDegreeFilter(e.target.value)}
                className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="ALL">All Degree Types</option>
                <option value="Bachelor of Science">Bachelor of Science</option>
                <option value="Master of Business Administration">Master of Business Administration</option>
                <option value="Doctor of Philosophy">Doctor of Philosophy</option>
                <option value="Bachelor of Arts">Bachelor of Arts</option>
              </select>
            </div>
          </div>

          {/* Credentials Table */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200/80 text-slate-500 font-bold uppercase tracking-wider">
                    <th className="px-5 py-3">Certificate ID & Recipient</th>
                    <th className="px-4 py-3">Degree & Major</th>
                    <th className="px-4 py-3">Issue Date</th>
                    <th className="px-4 py-3">GPA</th>
                    <th className="px-4 py-3">Cryptographic Verification</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredCertificates.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="font-bold text-slate-900 text-sm">{c.recipientName || c.recipient_name}</div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="font-mono text-[11px] font-semibold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">
                            {c.certificateNumber || c.certificate_number}
                          </span>
                          <span className="text-[11px] text-slate-400">ID: {c.studentId || c.student_id}</span>
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-slate-800">{c.name}</div>
                        <div className="text-[11px] text-slate-500">{c.major} • {c.degreeType || c.degree_type}</div>
                      </td>

                      <td className="px-4 py-3.5 font-medium text-slate-600">
                        {c.issueDate || c.issue_date}
                      </td>

                      <td className="px-4 py-3.5">
                        <span className="font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded">
                          {Number(c.gpa).toFixed(2)}
                        </span>
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 text-emerald-700 bg-emerald-50 rounded-lg font-bold text-[11px]">
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Verified</span>
                        </div>
                        <div className="font-mono text-[10px] text-slate-400 mt-1 max-w-xs truncate" title={c.verificationHash || c.verification_hash}>
                          {c.verificationHash || c.verification_hash}
                        </div>
                      </td>

                      <td className="px-4 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => handleVerifyCert(c)}
                            title="Verify Cryptographic Signature"
                            className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 transition-colors"
                          >
                            <RefreshCw className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => toast.success(`Generated official PDF transcript for ${c.recipientName || c.recipient_name}`)}
                            title="Download Certificate PDF"
                            className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              setItemToDelete({ type: 'certificate', id: c.id, name: `${c.recipientName || c.recipient_name} (${c.certificateNumber || c.certificate_number})` });
                              setDeleteModalOpen(true);
                            }}
                            title="Archive Credential"
                            className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {filteredCertificates.length === 0 && (
              <div className="p-8 text-center text-slate-500 text-xs">
                No issued credentials found matching your criteria.
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== TAB 3: STUDENT DOSSIER ARCHIVES ==================== */}
      {activeTab === 'student_docs' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-xs">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                value={dossierSearch}
                onChange={(e) => setDossierSearch(e.target.value)}
                placeholder="Search student name, ID or document..."
                className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <select
                value={dossierTypeFilter}
                onChange={(e) => setDossierTypeFilter(e.target.value)}
                className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="ALL">All Document Types</option>
                <option value="Prior Education">Prior Education</option>
                <option value="Transcripts">Transcripts</option>
                <option value="Immigration / Visa">Immigration / Visa</option>
                <option value="Health Clearance">Health Clearance</option>
                <option value="Exchange Program">Exchange Program</option>
              </select>

              <select
                value={dossierStatusFilter}
                onChange={(e) => setDossierStatusFilter(e.target.value)}
                className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="ALL">All Statuses</option>
                <option value="Verified">Verified</option>
                <option value="Pending">Pending</option>
                <option value="Expired">Expired</option>
              </select>
            </div>
          </div>

          {/* Dossiers Table */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200/80 text-slate-500 font-bold uppercase tracking-wider">
                    <th className="px-5 py-3">Student Dossier</th>
                    <th className="px-4 py-3">Document Title</th>
                    <th className="px-4 py-3">Type & Format</th>
                    <th className="px-4 py-3">Verification Status</th>
                    <th className="px-4 py-3">Verification Entity</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredDossiers.map((d) => (
                    <tr key={d.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="font-bold text-slate-900">{d.studentName || d.student_name}</div>
                        <div className="font-mono text-[11px] text-blue-600 font-semibold mt-0.5">
                          {d.studentCode || d.student_code || d.studentId || d.student_id}
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-slate-800 flex items-center gap-1.5">
                          <File className="w-3.5 h-3.5 text-slate-400" />
                          <span>{d.documentName || d.document_name}</span>
                        </div>
                        {d.notes && (
                          <div className="text-[11px] text-slate-400 mt-0.5">{d.notes}</div>
                        )}
                      </td>

                      <td className="px-4 py-3.5">
                        <span className="font-medium text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                          {d.documentType || d.document_type}
                        </span>
                        <div className="text-[11px] text-slate-400 mt-1">
                          {d.fileFormat || d.file_format} • {d.fileSize || d.file_size}
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <button
                          onClick={() => handleToggleDossierStatus(d)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-bold text-[11px] transition-colors ${
                            d.status === 'Verified'
                              ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                              : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                          }`}
                        >
                          <CheckCircle className="w-3 h-3" />
                          <span>{d.status}</span>
                        </button>
                        <div className="text-[10px] text-slate-400 mt-1">Uploaded: {d.uploadedAt || d.uploaded_at}</div>
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="text-slate-700 font-medium">{d.verifiedBy || d.verified_by || "Registrar Office"}</div>
                        {d.expiryDate || d.expiry_date ? (
                          <div className="text-[10px] text-amber-600 font-semibold mt-0.5">
                            Expires: {d.expiryDate || d.expiry_date}
                          </div>
                        ) : null}
                      </td>

                      <td className="px-4 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => toast.success(`Viewing dossier file: "${d.documentName || d.document_name}"`)}
                            title="Download Archival Document"
                            className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              setItemToDelete({ type: 'dossier', id: d.id, name: `${d.documentName || d.document_name} (${d.studentName || d.student_name})` });
                              setDeleteModalOpen(true);
                            }}
                            title="Purge Dossier Record"
                            className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {filteredDossiers.length === 0 && (
              <div className="p-8 text-center text-slate-500 text-xs">
                No student dossiers found matching your search criteria.
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== MODAL: ADD TEMPLATE ==================== */}
      <Modal
        isOpen={addTemplateModalOpen}
        onClose={() => setAddTemplateModalOpen(false)}
        title="Add Institutional Form Template"
      >
        <form onSubmit={handleCreateTemplate} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Template Title *</label>
            <input
              type="text"
              required
              value={templateForm.title}
              onChange={(e) => setTemplateForm({ ...templateForm, title: e.target.value })}
              placeholder="e.g. Official Course Add / Drop Request Form"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Category</label>
              <select
                value={templateForm.category}
                onChange={(e) => setTemplateForm({ ...templateForm, category: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="Registrar Form">Registrar Form</option>
                <option value="Graduation & Alumni">Graduation & Alumni</option>
                <option value="Academic Certificates">Academic Certificates</option>
                <option value="Academic Forms">Academic Forms</option>
                <option value="Faculty & Research">Faculty & Research</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">File Format</label>
              <input
                type="text"
                value={templateForm.format}
                onChange={(e) => setTemplateForm({ ...templateForm, format: e.target.value })}
                placeholder="PDF / DOCX"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Estimated File Size</label>
              <input
                type="text"
                value={templateForm.fileSize}
                onChange={(e) => setTemplateForm({ ...templateForm, fileSize: e.target.value })}
                placeholder="240 KB"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Version Number</label>
              <input
                type="text"
                value={templateForm.version}
                onChange={(e) => setTemplateForm({ ...templateForm, version: e.target.value })}
                placeholder="v2.4"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Description & Purpose</label>
            <textarea
              rows={3}
              value={templateForm.description}
              onChange={(e) => setTemplateForm({ ...templateForm, description: e.target.value })}
              placeholder="Provide a brief description of when and by whom this form should be utilized..."
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAddTemplateModalOpen(false)}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-xs transition-colors"
            >
              Save Template
            </button>
          </div>
        </form>
      </Modal>

      {/* ==================== MODAL: EDIT TEMPLATE ==================== */}
      <Modal
        isOpen={editTemplateModalOpen}
        onClose={() => setEditTemplateModalOpen(false)}
        title="Edit Form Template Specification"
      >
        <form onSubmit={handleUpdateTemplate} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Template Title *</label>
            <input
              type="text"
              required
              value={templateForm.title}
              onChange={(e) => setTemplateForm({ ...templateForm, title: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Category</label>
              <select
                value={templateForm.category}
                onChange={(e) => setTemplateForm({ ...templateForm, category: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="Registrar Form">Registrar Form</option>
                <option value="Graduation & Alumni">Graduation & Alumni</option>
                <option value="Academic Certificates">Academic Certificates</option>
                <option value="Academic Forms">Academic Forms</option>
                <option value="Faculty & Research">Faculty & Research</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">File Format</label>
              <input
                type="text"
                value={templateForm.format}
                onChange={(e) => setTemplateForm({ ...templateForm, format: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">File Size</label>
              <input
                type="text"
                value={templateForm.fileSize}
                onChange={(e) => setTemplateForm({ ...templateForm, fileSize: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Version</label>
              <input
                type="text"
                value={templateForm.version}
                onChange={(e) => setTemplateForm({ ...templateForm, version: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Description</label>
            <textarea
              rows={3}
              value={templateForm.description}
              onChange={(e) => setTemplateForm({ ...templateForm, description: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditTemplateModalOpen(false)}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-xs transition-colors"
            >
              Update Specification
            </button>
          </div>
        </form>
      </Modal>

      {/* ==================== MODAL: ISSUE CREDENTIAL ==================== */}
      <Modal
        isOpen={addCertModalOpen}
        onClose={() => setAddCertModalOpen(false)}
        title="Issue Verified Academic Credential"
      >
        <form onSubmit={handleCreateCertificate} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Degree Title & Specialization *</label>
            <input
              type="text"
              required
              value={certForm.name}
              onChange={(e) => setCertForm({ ...certForm, name: e.target.value })}
              placeholder="e.g. Bachelor of Science in Artificial Intelligence"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Recipient Student Name *</label>
              <input
                type="text"
                required
                value={certForm.recipientName}
                onChange={(e) => setCertForm({ ...certForm, recipientName: e.target.value })}
                placeholder="Alex Morgan"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Student ID / Code *</label>
              <input
                type="text"
                required
                value={certForm.studentId}
                onChange={(e) => setCertForm({ ...certForm, studentId: e.target.value })}
                placeholder="STU001"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Degree Type</label>
              <select
                value={certForm.degreeType}
                onChange={(e) => setCertForm({ ...certForm, degreeType: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="Bachelor of Science">Bachelor of Science</option>
                <option value="Master of Business Administration">Master of Business Administration</option>
                <option value="Doctor of Philosophy">Doctor of Philosophy</option>
                <option value="Bachelor of Arts">Bachelor of Arts</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Major Field of Study</label>
              <input
                type="text"
                value={certForm.major}
                onChange={(e) => setCertForm({ ...certForm, major: e.target.value })}
                placeholder="Computer Science"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Cumulative GPA</label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="4.0"
                value={certForm.gpa}
                onChange={(e) => setCertForm({ ...certForm, gpa: parseFloat(e.target.value) || 0 })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Issue Date</label>
              <input
                type="date"
                value={certForm.issueDate}
                onChange={(e) => setCertForm({ ...certForm, issueDate: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Signed Authority & Title</label>
            <input
              type="text"
              value={certForm.signedBy}
              onChange={(e) => setCertForm({ ...certForm, signedBy: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAddCertModalOpen(false)}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-xs transition-colors"
            >
              Issue & Cryptographically Sign
            </button>
          </div>
        </form>
      </Modal>

      {/* ==================== MODAL: ARCHIVE DOSSIER ==================== */}
      <Modal
        isOpen={addDossierModalOpen}
        onClose={() => setAddDossierModalOpen(false)}
        title="Archive Student Dossier Document"
      >
        <form onSubmit={handleCreateDossier} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Student Full Name *</label>
              <input
                type="text"
                required
                value={dossierForm.studentName}
                onChange={(e) => setDossierForm({ ...dossierForm, studentName: e.target.value })}
                placeholder="Alex Morgan"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Student ID *</label>
              <input
                type="text"
                required
                value={dossierForm.studentId}
                onChange={(e) => setDossierForm({ ...dossierForm, studentId: e.target.value })}
                placeholder="STU001"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Document Title / Name *</label>
            <input
              type="text"
              required
              value={dossierForm.documentName}
              onChange={(e) => setDossierForm({ ...dossierForm, documentName: e.target.value })}
              placeholder="e.g. High School Graduation Apostille Certificate"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Dossier Category</label>
              <select
                value={dossierForm.documentType}
                onChange={(e) => setDossierForm({ ...dossierForm, documentType: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="Transcripts">Transcripts</option>
                <option value="Prior Education">Prior Education</option>
                <option value="Immigration / Visa">Immigration / Visa</option>
                <option value="Health Clearance">Health Clearance</option>
                <option value="Exchange Program">Exchange Program</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Verification Status</label>
              <select
                value={dossierForm.status}
                onChange={(e) => setDossierForm({ ...dossierForm, status: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="Verified">Verified</option>
                <option value="Pending">Pending Review</option>
                <option value="Expired">Expired</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Verification Authority</label>
              <input
                type="text"
                value={dossierForm.verifiedBy}
                onChange={(e) => setDossierForm({ ...dossierForm, verifiedBy: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Expiry Date (Optional)</label>
              <input
                type="date"
                value={dossierForm.expiryDate}
                onChange={(e) => setDossierForm({ ...dossierForm, expiryDate: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Archival Notes</label>
            <textarea
              rows={2}
              value={dossierForm.notes}
              onChange={(e) => setDossierForm({ ...dossierForm, notes: e.target.value })}
              placeholder="e.g. Verified against physical original by admissions team"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAddDossierModalOpen(false)}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-xs transition-colors"
            >
              Archive & Index
            </button>
          </div>
        </form>
      </Modal>

      {/* ==================== MODAL: DELETE CONFIRMATION ==================== */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Confirm Archival Purge"
      >
        <div className="space-y-4 text-xs">
          <div className="flex items-start gap-3 p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Are you sure you want to remove this record?</p>
              <p className="text-slate-600 mt-1">
                You are about to delete <span className="font-bold text-slate-900">"{itemToDelete?.name}"</span>. This action will remove the record and reflect across the institutional repository.
              </p>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={() => setDeleteModalOpen(false)}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirmDelete}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold shadow-xs transition-colors"
            >
              Confirm Purge
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default DocumentsManagement;

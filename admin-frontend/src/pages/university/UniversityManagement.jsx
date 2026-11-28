import React, { useState, useRef } from 'react';
import {
  Building2,
  Building,
  Home,
  DoorOpen,
  GraduationCap,
  Layers,
  BookOpen,
  Plus,
  MapPin,
  Mail,
  Globe,
  Award,
  Pencil,
  Trash2,
  Upload,
  RotateCcw,
  Image as ImageIcon,
  Phone
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useUniversity } from '../../context/UniversityContext';
import { useLanguage } from '../../context/LanguageContext';
import Tabs from '../../components/common/Tabs';
import DataTable from '../../components/common/DataTable';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';

export const UniversityManagement = () => {
  const { t, language } = useLanguage();
  const {
    university,
    setUniversity,
    settings,
    campuses,
    buildings,
    rooms,
    faculties,
    departments,
    programs,
    updateUniversityMaster,
    uploadUniversityLogo,
    addCampus, updateCampus, deleteCampus,
    addBuilding, updateBuilding, deleteBuilding,
    addRoom, updateRoom, deleteRoom,
    addFaculty, updateFaculty, deleteFaculty,
    addDepartment, updateDepartment, deleteDepartment,
    addProgram, updateProgram, deleteProgram
  } = useUniversity();

  const [activeTab, setActiveTab] = useState('university');
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState(''); // 'campus', 'building', 'room', 'faculty', 'department', 'program'
  const [editingItem, setEditingItem] = useState(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const logoInputRef = useRef(null);

  // Form states
  const [formData, setFormData] = useState({});

  const currentLogo = university.logo || settings?.branding?.emblemUrl || '/beltei_logo.png';

  const handleLogoFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error(language === 'km' ? 'សូមជ្រើសរើសឯកសាររូបភាពត្រឹមត្រូវ (PNG, JPG, SVG, WebP)' : 'Please select a valid image file (PNG, JPG, SVG, WebP)');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error(language === 'km' ? 'ទំហំរូបសញ្ញាត្រូវតែតូចជាង ឬស្មើ 5 MB' : 'Logo file size must be 5 MB or smaller');
      return;
    }
    setUploadingLogo(true);
    try {
      await uploadUniversityLogo(file);
    } catch (err) {
      toast.error(err?.message || (language === 'km' ? 'បរាជ័យក្នុងការផ្ទុកឡើងរូបសញ្ញាសាកលវិទ្យាល័យ' : 'Failed to upload university logo'));
    } finally {
      setUploadingLogo(false);
      if (logoInputRef.current) logoInputRef.current.value = '';
    }
  };

  const tabs = [
    { id: 'university', label: t('University Profile'), icon: Building2 },
    { id: 'campus', label: t('Campuses'), icon: Building, count: campuses.length },
    { id: 'building', label: t('Buildings'), icon: Home, count: buildings.length },
    { id: 'room', label: t('Rooms & Labs'), icon: DoorOpen, count: rooms.length },
    { id: 'faculty', label: t('Faculties'), icon: GraduationCap, count: faculties.length },
    { id: 'department', label: t('Departments'), icon: Layers, count: departments.length },
    { id: 'program', label: t('Academic Programs'), icon: BookOpen, count: programs.length }
  ];

  const getAddButtonText = (tab) => {
    const map = {
      campus: { km: 'បន្ថែមសាខាថ្មី', en: 'Add New Campus' },
      building: { km: 'បន្ថែមអគារថ្មី', en: 'Add New Building' },
      room: { km: 'បន្ថែមបន្ទប់ថ្មី', en: 'Add New Room' },
      faculty: { km: 'បន្ថែមមហាវិទ្យាល័យថ្មី', en: 'Add New Faculty' },
      department: { km: 'បន្ថែមដេប៉ាតឺម៉ង់ថ្មី', en: 'Add New Department' },
      program: { km: 'បន្ថែមកម្មវិធីសិក្សាថ្មី', en: 'Add New Program' },
    };
    return map[tab]?.[language === 'km' ? 'km' : 'en'] || `${t('Add New')} ${t(tab)}`;
  };

  const getModalTitle = () => {
    const typeMap = {
      campus: { add: 'បន្ថែមសាខាថ្មី', edit: 'កែសម្រួលសាខា', enAdd: 'Add New Campus', enEdit: 'Edit Campus' },
      building: { add: 'បន្ថែមអគារថ្មី', edit: 'កែសម្រួលអគារ', enAdd: 'Add New Building', enEdit: 'Edit Building' },
      room: { add: 'បន្ថែមបន្ទប់ថ្មី', edit: 'កែសម្រួលបន្ទប់', enAdd: 'Add New Room', enEdit: 'Edit Room' },
      faculty: { add: 'បន្ថែមមហាវិទ្យាល័យថ្មី', edit: 'កែសម្រួលមហាវិទ្យាល័យ', enAdd: 'Add New Faculty', enEdit: 'Edit Faculty' },
      department: { add: 'បន្ថែមដេប៉ាតឺម៉ង់ថ្មី', edit: 'កែសម្រួលដេប៉ាតឺម៉ង់', enAdd: 'Add New Department', enEdit: 'Edit Department' },
      program: { add: 'បន្ថែមកម្មវិធីសិក្សាថ្មី', edit: 'កែសម្រួលកម្មវិធីសិក្សា', enAdd: 'Add New Program', enEdit: 'Edit Program' },
    };
    const item = typeMap[modalType] || { add: 'បន្ថែមថ្មី', edit: 'កែសម្រួល', enAdd: 'Add New', enEdit: 'Edit' };
    return language === 'km' ? (editingItem ? item.edit : item.add) : (editingItem ? item.enEdit : item.enAdd);
  };

  // Open modal helper
  const handleOpenAddModal = (type) => {
    setModalType(type);
    setEditingItem(null);
    setFormData({
      status: type === 'room' ? 'Available' : 'Active',
      type: type === 'campus' ? 'Main Campus' : type === 'room' ? 'Lecture Hall' : undefined,
      capacity: type === 'room' ? 40 : undefined,
      floor: type === 'room' ? 1 : undefined,
      building: type === 'room' || type === 'faculty' ? (buildings[0]?.name || '') : undefined,
      campusId: type === 'building' ? (campuses[0]?.id || 'CMP-01') : undefined,
      floors: type === 'building' ? 4 : undefined,
      faculty_id: type === 'department' ? (faculties[0]?.id || '') : undefined,
      faculty: type === 'department' ? (faculties[0]?.name || '') : undefined,
      department_id: type === 'program' ? (departments[0]?.id || '') : undefined,
      department: type === 'program' ? (departments[0]?.name || '') : undefined,
      durationYears: type === 'program' ? 4 : undefined,
      totalCredits: type === 'program' ? 130 : undefined,
      degreeLevel: type === 'program' ? 'Undergraduate' : undefined
    });
    setModalOpen(true);
  };

  const handleOpenEditModal = (type, item) => {
    setModalType(type);
    setEditingItem(item);
    const enriched = { ...item };
    if (type === 'room') {
      enriched.code = item.code || item.room_number || item.id;
    } else if (type === 'department') {
      const matchedFac = faculties.find(f => f.id === (item.facultyId || item.faculty_id) || f.name === item.faculty);
      enriched.faculty_id = matchedFac?.id || item.facultyId || item.faculty_id || '';
      enriched.faculty = matchedFac?.name || item.faculty || '';
    } else if (type === 'program') {
      const matchedDept = departments.find(d => d.id === (item.departmentId || item.department_id) || d.name === item.department);
      enriched.department_id = matchedDept?.id || item.departmentId || item.department_id || '';
      enriched.department = matchedDept?.name || item.department || '';
    }
    setFormData(enriched);
    setModalOpen(true);
  };

  const handleDelete = async (type, item) => {
    const id = item.id || item.code || item.room_number || item.name;
    const name = item.name || item.code || id;
    const confirmMsg = language === 'km'
      ? `តើអ្នកប្រាកដជាចង់លុប "${t(name)}" មែនទេ? សកម្មភាពនេះនឹងលុបវាចេញជាអចិន្ត្រៃយ៍។`
      : `Are you sure you want to delete "${name}"? This action will permanently remove it.`;
    if (window.confirm(confirmMsg)) {
      if (type === 'campus') await deleteCampus(id);
      else if (type === 'building') await deleteBuilding(id);
      else if (type === 'room') await deleteRoom(id);
      else if (type === 'faculty') await deleteFaculty(id);
      else if (type === 'department') await deleteDepartment(id);
      else if (type === 'program') await deleteProgram(id);
    }
  };

  const handleSaveModal = async (e) => {
    e.preventDefault();
    const id = editingItem ? (editingItem.id || editingItem.code || editingItem.room_number) : null;
    if (editingItem) {
      if (modalType === 'campus') await updateCampus(id, formData);
      else if (modalType === 'building') await updateBuilding(id, formData);
      else if (modalType === 'room') await updateRoom(id, formData);
      else if (modalType === 'faculty') await updateFaculty(id, formData);
      else if (modalType === 'department') await updateDepartment(id, formData);
      else if (modalType === 'program') await updateProgram(id, formData);
    } else {
      if (modalType === 'campus') await addCampus(formData);
      else if (modalType === 'building') await addBuilding(formData);
      else if (modalType === 'room') await addRoom(formData);
      else if (modalType === 'faculty') await addFaculty(formData);
      else if (modalType === 'department') await addDepartment(formData);
      else if (modalType === 'program') await addProgram(formData);
    }
    setModalOpen(false);
  };

  // Columns for DataTables
  const campusColumns = [
    { header: t('ID / Code'), accessor: 'code', render: (r) => <span className="font-mono font-bold text-blue-600">{r.code}</span> },
    { header: t('Campus Name'), accessor: 'name', render: (r) => <span className="font-semibold text-slate-900">{t(r.name)}</span> },
    { header: t('Location'), accessor: 'location', render: (r) => <span>{t(r.location)}</span> },
    { header: t('Campus Type'), accessor: 'type', render: (r) => <span>{t(r.type)}</span> },
    { header: t('Buildings'), accessor: 'buildings', render: (r) => `${r.buildings || 1} ${t('Blocks')}` },
    { header: t('Enrolled Students'), accessor: 'studentCount', render: (r) => (r.studentCount || 0).toLocaleString() },
    { header: t('Status'), accessor: 'status', render: (r) => <Badge status={r.status} /> },
    {
      header: t('Actions'),
      accessor: 'actions',
      render: (r) => (
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => handleOpenEditModal('campus', r)}
            className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
            title={t('Edit Campus')}
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleDelete('campus', r)}
            className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
            title={t('Delete Campus')}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )
    }
  ];

  const buildingColumns = [
    { header: t('Building Code'), accessor: 'code', render: (r) => <span className="font-mono font-bold text-slate-800">{r.code}</span> },
    { header: t('Building Name'), accessor: 'name', render: (r) => <span className="font-semibold text-slate-900">{t(r.name)}</span> },
    { header: t('Floors'), accessor: 'floors', render: (r) => `${r.floors || 1} ${t('Levels')}` },
    { header: t('Total Rooms'), accessor: 'totalRooms' },
    { header: t('Status'), accessor: 'status', render: (r) => <Badge status={r.status} /> },
    {
      header: t('Actions'),
      accessor: 'actions',
      render: (r) => (
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => handleOpenEditModal('building', r)}
            className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
            title={t('Edit Building')}
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleDelete('building', r)}
            className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
            title={t('Delete Building')}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )
    }
  ];

  const roomColumns = [
    { header: t('Room Code'), accessor: 'room_number', render: (r) => <span className="font-mono font-bold text-blue-600">{r.code || r.room_number || r.id}</span> },
    { header: t('Name / Identification'), accessor: 'name', render: (r) => <span className="font-semibold text-slate-900">{t(r.name)}</span> },
    { header: t('Building'), accessor: 'building', render: (r) => <span className="text-slate-600 text-xs">{t(r.building)}</span> },
    { header: t('Room Type'), accessor: 'type', render: (r) => <span>{t(r.type)}</span> },
    { header: t('Capacity'), accessor: 'capacity', render: (r) => `${r.capacity || 0} ${t('Seats')}` },
    { header: t('Floor'), accessor: 'floor', render: (r) => `${t('Floor')} ${r.floor || 1}` },
    { header: t('Status'), accessor: 'status', render: (r) => <Badge status={r.status} /> },
    {
      header: t('Actions'),
      accessor: 'actions',
      render: (r) => (
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => handleOpenEditModal('room', r)}
            className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
            title={t('Edit Room')}
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleDelete('room', r)}
            className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
            title={t('Delete Room')}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )
    }
  ];

  const facultyColumns = [
    { header: t('Faculty Code'), accessor: 'code', render: (r) => <span className="font-mono font-bold text-indigo-600">{r.code}</span> },
    { header: t('Faculty Name'), accessor: 'name', render: (r) => <span className="font-semibold text-slate-900">{t(r.name)}</span> },
    { header: t('Dean of Faculty'), accessor: 'dean', render: (r) => <span>{t(r.dean)}</span> },
    { header: t('Email Contact'), accessor: 'email', render: (r) => <span className="text-slate-500 text-xs">{r.email}</span> },
    { header: t('Departments'), accessor: 'departmentsCount' },
    { header: t('Total Students'), accessor: 'studentCount', render: (r) => (r.studentCount || 0).toLocaleString() },
    {
      header: t('Actions'),
      accessor: 'actions',
      render: (r) => (
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => handleOpenEditModal('faculty', r)}
            className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
            title={t('Edit Faculty')}
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleDelete('faculty', r)}
            className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
            title={t('Delete Faculty')}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )
    }
  ];

  const departmentColumns = [
    { header: t('Dept Code'), accessor: 'code', render: (r) => <span className="font-mono font-bold text-slate-800">{r.code}</span> },
    { header: t('Department Name'), accessor: 'name', render: (r) => <span className="font-semibold text-slate-900">{t(r.name)}</span> },
    { header: t('Head of Department'), accessor: 'head', render: (r) => <span>{t(r.head)}</span> },
    { header: t('Email'), accessor: 'email' },
    { header: t('Faculty Members'), accessor: 'facultyMembers', render: (r) => `${r.facultyMembers || 0} ${t('Professors')}` },
    {
      header: t('Actions'),
      accessor: 'actions',
      render: (r) => (
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => handleOpenEditModal('department', r)}
            className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
            title={t('Edit Department')}
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleDelete('department', r)}
            className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
            title={t('Delete Department')}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )
    }
  ];

  const programColumns = [
    { header: t('Program Code'), accessor: 'code', render: (r) => <span className="font-mono font-bold text-blue-600">{r.code}</span> },
    { header: t('Program Name'), accessor: 'name', render: (r) => <span className="font-semibold text-slate-900">{t(r.name)}</span> },
    { header: t('Degree Level'), accessor: 'degreeLevel', render: (r) => <span>{t(r.degreeLevel)}</span> },
    { header: t('Required Credits'), accessor: 'totalCredits', render: (r) => `${r.totalCredits} ${t('Credits')}` },
    { header: t('Duration'), accessor: 'durationYears', render: (r) => `${r.durationYears} ${t('Years')}` },
    { header: t('Status'), accessor: 'status', render: (r) => <Badge status={r.status} /> },
    {
      header: t('Actions'),
      accessor: 'actions',
      render: (r) => (
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => handleOpenEditModal('program', r)}
            className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
            title={t('Edit Program')}
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleDelete('program', r)}
            className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
            title={t('Delete Program')}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      {/* Module Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">{t('University Management')}</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {t('Configure institutional profile, multi-campus infrastructure, academic faculties, and degree programs')}
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          {activeTab !== 'university' && (
            <button
              onClick={() => handleOpenAddModal(activeTab)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs shadow-blue-500/20 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{getAddButtonText(activeTab)}</span>
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {/* 1. University Profile View */}
      {activeTab === 'university' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Institutional Overview Card */}
          <div className="lg:col-span-1 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs text-center">
            <input
              ref={logoInputRef}
              type="file"
              accept="image/png,image/jpeg,image/svg+xml,image/webp,image/gif,image/avif"
              onChange={handleLogoFileChange}
              className="hidden"
            />
            <div className="relative w-24 h-24 mx-auto mb-3">
              <div className="w-24 h-24 rounded-2xl bg-slate-50 border-2 border-slate-200/90 p-2 flex items-center justify-center shadow-md overflow-hidden">
                <img
                  src={currentLogo}
                  alt={university.name || 'University Logo'}
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = '/beltei_logo.png';
                  }}
                />
              </div>
              <button
                type="button"
                disabled={uploadingLogo}
                onClick={() => logoInputRef.current?.click()}
                title={t('Upload New University Logo')}
                className="absolute -bottom-2 -right-2 w-8 h-8 rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-md flex items-center justify-center transition-colors disabled:opacity-60 cursor-pointer"
              >
                <Upload className="w-4 h-4" />
              </button>
            </div>
            <div className="mb-4">
              <button
                type="button"
                disabled={uploadingLogo}
                onClick={() => logoInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold transition-colors disabled:opacity-60 cursor-pointer"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>{uploadingLogo ? t('Uploading Logo...') : t('Change School Logo')}</span>
              </button>
            </div>
            <h2 className="text-lg font-bold text-slate-900">{t(university.name)}</h2>
            <p className="text-xs font-mono font-semibold text-blue-600 mt-0.5">{university.code}</p>
            <p className="text-xs italic text-slate-500 mt-2 px-4">"{t(university.motto)}"</p>

            <div className="mt-6 pt-6 border-t border-slate-100 text-left space-y-3 text-xs">
              <div className="flex items-start gap-2.5">
                <Award className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <span className="text-slate-400 block">{t('Accreditation')}</span>
                  <span className="font-semibold text-slate-800">{t(university.accreditation)}</span>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                <div>
                  <span className="text-slate-400 block">{t('Headquarters')}</span>
                  <span className="font-semibold text-slate-800">{t(university.address)}</span>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                <div>
                  <span className="text-slate-400 block">{t('Official Contact')}</span>
                  <span className="font-semibold text-slate-800">{university.email}</span>
                </div>
              </div>
              {university.phone && (
                <div className="flex items-start gap-2.5">
                  <Phone className="w-4 h-4 text-teal-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-slate-400 block">{t('Phone Line')}</span>
                    <span className="font-semibold text-slate-800">{university.phone}</span>
                  </div>
                </div>
              )}
              <div className="flex items-start gap-2.5">
                <Globe className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <div>
                  <span className="text-slate-400 block">{t('Portal Web Address')}</span>
                  <a href={university.website} target="_blank" rel="noreferrer" className="font-semibold text-blue-600 hover:underline">
                    {university.website}
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Institutional Configuration Form */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
            <h3 className="text-base font-bold text-slate-900 mb-4 pb-3 border-b border-slate-100">
              {t('Institution Master Details & Branding Logo')}
            </h3>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await updateUniversityMaster(university);
              }}
              className="space-y-4"
            >
              {/* Logo URL & Upload Row */}
              <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-200/70 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    {t('University Official Logo (Syncs to Sidebar, Login & Settings)')}
                  </label>
                  <button
                    type="button"
                    onClick={() => setUniversity({ ...university, logo: '/beltei_logo.png' })}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-blue-600 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>{t('Default Logo')}</span>
                  </button>
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={university.logo || ''}
                    onChange={(e) => setUniversity({ ...university, logo: e.target.value })}
                    placeholder="/beltei_logo.png or https://..."
                    className="flex-1 px-3.5 py-2 text-xs font-mono bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  />
                  <button
                    type="button"
                    disabled={uploadingLogo}
                    onClick={() => logoInputRef.current?.click()}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors shrink-0 disabled:opacity-60 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingLogo ? t('Uploading...') : t('Upload Image')}</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Institution Official Name')}
                  </label>
                  <input
                    type="text"
                    value={university.name || ''}
                    onChange={(e) => setUniversity({ ...university, name: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Institution Code')}
                  </label>
                  <input
                    type="text"
                    value={university.code || ''}
                    onChange={(e) => setUniversity({ ...university, code: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Chancellor / President')}
                  </label>
                  <input
                    type="text"
                    value={university.chancellor || ''}
                    onChange={(e) => setUniversity({ ...university, chancellor: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Vice-Chancellor / Provost')}
                  </label>
                  <input
                    type="text"
                    value={university.viceChancellor || ''}
                    onChange={(e) => setUniversity({ ...university, viceChancellor: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Official Motto')}
                  </label>
                  <input
                    type="text"
                    value={university.motto || ''}
                    onChange={(e) => setUniversity({ ...university, motto: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Accreditation')}
                  </label>
                  <input
                    type="text"
                    value={university.accreditation || ''}
                    onChange={(e) => setUniversity({ ...university, accreditation: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Headquarters Address')}
                  </label>
                  <input
                    type="text"
                    value={university.address || ''}
                    onChange={(e) => setUniversity({ ...university, address: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Official Contact Email')}
                  </label>
                  <input
                    type="email"
                    value={university.email || ''}
                    onChange={(e) => setUniversity({ ...university, email: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Portal Website URL')}
                  </label>
                  <input
                    type="text"
                    value={university.website || ''}
                    onChange={(e) => setUniversity({ ...university, website: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Total Campus Grounds')}
                  </label>
                  <input
                    type="text"
                    value={university.totalArea || ''}
                    onChange={(e) => setUniversity({ ...university, totalArea: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Year Established')}
                  </label>
                  <input
                    type="text"
                    value={university.establishedYear || ''}
                    onChange={(e) => setUniversity({ ...university, establishedYear: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  />
                </div>
              </div>

              <div className="pt-3 flex justify-end">
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                >
                  {t('Save Master Details')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Campus Management */}
      {activeTab === 'campus' && (
        <DataTable
          columns={campusColumns}
          data={campuses}
          searchPlaceholder={t('Search campus by name or location...')}
        />
      )}

      {/* 3. Building Management */}
      {activeTab === 'building' && (
        <DataTable
          columns={buildingColumns}
          data={buildings}
          searchPlaceholder={t('Search building by code or name...')}
        />
      )}

      {/* 4. Room Management */}
      {activeTab === 'room' && (
        <DataTable
          columns={roomColumns}
          data={rooms}
          searchPlaceholder={t('Search rooms, labs, auditoriums...')}
        />
      )}

      {/* 5. Faculty Management */}
      {activeTab === 'faculty' && (
        <DataTable
          columns={facultyColumns}
          data={faculties}
          searchPlaceholder={t('Search faculties, deans, codes...')}
        />
      )}

      {/* 6. Department Management */}
      {activeTab === 'department' && (
        <DataTable
          columns={departmentColumns}
          data={departments}
          searchPlaceholder={t('Search academic departments...')}
        />
      )}

      {/* 7. Program Management */}
      {activeTab === 'program' && (
        <DataTable
          columns={programColumns}
          data={programs}
          searchPlaceholder={t('Search degree programs...')}
        />
      )}

      {/* Dynamic Creation / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={getModalTitle()}
        subtitle={editingItem ? t('Modify attributes for this record and synchronize with FastAPI backend') : t('Fill in the attributes to register this structural university entity')}
        footer={
          <>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
            >
              {t('Cancel')}
            </button>
            <button
              onClick={handleSaveModal}
              className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              {editingItem ? t('Save Changes') : t('Save & Register')}
            </button>
          </>
        }
      >
        <form onSubmit={handleSaveModal} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                {t('Name / Title')}
              </label>
              <input
                type="text"
                required
                value={formData.name || ''}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Science Park Campus or B.Sc. Robotics"
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                {t('Code / Abbreviation')}
              </label>
              <input
                type="text"
                required
                value={formData.code || ''}
                onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                placeholder="e.g. SPC or BSROB"
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                {t('Operational Status')}
              </label>
              <select
                value={formData.status || 'Active'}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              >
                <option value="Active">{t('Active')}</option>
                <option value="Available">{t('Available')}</option>
                <option value="In Use">{t('In Use')}</option>
                <option value="Maintenance">{t('Maintenance')}</option>
                <option value="Archived">{t('Archived')}</option>
              </select>
            </div>

            {/* Campus Specific Fields */}
            {modalType === 'campus' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Location Area')}
                  </label>
                  <input
                    type="text"
                    value={formData.location || ''}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="e.g. North Metropolitan Hills"
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Campus Classification')}
                  </label>
                  <select
                    value={formData.type || 'Main Campus'}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  >
                    <option value="Main Campus">{t('Main Campus')}</option>
                    <option value="Branch Campus">{t('Branch Campus')}</option>
                    <option value="Satellite Campus">{t('Satellite Campus')}</option>
                    <option value="Medical / Research">{t('Medical / Research')}</option>
                    <option value="Innovation Park">{t('Innovation Park')}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Number of Buildings')}
                  </label>
                  <input
                    type="number"
                    value={formData.buildings || 1}
                    onChange={(e) => setFormData({ ...formData, buildings: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Enrolled Student Capacity')}
                  </label>
                  <input
                    type="number"
                    value={formData.studentCount || 0}
                    onChange={(e) => setFormData({ ...formData, studentCount: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  />
                </div>
              </>
            )}

            {/* Building Specific Fields */}
            {modalType === 'building' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Campus Location')}
                  </label>
                  <select
                    value={formData.campusId || (campuses[0]?.id || 'CMP-01')}
                    onChange={(e) => setFormData({ ...formData, campusId: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  >
                    {campuses.map(c => (
                      <option key={c.id} value={c.id}>{t(c.name)} ({c.code})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Total Floors')}
                  </label>
                  <input
                    type="number"
                    value={formData.floors || 4}
                    onChange={(e) => setFormData({ ...formData, floors: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Total Rooms')}
                  </label>
                  <input
                    type="number"
                    value={formData.totalRooms || 24}
                    onChange={(e) => setFormData({ ...formData, totalRooms: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  />
                </div>
              </>
            )}

            {/* Room Specific Fields */}
            {modalType === 'room' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Building Assignment')}
                  </label>
                  <select
                    value={formData.building || (buildings[0]?.name || 'Tuol Sleng Academic Tower')}
                    onChange={(e) => setFormData({ ...formData, building: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  >
                    {buildings.map(b => (
                      <option key={b.id} value={b.name}>{t(b.name)}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Seating Capacity')}
                  </label>
                  <input
                    type="number"
                    value={formData.capacity || 50}
                    onChange={(e) => setFormData({ ...formData, capacity: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Floor Level')}
                  </label>
                  <input
                    type="number"
                    value={formData.floor || 2}
                    onChange={(e) => setFormData({ ...formData, floor: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Room Classification')}
                  </label>
                  <select
                    value={formData.type || 'Lecture Hall'}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  >
                    <option value="Lecture Hall">{t('Lecture Hall')}</option>
                    <option value="Laboratory">{t('Laboratory')}</option>
                    <option value="Seminar Room">{t('Seminar Room')}</option>
                    <option value="Computer Lab">{t('Computer Lab')}</option>
                    <option value="Auditorium">{t('Auditorium')}</option>
                    <option value="Classroom">{t('Classroom')}</option>
                  </select>
                </div>
              </>
            )}

            {/* Faculty Specific Fields */}
            {modalType === 'faculty' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Dean of Faculty')}
                  </label>
                  <input
                    type="text"
                    value={formData.dean || ''}
                    onChange={(e) => setFormData({ ...formData, dean: e.target.value })}
                    placeholder="e.g. Dr. Sokha Chan"
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Dean Email')}
                  </label>
                  <input
                    type="email"
                    value={formData.email || ''}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="e.g. fits.dean@beltei.edu.kh"
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Primary Building')}
                  </label>
                  <select
                    value={formData.building || (buildings[0]?.name || 'Tuol Sleng Academic Tower')}
                    onChange={(e) => setFormData({ ...formData, building: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  >
                    {buildings.map(b => (
                      <option key={b.id} value={b.name}>{t(b.name)}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Departments Count')}
                  </label>
                  <input
                    type="number"
                    value={formData.departmentsCount || 1}
                    onChange={(e) => setFormData({ ...formData, departmentsCount: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  />
                </div>
              </>
            )}

            {/* Department Specific Fields */}
            {modalType === 'department' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Head of Department')}
                  </label>
                  <input
                    type="text"
                    value={formData.head || ''}
                    onChange={(e) => setFormData({ ...formData, head: e.target.value })}
                    placeholder="e.g. Prof. Ret Naphut"
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Department Email')}
                  </label>
                  <input
                    type="email"
                    value={formData.email || ''}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="e.g. se@beltei.edu.kh"
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Parent Faculty')}
                  </label>
                  <select
                    value={formData.faculty_id || faculties.find(f => f.name === formData.faculty)?.id || (faculties[0]?.id || '')}
                    onChange={(e) => {
                      const selected = faculties.find(f => f.id === e.target.value);
                      setFormData({
                        ...formData,
                        faculty_id: e.target.value,
                        facultyId: e.target.value,
                        faculty: selected?.name || ''
                      });
                    }}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  >
                    {faculties.map(f => (
                      <option key={f.id} value={f.id}>{t(f.name)}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Faculty Members / Staff')}
                  </label>
                  <input
                    type="number"
                    value={formData.facultyMembers || 8}
                    onChange={(e) => setFormData({ ...formData, facultyMembers: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  />
                </div>
              </>
            )}

            {/* Program Specific Fields */}
            {modalType === 'program' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Degree Level')}
                  </label>
                  <select
                    value={formData.degreeLevel || 'Undergraduate'}
                    onChange={(e) => setFormData({ ...formData, degreeLevel: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  >
                    <option value="Undergraduate">{t('Undergraduate')}</option>
                    <option value="Postgraduate">{t('Postgraduate')}</option>
                    <option value="Doctorate">{t('Doctorate')}</option>
                    <option value="Associate">{t('Associate')}</option>
                    <option value="Bachelor">{t('Bachelor')}</option>
                    <option value="Master">{t('Master')}</option>
                    <option value="PhD">{t('PhD')}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Total Credits')}
                  </label>
                  <input
                    type="number"
                    value={formData.totalCredits || 130}
                    onChange={(e) => setFormData({ ...formData, totalCredits: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Duration (Years)')}
                  </label>
                  <input
                    type="number"
                    value={formData.durationYears || 4}
                    onChange={(e) => setFormData({ ...formData, durationYears: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {t('Department Assignment')}
                  </label>
                  <select
                    value={formData.department_id || departments.find(d => d.name === formData.department)?.id || (departments[0]?.id || '')}
                    onChange={(e) => {
                      const selected = departments.find(d => d.id === e.target.value);
                      setFormData({
                        ...formData,
                        department_id: e.target.value,
                        departmentId: e.target.value,
                        department: selected?.name || ''
                      });
                    }}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  >
                    {departments.map(d => (
                      <option key={d.id} value={d.id}>{t(d.name)}</option>
                    ))}
                  </select>
                </div>
              </>
            )}
          </div>
        </form>
      </Modal>
    </div>
  );
};
export default UniversityManagement;

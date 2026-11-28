import React, { useState } from 'react';
import {
  FolderArchive,
  FileText,
  Video,
  FileArchive,
  Upload,
  Download,
  Trash2,
  Eye,
  Search,
  PlayCircle,
  PauseCircle,
  RefreshCw,
  CheckCircle2,
  HardDrive,
  Sparkles,
  TrendingUp,
  Volume2,
  VolumeX,
  Maximize2,
  Clock,
  BookOpen
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useTeacherPortal } from '../../context/TeacherPortalContext';
import { Tabs } from '../../components/common/Tabs';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';

export const LearningMaterials = () => {
  const {
    courses,
    materials,
    uploadMaterial,
    deleteMaterial,
    recordMaterialDownload,
    recordMaterialView,
    refreshData
  } = useTeacherPortal();

  const [activeCategory, setActiveCategory] = useState('ALL');
  const [selectedCourseFilter, setSelectedCourseFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [isSyncing, setIsSyncing] = useState(false);

  // Modals
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [previewMaterial, setPreviewMaterial] = useState(null);
  const [videoStreamMaterial, setVideoStreamMaterial] = useState(null);

  // Video player interactive state
  const [isPlaying, setIsPlaying] = useState(true);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [videoProgress, setVideoProgress] = useState(32);

  // New material form state
  const [newTitle, setNewTitle] = useState('');
  const [newCourseId, setNewCourseId] = useState(courses[0]?.id || 'CS101');
  const [newCategory, setNewCategory] = useState('Notes');
  const [newType, setNewType] = useState('PDF');
  const [newDescription, setNewDescription] = useState('');
  const [newFileSize, setNewFileSize] = useState('3.5 MB');
  const [newDuration, setNewDuration] = useState('45m');
  const [selectedFileName, setSelectedFileName] = useState('');

  // Handle Manual Sync with Backend
  const handleSync = async () => {
    setIsSyncing(true);
    try {
      if (refreshData) {
        await refreshData();
      }
      toast.success('Curriculum learning materials synchronized with FastAPI SQLite database!');
    } catch (_) {
      toast.error('Sync failed, using offline cache');
    } finally {
      setIsSyncing(false);
    }
  };

  // KPI Calculations
  const totalMaterials = materials.length;
  const notesCount = materials.filter((m) => m.category === 'Notes').length;
  const videosCount = materials.filter((m) => m.category === 'Videos').length;
  const filesCount = materials.filter((m) => m.category === 'Files').length;
  const totalDownloads = materials.reduce((acc, m) => acc + (Number(m.downloads) || 0), 0);
  const totalViews = materials.reduce((acc, m) => acc + (Number(m.views) || 0), 0);

  const categories = [
    { id: 'ALL', label: 'All Resources', icon: FolderArchive, count: totalMaterials },
    { id: 'Notes', label: 'Lecture Notes & Slides', icon: FileText, count: notesCount },
    { id: 'Videos', label: 'Recorded Lectures & Videos', icon: Video, count: videosCount },
    { id: 'Files', label: 'Files, Datasets & Code', icon: FileArchive, count: filesCount }
  ];

  // Filtering & Sorting
  const filteredMaterials = materials
    .filter((mat) => {
      if (activeCategory !== 'ALL' && mat.category !== activeCategory) return false;
      if (selectedCourseFilter !== 'ALL' && mat.courseId !== selectedCourseFilter && mat.courseCode !== selectedCourseFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          (mat.title || '').toLowerCase().includes(q) ||
          (mat.courseCode || '').toLowerCase().includes(q) ||
          (mat.courseName || '').toLowerCase().includes(q) ||
          (mat.description || '').toLowerCase().includes(q) ||
          (mat.type || '').toLowerCase().includes(q)
        );
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'newest') return (b.uploadedDate || '').localeCompare(a.uploadedDate || '');
      if (sortBy === 'downloads') return (b.downloads || 0) - (a.downloads || 0);
      if (sortBy === 'views') return (b.views || 0) - (a.views || 0);
      if (sortBy === 'title') return (a.title || '').localeCompare(b.title || '');
      return 0;
    });

  // Handle Form Submission
  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      toast.error('Resource Title is required');
      return;
    }

    const targetCourse = courses.find((c) => c.id === newCourseId) || courses[0];

    await uploadMaterial({
      title: newTitle.trim(),
      courseId: targetCourse?.id || 'CS101',
      courseCode: targetCourse?.code || 'CS101',
      courseName: targetCourse?.name || 'Computer Science',
      category: newCategory,
      type: newType.toUpperCase(),
      fileSize: newCategory === 'Videos' ? '128 MB' : newFileSize,
      size: newCategory === 'Videos' ? '128 MB' : newFileSize,
      duration: newCategory === 'Videos' ? (newDuration || '45m') : null,
      description: newDescription.trim() || 'Curriculum resource for class study and assignments.',
      url: `/uploads/materials/${newTitle.toLowerCase().replace(/[^a-z0-9]/g, '_')}.${newType.toLowerCase()}`
    });

    setIsUploadModalOpen(false);
    setNewTitle('');
    setNewDescription('');
    setSelectedFileName('');
  };

  // Handle Download Action
  const handleDownload = (mat) => {
    if (recordMaterialDownload) {
      recordMaterialDownload(mat.id);
    }
    toast.success(`Downloading "${mat.title}" (${mat.size || mat.fileSize || '3.5 MB'})`);
  };

  // Handle Video Watch
  const handleWatchVideo = (mat) => {
    if (recordMaterialView) {
      recordMaterialView(mat.id);
    }
    setVideoStreamMaterial(mat);
    setIsPlaying(true);
    setVideoProgress(18);
  };

  // Handle Document Preview
  const handlePreviewDocument = (mat) => {
    if (recordMaterialView) {
      recordMaterialView(mat.id);
    }
    setPreviewMaterial(mat);
  };

  return (
    <div className="space-y-6">
      {/* Executive Telemetry & System Header */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 rounded-2xl p-6 text-white shadow-xl border border-slate-700/60 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-full text-xs font-semibold tracking-wide">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                ⚡ FastAPI Backend Active & SQLite Synchronized
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-md text-[11px] font-mono">
                <HardDrive className="w-3 h-3" />
                {totalMaterials} Curriculum Assets
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-3">
              <BookOpen className="w-7 h-7 text-emerald-400" />
              Curriculum Learning Materials
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Distribute institutional slide decks, HD lecture recordings, programming starter datasets, and reference cheat sheets with automated telemetry and student access audits.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-center">
            <button
              onClick={handleSync}
              disabled={isSyncing}
              className="flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-200 bg-white/10 hover:bg-white/20 border border-white/10 rounded-xl transition-all disabled:opacity-50 cursor-pointer"
              title="Pull latest curriculum assets from SQLite database"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-emerald-400' : ''}`} />
              <span>{isSyncing ? 'Synchronizing...' : 'Sync Resources'}</span>
            </button>
            <button
              onClick={() => setIsUploadModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-slate-900 bg-emerald-400 hover:bg-emerald-300 rounded-xl shadow-lg shadow-emerald-500/25 transition-all transform hover:-translate-y-0.5 cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>Upload New Material</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4 Precision KPI Pods */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Pod 1: Total Assets */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500">Total Curriculum Assets</p>
            <p className="text-2xl font-black text-slate-900">{totalMaterials}</p>
            <p className="text-[11px] text-emerald-600 font-medium flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" />
              Published to Student Portal
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
            <FolderArchive className="w-6 h-6" />
          </div>
        </div>

        {/* Pod 2: Lecture Notes */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500">Lecture Notes & Slides</p>
            <p className="text-2xl font-black text-blue-600">{notesCount}</p>
            <p className="text-[11px] text-slate-500 font-medium">
              {totalMaterials > 0 ? `${Math.round((notesCount / totalMaterials) * 100)}% of curriculum` : '0% of curriculum'}
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
            <FileText className="w-6 h-6" />
          </div>
        </div>

        {/* Pod 3: Video Streams */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500">Recorded HD Streams</p>
            <p className="text-2xl font-black text-purple-600">{videosCount}</p>
            <p className="text-[11px] text-purple-600 font-medium flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              1080p On-Demand Video
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600">
            <Video className="w-6 h-6" />
          </div>
        </div>

        {/* Pod 4: Student Engagement */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500">Student Telemetry</p>
            <p className="text-2xl font-black text-amber-600">{totalDownloads + totalViews}</p>
            <p className="text-[11px] text-slate-500 font-medium">
              {totalDownloads} Downloads • {totalViews} Views
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Filter Bar & Category Tabs */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <Tabs tabs={categories} activeTab={activeCategory} onChange={setActiveCategory} />

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Search */}
            <div className="relative min-w-[200px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search materials, topics..."
                className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            {/* Course Filter */}
            <select
              value={selectedCourseFilter}
              onChange={(e) => setSelectedCourseFilter(e.target.value)}
              className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white text-slate-700 font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              <option value="ALL">All Enrolled Courses</option>
              {courses.map((c) => (
                <option key={c.id} value={c.code || c.id}>
                  {c.code} - {c.name}
                </option>
              ))}
            </select>

            {/* Sort Filter */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white text-slate-700 font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              <option value="newest">Sort: Newest First</option>
              <option value="downloads">Sort: Most Downloaded</option>
              <option value="views">Sort: Most Viewed</option>
              <option value="title">Sort: Title (A-Z)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Materials Grid */}
      {filteredMaterials.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center">
          <FolderArchive className="w-12 h-12 text-slate-400 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">No Learning Materials Found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
            No resources match your current filter query. Try selecting &quot;All Resources&quot; or clearing your search term.
          </p>
          <button
            onClick={() => {
              setActiveCategory('ALL');
              setSelectedCourseFilter('ALL');
              setSearch('');
            }}
            className="mt-4 px-4 py-2 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-xl transition-all"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredMaterials.map((mat) => {
            const isVideo = mat.category === 'Videos';
            const isNote = mat.category === 'Notes';

            return (
              <div
                key={mat.id}
                className="bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md hover:border-slate-300 transition-all flex flex-col justify-between overflow-hidden group"
              >
                <div className="p-5 space-y-3">
                  {/* Top Badges & Actions */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-[11px] font-bold px-2 py-0.5 bg-slate-900 text-white rounded-md">
                        {mat.courseCode || mat.courseId}
                      </span>
                      <Badge color={isVideo ? 'purple' : isNote ? 'blue' : 'amber'}>
                        {mat.category}
                      </Badge>
                      <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded">
                        {mat.type}
                      </span>
                    </div>

                    <button
                      onClick={() => {
                        if (window.confirm(`Are you sure you want to remove "${mat.title}"?`)) {
                          deleteMaterial(mat.id);
                        }
                      }}
                      className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition-colors"
                      title="Remove Material"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Title & Icon Header */}
                  <div className="flex items-start gap-3 pt-1">
                    <div
                      className={`p-3 rounded-xl flex-shrink-0 transition-transform group-hover:scale-105 ${
                        isVideo
                          ? 'bg-purple-100 text-purple-700'
                          : isNote
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {isVideo ? (
                        <Video className="w-5 h-5" />
                      ) : isNote ? (
                        <FileText className="w-5 h-5" />
                      ) : (
                        <FileArchive className="w-5 h-5" />
                      )}
                    </div>

                    <div className="space-y-1">
                      <h3 className="text-xs font-bold text-slate-900 leading-snug line-clamp-2 group-hover:text-emerald-700 transition-colors">
                        {mat.title}
                      </h3>
                      <p className="text-[11px] text-slate-400 flex items-center gap-2">
                        <span>{mat.size || mat.fileSize || (mat.duration ? `${mat.duration} stream` : '3.5 MB')}</span>
                        <span>•</span>
                        <span>{mat.uploadedDate || '2026-04-01'}</span>
                      </p>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {mat.description || 'No extended description provided for this academic resource.'}
                  </p>
                </div>

                {/* Footer Engagement Metrics & Actions */}
                <div className="p-3.5 bg-slate-50/90 border-t border-slate-100 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5 text-[11px] text-slate-500 font-medium">
                    <span className="flex items-center gap-1" title="Total Views">
                      <Eye className="w-3 h-3 text-slate-400" />
                      {mat.views || 0}
                    </span>
                    <span className="flex items-center gap-1" title="Total Downloads">
                      <Download className="w-3 h-3 text-slate-400" />
                      {mat.downloads || 0}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {isVideo ? (
                      <button
                        onClick={() => handleWatchVideo(mat)}
                        className="px-2.5 py-1.5 text-xs font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
                      >
                        <PlayCircle className="w-3.5 h-3.5 text-purple-600" />
                        <span>Watch Stream</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => handlePreviewDocument(mat)}
                        className="px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5 text-slate-500" />
                        <span>Preview</span>
                      </button>
                    )}

                    <button
                      onClick={() => handleDownload(mat)}
                      className="px-2.5 py-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
                      title="Download to Local Storage"
                    >
                      <Download className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Download</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* HD Video Stream Player Modal */}
      {videoStreamMaterial && (
        <Modal
          isOpen={!!videoStreamMaterial}
          onClose={() => setVideoStreamMaterial(null)}
          title={videoStreamMaterial.title}
          subtitle={`${videoStreamMaterial.courseCode || videoStreamMaterial.courseId} • High-Definition Lecture Stream (${videoStreamMaterial.duration || '1h 14m'})`}
          maxWidth="max-w-3xl"
        >
          <div className="space-y-4">
            {/* Simulated Sleek Video Player */}
            <div className="relative bg-slate-950 rounded-2xl overflow-hidden shadow-2xl border border-slate-800 aspect-video flex flex-col justify-between p-4 group">
              {/* Top Stream Bar */}
              <div className="flex items-center justify-between text-white/80 text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
                  <span className="font-mono text-[11px] font-bold text-rose-400 uppercase tracking-wider">FastAPI HD CDN</span>
                  <span className="px-2 py-0.5 bg-white/10 rounded text-[10px] font-mono">1080p 60FPS</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[11px] text-slate-400">Speaker: Dr. Gregory Vance</span>
                </div>
              </div>

              {/* Center Play/Pause Overlay */}
              <div className="flex flex-col items-center justify-center my-auto">
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="w-16 h-16 rounded-full bg-emerald-500/90 hover:bg-emerald-400 text-slate-950 flex items-center justify-center shadow-lg transition-transform hover:scale-110 cursor-pointer"
                >
                  {isPlaying ? (
                    <PauseCircle className="w-9 h-9" />
                  ) : (
                    <PlayCircle className="w-9 h-9 ml-0.5" />
                  )}
                </button>
                <p className="text-white font-bold text-sm mt-3 tracking-wide drop-shadow">
                  {isPlaying ? 'Lecture Streaming Active' : 'Stream Paused'}
                </p>
                <p className="text-slate-400 text-xs mt-0.5">
                  Augmenting Paths, Residual Capacities & Flow Conservation
                </p>
              </div>

              {/* Bottom Video Controls */}
              <div className="space-y-2 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-2 rounded-xl">
                {/* Progress Bar */}
                <div
                  className="w-full bg-white/20 h-1.5 rounded-full cursor-pointer overflow-hidden relative"
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const clickX = e.clientX - rect.left;
                    setVideoProgress(Math.round((clickX / rect.width) * 100));
                  }}
                >
                  <div
                    className="bg-emerald-400 h-full rounded-full transition-all"
                    style={{ width: `${videoProgress}%` }}
                  ></div>
                </div>

                <div className="flex items-center justify-between text-white text-xs pt-1">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setIsPlaying(!isPlaying)}
                      className="hover:text-emerald-400 transition-colors"
                    >
                      {isPlaying ? <PauseCircle className="w-4 h-4" /> : <PlayCircle className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={() => setIsMuted(!isMuted)}
                      className="hover:text-emerald-400 transition-colors"
                    >
                      {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4" />}
                    </button>
                    <span className="font-mono text-[11px] text-slate-300">
                      {Math.floor((videoProgress * 60) / 100)}:24 / {videoStreamMaterial.duration || '58:00'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Speed Selector */}
                    <div className="flex items-center gap-1 bg-white/10 rounded-md p-0.5 text-[10px] font-mono">
                      {[1, 1.25, 1.5, 2].map((spd) => (
                        <button
                          key={spd}
                          onClick={() => setPlaybackSpeed(spd)}
                          className={`px-1.5 py-0.5 rounded ${
                            playbackSpeed === spd ? 'bg-emerald-500 text-slate-900 font-bold' : 'hover:bg-white/10 text-slate-300'
                          }`}
                        >
                          {spd}x
                        </button>
                      ))}
                    </div>

                    <button
                      onClick={() => toast.success('Full screen stream engaged')}
                      className="hover:text-emerald-400 p-1"
                      title="Fullscreen"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Video Meta & Actions */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-800">Lecture Syllabus Breakdown</span>
                <span className="text-[11px] text-slate-500">
                  Total Views: {videoStreamMaterial.views || 0}
                </span>
              </div>
              <p className="text-slate-600 leading-relaxed">
                {videoStreamMaterial.description}
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setVideoStreamMaterial(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Close Stream
              </button>
              <button
                onClick={() => {
                  handleDownload(videoStreamMaterial);
                  setVideoStreamMaterial(null);
                }}
                className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg flex items-center gap-1.5 shadow-sm"
              >
                <Download className="w-4 h-4" />
                <span>Save Offline MP4</span>
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Document / Slide Reader Preview Modal */}
      {previewMaterial && (
        <Modal
          isOpen={!!previewMaterial}
          onClose={() => setPreviewMaterial(null)}
          title={previewMaterial.title}
          subtitle={`${previewMaterial.courseCode || previewMaterial.courseId} • ${previewMaterial.category} (${previewMaterial.type})`}
          maxWidth="max-w-2xl"
        >
          <div className="space-y-4 text-xs">
            <div className="p-8 bg-slate-50 rounded-xl border border-slate-200 text-center space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto shadow-inner">
                <FileText className="w-7 h-7" />
              </div>
              <h4 className="text-sm font-bold text-slate-900">{previewMaterial.title}</h4>
              <p className="text-slate-500 max-w-md mx-auto leading-relaxed">
                {previewMaterial.description || 'Full lecture curriculum notes and exercise problems.'}
              </p>
              <div className="flex items-center justify-center gap-2 pt-2">
                <span className="px-3 py-1 bg-white border border-slate-200 rounded-lg font-mono text-slate-700 font-semibold text-[11px]">
                  File Size: {previewMaterial.size || previewMaterial.fileSize || '3.5 MB'}
                </span>
                <span className="px-3 py-1 bg-white border border-slate-200 rounded-lg font-mono text-slate-700 font-semibold text-[11px]">
                  Format: {previewMaterial.type}
                </span>
                <span className="px-3 py-1 bg-emerald-50 border border-emerald-200 rounded-lg font-mono text-emerald-700 font-semibold text-[11px]">
                  Downloads: {previewMaterial.downloads || 0}
                </span>
              </div>
            </div>

            {/* Simulated Page Content Highlights */}
            <div className="p-4 bg-white rounded-xl border border-slate-200 space-y-2">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-700 border-b border-slate-100 pb-2">
                <span className="flex items-center gap-1.5 text-emerald-700">
                  <Sparkles className="w-3.5 h-3.5" />
                  Key Chapter Objectives & Takeaways
                </span>
                <span className="text-slate-400 font-mono">Page 1 of 32</span>
              </div>
              <ul className="text-[11px] text-slate-600 space-y-1.5 list-disc list-inside">
                <li>Formal mathematical definitions and invariant conditions.</li>
                <li>Computational complexity bounds and optimal implementation guidelines.</li>
                <li>Worked example trace with memory allocations and diagram flow.</li>
              </ul>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setPreviewMaterial(null)}
                className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium"
              >
                Close Preview
              </button>
              <button
                onClick={() => {
                  handleDownload(previewMaterial);
                  setPreviewMaterial(null);
                }}
                className="px-4 py-2 font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg flex items-center gap-1.5 shadow-sm"
              >
                <Download className="w-4 h-4" />
                <span>Save to Local Drive</span>
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Upload Material Modal */}
      <Modal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        title="Upload Academic Resource"
        subtitle="Publish lecture slides, video streams, or code repositories to FastAPI backend & SQLite database"
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleUploadSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Resource Title *</label>
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g. Lecture 08: Dijkstra & Bellman-Ford Algorithms"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none text-slate-800 font-medium"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Target Course</label>
              <select
                value={newCourseId}
                onChange={(e) => setNewCourseId(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none text-slate-800"
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} - {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Resource Category</label>
              <select
                value={newCategory}
                onChange={(e) => {
                  setNewCategory(e.target.value);
                  if (e.target.value === 'Videos') setNewType('MP4');
                  else if (e.target.value === 'Notes') setNewType('PDF');
                  else setNewType('ZIP');
                }}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none text-slate-800"
              >
                <option value="Notes">Lecture Notes / Slides</option>
                <option value="Videos">Recorded Video Lecture</option>
                <option value="Files">Datasets / Starter Code</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">File Format / Extension</label>
              <input
                type="text"
                value={newType}
                onChange={(e) => setNewType(e.target.value)}
                placeholder="PDF, PPTX, MP4, ZIP"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none uppercase font-mono"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                {newCategory === 'Videos' ? 'Video Duration' : 'File Size'}
              </label>
              {newCategory === 'Videos' ? (
                <div className="relative">
                  <Clock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={newDuration}
                    onChange={(e) => setNewDuration(e.target.value)}
                    placeholder="e.g. 1h 15m"
                    className="w-full pl-8 pr-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              ) : (
                <input
                  type="text"
                  value={newFileSize}
                  onChange={(e) => setNewFileSize(e.target.value)}
                  placeholder="e.g. 5.4 MB"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              )}
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Description & Topic Coverage</label>
            <textarea
              rows={3}
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              placeholder="Summary of lecture concepts, algorithm proofs, or benchmark run instructions..."
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          {/* Interactive Drag & Drop Simulation Box */}
          <div
            onClick={() => {
              const dummyNames = ['lecture_materials_pack.pdf', 'benchmark_dataset.zip', 'algorithms_recording_hd.mp4'];
              const chosen = dummyNames[Math.floor(Math.random() * dummyNames.length)];
              setSelectedFileName(chosen);
              toast.success(`Selected file: ${chosen}`);
            }}
            className="p-4 border-2 border-dashed border-slate-300 hover:border-emerald-500 rounded-xl text-center bg-slate-50/70 hover:bg-emerald-50/30 transition-all cursor-pointer group"
          >
            <Upload className="w-8 h-8 text-slate-400 group-hover:text-emerald-600 mx-auto mb-1 transition-colors" />
            <p className="font-semibold text-slate-700">
              {selectedFileName ? `Selected: ${selectedFileName}` : 'Choose file or drag & drop here'}
            </p>
            <p className="text-[10px] text-slate-400 mt-0.5">
              Supports PDF, PPTX, MP4, ZIP, IPYNB up to 500MB
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsUploadModalOpen(false)}
              className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 font-bold text-slate-900 bg-emerald-400 hover:bg-emerald-300 rounded-lg shadow-sm transition-all"
            >
              Publish to Class
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default LearningMaterials;

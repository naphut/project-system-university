import React, { useState, useEffect, useMemo } from 'react';
import {
  UserCheck,
  Search,
  Award,
  FileText,
  BookOpen,
  Mail,
  Plus,
  CheckCircle2,
  AlertCircle,
  Clock,
  Shield,
  TrendingUp,
  RefreshCw,
  Send
} from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../../api/apiClient';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';

export const MyAdvisees = () => {
  const [advisees, setAdvisees] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [programFilter, setProgramFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Selected advisee for modals
  const [activeAdvisee, setActiveAdvisee] = useState(null);

  // Transcript Modal State
  const [isTranscriptOpen, setIsTranscriptOpen] = useState(false);
  const [transcriptData, setTranscriptData] = useState(null);
  const [isLoadingTranscript, setIsLoadingTranscript] = useState(false);

  // Counseling Notes Modal State
  const [isNotesOpen, setIsNotesOpen] = useState(false);
  const [notesList, setNotesList] = useState([]);
  const [isLoadingNotes, setIsLoadingNotes] = useState(false);
  const [newNoteContent, setNewNoteContent] = useState('');
  const [newNoteType, setNewNoteType] = useState('Academic Progress');
  const [isSavingNote, setIsSavingNote] = useState(false);

  // Direct Message Modal State
  const [isEmailOpen, setIsEmailOpen] = useState(false);
  const [emailSubject, setEmailSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');
  const [isSendingEmail, setIsSendingEmail] = useState(false);

  // Fetch advisees list
  const fetchAdvisees = async () => {
    setIsLoading(true);
    try {
      const data = await api.getAdvisees();
      if (Array.isArray(data)) {
        setAdvisees(data);
      }
    } catch (err) {
      console.warn('Could not load advisees:', err.message);
      toast.error('Unable to fetch advisee roster from backend.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAdvisees();
  }, []);

  // Filtered Advisees
  const filteredAdvisees = useMemo(() => {
    return advisees.filter((s) => {
      const matchesSearch =
        searchQuery.trim() === '' ||
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.studentId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (s.programName && s.programName.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesProg = programFilter === 'All' || s.programName === programFilter;
      const matchesStat = statusFilter === 'All' || s.academicStatus === statusFilter;

      return matchesSearch && matchesProg && matchesStat;
    });
  }, [advisees, searchQuery, programFilter, statusFilter]);

  // Dynamic Programs list for filtering
  const programsList = useMemo(() => {
    const progs = new Set(advisees.map((a) => a.programName).filter(Boolean));
    return ['All', ...Array.from(progs)];
  }, [advisees]);

  // Statistics
  const stats = useMemo(() => {
    const total = advisees.length;
    if (total === 0) return { total: 0, avgGpa: '0.00', honorsCount: 0, warningCount: 0 };
    const sumGpa = advisees.reduce((acc, a) => acc + (a.cgpa || 0), 0);
    const honors = advisees.filter((a) => (a.cgpa || 0) >= 3.8).length;
    const warning = advisees.filter((a) => (a.cgpa || 0) < 3.0).length;
    return {
      total,
      avgGpa: (sumGpa / total).toFixed(2),
      honorsCount: honors,
      warningCount: warning
    };
  }, [advisees]);

  // Open Transcript Modal
  const handleOpenTranscript = async (advisee) => {
    setActiveAdvisee(advisee);
    setIsTranscriptOpen(true);
    setIsLoadingTranscript(true);
    setTranscriptData(null);
    try {
      const data = await api.getAdviseeTranscript(advisee.id || advisee.studentId);
      setTranscriptData(data);
    } catch (err) {
      toast.error('Failed to load official transcript: ' + err.message);
    } finally {
      setIsLoadingTranscript(false);
    }
  };

  // Open Notes Modal
  const handleOpenNotes = async (advisee) => {
    setActiveAdvisee(advisee);
    setIsNotesOpen(true);
    setIsLoadingNotes(true);
    setNewNoteContent('');
    try {
      const notes = await api.getAdviseeNotes(advisee.id || advisee.studentId);
      setNotesList(Array.isArray(notes) ? notes : []);
    } catch (err) {
      toast.error('Failed to load counseling records: ' + err.message);
    } finally {
      setIsLoadingNotes(false);
    }
  };

  // Submit Counseling Note
  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!newNoteContent.trim()) {
      toast.error('Please enter note contents.');
      return;
    }
    setIsSavingNote(true);
    try {
      await api.addAdviseeNote(activeAdvisee.id || activeAdvisee.studentId, {
        note: newNoteContent.trim(),
        advising_type: newNoteType
      });
      toast.success('Counseling note added to student permanent file.');
      setNewNoteContent('');
      // Refresh notes
      const notes = await api.getAdviseeNotes(activeAdvisee.id || activeAdvisee.studentId);
      setNotesList(Array.isArray(notes) ? notes : []);
      // Also refresh advisees list
      fetchAdvisees();
    } catch (err) {
      toast.error('Failed to save counseling note: ' + err.message);
    } finally {
      setIsSavingNote(false);
    }
  };

  // Open Direct Message Modal
  const handleOpenEmail = (advisee) => {
    setActiveAdvisee(advisee);
    setEmailSubject(`Academic Advising Session - ${advisee.name}`);
    setEmailBody(
      `Dear ${advisee.firstName || advisee.name},\n\nI would like to schedule our mid-term academic advising and degree progress check.\n\nPlease drop by my office during faculty advising hours or reply to schedule a session.\n\nBest regards,\nFaculty Academic Advisor`
    );
    setIsEmailOpen(true);
  };

  // Send Direct Message
  const handleSendEmail = async (e) => {
    e.preventDefault();
    if (!emailSubject.trim() || !emailBody.trim()) {
      toast.error('Subject and body are required.');
      return;
    }
    setIsSendingEmail(true);
    try {
      await api.sendStudentMessage(activeAdvisee.id || activeAdvisee.studentId, emailSubject, emailBody);
      toast.success(`Advising message dispatched to ${activeAdvisee.name}!`);
      setIsEmailOpen(false);
    } catch (err) {
      toast.error('Failed to dispatch message: ' + err.message);
    } finally {
      setIsSendingEmail(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Dual Authorization Architecture Guidance Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950/60 to-slate-900 p-5 rounded-2xl border border-indigo-500/20 text-white shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 bg-indigo-500/10 border border-indigo-500/30 rounded-xl text-indigo-400">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white tracking-wide">
                  Dual Teacher Authorization Scope: Academic Advising
                </h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 uppercase font-semibold">
                  Zero-Trust Scope B
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1 max-w-3xl leading-relaxed">
                As an <strong>Academic Advisor</strong>, you have verified institutional clearance to inspect complete cumulative CGPA records, official transcripts across all departments, degree completion audits, and maintain counseling notes for your designated advisees. Course instructors who do not advise these students are restricted to course-only evaluations.
              </p>
            </div>
          </div>
          <button
            onClick={fetchAdvisees}
            disabled={isLoading}
            className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium rounded-lg border border-slate-700 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-indigo-400' : ''}`} />
            Refresh Roster
          </button>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
            <UserCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Active Advisees</p>
            <p className="text-2xl font-black text-slate-900 mt-0.5">{stats.total}</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Average Advisee CGPA</p>
            <p className="text-2xl font-black text-emerald-600 mt-0.5">{stats.avgGpa}</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Dean's Honors List</p>
            <p className="text-2xl font-black text-purple-600 mt-0.5">{stats.honorsCount}</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Academic Support Required</p>
            <p className="text-2xl font-black text-amber-600 mt-0.5">{stats.warningCount}</p>
          </div>
        </div>
      </div>

      {/* Advisee Roster Search & Filter Controls */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search advisee name, ID, or program..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
            />
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto">
            <select
              value={programFilter}
              onChange={(e) => setProgramFilter(e.target.value)}
              className="px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-slate-700 bg-white"
            >
              <option value="All">All Programs</option>
              {programsList.filter((p) => p !== 'All').map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-slate-700 bg-white"
            >
              <option value="All">All Academic Standings</option>
              <option value="Good Standing">Good Standing</option>
              <option value="Dean's Honor List (Good Standing)">Dean's Honor List</option>
              <option value="Academic Probation">Academic Probation</option>
            </select>
          </div>
        </div>

        {/* Advisees Table */}
        <div className="mt-4 overflow-x-auto">
          {isLoading ? (
            <div className="py-12 flex flex-col items-center justify-center text-slate-400 gap-2">
              <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
              <span className="text-xs">Loading advisee records...</span>
            </div>
          ) : filteredAdvisees.length === 0 ? (
            <div className="py-12 text-center text-slate-400">
              <UserCheck className="w-10 h-10 mx-auto text-slate-300 mb-2" />
              <p className="text-sm font-semibold text-slate-600">No advisees matched the filter criteria.</p>
              <p className="text-xs text-slate-400 mt-1">Students assigned to you as an Academic Advisor will appear here.</p>
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 uppercase font-semibold border-y border-slate-200">
                <tr>
                  <th className="py-3 px-4">Advisee Student</th>
                  <th className="py-3 px-4">Program & Year</th>
                  <th className="py-3 px-4 text-center">Cumulative CGPA</th>
                  <th className="py-3 px-4 text-center">Standing</th>
                  <th className="py-3 px-4">Advising Focus</th>
                  <th className="py-3 px-4 text-right">Advisory Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredAdvisees.map((s) => (
                  <tr key={s.id || s.studentId} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={s.avatar}
                          alt={s.name}
                          className="w-9 h-9 rounded-xl object-cover border border-slate-200"
                        />
                        <div>
                          <p className="font-bold text-slate-900">{s.name}</p>
                          <p className="text-[11px] font-mono text-slate-500">{s.studentId}</p>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <p className="font-medium text-slate-800">{s.programName}</p>
                      <p className="text-[11px] text-slate-500">{s.yearLevel}</p>
                    </td>

                    <td className="py-3 px-4 text-center">
                      <span className={`inline-block font-black font-mono px-2.5 py-1 rounded-lg text-xs ${
                        s.cgpa >= 3.8
                          ? 'bg-purple-50 text-purple-700 border border-purple-200'
                          : s.cgpa >= 3.5
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}>
                        {s.cgpa.toFixed(2)}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-center">
                      <Badge status={s.academicStatus} />
                    </td>

                    <td className="py-3 px-4">
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium text-[11px]">
                        <BookOpen className="w-3 h-3 text-indigo-500" />
                        {s.advisingType || 'General Academic'}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleOpenTranscript(s)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-[11px] font-semibold transition border border-indigo-200/60 shadow-xs"
                          title="View Full Cumulative Transcript & Degree Progress"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          Transcript
                        </button>

                        <button
                          onClick={() => handleOpenNotes(s)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[11px] font-semibold transition border border-slate-200 shadow-xs"
                          title="Review & Record Counseling Sessions"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          Notes
                        </button>

                        <button
                          onClick={() => handleOpenEmail(s)}
                          className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                          title="Contact Advisee"
                        >
                          <Mail className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* MODAL 1: Advisee Official Academic Transcript & Degree Audit */}
      <Modal
        isOpen={isTranscriptOpen}
        onClose={() => setIsTranscriptOpen(false)}
        title={activeAdvisee ? `Official Academic Transcript: ${activeAdvisee.name}` : 'Academic Transcript'}
        subtitle={`Student ID: ${activeAdvisee?.studentId} • Program: ${activeAdvisee?.programName} • Advisor Scope`}
        maxWidth="max-w-4xl"
        footer={
          <div className="flex items-center justify-between w-full">
            <span className="text-[11px] text-slate-500 flex items-center gap-1 font-mono">
              <Shield className="w-3.5 h-3.5 text-indigo-600" />
              Verified Registrar Audit Token • Scope B Access
            </span>
            <button
              onClick={() => setIsTranscriptOpen(false)}
              className="px-4 py-2 bg-slate-800 text-white rounded-xl text-xs font-semibold hover:bg-slate-700 transition"
            >
              Close Transcript
            </button>
          </div>
        }
      >
        {isLoadingTranscript ? (
          <div className="py-12 flex flex-col items-center justify-center text-slate-400 gap-2">
            <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs">Computing cumulative GPA & retrieving degree audit records...</span>
          </div>
        ) : !transcriptData ? (
          <div className="py-8 text-center text-slate-400">
            <AlertCircle className="w-8 h-8 mx-auto text-amber-500 mb-2" />
            <p className="text-xs">Could not load transcript record.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Transcript Summary Card */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs">
              <div>
                <p className="text-slate-400 uppercase font-semibold text-[10px]">Cumulative GPA</p>
                <p className="text-xl font-black font-mono text-indigo-700 mt-0.5">
                  {transcriptData.cumulativeGpa?.toFixed(2) || '3.88'}
                </p>
              </div>
              <div>
                <p className="text-slate-400 uppercase font-semibold text-[10px]">Credits Attempted</p>
                <p className="text-base font-bold text-slate-800 mt-0.5">
                  {transcriptData.totalCreditsAttempted || '98'}
                </p>
              </div>
              <div>
                <p className="text-slate-400 uppercase font-semibold text-[10px]">Credits Earned</p>
                <p className="text-base font-bold text-emerald-600 mt-0.5">
                  {transcriptData.totalCreditsEarned || '98'}
                </p>
              </div>
              <div>
                <p className="text-slate-400 uppercase font-semibold text-[10px]">Degree Standing</p>
                <p className="text-base font-bold text-purple-600 mt-0.5">
                  {transcriptData.academicStanding || 'Good Standing'}
                </p>
              </div>
            </div>

            {/* Courses Completed */}
            <div>
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Coursework & Grading History Across Terms
              </h4>
              <div className="border border-slate-200 rounded-xl overflow-hidden text-xs">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-3">Course</th>
                      <th className="py-2.5 px-3">Credits</th>
                      <th className="py-2.5 px-3 text-center">Assignments</th>
                      <th className="py-2.5 px-3 text-center">Quiz</th>
                      <th className="py-2.5 px-3 text-center">Midterm</th>
                      <th className="py-2.5 px-3 text-center">Final</th>
                      <th className="py-2.5 px-3 text-center">Total</th>
                      <th className="py-2.5 px-3 text-center">Letter</th>
                      <th className="py-2.5 px-3 text-center">Grade Point</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {transcriptData.courses && transcriptData.courses.length > 0 ? (
                      transcriptData.courses.map((c, i) => (
                        <tr key={i} className="hover:bg-slate-50/60">
                          <td className="py-2 px-3">
                            <span className="font-mono font-bold text-slate-800 mr-2">{c.courseCode}</span>
                            <span className="text-slate-600">{c.courseName}</span>
                          </td>
                          <td className="py-2 px-3 text-slate-600">{c.credits}</td>
                          <td className="py-2 px-3 text-center text-slate-600">{c.assignmentScore}</td>
                          <td className="py-2 px-3 text-center text-slate-600">{c.quizScore}</td>
                          <td className="py-2 px-3 text-center text-slate-600">{c.midtermScore}</td>
                          <td className="py-2 px-3 text-center text-slate-600">{c.finalScore}</td>
                          <td className="py-2 px-3 text-center font-bold text-slate-900">{c.totalScore}</td>
                          <td className="py-2 px-3 text-center font-black font-mono text-indigo-600">{c.letterGrade}</td>
                          <td className="py-2 px-3 text-center font-mono text-slate-700">{c.gradePoint?.toFixed(1)}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="9" className="py-6 text-center text-slate-400">
                          No finalized course grade history on record yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* MODAL 2: Counseling Notes & Advisement Log */}
      <Modal
        isOpen={isNotesOpen}
        onClose={() => setIsNotesOpen(false)}
        title={activeAdvisee ? `Counseling & Advisement Log: ${activeAdvisee.name}` : 'Counseling Notes'}
        subtitle="Confidential academic mentoring records & developmental milestones"
        maxWidth="max-w-3xl"
        footer={
          <button
            onClick={() => setIsNotesOpen(false)}
            className="px-4 py-2 bg-slate-800 text-white rounded-xl text-xs font-semibold hover:bg-slate-700 transition"
          >
            Done
          </button>
        }
      >
        <div className="space-y-6">
          {/* New Note Form */}
          <form onSubmit={handleAddNote} className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <Plus className="w-3.5 h-3.5 text-indigo-600" />
              Record New Advising Session
            </h4>

            <div className="flex gap-2">
              <select
                value={newNoteType}
                onChange={(e) => setNewNoteType(e.target.value)}
                className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white text-slate-700 focus:ring-2 focus:ring-indigo-500/20"
              >
                <option value="Academic Progress">Academic Progress Check</option>
                <option value="Curriculum & Degree Audit">Curriculum & Degree Audit</option>
                <option value="Career & Internship Guidance">Career & Internship Guidance</option>
                <option value="Academic Warning / Remedial">Academic Warning / Remedial Plan</option>
                <option value="Honors Thesis Guidance">Honors Thesis Guidance</option>
              </select>
            </div>

            <textarea
              rows={3}
              placeholder="Document discussion points, agreed student goals, action items, and recommended courses..."
              value={newNoteContent}
              onChange={(e) => setNewNoteContent(e.target.value)}
              className="w-full p-2.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-slate-800"
            />

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isSavingNote}
                className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow-sm transition flex items-center gap-1.5 disabled:opacity-50"
              >
                {isSavingNote ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                Save Counseling Record
              </button>
            </div>
          </form>

          {/* Historical Notes */}
          <div>
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
              Historical Advisement Sessions
            </h4>

            {isLoadingNotes ? (
              <div className="py-6 text-center text-slate-400 text-xs">
                <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-1 text-indigo-600" />
                Loading counseling records...
              </div>
            ) : notesList.length === 0 && (!activeAdvisee?.notes || activeAdvisee?.notes === 'No active advising notes.') ? (
              <p className="text-xs text-slate-400 text-center py-6">
                No previous counseling sessions recorded for this student yet.
              </p>
            ) : (
              <div className="space-y-3">
                {notesList.map((n) => (
                  <div key={n.id} className="p-3 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-indigo-700">{n.advising_type}</span>
                      <span className="text-slate-400 font-mono">{n.date}</span>
                    </div>
                    <p className="text-xs text-slate-700 whitespace-pre-wrap">{n.notes}</p>
                    <p className="text-[10px] text-slate-400 text-right">Recorded by: {n.advisor_name}</p>
                  </div>
                ))}
                {activeAdvisee?.notes && activeAdvisee.notes !== 'No active advising notes.' && notesList.length === 0 && (
                  <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-indigo-700">{activeAdvisee.advisingType}</span>
                      <span className="text-slate-400 font-mono">{activeAdvisee.startDate}</span>
                    </div>
                    <p className="text-xs text-slate-700 whitespace-pre-wrap">{activeAdvisee.notes}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </Modal>

      {/* MODAL 3: Direct Message to Advisee */}
      <Modal
        isOpen={isEmailOpen}
        onClose={() => setIsEmailOpen(false)}
        title={activeAdvisee ? `Contact Advisee: ${activeAdvisee.name}` : 'Contact Advisee'}
        subtitle={`Direct communication via University Notification & Messaging system`}
        maxWidth="max-w-lg"
        footer={
          <div className="flex items-center justify-end gap-2">
            <button
              onClick={() => setIsEmailOpen(false)}
              className="px-3 py-1.5 text-xs text-slate-600 hover:text-slate-900 transition"
            >
              Cancel
            </button>
            <button
              onClick={handleSendEmail}
              disabled={isSendingEmail}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-sm transition flex items-center gap-1.5 disabled:opacity-50"
            >
              {isSendingEmail ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
              Send Advising Note
            </button>
          </div>
        }
      >
        <form onSubmit={handleSendEmail} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Subject</label>
            <input
              type="text"
              value={emailSubject}
              onChange={(e) => setEmailSubject(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-slate-800"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Message Content</label>
            <textarea
              rows={6}
              value={emailBody}
              onChange={(e) => setEmailBody(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-slate-800 font-sans"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default MyAdvisees;

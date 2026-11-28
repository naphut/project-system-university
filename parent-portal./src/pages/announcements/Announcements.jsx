import React, { useState } from 'react';
import {
  Megaphone,
  Calendar,
  Clock,
  User,
  Search
} from 'lucide-react';
import { useParentPortal } from '../../context/ParentPortalContext';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';

export const Announcements = () => {
  const { announcements } = useParentPortal();
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAnnouncement, setSelectedAnnouncement] = useState(null);

  const filtered = announcements.filter((item) => {
    const matchesFilter = filter === 'all' || item.category.toLowerCase().includes(filter.toLowerCase());
    const matchesSearch =
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.body.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.author.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">University Family Bulletins</h1>
          <p className="text-slate-400 text-sm mt-1">
            Official announcements, academic calendars, advising days, and campus updates for parents.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="teal" className="px-3 py-1.5 text-xs font-semibold">
            <Megaphone className="w-3.5 h-3.5 mr-1" />
            Active Institutional Notices
          </Badge>
        </div>
      </div>

      {/* Search & Category Filter Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search bulletins by title, keyword, or university office..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-950/60 border border-slate-700/80 rounded-xl text-xs text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto">
          {['all', 'Academic', 'Examinations', 'Finance', 'Campus Safety'].map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                filter === cat
                  ? 'bg-teal-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              {cat === 'all' ? 'All Notices' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Bulletins Feed Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map((item) => (
          <div
            key={item.id}
            onClick={() => setSelectedAnnouncement(item)}
            className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between hover:border-teal-500/60 hover:bg-slate-900/90 cursor-pointer transition-all space-y-4"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <Badge variant={item.priority === 'High' ? 'rose' : item.priority === 'Important' ? 'amber' : 'teal'}>
                  {item.category} • {item.priority} Priority
                </Badge>
                <span className="text-[11px] text-slate-400">{item.date}</span>
              </div>

              <h3 className="text-base font-bold text-white group-hover:text-teal-300 transition-colors">
                {item.title}
              </h3>

              <p className="text-xs text-slate-300 mt-2 line-clamp-3 leading-relaxed">
                {item.body}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
              <span className="flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-slate-500" />
                <span>{item.author}</span>
              </span>
              <span className="text-teal-400 font-bold">Read Full Bulletin →</span>
            </div>
          </div>
        ))}
      </div>

      {/* Modal: Announcement Details */}
      {selectedAnnouncement && (
        <Modal
          isOpen={Boolean(selectedAnnouncement)}
          onClose={() => setSelectedAnnouncement(null)}
          title={selectedAnnouncement.title}
          subtitle={`Issued by ${selectedAnnouncement.author}`}
          maxWidth="max-w-lg"
        >
          <div className="space-y-4 text-xs">
            <div className="flex items-center gap-3">
              <Badge variant={selectedAnnouncement.priority === 'High' ? 'rose' : 'teal'}>
                {selectedAnnouncement.category}
              </Badge>
              <span className="text-slate-400 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                {selectedAnnouncement.date}
              </span>
              <span className="text-slate-400 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                {selectedAnnouncement.time}
              </span>
            </div>

            <div className="p-4 bg-slate-950/60 border border-slate-800 rounded-2xl text-slate-200 leading-relaxed text-sm">
              {selectedAnnouncement.body}
            </div>

            <div className="p-3 bg-teal-950/30 border border-teal-800/60 rounded-xl text-slate-300 text-[11px]">
              If you have specific inquiries regarding this bulletin, you may contact the Vice Provost's Family Liaison Desk at <strong>family.liaison@university.edu</strong>.
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setSelectedAnnouncement(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-semibold"
              >
                Close Bulletin
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default Announcements;

import React, { useState } from 'react';
import {
  BookOpen,
  Search,
  Clock,
  CheckCircle2,
  RefreshCw,
  Library as LibraryIcon,
  ShieldCheck,
  AlertCircle,
  BookMarked,
  MapPin
} from 'lucide-react';
import { useStudentAuth } from '../../context/StudentAuthContext';
import { useStudentPortal } from '../../context/StudentPortalContext';
import StatCard from '../../components/common/StatCard';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import toast from 'react-hot-toast';

const StudentLibrary = () => {
  const { student } = useStudentAuth();
  const { library, renewLibraryBook } = useStudentPortal();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBook, setSelectedBook] = useState(null);
  const [searchFilter, setSearchFilter] = useState('all');

  const catalogList = library?.catalogSearch || library?.catalog || [];
  const borrowedList = library?.borrowedBooks || [];
  const finesTotal = Number(library?.fines ?? library?.totalFines ?? 0);
  const nextDue = borrowedList[0]?.dueDate || 'No Active Loans';

  const filteredCatalog = catalogList.filter((book) => {
    const q = searchTerm.toLowerCase();
    const matchesQuery =
      (book.title || '').toLowerCase().includes(q) ||
      (book.author || '').toLowerCase().includes(q) ||
      (book.location || '').toLowerCase().includes(q);
    return matchesQuery;
  });

  const handleRequestHold = (book) => {
    toast.success(`Hold requested for "${book.title}". Reserved at Central Desk.`);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">University Library Services</h1>
          <p className="text-slate-500 text-sm mt-1">
            Browse main campus catalog, manage active loans, renew checkouts, and check clearance status.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="success" className="px-3 py-1.5 text-xs font-semibold">
            <ShieldCheck className="w-3.5 h-3.5 mr-1" />
            Library Clearance: Good Standing
          </Badge>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Active Borrowed Books"
          value={borrowedList.length}
          subtitle="Max limit: 5 items"
          icon={BookOpen}
          color="indigo"
        />
        <StatCard
          title="Outstanding Fines"
          value={`$${finesTotal.toFixed(2)}`}
          subtitle={finesTotal <= 0 ? 'Zero overdue penalties' : 'Please settle at Library Desk'}
          icon={CheckCircle2}
          color="emerald"
        />
        <StatCard
          title="Upcoming Due Date"
          value={nextDue}
          subtitle={borrowedList.length > 0 ? `${borrowedList.length} active checkout(s)` : 'All returned'}
          icon={Clock}
          color="amber"
        />
        <StatCard
          title="Library Privileges"
          value="Full Access"
          subtitle="Central Library & Digital Archive"
          icon={LibraryIcon}
          color="indigo"
        />
      </div>

      {/* Currently Borrowed Books Section */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50">
          <div>
            <h2 className="text-base font-semibold text-slate-800 flex items-center gap-2">
              <BookMarked className="w-5 h-5 text-indigo-600" />
              Active Loans ({borrowedList.length})
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Items currently checked out under Student ID {student?.studentId || '—'}. Loans can be renewed online prior to due date.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full font-medium">
              Loan Quota: {borrowedList.length}/5 used
            </span>
          </div>
        </div>

        <div className="divide-y divide-slate-200">
          {borrowedList.map((item) => (
            <div key={item.id} className="p-6 hover:bg-slate-50/60 transition-colors">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-16 bg-gradient-to-br from-indigo-500 to-indigo-700 rounded-lg shadow-sm flex items-center justify-center text-white shrink-0">
                    <BookOpen className="w-6 h-6 opacity-80" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-slate-900 text-base">{item.title}</h3>
                      <Badge variant="success">Active Loan</Badge>
                    </div>
                    <p className="text-sm text-slate-600 mt-0.5 font-medium">By {item.author}</p>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs text-slate-500">
                      <span>ISBN: <strong className="text-slate-700">{item.isbn}</strong></span>
                      <span>•</span>
                      <span>Call No: <strong className="text-slate-700">{item.callNumber}</strong></span>
                      <span>•</span>
                      <span>Borrowed: {item.borrowDate}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 md:self-center border-t md:border-t-0 pt-3 md:pt-0 border-slate-100">
                  <div className="text-left sm:text-right">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block">Due Return Date</span>
                    <span className="text-sm font-bold text-amber-600 flex items-center sm:justify-end gap-1.5 mt-0.5">
                      <Clock className="w-4 h-4" />
                      {item.dueDate}
                    </span>
                  </div>

                  <button
                    onClick={() => renewLibraryBook(item.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-xs font-semibold transition-colors border border-indigo-200 shadow-sm"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Renew (+14 Days)
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Campus Catalog Search & Reservation */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-100 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-800 flex items-center gap-2">
                <Search className="w-5 h-5 text-indigo-600" />
                Library Catalog & Reserve
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Search over 120,000 academic physical books, periodicals, and reserve titles across campus libraries.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-500">Location:</span>
              <span className="font-semibold text-slate-700 bg-slate-100 px-2 py-1 rounded">Main Campus Central Library</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by title, author, topic, or call location..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            <select
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">All Fields</option>
              <option value="cs">Computer Science & AI</option>
              <option value="swe">Software Engineering</option>
              <option value="math">Mathematics</option>
            </select>
          </div>
        </div>

        {/* Catalog Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-slate-700 text-xs font-semibold uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="px-6 py-3.5">Book Title & Author</th>
                <th className="px-6 py-3.5">Shelf Location</th>
                <th className="px-6 py-3.5 text-center">Available Copies</th>
                <th className="px-6 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredCatalog.map((book) => (
                <tr key={book.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-semibold text-slate-900">{book.title}</div>
                    <div className="text-xs text-slate-500 mt-0.5">Author: {book.author}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1.5 text-slate-700 font-medium text-xs">
                      <MapPin className="w-3.5 h-3.5 text-indigo-500" />
                      {book.location}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {book.availableCopies} Copies Available
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <button
                      onClick={() => setSelectedBook(book)}
                      className="px-3 py-1.5 text-xs font-medium text-slate-700 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition-colors border border-slate-200"
                    >
                      Details
                    </button>
                    <button
                      onClick={() => handleRequestHold(book)}
                      className="px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors shadow-sm"
                    >
                      Reserve Hold
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Library Information Banner */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-indigo-50/70 rounded-xl border border-indigo-100 p-5 space-y-3">
          <h3 className="font-semibold text-indigo-900 text-sm flex items-center gap-2">
            <LibraryIcon className="w-4 h-4 text-indigo-600" />
            Library Hours & Desk Services
          </h3>
          <ul className="text-xs text-indigo-950 space-y-1.5">
            <li>• <strong>Monday – Friday:</strong> 07:30 – 22:00</li>
            <li>• <strong>Saturday – Sunday:</strong> 09:00 – 18:00 (24/7 during Final Exam Weeks)</li>
            <li>• <strong>Digital Resources:</strong> IEEE Xplore, ACM Digital Library & ScienceDirect accessible via campus VPN</li>
          </ul>
        </div>

        <div className="bg-slate-50 rounded-xl border border-slate-200 p-5 space-y-3">
          <h3 className="font-semibold text-slate-800 text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-slate-600" />
            Circulation & Fine Policies
          </h3>
          <ul className="text-xs text-slate-600 space-y-1.5">
            <li>• Undergraduate checkout quota: 5 books for a standard duration of 28 days</li>
            <li>• Online renewal: Allowed up to 2 times provided no holds are placed by other patrons</li>
            <li>• Overdue rate: $0.50 / day per item. Graduation degree clearance requires $0.00 fine balance</li>
          </ul>
        </div>
      </div>

      {/* Book Detail Modal */}
      {selectedBook && (
        <Modal
          isOpen={Boolean(selectedBook)}
          onClose={() => setSelectedBook(null)}
          title="Catalog Book Details"
          size="md"
        >
          <div className="space-y-4">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
              <h3 className="font-bold text-slate-900 text-lg">{selectedBook.title}</h3>
              <p className="text-sm text-slate-600 mt-1">Author: {selectedBook.author}</p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-white border border-slate-200 rounded-lg">
                <span className="text-slate-400 block font-medium">Catalog ID</span>
                <span className="font-semibold text-slate-800 mt-0.5 block">{selectedBook.id}</span>
              </div>
              <div className="p-3 bg-white border border-slate-200 rounded-lg">
                <span className="text-slate-400 block font-medium">Shelf Location</span>
                <span className="font-semibold text-slate-800 mt-0.5 block">{selectedBook.location}</span>
              </div>
              <div className="p-3 bg-white border border-slate-200 rounded-lg">
                <span className="text-slate-400 block font-medium">Stock Status</span>
                <span className="font-semibold text-emerald-600 mt-0.5 block">{selectedBook.availableCopies} Copies Available</span>
              </div>
              <div className="p-3 bg-white border border-slate-200 rounded-lg">
                <span className="text-slate-400 block font-medium">Format</span>
                <span className="font-semibold text-slate-800 mt-0.5 block">Hardcover / Library Binding</span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
              <button
                onClick={() => setSelectedBook(null)}
                className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-50 transition-colors"
              >
                Close
              </button>
              <button
                onClick={() => {
                  handleRequestHold(selectedBook);
                  setSelectedBook(null);
                }}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-semibold hover:bg-indigo-700 transition-colors shadow-sm"
              >
                Place Reservation Hold
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default StudentLibrary;

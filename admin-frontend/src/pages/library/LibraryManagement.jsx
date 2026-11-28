import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  BookMarked,
  ArrowRightLeft,
  AlertCircle,
  Plus,
  RotateCcw,
  Search,
  Filter,
  Download,
  Layers,
  Edit2,
  Trash2,
  CheckCircle,
  Clock,
  DollarSign,
  MapPin,
  RefreshCw
} from 'lucide-react';
import { useUniversity } from '../../context/UniversityContext';
import Tabs from '../../components/common/Tabs';
import DataTable from '../../components/common/DataTable';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import toast from 'react-hot-toast';

export const LibraryManagement = () => {
  const {
    books,
    borrows,
    students,
    addBook,
    updateBook,
    deleteBook,
    borrowBook,
    returnBook,
    renewLoan,
    collectFine,
    deleteLoan
  } = useUniversity();

  const [activeTab, setActiveTab] = useState('catalog');
  const [catalogSearch, setCatalogSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [stockFilter, setStockFilter] = useState('ALL');

  const [borrowSearch, setBorrowSearch] = useState('');
  const [borrowStatusFilter, setBorrowStatusFilter] = useState('ALL');

  // Modals state
  const [borrowModalOpen, setBorrowModalOpen] = useState(false);
  const [addBookModalOpen, setAddBookModalOpen] = useState(false);
  const [editBookModalOpen, setEditBookModalOpen] = useState(false);
  const [renewModalOpen, setRenewModalOpen] = useState(false);
  const [fineModalOpen, setFineModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  // Selected item states
  const [selectedBook, setSelectedBook] = useState(null);
  const [selectedLoan, setSelectedLoan] = useState(null);
  const [itemToDelete, setItemToDelete] = useState(null); // { type: 'book' | 'loan', id: string, name: string }

  // Form states
  const [borrowData, setBorrowData] = useState({
    bookId: '',
    studentId: '',
    days: 14
  });

  const [bookFormData, setBookFormData] = useState({
    title: '',
    author: '',
    isbn: '',
    publisher: 'Academic Press',
    edition: '1st Edition',
    category: 'Computer Science',
    totalCopies: 5,
    rackLocation: 'Rack CS-01'
  });

  const [renewDays, setRenewDays] = useState(14);
  const [fineAction, setFineAction] = useState({
    amount: 0,
    waive: false,
    notes: 'Settled at circulation counter'
  });

  // Calculate Metrics
  const totalTitles = books.length;
  const totalVolumes = useMemo(() => books.reduce((acc, b) => acc + Number(b.totalCopies ?? b.total_copies ?? 0), 0), [books]);
  const availableVolumes = useMemo(() => books.reduce((acc, b) => acc + Number(b.availableCopies ?? b.available_copies ?? 0), 0), [books]);
  const activeLoans = useMemo(() => borrows.filter(b => b.status === 'Borrowed' || b.status === 'Overdue'), [borrows]);
  const overdueLoans = useMemo(() => borrows.filter(b => b.status === 'Overdue' || (b.status === 'Borrowed' && new Date(b.dueDate) < new Date())), [borrows]);
  const totalFines = useMemo(() => overdueLoans.reduce((acc, b) => acc + Number(b.fineAmount ?? b.fine_amount ?? 0), 0), [overdueLoans]);
  const availabilityRate = totalVolumes > 0 ? Math.round((availableVolumes / totalVolumes) * 100) : 0;

  // Filtered Catalog
  const filteredBooks = useMemo(() => {
    return books.filter(b => {
      const matchSearch =
        !catalogSearch ||
        b.title?.toLowerCase().includes(catalogSearch.toLowerCase()) ||
        b.isbn?.toLowerCase().includes(catalogSearch.toLowerCase()) ||
        b.author?.toLowerCase().includes(catalogSearch.toLowerCase()) ||
        (b.rackLocation || b.shelfLocation || '')?.toLowerCase().includes(catalogSearch.toLowerCase());

      const matchCat = categoryFilter === 'ALL' || b.category === categoryFilter;

      let matchStock = true;
      const avail = Number(b.availableCopies ?? b.available_copies ?? 0);
      if (stockFilter === 'Available') matchStock = avail > 2;
      else if (stockFilter === 'Low Stock') matchStock = avail > 0 && avail <= 2;
      else if (stockFilter === 'Out of Stock') matchStock = avail === 0;

      return matchSearch && matchCat && matchStock;
    });
  }, [books, catalogSearch, categoryFilter, stockFilter]);

  // Filtered Borrows
  const filteredBorrows = useMemo(() => {
    return borrows.filter(l => {
      const matchSearch =
        !borrowSearch ||
        (l.bookTitle || l.book_title || '')?.toLowerCase().includes(borrowSearch.toLowerCase()) ||
        (l.studentName || l.student_name || l.borrowerName || '')?.toLowerCase().includes(borrowSearch.toLowerCase()) ||
        (l.studentCode || l.studentId || l.borrowerId || '')?.toLowerCase().includes(borrowSearch.toLowerCase()) ||
        l.id?.toLowerCase().includes(borrowSearch.toLowerCase());

      let matchStatus = true;
      if (borrowStatusFilter !== 'ALL') {
        matchStatus = l.status === borrowStatusFilter;
      }

      return matchSearch && matchStatus;
    });
  }, [borrows, borrowSearch, borrowStatusFilter]);

  const tabs = [
    { id: 'catalog', label: 'Book Catalog & Inventory', icon: BookOpen, count: books.length },
    { id: 'borrows', label: 'Circulation & Checkouts', icon: ArrowRightLeft, count: activeLoans.length },
    { id: 'fines', label: 'Overdue Fines Desk', icon: AlertCircle, count: overdueLoans.length },
    { id: 'categories', label: 'Classification Rack Map', icon: BookMarked }
  ];

  // Actions
  const handleOpenBorrowModal = (preselectedBookId = null) => {
    const availableBook = books.find(b => Number(b.availableCopies ?? b.available_copies ?? 0) > 0);
    setBorrowData({
      bookId: preselectedBookId || (availableBook ? availableBook.id : (books[0]?.id || '')),
      studentId: students[0]?.id || students[0]?.studentId || '',
      days: 14
    });
    setBorrowModalOpen(true);
  };

  const handleBorrowSubmit = async (e) => {
    e.preventDefault();
    if (!borrowData.bookId) {
      toast.error('Please select a book to loan');
      return;
    }
    const student = students.find(s => s.id === borrowData.studentId || s.studentId === borrowData.studentId) || students[0];
    const sId = student?.studentId || student?.id || 'STU-UNKNOWN';
    const sName = student?.name || 'Student Borrower';

    await borrowBook(borrowData.bookId, sId, sName, Number(borrowData.days));
    setBorrowModalOpen(false);
  };

  const handleOpenAddBook = () => {
    setBookFormData({
      title: '',
      author: '',
      isbn: `978-0-${Math.floor(100000 + Math.random() * 900000)}-${Math.floor(10 + Math.random() * 90)}`,
      publisher: 'Academic Press',
      edition: '1st Edition',
      category: 'Computer Science',
      totalCopies: 5,
      rackLocation: 'Rack CS-01'
    });
    setAddBookModalOpen(true);
  };

  const handleCreateBookSubmit = async (e) => {
    e.preventDefault();
    if (!bookFormData.title.trim() || !bookFormData.author.trim() || !bookFormData.isbn.trim()) {
      toast.error('Title, Author, and ISBN are required');
      return;
    }
    await addBook({
      ...bookFormData,
      totalCopies: Number(bookFormData.totalCopies) || 1
    });
    setAddBookModalOpen(false);
  };

  const handleOpenEditBook = (book) => {
    setSelectedBook(book);
    setBookFormData({
      title: book.title || '',
      author: book.author || '',
      isbn: book.isbn || '',
      publisher: book.publisher || 'Academic Press',
      edition: book.edition || '1st Edition',
      category: book.category || 'Computer Science',
      totalCopies: Number(book.totalCopies ?? book.total_copies ?? 5),
      rackLocation: book.rackLocation || book.shelfLocation || book.shelf_location || 'Rack CS-01'
    });
    setEditBookModalOpen(true);
  };

  const handleUpdateBookSubmit = async (e) => {
    e.preventDefault();
    if (!selectedBook) return;
    await updateBook(selectedBook.id, {
      ...bookFormData,
      totalCopies: Number(bookFormData.totalCopies) || 1
    });
    setEditBookModalOpen(false);
  };

  const handleOpenRenewModal = (loan) => {
    setSelectedLoan(loan);
    setRenewDays(14);
    setRenewModalOpen(true);
  };

  const handleRenewSubmit = async (e) => {
    e.preventDefault();
    if (!selectedLoan) return;
    await renewLoan(selectedLoan.id, Number(renewDays));
    setRenewModalOpen(false);
  };

  const handleOpenFineModal = (loan) => {
    setSelectedLoan(loan);
    setFineAction({
      amount: Number(loan.fineAmount ?? loan.fine_amount ?? 5.0),
      waive: false,
      notes: 'Settled at library counter'
    });
    setFineModalOpen(true);
  };

  const handleFineSubmit = async (e) => {
    e.preventDefault();
    if (!selectedLoan) return;
    await collectFine(selectedLoan.id, {
      amount: fineAction.waive ? 0 : Number(fineAction.amount),
      waive: fineAction.waive,
      notes: fineAction.notes
    });
    // If loan is still marked overdue, offer to check in
    if (selectedLoan.status !== 'Returned') {
      await returnBook(selectedLoan.id);
    }
    setFineModalOpen(false);
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    if (itemToDelete.type === 'book') {
      await deleteBook(itemToDelete.id);
    } else if (itemToDelete.type === 'loan') {
      await deleteLoan(itemToDelete.id);
    }
    setDeleteModalOpen(false);
    setItemToDelete(null);
  };

  // CSV Exporters
  const exportCatalogCSV = () => {
    const headers = ['ISBN', 'Title', 'Author', 'Category', 'Publisher', 'Edition', 'Rack Location', 'Available Copies', 'Total Copies', 'Status'];
    const rows = books.map(b => [
      `"${b.isbn}"`,
      `"${b.title}"`,
      `"${b.author}"`,
      `"${b.category}"`,
      `"${b.publisher || ''}"`,
      `"${b.edition || ''}"`,
      `"${b.rackLocation || b.shelfLocation || ''}"`,
      b.availableCopies ?? b.available_copies ?? 0,
      b.totalCopies ?? b.total_copies ?? 0,
      `"${b.status || 'Available'}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Apex_Library_Catalog_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Book catalog exported to CSV successfully!');
  };

  const exportLoansCSV = () => {
    const headers = ['Loan ID', 'Book Title', 'Borrower Name', 'Student ID', 'Borrow Date', 'Due Date', 'Return Date', 'Fine Accrued', 'Status'];
    const rows = borrows.map(l => [
      `"${l.id}"`,
      `"${l.bookTitle || l.book_title || ''}"`,
      `"${l.studentName || l.student_name || l.borrowerName || ''}"`,
      `"${l.studentCode || l.studentId || l.borrowerId || ''}"`,
      `"${l.borrowDate || l.borrow_date || ''}"`,
      `"${l.dueDate || l.due_date || ''}"`,
      `"${l.returnDate || l.return_date || '-'}"`,
      `$${Number(l.fineAmount ?? l.fine_amount ?? 0).toFixed(2)}`,
      `"${l.status || 'Borrowed'}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Apex_Circulation_Desk_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Circulation records exported to CSV successfully!');
  };

  // Columns definition
  const bookColumns = [
    {
      header: 'Title & ISBN',
      accessor: 'title',
      render: (r) => (
        <div className="flex items-start gap-3">
          <div className="p-2 bg-blue-50 text-blue-600 rounded-xl mt-0.5 shrink-0">
            <BookOpen className="w-4 h-4" />
          </div>
          <div>
            <span className="font-bold text-slate-900 block leading-tight">{r.title}</span>
            <div className="flex items-center gap-2 mt-1">
              <span className="font-mono text-[11px] text-slate-400">ISBN: {r.isbn}</span>
              {r.edition && (
                <span className="text-[10px] text-slate-400 font-medium px-1.5 py-0.5 bg-slate-100 rounded">
                  {r.edition}
                </span>
              )}
            </div>
          </div>
        </div>
      )
    },
    {
      header: 'Author & Publisher',
      accessor: 'author',
      render: (r) => (
        <div>
          <span className="text-xs font-semibold text-slate-800 block">{r.author}</span>
          <span className="text-[11px] text-slate-400">{r.publisher || 'Academic Press'}</span>
        </div>
      )
    },
    {
      header: 'Category',
      accessor: 'category',
      render: (r) => (
        <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200/60 inline-block">
          {r.category || 'General'}
        </span>
      )
    },
    {
      header: 'Rack Location',
      accessor: 'rackLocation',
      render: (r) => (
        <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-indigo-600 bg-indigo-50/70 px-2.5 py-1 rounded-lg border border-indigo-100/60 inline-flex">
          <MapPin className="w-3.5 h-3.5 text-indigo-500" />
          <span>{r.rackLocation || r.shelfLocation || r.shelf_location || 'A-1-01'}</span>
        </div>
      )
    },
    {
      header: 'Stock Availability',
      accessor: 'availableCopies',
      render: (r) => {
        const avail = Number(r.availableCopies ?? r.available_copies ?? 0);
        const total = Number(r.totalCopies ?? r.total_copies ?? 1);
        const pct = Math.min(100, Math.round((avail / Math.max(1, total)) * 100));
        return (
          <div className="w-36">
            <div className="flex justify-between items-center text-xs mb-1">
              <span className="font-bold text-slate-900">{avail} of {total}</span>
              <span className="text-[11px] text-slate-500 font-medium">{pct}%</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
              <div
                className={`h-full rounded-full ${
                  avail === 0 ? 'bg-rose-500' : avail <= 2 ? 'bg-amber-500' : 'bg-emerald-500'
                }`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      }
    },
    {
      header: 'Status',
      accessor: 'status',
      render: (r) => {
        const avail = Number(r.availableCopies ?? r.available_copies ?? 0);
        const statusStr = avail > 2 ? 'Available' : avail > 0 ? 'Low Stock' : 'Out of Stock';
        return <Badge status={statusStr} />;
      }
    },
    {
      header: 'Actions',
      accessor: 'id',
      render: (r) => {
        const avail = Number(r.availableCopies ?? r.available_copies ?? 0);
        return (
          <div className="flex items-center gap-1">
            <button
              onClick={() => handleOpenBorrowModal(r.id)}
              disabled={avail <= 0}
              title={avail > 0 ? "Check Out Book" : "No copies available"}
              className={`px-2 py-1 text-xs font-bold rounded-lg transition-colors inline-flex items-center gap-1 ${
                avail > 0
                  ? 'bg-blue-50 text-blue-600 hover:bg-blue-100 cursor-pointer'
                  : 'bg-slate-100 text-slate-400 cursor-not-allowed'
              }`}
            >
              <ArrowRightLeft className="w-3.5 h-3.5" />
              <span>Loan</span>
            </button>
            <button
              onClick={() => handleOpenEditBook(r)}
              title="Edit Catalog Details"
              className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
            >
              <Edit2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                setItemToDelete({ type: 'book', id: r.id, name: `"${r.title}" (ISBN: ${r.isbn})` });
                setDeleteModalOpen(true);
              }}
              title="Delete from Catalog"
              className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        );
      }
    }
  ];

  const borrowColumns = [
    {
      header: 'Loan ID',
      accessor: 'id',
      render: (r) => (
        <span className="font-mono font-bold text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded border border-blue-100/60">
          {r.id}
        </span>
      )
    },
    {
      header: 'Book Title',
      accessor: 'bookTitle',
      render: (r) => (
        <div>
          <span className="font-bold text-slate-900 block text-xs leading-tight">
            {r.bookTitle || r.book_title}
          </span>
          <span className="font-mono text-[10px] text-slate-400">ID: {r.bookId || r.book_id}</span>
        </div>
      )
    },
    {
      header: 'Borrower',
      accessor: 'borrowerName',
      render: (r) => (
        <div>
          <span className="font-bold text-slate-800 block text-xs">
            {r.studentName || r.student_name || r.borrowerName}
          </span>
          <span className="font-mono text-[10px] text-slate-400">
            {r.studentCode || r.studentId || r.borrowerId}
          </span>
        </div>
      )
    },
    {
      header: 'Borrow Date',
      accessor: 'borrowDate',
      render: (r) => (
        <span className="text-xs text-slate-600 font-medium">
          {r.borrowDate || r.borrow_date}
        </span>
      )
    },
    {
      header: 'Due Date',
      accessor: 'dueDate',
      render: (r) => {
        const isOverdue = r.status === 'Overdue' || (r.status === 'Borrowed' && new Date(r.dueDate) < new Date());
        return (
          <div className="flex items-center gap-1.5">
            {isOverdue && <AlertCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />}
            <span className={`text-xs font-bold ${isOverdue ? 'text-rose-600' : 'text-slate-800'}`}>
              {r.dueDate || r.due_date}
            </span>
          </div>
        );
      }
    },
    {
      header: 'Fine Accrued',
      accessor: 'fineAmount',
      render: (r) => {
        const amt = Number(r.fineAmount ?? r.fine_amount ?? 0);
        return amt > 0 ? (
          <span className="font-mono font-bold text-xs text-rose-600 bg-rose-50 px-2 py-0.5 rounded border border-rose-100">
            ${amt.toFixed(2)}
          </span>
        ) : (
          <span className="text-xs text-slate-400">$0.00</span>
        );
      }
    },
    {
      header: 'Status',
      accessor: 'status',
      render: (r) => {
        const isOverdue = r.status === 'Overdue' || (r.status === 'Borrowed' && new Date(r.dueDate) < new Date());
        const displayStatus = r.status === 'Returned' ? 'Returned' : isOverdue ? 'Overdue' : 'Borrowed';
        return <Badge status={displayStatus} />;
      }
    },
    {
      header: 'Circulation Actions',
      accessor: 'id',
      render: (r) => {
        const isReturned = r.status === 'Returned';
        const hasFine = Number(r.fineAmount ?? r.fine_amount ?? 0) > 0;
        return (
          <div className="flex items-center gap-1.5">
            {!isReturned && (
              <>
                <button
                  onClick={() => returnBook(r.id)}
                  title="Check In / Return Book to Rack"
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Check In</span>
                </button>
                <button
                  onClick={() => handleOpenRenewModal(r)}
                  title="Extend Loan Duration"
                  className="inline-flex items-center gap-1 px-2 py-1 text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Renew</span>
                </button>
              </>
            )}
            {hasFine && (
              <button
                onClick={() => handleOpenFineModal(r)}
                title="Collect or Waive Fine"
                className="inline-flex items-center gap-1 px-2 py-1 text-xs font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 rounded-lg transition-colors"
              >
                <DollarSign className="w-3 h-3" />
                <span>Fine</span>
              </button>
            )}
            <button
              onClick={() => {
                setItemToDelete({ type: 'loan', id: r.id, name: `Loan record #${r.id}` });
                setDeleteModalOpen(true);
              }}
              title="Delete Loan Record"
              className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      }
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Library Management</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Book cataloging, rack locations, checkouts & returns circulation desk, and overdue fines reconciliation
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={activeTab === 'borrows' ? exportLoansCSV : exportCatalogCSV}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors shadow-xs"
          >
            <Download className="w-4 h-4 text-slate-500" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={() => handleOpenBorrowModal()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs shadow-indigo-500/20 transition-colors"
          >
            <ArrowRightLeft className="w-4 h-4" />
            <span>Check Out Book</span>
          </button>
          <button
            onClick={handleOpenAddBook}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs shadow-blue-500/20 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Book</span>
          </button>
        </div>
      </div>

      {/* 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Catalog Volumes</span>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-black text-slate-900 mt-2">{totalVolumes.toLocaleString()}</p>
          <p className="text-xs text-slate-400 mt-1">{totalTitles} distinct catalog titles</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Active Circulation Loans</span>
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
              <ArrowRightLeft className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-black text-indigo-600 mt-2">{activeLoans.length}</p>
          <p className="text-xs text-slate-400 mt-1">Currently checked out to students</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Overdue Books & Fines</span>
            <div className="p-2 bg-rose-50 text-rose-600 rounded-xl">
              <AlertCircle className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-black text-rose-600 mt-2">{overdueLoans.length}</p>
          <p className="text-xs text-slate-400 mt-1">${totalFines.toFixed(2)} accrued penalties</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Stock Available Ratio</span>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-black text-emerald-600 mt-2">{availabilityRate}%</p>
          <p className="text-xs text-slate-400 mt-1">{availableVolumes} copies ready on shelves</p>
        </div>
      </div>

      {/* Tabs */}
      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {/* Tab 1: Book Catalog */}
      {activeTab === 'catalog' && (
        <div className="space-y-4">
          {/* Filters Bar */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-col md:flex-row gap-3 items-center justify-between">
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={catalogSearch}
                onChange={(e) => setCatalogSearch(e.target.value)}
                placeholder="Search title, ISBN, author, rack..."
                className="w-full pl-9 pr-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <Filter className="w-3.5 h-3.5 text-slate-400" />
                <span className="font-medium">Category:</span>
              </div>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 font-medium text-slate-700"
              >
                <option value="ALL">All Categories</option>
                <option value="Computer Science">Computer Science & AI</option>
                <option value="Software Engineering">Software Engineering</option>
                <option value="Business & Finance">Business & Finance</option>
                <option value="Biomedical Sciences">Biomedical Sciences</option>
              </select>

              <div className="flex items-center gap-1.5 text-xs text-slate-500 ml-2">
                <span className="font-medium">Stock:</span>
              </div>
              <select
                value={stockFilter}
                onChange={(e) => setStockFilter(e.target.value)}
                className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 font-medium text-slate-700"
              >
                <option value="ALL">All Stock Levels</option>
                <option value="Available">Available (&gt;2 copies)</option>
                <option value="Low Stock">Low Stock (1-2 copies)</option>
                <option value="Out of Stock">Out of Stock (0 copies)</option>
              </select>
            </div>
          </div>

          <DataTable
            columns={bookColumns}
            data={filteredBooks}
            searchPlaceholder="Search catalog books..."
          />
        </div>
      )}

      {/* Tab 2: Circulation & Checkouts */}
      {activeTab === 'borrows' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-col md:flex-row gap-3 items-center justify-between">
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={borrowSearch}
                onChange={(e) => setBorrowSearch(e.target.value)}
                placeholder="Search by loan ID, book title, borrower..."
                className="w-full pl-9 pr-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all"
              />
            </div>

            <div className="flex items-center gap-2.5">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <Filter className="w-3.5 h-3.5 text-slate-400" />
                <span className="font-medium">Status:</span>
              </div>
              <select
                value={borrowStatusFilter}
                onChange={(e) => setBorrowStatusFilter(e.target.value)}
                className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 font-medium text-slate-700"
              >
                <option value="ALL">All Loans ({borrows.length})</option>
                <option value="Borrowed">Active Borrowed ({borrows.filter(b => b.status === 'Borrowed').length})</option>
                <option value="Overdue">Overdue Penalties ({overdueLoans.length})</option>
                <option value="Returned">Returned Archives ({borrows.filter(b => b.status === 'Returned').length})</option>
              </select>
            </div>
          </div>

          <DataTable
            columns={borrowColumns}
            data={filteredBorrows}
            searchPlaceholder="Search active checkouts..."
          />
        </div>
      )}

      {/* Tab 3: Overdue Fines Desk */}
      {activeTab === 'fines' && (
        <div className="space-y-6">
          <div className="bg-amber-500/10 border border-amber-200/80 rounded-2xl p-5">
            <div className="flex items-start gap-3.5">
              <div className="p-2 bg-amber-100 text-amber-800 rounded-xl shrink-0 mt-0.5">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-amber-900">University Library Policy: Overdue Fine Structure</h4>
                <p className="text-xs text-amber-800 mt-1 leading-relaxed">
                  Borrowers are charged <strong className="font-bold text-slate-900">$1.00 per calendar day</strong> overdue following the due date. Unresolved library fines freeze official transcript requests and bursar graduation clearance.
                </p>
                <div className="flex items-center gap-6 mt-3 text-xs font-semibold text-amber-900">
                  <span>Total Delinquent Accounts: <strong className="font-black text-rose-700">{overdueLoans.length}</strong></span>
                  <span>Uncollected Fines: <strong className="font-black text-rose-700">${totalFines.toFixed(2)}</strong></span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
            <h3 className="text-base font-bold text-slate-900">Outstanding Delinquent Accounts & Fine Collection</h3>
            {overdueLoans.length === 0 ? (
              <div className="text-center py-12">
                <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
                <h4 className="text-sm font-bold text-slate-800">All Library Accounts Clear</h4>
                <p className="text-xs text-slate-400 mt-1">There are no overdue book circulation loans or uncollected fines.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {overdueLoans.map((b) => (
                  <div key={b.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm">{b.studentName || b.student_name || b.borrowerName}</span>
                        <span className="font-mono text-xs px-2 py-0.5 bg-slate-100 text-slate-600 rounded">
                          {b.studentCode || b.studentId || b.borrowerId}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1">
                        Book: <strong className="text-slate-800 font-semibold">"{b.bookTitle || b.book_title}"</strong> • Loan ID: <span className="font-mono text-blue-600">{b.id}</span>
                      </p>
                      <p className="text-xs text-rose-600 font-medium mt-0.5 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Due Date: {b.dueDate || b.due_date} (Overdue)</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono font-black text-rose-600 text-base bg-rose-50 px-3 py-1.5 rounded-xl border border-rose-100">
                        ${Number(b.fineAmount ?? b.fine_amount ?? 5).toFixed(2)} Fine
                      </span>
                      <button
                        onClick={() => handleOpenFineModal(b)}
                        className="px-3.5 py-2 text-xs font-bold bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 shadow-xs transition-colors"
                      >
                        Settle & Check In
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 4: Classification Rack Map */}
      {activeTab === 'categories' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
                    <BookMarked className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Wing A: Computer Science & AI</h3>
                    <p className="font-mono text-xs font-semibold text-blue-600">Racks A-1 to A-5</p>
                  </div>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 bg-slate-100 text-slate-700 rounded-lg">Level 3</span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Algorithms, Data Structures, Machine Learning, Deep Learning, Distributed Systems, Compilers, Clean Code Architecture.
              </p>
              <div className="mt-4 pt-3 border-t border-slate-100 flex justify-between items-center text-xs">
                <span className="font-medium text-slate-400">Total Volumes:</span>
                <span className="font-bold text-slate-900">4,200 Titles in Stock</span>
              </div>
            </div>

            <div className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                    <BookMarked className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Wing B: Software Engineering</h3>
                    <p className="font-mono text-xs font-semibold text-indigo-600">Racks A-6 to A-8</p>
                  </div>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 bg-slate-100 text-slate-700 rounded-lg">Level 3</span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Design Patterns, Microservices, DevOps, Continuous Integration, Test Automation, Agile Methodologies, Refactoring.
              </p>
              <div className="mt-4 pt-3 border-t border-slate-100 flex justify-between items-center text-xs">
                <span className="font-medium text-slate-400">Total Volumes:</span>
                <span className="font-bold text-slate-900">2,850 Titles in Stock</span>
              </div>
            </div>

            <div className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
                    <BookMarked className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Wing C: Business & Finance</h3>
                    <p className="font-mono text-xs font-semibold text-emerald-600">Racks B-1 to B-4</p>
                  </div>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 bg-slate-100 text-slate-700 rounded-lg">Level 2</span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Corporate Finance, Capital Markets, Econometrics, Quantitative Investing, Venture Capital, Marketing Strategy, Accounting.
              </p>
              <div className="mt-4 pt-3 border-t border-slate-100 flex justify-between items-center text-xs">
                <span className="font-medium text-slate-400">Total Volumes:</span>
                <span className="font-bold text-slate-900">3,100 Titles in Stock</span>
              </div>
            </div>

            <div className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-rose-50 text-rose-600 rounded-xl">
                    <BookMarked className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Wing D: Biomedical & Health</h3>
                    <p className="font-mono text-xs font-semibold text-rose-600">Racks C-1 to C-6</p>
                  </div>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 bg-slate-100 text-slate-700 rounded-lg">Level 2</span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Cellular Biology, Human Anatomy & Physiology, Pharmacology, Bioethics, Clinical Pathology, Epidemiology, Genetics.
              </p>
              <div className="mt-4 pt-3 border-t border-slate-100 flex justify-between items-center text-xs">
                <span className="font-medium text-slate-400">Total Volumes:</span>
                <span className="font-bold text-slate-900">3,600 Titles in Stock</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Check Out Book Modal */}
      <Modal
        isOpen={borrowModalOpen}
        onClose={() => setBorrowModalOpen(false)}
        title="Issue Circulation Loan"
        subtitle="Check out book copy to student borrower with automated due-date scheduling"
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setBorrowModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              onClick={handleBorrowSubmit}
              className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs"
            >
              Complete Checkout
            </button>
          </>
        }
      >
        <form onSubmit={handleBorrowSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Select Book Title
            </label>
            <select
              value={borrowData.bookId}
              onChange={(e) => setBorrowData({ ...borrowData, bookId: e.target.value })}
              required
              className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-medium text-slate-800"
            >
              {books.map(b => {
                const avail = Number(b.availableCopies ?? b.available_copies ?? 0);
                return (
                  <option key={b.id} value={b.id} disabled={avail <= 0}>
                    {b.title} ({avail} available in {b.rackLocation || b.shelfLocation || 'Rack'}) {avail <= 0 ? '- OUT OF STOCK' : ''}
                  </option>
                );
              })}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Borrower Student
            </label>
            <select
              value={borrowData.studentId}
              onChange={(e) => setBorrowData({ ...borrowData, studentId: e.target.value })}
              required
              className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-medium text-slate-800"
            >
              {students.map(s => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.studentId || s.id}) - {s.program || 'Undergraduate'}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Loan Duration (Days)
              </label>
              <select
                value={borrowData.days}
                onChange={(e) => setBorrowData({ ...borrowData, days: Number(e.target.value) })}
                className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 font-medium text-slate-800"
              >
                <option value={7}>7 Days (Reserve Loan)</option>
                <option value={14}>14 Days (Standard Loan)</option>
                <option value={21}>21 Days (Extended Term)</option>
                <option value={30}>30 Days (Faculty / Research)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Calculated Due Date
              </label>
              <input
                type="text"
                disabled
                value={new Date(Date.now() + (Number(borrowData.days) || 14) * 24 * 60 * 60 * 1000).toLocaleDateString()}
                className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-600 font-bold"
              />
            </div>
          </div>
        </form>
      </Modal>

      {/* Add New Book Modal */}
      <Modal
        isOpen={addBookModalOpen}
        onClose={() => setAddBookModalOpen(false)}
        title="Catalog New Book Title"
        subtitle="Add a new textbook or academic publication into university library catalog"
        size="lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setAddBookModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              onClick={handleCreateBookSubmit}
              className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs"
            >
              Save Book Title
            </button>
          </>
        }
      >
        <form onSubmit={handleCreateBookSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Book Title *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Distributed Systems: Concepts and Design"
                value={bookFormData.title}
                onChange={(e) => setBookFormData({ ...bookFormData, title: e.target.value })}
                className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Primary Author *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. George Coulouris, Jean Dollimore"
                value={bookFormData.author}
                onChange={(e) => setBookFormData({ ...bookFormData, author: e.target.value })}
                className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                ISBN Code *
              </label>
              <input
                type="text"
                required
                value={bookFormData.isbn}
                onChange={(e) => setBookFormData({ ...bookFormData, isbn: e.target.value })}
                className="w-full px-3.5 py-2 text-xs font-mono bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Category
              </label>
              <select
                value={bookFormData.category}
                onChange={(e) => setBookFormData({ ...bookFormData, category: e.target.value })}
                className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="Computer Science">Computer Science</option>
                <option value="Software Engineering">Software Engineering</option>
                <option value="Business & Finance">Business & Finance</option>
                <option value="Biomedical Sciences">Biomedical Sciences</option>
                <option value="General Science">General Science</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Edition
              </label>
              <input
                type="text"
                value={bookFormData.edition}
                onChange={(e) => setBookFormData({ ...bookFormData, edition: e.target.value })}
                className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Publisher
              </label>
              <input
                type="text"
                value={bookFormData.publisher}
                onChange={(e) => setBookFormData({ ...bookFormData, publisher: e.target.value })}
                className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Total Volumes
              </label>
              <input
                type="number"
                min="1"
                required
                value={bookFormData.totalCopies}
                onChange={(e) => setBookFormData({ ...bookFormData, totalCopies: Number(e.target.value) })}
                className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Rack Location
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Rack CS-04"
                value={bookFormData.rackLocation}
                onChange={(e) => setBookFormData({ ...bookFormData, rackLocation: e.target.value })}
                className="w-full px-3.5 py-2 text-xs font-mono bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
          </div>
        </form>
      </Modal>

      {/* Edit Book Modal */}
      <Modal
        isOpen={editBookModalOpen}
        onClose={() => setEditBookModalOpen(false)}
        title="Edit Catalog Record"
        subtitle={`Modify metadata or stock volume for "${selectedBook?.title || ''}"`}
        size="lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setEditBookModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              onClick={handleUpdateBookSubmit}
              className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs"
            >
              Update Record
            </button>
          </>
        }
      >
        <form onSubmit={handleUpdateBookSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Book Title
              </label>
              <input
                type="text"
                required
                value={bookFormData.title}
                onChange={(e) => setBookFormData({ ...bookFormData, title: e.target.value })}
                className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Author
              </label>
              <input
                type="text"
                required
                value={bookFormData.author}
                onChange={(e) => setBookFormData({ ...bookFormData, author: e.target.value })}
                className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                ISBN Code
              </label>
              <input
                type="text"
                required
                value={bookFormData.isbn}
                onChange={(e) => setBookFormData({ ...bookFormData, isbn: e.target.value })}
                className="w-full px-3.5 py-2 text-xs font-mono bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Category
              </label>
              <select
                value={bookFormData.category}
                onChange={(e) => setBookFormData({ ...bookFormData, category: e.target.value })}
                className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="Computer Science">Computer Science</option>
                <option value="Software Engineering">Software Engineering</option>
                <option value="Business & Finance">Business & Finance</option>
                <option value="Biomedical Sciences">Biomedical Sciences</option>
                <option value="General Science">General Science</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Edition
              </label>
              <input
                type="text"
                value={bookFormData.edition}
                onChange={(e) => setBookFormData({ ...bookFormData, edition: e.target.value })}
                className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Publisher
              </label>
              <input
                type="text"
                value={bookFormData.publisher}
                onChange={(e) => setBookFormData({ ...bookFormData, publisher: e.target.value })}
                className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Total Volumes
              </label>
              <input
                type="number"
                min="1"
                required
                value={bookFormData.totalCopies}
                onChange={(e) => setBookFormData({ ...bookFormData, totalCopies: Number(e.target.value) })}
                className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Rack Location
              </label>
              <input
                type="text"
                required
                value={bookFormData.rackLocation}
                onChange={(e) => setBookFormData({ ...bookFormData, rackLocation: e.target.value })}
                className="w-full px-3.5 py-2 text-xs font-mono bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
          </div>
        </form>
      </Modal>

      {/* Renew Loan Modal */}
      <Modal
        isOpen={renewModalOpen}
        onClose={() => setRenewModalOpen(false)}
        title="Extend Circulation Loan"
        subtitle={`Extend loan due date for "${selectedLoan?.bookTitle || selectedLoan?.book_title || ''}"`}
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setRenewModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              onClick={handleRenewSubmit}
              className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs"
            >
              Confirm Renewal
            </button>
          </>
        }
      >
        <form onSubmit={handleRenewSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Select Additional Duration
            </label>
            <select
              value={renewDays}
              onChange={(e) => setRenewDays(Number(e.target.value))}
              className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 font-medium text-slate-800"
            >
              <option value={7}>+7 Days (Short Extension)</option>
              <option value={14}>+14 Days (Standard Extension)</option>
              <option value={21}>+21 Days (Semester Extension)</option>
              <option value={30}>+30 Days (Full Month Extension)</option>
            </select>
          </div>
          <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-xl text-xs text-indigo-900">
            <span className="font-semibold block mb-0.5">Current Due Date:</span>
            <span className="font-mono">{selectedLoan?.dueDate || selectedLoan?.due_date}</span>
          </div>
        </form>
      </Modal>

      {/* Fine Settlement Modal */}
      <Modal
        isOpen={fineModalOpen}
        onClose={() => setFineModalOpen(false)}
        title="Overdue Fine Collection Desk"
        subtitle={`Collect penalty or issue waiver for loan #${selectedLoan?.id || ''}`}
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setFineModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              onClick={handleFineSubmit}
              className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs"
            >
              {fineAction.waive ? 'Waive Penalty & Return' : 'Collect Fine & Check In'}
            </button>
          </>
        }
      >
        <form onSubmit={handleFineSubmit} className="space-y-4">
          <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs">
            <span className="font-semibold text-slate-700">Accrued Fine Amount:</span>
            <span className="font-mono font-black text-rose-600 text-sm">
              ${Number(selectedLoan?.fineAmount ?? selectedLoan?.fine_amount ?? 0).toFixed(2)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="waiveCheck"
              checked={fineAction.waive}
              onChange={(e) => setFineAction({ ...fineAction, waive: e.target.checked })}
              className="w-4 h-4 text-emerald-600 rounded border-slate-300 focus:ring-emerald-500"
            />
            <label htmlFor="waiveCheck" className="text-xs font-bold text-slate-800">
              Waive Overdue Penalty (Authorized Dean / Librarian Discretion)
            </label>
          </div>

          {!fineAction.waive && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Amount Collected ($)
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                value={fineAction.amount}
                onChange={(e) => setFineAction({ ...fineAction, amount: Number(e.target.value) })}
                className="w-full px-3.5 py-2 text-xs font-mono font-bold bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Bursar Counter Notes
            </label>
            <input
              type="text"
              value={fineAction.notes}
              onChange={(e) => setFineAction({ ...fineAction, notes: e.target.value })}
              className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-500/20"
            />
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Confirm Deletion"
        subtitle="This permanent action removes the record from library system database"
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setDeleteModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              onClick={confirmDelete}
              className="px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-xs"
            >
              Delete Record
            </button>
          </>
        }
      >
        <div className="py-2">
          <p className="text-xs text-slate-600 leading-relaxed">
            Are you sure you want to permanently delete <strong className="font-bold text-slate-900">{itemToDelete?.name}</strong>?
          </p>
          {itemToDelete?.type === 'book' && (
            <p className="text-[11px] text-amber-600 mt-2 font-medium">
              Note: Books with active circulation checkouts cannot be deleted until all copies are returned.
            </p>
          )}
        </div>
      </Modal>
    </div>
  );
};

export default LibraryManagement;

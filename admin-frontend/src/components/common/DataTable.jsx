import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Search, ChevronLeft, ChevronRight, Download, Filter } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export const DataTable = ({
  columns,
  data = [],
  searchPlaceholder = 'Search records...',
  filterOptions = [],
  filterKey = null,
  actions = null,
  emptyMessage = 'No records found matching your criteria',
  pageSize = 8,
  onRowClick = null,
  showToolbar = true,
  hideSearch = false,
  hideExport = false,
  selectable = false,
  selectedRowKeys = [],
  onSelectionChange = null,
  rowKey = 'id'
}) => {
  const { t, isKhmer } = useLanguage();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const headerCheckboxRef = useRef(null);

  // Filter & search
  const filteredData = useMemo(() => {
    return data.filter((item) => {
      // Filter by category
      if (filterKey && selectedFilter !== 'ALL') {
        const itemVal = item[filterKey];
        if (itemVal !== selectedFilter) return false;
      }

      // Search term across all string/number fields
      if (!searchTerm) return true;
      const term = searchTerm.toLowerCase();
      return Object.values(item).some((val) => {
        if (val === null || val === undefined) return false;
        if (typeof val === 'object') return false;
        return String(val).toLowerCase().includes(term);
      });
    });
  }, [data, searchTerm, selectedFilter, filterKey]);

  // Pagination calculations
  const totalPages = Math.ceil(filteredData.length / pageSize) || 1;
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredData.slice(start, start + pageSize);
  }, [filteredData, currentPage, pageSize]);

  // Keys on current page for selectable rows
  const pageKeys = useMemo(() => {
    return paginatedData.map(r => (r[rowKey] !== undefined ? r[rowKey] : r.id));
  }, [paginatedData, rowKey]);

  const isAllPageSelected = useMemo(() => {
    return pageKeys.length > 0 && pageKeys.every(k => selectedRowKeys.includes(k));
  }, [pageKeys, selectedRowKeys]);

  const isSomePageSelected = useMemo(() => {
    return pageKeys.some(k => selectedRowKeys.includes(k)) && !isAllPageSelected;
  }, [pageKeys, selectedRowKeys, isAllPageSelected]);

  useEffect(() => {
    if (headerCheckboxRef.current) {
      headerCheckboxRef.current.indeterminate = isSomePageSelected;
    }
  }, [isSomePageSelected]);

  const handleToggleAll = () => {
    if (!onSelectionChange) return;
    if (isAllPageSelected) {
      // Unselect all keys on current page
      const next = selectedRowKeys.filter(k => !pageKeys.includes(k));
      const nextRows = data.filter(d => next.includes(d[rowKey] !== undefined ? d[rowKey] : d.id));
      onSelectionChange(next, nextRows);
    } else {
      // Select all keys on current page
      const next = Array.from(new Set([...selectedRowKeys, ...pageKeys]));
      const nextRows = data.filter(d => next.includes(d[rowKey] !== undefined ? d[rowKey] : d.id));
      onSelectionChange(next, nextRows);
    }
  };

  const handleToggleRow = (keyVal, row) => {
    if (!onSelectionChange) return;
    const isSelected = selectedRowKeys.includes(keyVal);
    const next = isSelected
      ? selectedRowKeys.filter(k => k !== keyVal)
      : [...selectedRowKeys, keyVal];
    const nextRows = data.filter(d => next.includes(d[rowKey] !== undefined ? d[rowKey] : d.id));
    onSelectionChange(next, nextRows);
  };

  // Export to CSV helper
  const handleExportCSV = () => {
    if (!data.length) return;
    const headers = columns.map(c => typeof c.header === 'string' ? t(c.header) : (c.header || c.accessor)).join(',');
    const rows = filteredData.map(row => {
      return columns.map(c => {
        const val = row[c.accessor];
        return typeof val === 'string' ? `"${val.replace(/"/g, '""')}"` : val ?? '';
      }).join(',');
    });
    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `university_export_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
      {/* Table Toolbar */}
      {showToolbar && (
        <div className="p-4 sm:p-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/40">
          <div className="flex items-center gap-2.5 flex-1 max-w-md">
            {!hideSearch && (
              <div className="relative w-full">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder={t(searchPlaceholder)}
                  className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-colors"
                />
              </div>
            )}

            {filterOptions.length > 0 && (
              <div className="relative">
                <select
                  value={selectedFilter}
                  onChange={(e) => {
                    setSelectedFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="appearance-none pl-8 pr-8 py-2 text-xs sm:text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 text-slate-700 font-medium cursor-pointer"
                >
                  <option value="ALL">{t('All Categories')}</option>
                  {filterOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label ? t(opt.label) : opt.value}
                    </option>
                  ))}
                </select>
                <Filter className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            )}
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2 self-end sm:self-auto">
            {!hideExport && (
              <button
                onClick={handleExportCSV}
                title={t('Export CSV')}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-600 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl shadow-2xs transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-slate-500" />
                <span>{t('Export CSV')}</span>
              </button>
            )}
            {actions}
          </div>
        </div>
      )}

      {/* Table Content */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/70 text-slate-500 text-[11px] font-bold uppercase tracking-wider">
              {selectable && (
                <th className="w-12 px-4 py-3.5 text-center">
                  <input
                    type="checkbox"
                    ref={headerCheckboxRef}
                    checked={isAllPageSelected}
                    onChange={handleToggleAll}
                    aria-label="Select all on this page"
                    className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                  />
                </th>
              )}
              {columns.map((col, idx) => (
                <th key={idx} className={`px-5 py-3.5 ${col.className || ''}`}>
                  {typeof col.header === 'string' ? t(col.header) : col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs sm:text-sm text-slate-700">
            {paginatedData.length > 0 ? (
              paginatedData.map((row, rowIdx) => {
                const keyVal = row[rowKey] !== undefined ? row[rowKey] : (row.id || rowIdx);
                const isSelected = selectedRowKeys.includes(keyVal);
                return (
                  <tr
                    key={keyVal}
                    onClick={() => onRowClick && onRowClick(row)}
                    className={`transition-colors ${
                      isSelected
                        ? 'bg-blue-50/70 border-l-4 border-blue-600 font-medium'
                        : 'hover:bg-blue-50/40'
                    } ${onRowClick ? 'cursor-pointer' : ''}`}
                  >
                    {selectable && (
                      <td
                        className="w-12 px-4 py-3.5 text-center"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={(e) => {
                            e.stopPropagation();
                            handleToggleRow(keyVal, row);
                          }}
                          aria-label={`Select row ${keyVal}`}
                          className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                        />
                      </td>
                    )}
                    {columns.map((col, colIdx) => (
                      <td key={colIdx} className={`px-5 py-3.5 ${col.className || ''}`}>
                        {col.render ? col.render(row) : row[col.accessor]}
                      </td>
                    ))}
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={columns.length + (selectable ? 1 : 0)} className="px-6 py-12 text-center text-slate-400">
                  <div className="flex flex-col items-center justify-center">
                    <Search className="w-8 h-8 text-slate-300 mb-2 stroke-[1.5]" />
                    <p className="font-medium text-slate-600">{t(emptyMessage)}</p>
                    <p className="text-xs text-slate-400 mt-1">
                      {isKhmer ? 'សាកល្បងជម្រះតម្រង ឬបន្ថែមទិន្នន័យថ្មី' : 'Try clearing your filters or adding a new record'}
                    </p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Table Pagination / Footer */}
      <div className="p-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 bg-slate-50/30">
        <div>
          {isKhmer ? (
            <>
              បង្ហាញពី <span className="font-semibold text-slate-800">{filteredData.length > 0 ? (currentPage - 1) * pageSize + 1 : 0}</span> ដល់{' '}
              <span className="font-semibold text-slate-800">
                {Math.min(currentPage * pageSize, filteredData.length)}
              </span>{' '}
              នៃ <span className="font-semibold text-slate-800">{filteredData.length}</span> កំណត់ត្រា
            </>
          ) : (
            <>
              Showing <span className="font-semibold text-slate-800">{filteredData.length > 0 ? (currentPage - 1) * pageSize + 1 : 0}</span> to{' '}
              <span className="font-semibold text-slate-800">
                {Math.min(currentPage * pageSize, filteredData.length)}
              </span>{' '}
              of <span className="font-semibold text-slate-800">{filteredData.length}</span> entries
            </>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
            title={t('Previous')}
            className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="px-3 py-1 font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg shadow-2xs">
            {currentPage} / {totalPages}
          </span>
          <button
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            disabled={currentPage >= totalPages}
            title={t('Next')}
            className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default DataTable;

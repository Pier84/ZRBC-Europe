import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import {
  Database,
  Search,
  Plus,
  Trash2,
  Edit,
  RefreshCw,
  Download,
  Upload,
  Terminal,
  CheckCircle2,
  AlertTriangle,
  Play,
  RotateCcw,
  Table as TableIcon,
  ShieldCheck,
  Save,
  X,
} from 'lucide-react';

interface TableMeta {
  name: string;
  rowCount: number;
  sampleColumns: string[];
}

export const DatabaseAdminStudio: React.FC = () => {
  const [tables, setTables] = useState<TableMeta[]>([]);
  const [selectedTable, setSelectedTable] = useState<string>('students');
  const [tableData, setTableData] = useState<any[]>([]);
  const [totalRows, setTotalRows] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // SQL Console state
  const [sqlQuery, setSqlQuery] = useState<string>('SELECT * FROM students WHERE attendancePercentage >= 75 ORDER BY attendancePercentage DESC LIMIT 10;');
  const [sqlResult, setSqlResult] = useState<{
    ok: boolean;
    rows?: any[];
    rowCount?: number;
    affectedRows?: number;
    error?: string;
    executionTimeMs?: number;
  } | null>(null);
  const [isExecutingSql, setIsExecutingSql] = useState<boolean>(false);

  // Edit / Insert Modal state
  const [editModalOpen, setEditModalOpen] = useState<boolean>(false);
  const [isCreatingNew, setIsCreatingNew] = useState<boolean>(false);
  const [currentRecord, setCurrentRecord] = useState<any>({});
  const [editingId, setEditingId] = useState<string | null>(null);

  // Quick SQL templates
  const sqlPresets = [
    { label: 'Students Attendance < 75%', sql: "SELECT id, firstName, lastName, countryId, attendancePercentage FROM students WHERE attendancePercentage < 75;" },
    { label: 'Unpaid / Partial Fees', sql: "SELECT id, firstName, lastName, feeAmount, amountPaid, paymentStatus FROM students WHERE paymentStatus != 'paid';" },
    { label: 'Countries by Enrolled Students', sql: "SELECT id, name, studentsCount, confirmedCount, paymentRate FROM countries ORDER BY studentsCount DESC;" },
    { label: 'Critical Governance Issues', sql: "SELECT id, title, countryId, severity, status FROM governance_issues WHERE status != 'Resolved';" },
    { label: 'Show Tables', sql: "SHOW TABLES;" },
    { label: 'Describe Students Schema', sql: "DESCRIBE students;" },
  ];

  // Load table list
  const loadTables = async () => {
    try {
      const res = await api.db.getTables();
      if (res.ok) {
        setTables(res.tables);
      }
    } catch (err: any) {
      console.error('Failed to load tables:', err);
    }
  };

  // Load rows for selected table
  const loadTableRows = async (table: string, search: string = '') => {
    setIsLoading(true);
    try {
      const res = await api.db.getTableRows(table, { search, limit: 100 });
      if (res.ok) {
        setTableData(res.rows);
        setTotalRows(res.total);
      }
    } catch (err: any) {
      console.error('Failed to load table rows:', err);
      showToast('error', `Failed to load ${table}: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTables();
  }, []);

  useEffect(() => {
    if (selectedTable) {
      loadTableRows(selectedTable, searchQuery);
    }
  }, [selectedTable]);

  const showToast = (type: 'success' | 'error', text: string) => {
    setStatusMessage({ type, text });
    setTimeout(() => setStatusMessage(null), 4000);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    loadTableRows(selectedTable, searchQuery);
  };

  const handleExecuteSql = async () => {
    if (!sqlQuery.trim()) return;
    setIsExecutingSql(true);
    setSqlResult(null);
    try {
      const res = await api.db.executeSql(sqlQuery);
      setSqlResult(res);
      if (res.ok) {
        showToast('success', `Query executed in ${res.executionTimeMs}ms`);
        // Refresh tables if it was an update or delete
        if (sqlQuery.toUpperCase().includes('UPDATE') || sqlQuery.toUpperCase().includes('DELETE') || sqlQuery.toUpperCase().includes('INSERT')) {
          loadTables();
          loadTableRows(selectedTable, searchQuery);
        }
      } else {
        showToast('error', res.error || 'SQL execution failed');
      }
    } catch (err: any) {
      setSqlResult({ ok: false, error: err.message, executionTimeMs: 0 });
      showToast('error', err.message);
    } finally {
      setIsExecutingSql(false);
    }
  };

  const handleDeleteRecord = async (id: string) => {
    if (!confirm(`Are you sure you want to directly delete record '${id}' from '${selectedTable}' in database?`)) {
      return;
    }
    try {
      await api.db.deleteRecord(selectedTable, id);
      showToast('success', `Record '${id}' deleted from database`);
      loadTableRows(selectedTable, searchQuery);
      loadTables();
    } catch (err: any) {
      showToast('error', `Delete failed: ${err.message}`);
    }
  };

  const openEditModal = (record: any) => {
    setIsCreatingNew(false);
    setEditingId(record.id);
    setCurrentRecord({ ...record });
    setEditModalOpen(true);
  };

  const openCreateModal = () => {
    setIsCreatingNew(true);
    setEditingId(null);
    // Find sample keys from existing rows or default
    const sample = tableData[0] || {};
    const newTemplate: any = {};
    Object.keys(sample).forEach((k) => {
      newTemplate[k] = '';
    });
    delete newTemplate.id;
    setCurrentRecord(newTemplate);
    setEditModalOpen(true);
  };

  const handleSaveRecord = async () => {
    try {
      if (isCreatingNew) {
        await api.db.insertRecord(selectedTable, currentRecord);
        showToast('success', `New record created directly in '${selectedTable}'`);
      } else if (editingId) {
        await api.db.updateRecord(selectedTable, editingId, currentRecord);
        showToast('success', `Record '${editingId}' directly updated in database`);
      }
      setEditModalOpen(false);
      loadTableRows(selectedTable, searchQuery);
      loadTables();
    } catch (err: any) {
      showToast('error', `Save failed: ${err.message}`);
    }
  };

  const handleResetDatabase = async () => {
    if (!confirm('WARNING: Reset database to initial European institutional seed? All direct modifications will be restored to defaults.')) {
      return;
    }
    try {
      await api.db.reset();
      showToast('success', 'Database reset to initial institutional seed');
      loadTables();
      loadTableRows(selectedTable);
    } catch (err: any) {
      showToast('error', `Reset failed: ${err.message}`);
    }
  };

  const handleExportDatabase = async () => {
    try {
      const dump = await api.db.export();
      const blob = new Blob([dump], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `zrbc_europe_db_backup_${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('success', 'Database backup downloaded successfully');
    } catch (err: any) {
      showToast('error', `Export failed: ${err.message}`);
    }
  };

  // Extract columns to display in table
  const columns = tableData.length > 0 ? Object.keys(tableData[0]) : [];

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-5 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
              <Database className="h-4 w-4" />
              <span>Institutional Database Administrator Studio</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800 text-[10px] font-mono">
                Direct Read/Write Access Active
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-100 mt-1">
              European Central Database Management
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
              Directly query, inspect, modify, insert, and delete records across all 13 core institutional tables in the persistent database.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                loadTables();
                loadTableRows(selectedTable, searchQuery);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition-colors"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </button>

            <button
              onClick={handleExportDatabase}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition-colors"
            >
              <Download className="h-3.5 w-3.5" />
              Export JSON
            </button>

            <button
              onClick={handleResetDatabase}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-900/60 bg-rose-950/40 text-xs font-semibold text-rose-300 hover:bg-rose-900/50 transition-colors"
              title="Reset all tables to European institutional defaults"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset DB
            </button>
          </div>
        </div>

        {/* Status Toast */}
        {statusMessage && (
          <div
            className={`mt-4 p-3 rounded-lg border flex items-center gap-2 text-xs font-semibold animate-in fade-in duration-200 ${
              statusMessage.type === 'success'
                ? 'bg-emerald-950/70 border-emerald-800 text-emerald-200'
                : 'bg-rose-950/70 border-rose-800 text-rose-200'
            }`}
          >
            {statusMessage.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            ) : (
              <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
            )}
            <span>{statusMessage.text}</span>
          </div>
        )}
      </div>

      {/* SQL Query Console Section */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 shadow-lg space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-amber-400" />
            <h3 className="text-sm font-bold text-slate-100">Direct SQL Query Console</h3>
            <span className="text-[11px] text-slate-400 font-mono">
              (Supports SELECT, UPDATE, DELETE, SHOW TABLES, DESCRIBE)
            </span>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[10px] text-slate-400 font-medium">Quick Queries:</span>
            {sqlPresets.map((preset, idx) => (
              <button
                key={idx}
                onClick={() => setSqlQuery(preset.sql)}
                className="text-[10px] px-2 py-0.5 rounded border border-slate-700 bg-slate-800/80 text-amber-300 hover:bg-slate-700 transition-colors"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <textarea
            value={sqlQuery}
            onChange={(e) => setSqlQuery(e.target.value)}
            rows={3}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 font-mono text-xs text-amber-300 focus:border-amber-500 focus:outline-none"
            placeholder="Type your SQL query here e.g. SELECT * FROM students WHERE countryId = 'FR';"
          />

          <div className="flex items-center justify-between">
            <span className="text-[11px] text-slate-400">
              Query will execute directly on the live server database with atomic commit.
            </span>
            <button
              onClick={handleExecuteSql}
              disabled={isExecutingSql}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-500 text-slate-950 font-bold text-xs hover:bg-amber-400 disabled:opacity-50 transition-colors shadow-md shadow-amber-500/20"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              {isExecutingSql ? 'Executing...' : 'Run Query'}
            </button>
          </div>
        </div>

        {/* SQL Results */}
        {sqlResult && (
          <div className="rounded-lg border border-slate-800 bg-slate-950/90 p-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                {sqlResult.ok ? (
                  <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 font-bold">
                    ✓ Query OK
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-800 font-bold">
                    ✕ Execution Error
                  </span>
                )}
                {sqlResult.executionTimeMs !== undefined && (
                  <span className="text-slate-400 font-mono">
                    Time: {sqlResult.executionTimeMs} ms
                  </span>
                )}
                {sqlResult.rowCount !== undefined && (
                  <span className="text-slate-400 font-mono">
                    Rows: {sqlResult.rowCount}
                  </span>
                )}
                {sqlResult.affectedRows !== undefined && (
                  <span className="text-slate-400 font-mono">
                    Affected: {sqlResult.affectedRows}
                  </span>
                )}
              </div>
              <button
                onClick={() => setSqlResult(null)}
                className="text-slate-400 hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {sqlResult.error && (
              <div className="text-xs text-rose-400 font-mono p-2 rounded bg-rose-950/40 border border-rose-900">
                {sqlResult.error}
              </div>
            )}

            {sqlResult.rows && sqlResult.rows.length > 0 && (
              <div className="overflow-x-auto max-h-64 border border-slate-800 rounded-md">
                <table className="w-full text-left text-[11px] font-mono">
                  <thead className="bg-slate-900 text-slate-300 sticky top-0 border-b border-slate-800">
                    <tr>
                      {Object.keys(sqlResult.rows[0]).map((col) => (
                        <th key={col} className="px-3 py-2">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 bg-slate-950 text-slate-300">
                    {sqlResult.rows.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-900/60">
                        {Object.values(row).map((val: any, cIdx) => (
                          <td key={cIdx} className="px-3 py-1.5 truncate max-w-xs">
                            {typeof val === 'object' ? JSON.stringify(val) : String(val)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Table Selector Pills */}
      <div className="space-y-2">
        <div className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
          <TableIcon className="h-3.5 w-3.5 text-amber-400" />
          <span>Select Table to Browse & Modify ({tables.length} tables in DB)</span>
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin">
          {tables.map((t) => {
            const isSelected = selectedTable === t.name;
            return (
              <button
                key={t.name}
                onClick={() => setSelectedTable(t.name)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 shrink-0 transition-colors ${
                  isSelected
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/20'
                    : 'bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-slate-100'
                }`}
              >
                <span>{t.name}</span>
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                    isSelected ? 'bg-slate-950 text-amber-300' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {t.rowCount}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Table Records Grid */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/90 shadow-xl overflow-hidden">
        {/* Controls Bar */}
        <div className="p-4 border-b border-slate-800 bg-slate-950/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm font-bold text-amber-400">
              {selectedTable}
            </span>
            <span className="text-xs text-slate-400 font-mono">
              ({totalRows} total rows in database)
            </span>
          </div>

          <div className="flex items-center gap-2">
            <form onSubmit={handleSearch} className="relative">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Search ${selectedTable}...`}
                className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 text-xs text-slate-100 placeholder-slate-500 focus:border-amber-500 focus:outline-none w-48 sm:w-64"
              />
            </form>

            <button
              onClick={openCreateModal}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-500 transition-colors shadow-sm"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Record
            </button>
          </div>
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto max-h-[500px]">
          {isLoading ? (
            <div className="p-12 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
              <RefreshCw className="h-4 w-4 animate-spin text-amber-400" />
              Loading database records...
            </div>
          ) : tableData.length === 0 ? (
            <div className="p-12 text-center text-xs text-slate-400">
              No records found in '{selectedTable}' matching search criteria.
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-300 uppercase font-mono text-[10px] tracking-wider border-b border-slate-800 sticky top-0 z-10">
                <tr>
                  <th className="px-3 py-2.5 w-20 text-center">Actions</th>
                  {columns.map((col) => (
                    <th key={col} className="px-3 py-2.5 whitespace-nowrap">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 bg-slate-900/40 text-slate-200">
                {tableData.map((row, idx) => (
                  <tr key={row.id || idx} className="hover:bg-slate-800/50 transition-colors group">
                    <td className="px-3 py-2 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => openEditModal(row)}
                          title="Edit record in DB"
                          className="p-1 rounded text-amber-400 hover:bg-amber-950/60 transition-colors"
                        >
                          <Edit className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteRecord(row.id)}
                          title="Delete from DB"
                          className="p-1 rounded text-rose-400 hover:bg-rose-950/60 transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                    {columns.map((col) => {
                      const val = row[col];
                      const displayVal = typeof val === 'object' ? JSON.stringify(val) : String(val ?? '');
                      return (
                        <td key={col} className="px-3 py-2 truncate max-w-xs font-mono text-[11px]">
                          {col === 'id' ? (
                            <span className="font-bold text-amber-300">{displayVal}</span>
                          ) : col === 'paymentStatus' || col === 'admissionStatus' || col === 'status' ? (
                            <span
                              className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                displayVal === 'paid' || displayVal === 'confirmed' || displayVal === 'published'
                                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                                  : displayVal === 'partial' || displayVal === 'in_progress' || displayVal === 'pending'
                                  ? 'bg-amber-950 text-amber-300 border border-amber-800'
                                  : 'bg-slate-800 text-slate-300'
                              }`}
                            >
                              {displayVal}
                            </span>
                          ) : (
                            displayVal
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Edit / Insert Record Modal */}
      {editModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-2xl rounded-xl border border-slate-700 bg-slate-900 p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <Database className="h-4 w-4 text-amber-400" />
                  {isCreatingNew ? `Add Record to ${selectedTable}` : `Edit Record: ${editingId}`}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Values will be saved directly into the server database table '{selectedTable}'.
                </p>
              </div>
              <button
                onClick={() => setEditModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {Object.keys(currentRecord).map((key) => {
                const isId = key === 'id';
                const val = currentRecord[key];
                return (
                  <div key={key} className={typeof val === 'object' ? 'sm:col-span-2' : ''}>
                    <label className="block text-[11px] font-mono text-slate-300 uppercase mb-1">
                      {key} {isId && '(Primary Key)'}
                    </label>
                    {typeof val === 'boolean' ? (
                      <select
                        value={String(val)}
                        onChange={(e) =>
                          setCurrentRecord({ ...currentRecord, [key]: e.target.value === 'true' })
                        }
                        className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                      >
                        <option value="true">true</option>
                        <option value="false">false</option>
                      </select>
                    ) : typeof val === 'object' ? (
                      <textarea
                        value={typeof val === 'string' ? val : JSON.stringify(val, null, 2)}
                        onChange={(e) => {
                          try {
                            const parsed = JSON.parse(e.target.value);
                            setCurrentRecord({ ...currentRecord, [key]: parsed });
                          } catch {
                            setCurrentRecord({ ...currentRecord, [key]: e.target.value });
                          }
                        }}
                        rows={3}
                        className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-1.5 font-mono text-xs text-amber-300 focus:border-amber-500 focus:outline-none"
                      />
                    ) : (
                      <input
                        type={typeof val === 'number' ? 'number' : 'text'}
                        value={val ?? ''}
                        disabled={isId && !isCreatingNew}
                        onChange={(e) => {
                          const parsedVal =
                            typeof val === 'number' ? Number(e.target.value) : e.target.value;
                          setCurrentRecord({ ...currentRecord, [key]: parsedVal });
                        }}
                        className={`w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100 focus:border-amber-500 focus:outline-none ${
                          isId && !isCreatingNew ? 'opacity-60 cursor-not-allowed bg-slate-900' : ''
                        }`}
                      />
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-slate-800 pt-4">
              <button
                type="button"
                onClick={() => setEditModalOpen(false)}
                className="px-4 py-2 rounded-lg border border-slate-700 bg-slate-800 text-xs font-semibold text-slate-300 hover:bg-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveRecord}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-500 text-slate-950 font-bold text-xs hover:bg-amber-400 transition-colors shadow-md shadow-amber-500/20"
              >
                <Save className="h-4 w-4" />
                Commit to Database
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

import { useState, useCallback, useMemo, type ReactNode } from 'react';
import styles from './DataTable.module.css';

export interface Column<T> {
  key: string;
  label: string;
  sortable?: boolean;
  editable?: boolean;
  inputType?: 'text' | 'number' | 'checkbox' | 'select';
  options?: { value: string; label: string }[];
  render?: (row: T) => ReactNode;
}

interface DataTableProps<T extends { id: number }> {
  columns: Column<T>[];
  data: T[];
  pageSize?: number;
  onSave?: (row: T) => Promise<void>;
  onSort?: (key: string, direction: 'asc' | 'desc') => void;
}

export default function DataTable<T extends { id: number }>({
  columns,
  data,
  pageSize: initialPageSize = 10,
  onSave,
  onSort,
}: DataTableProps<T>) {
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editValues, setEditValues] = useState<Record<string, unknown>>({});
  const [saving, setSaving] = useState(false);

  const hasEditable = columns.some((c) => c.editable);

  const handleSort = useCallback(
    (key: string) => {
      const nextDir = sortKey === key && sortDir === 'asc' ? 'desc' : 'asc';
      setSortKey(key);
      setSortDir(nextDir);
      setPage(0);
      onSort?.(key, nextDir);
    },
    [sortKey, sortDir, onSort],
  );

  const sortedData = useMemo(() => {
    if (!sortKey) return data;
    return [...data].sort((a, b) => {
      const aVal = (a as Record<string, unknown>)[sortKey];
      const bVal = (b as Record<string, unknown>)[sortKey];
      if (aVal == null && bVal == null) return 0;
      if (aVal == null) return 1;
      if (bVal == null) return -1;
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortDir === 'asc' ? aVal - bVal : bVal - aVal;
      }
      const aStr = String(aVal);
      const bStr = String(bVal);
      return sortDir === 'asc'
        ? aStr.localeCompare(bStr)
        : bStr.localeCompare(aStr);
    });
  }, [data, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(page, totalPages - 1);
  const pageData = sortedData.slice(safePage * pageSize, (safePage + 1) * pageSize);

  function startEdit(row: T) {
    const vals: Record<string, unknown> = {};
    columns.forEach((col) => {
      if (col.editable) {
        vals[col.key] = (row as Record<string, unknown>)[col.key];
      }
    });
    setEditingId(row.id);
    setEditValues(vals);
  }

  function cancelEdit() {
    setEditingId(null);
    setEditValues({});
  }

  async function saveEdit(row: T) {
    if (!onSave) return;
    setSaving(true);
    try {
      const updated = { ...row, ...editValues } as T;
      await onSave(updated);
      setEditingId(null);
      setEditValues({});
    } finally {
      setSaving(false);
    }
  }

  function handleFieldChange(key: string, value: unknown) {
    setEditValues((prev) => ({ ...prev, [key]: value }));
  }

  function renderCell(col: Column<T>, row: T) {
    const isEditing = editingId === row.id && col.editable;
    const rawVal = (row as Record<string, unknown>)[col.key];

    if (!isEditing) {
      return col.render ? col.render(row) : String(rawVal ?? '');
    }

    const val = editValues[col.key];

    if (col.inputType === 'checkbox') {
      return (
        <input
          type="checkbox"
          checked={!!val}
          onChange={(e) => handleFieldChange(col.key, e.target.checked)}
          className={styles.editCheckbox}
        />
      );
    }

    if (col.inputType === 'select' && col.options) {
      return (
        <select
          value={String(val ?? '')}
          onChange={(e) => handleFieldChange(col.key, e.target.value)}
          className={styles.editInput}
        >
          <option value="">--</option>
          {col.options.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      );
    }

    if (col.inputType === 'number') {
      return (
        <input
          type="number"
          value={val == null ? '' : String(val)}
          onChange={(e) => handleFieldChange(col.key, e.target.value === '' ? null : Number(e.target.value))}
          className={styles.editInput}
          step="any"
        />
      );
    }

    return (
      <input
        type="text"
        value={String(val ?? '')}
        onChange={(e) => handleFieldChange(col.key, e.target.value || null)}
        className={styles.editInput}
      />
    );
  }

  return (
    <div className={styles.wrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                className={col.sortable ? styles.sortable : undefined}
                onClick={col.sortable ? () => handleSort(col.key) : undefined}
              >
                {col.label}
                {col.sortable && sortKey === col.key && (
                  <span className={styles.sortIndicator}>
                    {sortDir === 'asc' ? '▲' : '▼'}
                  </span>
                )}
              </th>
            ))}
            {hasEditable && onSave && <th scope="col">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {pageData.length === 0 ? (
            <tr>
              <td colSpan={columns.length + (hasEditable && onSave ? 1 : 0)} className={styles.emptyRow}>
                No data
              </td>
            </tr>
          ) : (
            pageData.map((row) => (
              <tr key={row.id} className={editingId === row.id ? styles.editingRow : undefined}>
                {columns.map((col) => (
                  <td key={col.key}>{renderCell(col, row)}</td>
                ))}
                {hasEditable && onSave && (
                  <td className={styles.actionsCell}>
                    {editingId === row.id ? (
                      <>
                        <button
                          className={styles.saveBtn}
                          onClick={() => saveEdit(row)}
                          disabled={saving}
                        >
                          {saving ? '...' : 'Save'}
                        </button>
                        <button
                          className={styles.cancelBtn}
                          onClick={cancelEdit}
                          disabled={saving}
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        className={styles.editBtn}
                        onClick={() => startEdit(row)}
                        disabled={editingId !== null}
                      >
                        Edit
                      </button>
                    )}
                  </td>
                )}
              </tr>
            ))
          )}
        </tbody>
      </table>

      {sortedData.length > 0 && (
        <div className={styles.pagination}>
          <div className={styles.pageInfo}>
            Showing {safePage * pageSize + 1}–{Math.min((safePage + 1) * pageSize, sortedData.length)} of {sortedData.length}
          </div>
          <div className={styles.pageControls}>
            <select
              className={styles.pageSizeSelect}
              value={pageSize}
              onChange={(e) => { setPageSize(Number(e.target.value)); setPage(0); }}
            >
              <option value={10}>10 / page</option>
              <option value={25}>25 / page</option>
              <option value={50}>50 / page</option>
            </select>
            <button
              className={styles.pageBtn}
              onClick={() => setPage(0)}
              disabled={safePage === 0}
            >
              ««
            </button>
            <button
              className={styles.pageBtn}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={safePage === 0}
            >
              «
            </button>
            <span className={styles.pageNum}>
              {safePage + 1} / {totalPages}
            </span>
            <button
              className={styles.pageBtn}
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              disabled={safePage >= totalPages - 1}
            >
              »
            </button>
            <button
              className={styles.pageBtn}
              onClick={() => setPage(totalPages - 1)}
              disabled={safePage >= totalPages - 1}
            >
              »»
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

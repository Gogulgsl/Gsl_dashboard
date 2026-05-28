import { useState, useEffect, useMemo, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useAcademicYears } from '@/hooks/useAcademicYears';
import { useDocumentation, useDocCoverage } from '@/hooks/useDocumentation';
import { updateDocItem } from '@/api/documentation';
import YearSelector from '@/components/YearSelector';
import Card from '@/components/Card';
import ProgressBar from '@/components/ProgressBar';
import StatusChip from '@/components/StatusChip';
import DataTable from '@/components/DataTable';
import type { Column } from '@/components/DataTable';
import type { DocumentationItem } from '@/types';
import styles from './DocumentationTracker.module.css';

export default function DocumentationTracker() {
  const { years, currentYear } = useAcademicYears();
  const [selectedYear, setSelectedYear] = useState('');
  const queryClient = useQueryClient();

  useEffect(() => {
    if (currentYear && !selectedYear) {
      setSelectedYear(currentYear.label);
    }
  }, [currentYear, selectedYear]);

  const { data: docData, isLoading } = useDocumentation(selectedYear);
  const { data: coverage } = useDocCoverage(selectedYear);

  const flatItems = useMemo(() => {
    const categories = docData?.categories ?? {};
    const items: DocumentationItem[] = [];
    for (const cat of Object.keys(categories).sort()) {
      items.push(...categories[cat]);
    }
    return items;
  }, [docData]);

  const handleSave = useCallback(async (row: DocumentationItem) => {
    await updateDocItem(row.id, {
      document_name: row.document_name,
      category: row.category,
      sub_category: row.sub_category,
      level: row.level,
      owner: row.owner,
      is_available: row.is_available,
      link: row.link,
    });
    queryClient.invalidateQueries({ queryKey: ['documentation'] });
    queryClient.invalidateQueries({ queryKey: ['doc-coverage'] });
  }, [queryClient]);

  const columns: Column<DocumentationItem>[] = [
    { key: 'category', label: 'Category', sortable: true },
    { key: 'sub_category', label: 'Sub-Category', sortable: true },
    { key: 'document_name', label: 'Document', sortable: true, editable: true },
    { key: 'level', label: 'Level', sortable: true, editable: true },
    { key: 'owner', label: 'Owner', sortable: true, editable: true },
    {
      key: 'is_available',
      label: 'Status',
      sortable: true,
      editable: true,
      inputType: 'checkbox',
      render: (row: DocumentationItem) => <StatusChip available={row.is_available} />,
    },
    {
      key: 'link',
      label: 'Link',
      editable: true,
      render: (row: DocumentationItem) =>
        row.link ? (
          <a href={row.link} target="_blank" rel="noopener noreferrer" className={styles.linkBtn}>
            Open
          </a>
        ) : (
          <span className={styles.noLink}>--</span>
        ),
    },
  ];

  if (!selectedYear) {
    return <p className={styles.loading}>Loading...</p>;
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.heading}>Documentation Tracker</h1>
      <p className={styles.subtitle}>
        Programme asset availability by category
      </p>

      <YearSelector
        years={years}
        value={selectedYear}
        onChange={setSelectedYear}
        className={styles.yearSelector}
      />

      {coverage && (
        <div className={styles.coverageBar}>
          <ProgressBar
            value={coverage.pct}
            label={`Overall Coverage (${coverage.available} / ${coverage.total})`}
            color={coverage.pct === 100 ? 'var(--ok)' : 'var(--azure-blue)'}
          />
        </div>
      )}

      {isLoading ? (
        <p className={styles.loading}>Loading documentation...</p>
      ) : flatItems.length > 0 ? (
        <Card>
          <DataTable
            columns={columns}
            data={flatItems}
            pageSize={25}
            onSave={handleSave}
          />
        </Card>
      ) : (
        <p className={styles.loading}>No documentation data available.</p>
      )}
    </div>
  );
}

import { useState, useEffect, useMemo, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useProgramme } from '@/contexts/ProgrammeContext';
import { useAcademicYears } from '@/hooks/useAcademicYears';
import { useSchools, useStateDistribution } from '@/hooks/useSchools';
import { useZoneSummary } from '@/hooks/useZoneSummary';
import { updateSchool } from '@/api/schools';
import YearSelector from '@/components/YearSelector';
import Card from '@/components/Card';
import DataTable from '@/components/DataTable';
import type { Column } from '@/components/DataTable';
import StateBar from '@/charts/StateBar';
import type { School } from '@/types';
import styles from './SchoolEnrollment.module.css';

export default function SchoolEnrollment() {
  const { years, currentYear } = useAcademicYears();
  const [selectedYear, setSelectedYear] = useState('');
  const [zoneFilter, setZoneFilter] = useState('');
  const [execFilter, setExecFilter] = useState('');
  const { programme } = useProgramme();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (currentYear && !selectedYear) {
      setSelectedYear(currentYear.label);
    }
  }, [currentYear, selectedYear]);

  const { data: schools, isLoading } = useSchools(
    selectedYear,
    zoneFilter || undefined,
    execFilter || undefined,
    programme || undefined,
  );
  const { data: stateDist } = useStateDistribution(selectedYear, programme || undefined);
  const { data: zones } = useZoneSummary(selectedYear);

  const zoneNames = useMemo(
    () => [...new Set(zones?.map((z) => z.zone_name) ?? [])],
    [zones],
  );

  const execNames = useMemo(() => {
    const names = new Set<string>();
    zones?.forEach((z) => z.executives.forEach((e) => names.add(e)));
    return [...names].sort();
  }, [zones]);

  const totalStudents = useMemo(
    () => schools?.reduce((sum, s) => sum + s.student_count, 0) ?? 0,
    [schools],
  );

  const handleSave = useCallback(async (row: School) => {
    await updateSchool(row.id, {
      name: row.name,
      city: row.city,
      state: row.state,
      board: row.board,
      school_code: row.school_code,
      student_count: row.student_count,
    });
    queryClient.invalidateQueries({ queryKey: ['schools'] });
    queryClient.invalidateQueries({ queryKey: ['state-distribution'] });
  }, [queryClient]);

  const columns: Column<School>[] = [
    { key: 'name', label: 'School Name', sortable: true, editable: true },
    { key: 'city', label: 'City', sortable: true, editable: true },
    { key: 'state', label: 'State', sortable: true, editable: true },
    { key: 'board', label: 'Board', sortable: true, editable: true },
    { key: 'school_code', label: 'Code', sortable: true, editable: true },
    { key: 'zone_name', label: 'Zone', sortable: true },
    { key: 'executive_name', label: 'Executive', sortable: true },
    {
      key: 'student_count',
      label: 'Students',
      sortable: true,
      editable: true,
      inputType: 'number',
      render: (row: School) => row.student_count.toLocaleString(),
    },
  ];

  if (!selectedYear) {
    return <p className={styles.loading}>Loading...</p>;
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.heading}>School Enrollment</h1>
      <p className={styles.subtitle}>
        YP-enrolled schools and student counts
      </p>

      <div className={styles.controls}>
        <YearSelector
          years={years}
          value={selectedYear}
          onChange={setSelectedYear}
        />

        <div className={styles.filterGroup}>
          <span className={styles.filterLabel}>Zone</span>
          <select
            className={styles.filterSelect}
            value={zoneFilter}
            onChange={(e) => setZoneFilter(e.target.value)}
          >
            <option value="">All Zones</option>
            {zoneNames.map((z) => (
              <option key={z} value={z}>{z}</option>
            ))}
          </select>
        </div>

        <div className={styles.filterGroup}>
          <span className={styles.filterLabel}>Executive</span>
          <select
            className={styles.filterSelect}
            value={execFilter}
            onChange={(e) => setExecFilter(e.target.value)}
          >
            <option value="">All Executives</option>
            {execNames.map((e) => (
              <option key={e} value={e}>{e}</option>
            ))}
          </select>
        </div>
      </div>

      <div className={styles.totalBar}>
        Total Students: <span className={styles.totalValue}>{totalStudents.toLocaleString()}</span>
        {' | '}
        Schools: <span className={styles.totalValue}>{schools?.length ?? 0}</span>
      </div>

      {isLoading ? (
        <p className={styles.loading}>Loading schools...</p>
      ) : (
        <Card className={styles.tableCard}>
          <DataTable
            columns={columns}
            data={schools ?? []}
            onSave={handleSave}
          />
        </Card>
      )}

      {stateDist && stateDist.length > 0 && (
        <StateBar data={stateDist} />
      )}
    </div>
  );
}

import { useState, useMemo } from 'react';
import { useStemDetails } from '@/hooks/useStemDetails';
import Card from '@/components/Card';
import StatTile from '@/components/StatTile';
import StatusChip from '@/components/StatusChip';
import DataTable from '@/components/DataTable';
import type { Column } from '@/components/DataTable';
import type { StemSchoolDetail } from '@/types';
import styles from './StemPipeline.module.css';

export default function StemPipeline() {
  const [zoneFilter, setZoneFilter] = useState('');
  const [execFilter, setExecFilter] = useState('');

  const { data, isLoading } = useStemDetails(
    zoneFilter || undefined,
    execFilter || undefined,
  );

  const schools = data?.schools ?? [];
  const summary = data?.summary;

  const zoneNames = useMemo(() => {
    const s = new Set<string>();
    schools.forEach((sc) => { if (sc.zone_name) s.add(sc.zone_name); });
    return [...s].sort();
  }, [schools]);

  const execNames = useMemo(() => {
    const s = new Set<string>();
    schools.forEach((sc) => { if (sc.executive_name) s.add(sc.executive_name); });
    return [...s].sort();
  }, [schools]);

  const columns: Column<StemSchoolDetail>[] = [
    { key: 'school_name', label: 'School', sortable: true },
    { key: 'city', label: 'City', sortable: true },
    { key: 'zone_name', label: 'Zone', sortable: true },
    { key: 'executive_name', label: 'Executive', sortable: true },
    { key: 'school_code', label: 'Code', sortable: true },
    {
      key: 'mou_signed',
      label: 'MOU Signed',
      sortable: true,
      render: (row) => <StatusChip available={row.mou_signed} mode="yesno" />,
    },
    { key: 'collaboration_year', label: 'Collab Year', sortable: true },
    { key: 'mou_signed_year', label: 'MOU Year', sortable: true },
    {
      key: 'rapport_status',
      label: 'Rapport',
      sortable: true,
      render: (row) => <StatusChip available={row.rapport_status} mode="yesno" />,
    },
    {
      key: 'started_sessions',
      label: 'Sessions',
      sortable: true,
      render: (row) => <StatusChip available={row.started_sessions} mode="yesno" />,
    },
    { key: 'trainer_name', label: 'Trainer', sortable: true },
    {
      key: 'trainer_login_created',
      label: 'Trainer Login',
      sortable: true,
      render: (row) => <StatusChip available={row.trainer_login_created} mode="yesno" />,
    },
    {
      key: 'adoption_created',
      label: 'Adopted',
      sortable: true,
      render: (row) => <StatusChip available={row.adoption_created} mode="yesno" />,
    },
    { key: 'trainer_dashboard', label: 'Trainer Dashboard', sortable: true },
    { key: 'notes', label: 'Notes', sortable: true },
    { key: 'source_sheet', label: 'Source', sortable: true },
  ];

  return (
    <div className={styles.page}>
      <h1 className={styles.heading}>STEM Pipeline</h1>
      <p className={styles.subtitle}>
        STEM programme school tracking — MOU, sessions, adoption status
      </p>

      {summary && (
        <div className={styles.tiles}>
          <StatTile label="Total Schools" value={summary.total_schools} />
          <StatTile label="MOU Signed" value={summary.mou_signed_count} />
          <StatTile label="Sessions Started" value={summary.sessions_started_count} />
          <StatTile label="Adoptions" value={summary.adoption_count} />
        </div>
      )}

      <div className={styles.controls}>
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

      {isLoading ? (
        <p className={styles.loading}>Loading STEM data...</p>
      ) : (
        <Card>
          <DataTable
            columns={columns}
            data={schools}
            pageSize={25}
          />
        </Card>
      )}
    </div>
  );
}

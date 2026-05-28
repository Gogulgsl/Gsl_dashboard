import { useState, useEffect, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useAcademicYears } from '@/hooks/useAcademicYears';
import { useTeams } from '@/hooks/useTeams';
import { updateTeam } from '@/api/teams';
import YearSelector from '@/components/YearSelector';
import Card from '@/components/Card';
import DataTable from '@/components/DataTable';
import type { Column } from '@/components/DataTable';
import type { YLPTeam } from '@/types';
import styles from './TeamsPage.module.css';

export default function TeamsPage() {
  const { years, currentYear } = useAcademicYears();
  const [selectedYear, setSelectedYear] = useState('');
  const queryClient = useQueryClient();

  useEffect(() => {
    if (currentYear && !selectedYear) {
      setSelectedYear(currentYear.label);
    }
  }, [currentYear, selectedYear]);

  const { data: teams, isLoading } = useTeams(selectedYear);

  const handleSave = useCallback(async (row: YLPTeam) => {
    await updateTeam(row.id, {
      name: row.name,
      recording_url: row.recording_url,
    });
    queryClient.invalidateQueries({ queryKey: ['teams'] });
  }, [queryClient]);

  const columns: Column<YLPTeam>[] = [
    { key: 'name', label: 'Team Name', sortable: true, editable: true },
    {
      key: 'recording_url',
      label: 'Recording',
      editable: true,
      render: (row: YLPTeam) =>
        row.recording_url ? (
          <a
            href={row.recording_url}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.recordingLink}
          >
            Watch
          </a>
        ) : (
          <span className={styles.noRecording}>No recording</span>
        ),
    },
  ];

  if (!selectedYear) {
    return <p className={styles.loading}>Loading...</p>;
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.heading}>YLP Teams</h1>
      <p className={styles.subtitle}>
        Young Leaders Programme teams and their recordings
      </p>

      <YearSelector
        years={years}
        value={selectedYear}
        onChange={setSelectedYear}
        className={styles.yearSelector}
      />

      {isLoading ? (
        <p className={styles.loading}>Loading teams...</p>
      ) : teams && teams.length > 0 ? (
        <>
          <p className={styles.teamCount}>
            Total Teams: <span className={styles.teamCountValue}>{teams.length}</span>
          </p>
          <Card>
            <DataTable
              columns={columns}
              data={teams}
              pageSize={10}
              onSave={handleSave}
            />
          </Card>
        </>
      ) : (
        <p className={styles.loading}>No teams found for this year.</p>
      )}
    </div>
  );
}

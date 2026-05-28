import { useState, useEffect } from 'react';
import { useProgramme } from '@/contexts/ProgrammeContext';
import { useAcademicYears } from '@/hooks/useAcademicYears';
import { useOverview } from '@/hooks/useOverview';
import { useZoneSummary } from '@/hooks/useZoneSummary';
import YearSelector from '@/components/YearSelector';
import StatTile from '@/components/StatTile';
import ZonePie from '@/charts/ZonePie';
import styles from './AtAGlance.module.css';

export default function AtAGlance() {
  const { years, currentYear } = useAcademicYears();
  const [selectedYear, setSelectedYear] = useState('');
  const { programme } = useProgramme();

  useEffect(() => {
    if (currentYear && !selectedYear) {
      setSelectedYear(currentYear.label);
    }
  }, [currentYear, selectedYear]);

  const { data: overview, isLoading } = useOverview(selectedYear, programme);
  const { data: zones } = useZoneSummary(selectedYear, programme);

  const zonePieData =
    zones?.map((z) => ({
      name: z.zone_name,
      value: z.school_count,
    })) ?? [];

  const isStem = programme === 'STEM';

  if (!selectedYear) {
    return <p className={styles.loading}>Loading...</p>;
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.heading}>At a Glance</h1>
      <p className={styles.subtitle}>
        {isStem ? 'STEM Programme' : 'YP Programme'} overview for the selected academic year
      </p>

      <YearSelector
        years={years}
        value={selectedYear}
        onChange={setSelectedYear}
        className={styles.yearSelector}
      />

      {isLoading ? (
        <p className={styles.loading}>Loading overview...</p>
      ) : overview ? (
        <>
          <div className={styles.statsGrid}>
            <StatTile
              label="Schools"
              value={overview.total_schools.toLocaleString()}
            />
            {!isStem && (
              <StatTile
                label="Students"
                value={overview.total_students.toLocaleString()}
              />
            )}
            <StatTile
              label="Zones"
              value={overview.total_zones.toLocaleString()}
            />
            <StatTile
              label="Executives"
              value={overview.total_executives.toLocaleString()}
            />
            {isStem && (
              <>
                <StatTile
                  label="MOU Signed"
                  value={(overview as any).mou_signed_count?.toLocaleString() ?? '0'}
                />
                <StatTile
                  label="Sessions Started"
                  value={(overview as any).sessions_started_count?.toLocaleString() ?? '0'}
                />
                <StatTile
                  label="Adoptions"
                  value={(overview as any).adoption_count?.toLocaleString() ?? '0'}
                />
              </>
            )}
            {!isStem && (
              <>
                <StatTile
                  label="States"
                  value={overview.total_states.toLocaleString()}
                />
                <StatTile
                  label="Doc Coverage"
                  value={`${overview.doc_coverage_pct}%`}
                />
                <StatTile
                  label="Quiz Schools"
                  value={overview.quiz_schools.toLocaleString()}
                />
                <StatTile
                  label="YLP Teams"
                  value={overview.ylp_teams.toLocaleString()}
                />
              </>
            )}
          </div>

          <div className={styles.bottomRow}>
            <ZonePie data={zonePieData} title="Schools by Zone" />
          </div>
        </>
      ) : (
        <p className={styles.loading}>No overview data available.</p>
      )}
    </div>
  );
}

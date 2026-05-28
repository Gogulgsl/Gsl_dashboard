import { useState, useEffect, useMemo } from 'react';
import { useProgramme } from '@/contexts/ProgrammeContext';
import { useAcademicYears } from '@/hooks/useAcademicYears';
import { useZoneSummary } from '@/hooks/useZoneSummary';
import YearSelector from '@/components/YearSelector';
import Card from '@/components/Card';
import ZonePie from '@/charts/ZonePie';
import styles from './ZoneExecutive.module.css';

export default function ZoneExecutive() {
  const { years, currentYear } = useAcademicYears();
  const [selectedYear, setSelectedYear] = useState('');

  useEffect(() => {
    if (currentYear && !selectedYear) {
      setSelectedYear(currentYear.label);
    }
  }, [currentYear, selectedYear]);

  const { programme } = useProgramme();
  const { data: zones, isLoading } = useZoneSummary(selectedYear, programme);

  const pieData = useMemo(
    () =>
      zones?.map((z) => ({
        name: z.zone_name,
        value: z.school_count,
      })) ?? [],
    [zones],
  );

  const allExecs = useMemo(() => {
    const set = new Set<string>();
    zones?.forEach((z) => z.executives.forEach((e) => set.add(e)));
    return [...set];
  }, [zones]);

  if (!selectedYear) {
    return <p className={styles.loading}>Loading...</p>;
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.heading}>Zone & Executive Summary</h1>
      <p className={styles.subtitle}>
        School distribution across zones and executive coverage
      </p>

      <YearSelector
        years={years}
        value={selectedYear}
        onChange={setSelectedYear}
        className={styles.yearSelector}
      />

      {isLoading ? (
        <p className={styles.loading}>Loading zones...</p>
      ) : zones && zones.length > 0 ? (
        <>
          <div className={styles.grid}>
            <ZonePie data={pieData} title="Schools by Zone" />

            <div className={styles.zoneCards}>
              {zones.map((zone) => (
                <div key={zone.zone_name} className={styles.zoneCard}>
                  <div className={styles.zoneName}>{zone.zone_name}</div>
                  <div className={styles.zoneStat}>
                    <div className={styles.zoneStatItem}>
                      <span className={styles.zoneStatLabel}>Schools</span>
                      <span className={styles.zoneStatValue}>
                        {zone.school_count}
                      </span>
                    </div>
                    <div className={styles.zoneStatItem}>
                      <span className={styles.zoneStatLabel}>Students</span>
                      <span className={styles.zoneStatValue}>
                        {zone.student_count.toLocaleString()}
                      </span>
                    </div>
                  </div>
                  <div className={styles.execList}>
                    {zone.executives.map((exec) => (
                      <span key={exec} className={styles.execBadge}>
                        {exec}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <Card className={styles.summaryCard}>
            <div className={styles.summaryTitle}>Executive Coverage Summary</div>
            <p className={styles.summaryText}>
              {allExecs.length} executives are assigned across {zones.length} zones.
              {' '}
              {allExecs.join(', ')} collectively manage{' '}
              {zones.reduce((sum, z) => sum + z.school_count, 0)} schools with{' '}
              {zones.reduce((sum, z) => sum + z.student_count, 0).toLocaleString()} students
              enrolled in the YP programme.
            </p>
          </Card>
        </>
      ) : (
        <p className={styles.loading}>No zone data available for this year.</p>
      )}
    </div>
  );
}

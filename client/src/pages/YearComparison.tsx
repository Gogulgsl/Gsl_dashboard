import { useState, useEffect, useMemo } from 'react';
import { useAcademicYears } from '@/hooks/useAcademicYears';
import { useComparison } from '@/hooks/useComparison';
import YearSelector from '@/components/YearSelector';
import YoYProgress from '@/charts/YoYProgress';
import styles from './YearComparison.module.css';

function DeltaIndicator({ v1, v2, suffix = '' }: { v1: number; v2: number; suffix?: string }) {
  const diff = v2 - v1;
  const cls =
    diff > 0 ? styles.deltaUp : diff < 0 ? styles.deltaDown : styles.deltaNeutral;
  const arrow = diff > 0 ? '▲' : diff < 0 ? '▼' : '=';
  return (
    <span className={`${styles.delta} ${cls}`}>
      {arrow} {Math.abs(diff)}{suffix}
    </span>
  );
}

export default function YearComparison() {
  const { years, currentYear } = useAcademicYears();
  const [year1, setYear1] = useState('');
  const [year2, setYear2] = useState('');

  useEffect(() => {
    if (years.length >= 2 && !year1) {
      const sorted = [...years].sort((a, b) => a.sort_order - b.sort_order);
      setYear1(sorted[sorted.length - 2]?.label ?? sorted[0].label);
      setYear2(currentYear?.label ?? sorted[sorted.length - 1].label);
    }
  }, [years, currentYear, year1]);

  const { data: comparison, isLoading } = useComparison(year1, year2);

  const y1 = comparison?.years?.[0] ?? year1;
  const y2 = comparison?.years?.[1] ?? year2;

  const chartData = useMemo(() => {
    if (!comparison?.category_completion) return [];
    const cats1 = comparison.category_completion[y1] ?? [];
    const cats2 = comparison.category_completion[y2] ?? [];
    const allCats = [...new Set([...cats1.map(c => c.category), ...cats2.map(c => c.category)])].sort();
    return allCats.map((cat) => {
      const c1 = cats1.find(c => c.category === cat);
      const c2 = cats2.find(c => c.category === cat);
      return {
        category: cat,
        year1Value: c1?.available ?? 0,
        year2Value: c2?.available ?? 0,
        year1Label: y1,
        year2Label: y2,
      };
    });
  }, [comparison, y1, y2]);

  if (!year1 || !year2) {
    return <p className={styles.loading}>Loading...</p>;
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.heading}>Year-on-Year Comparison</h1>
      <p className={styles.subtitle}>
        Side-by-side metrics between two academic years
      </p>

      <div className={styles.yearPickers}>
        <YearSelector
          years={years}
          value={year1}
          onChange={setYear1}
          label="Year 1"
        />
        <YearSelector
          years={years}
          value={year2}
          onChange={setYear2}
          label="Year 2"
        />
      </div>

      {isLoading ? (
        <p className={styles.loading}>Loading comparison...</p>
      ) : comparison ? (
        <>
          <div className={styles.tilesRow}>
            <div className={styles.comparisonTile}>
              <div className={styles.tileLabel}>Schools</div>
              <div className={styles.tileValues}>
                <div className={styles.tileYear}>
                  <span className={styles.tileYearLabel}>{y1}</span>
                  <span className={styles.tileYearValue}>
                    {comparison.schools[y1] ?? 0}
                  </span>
                </div>
                <span className={styles.arrow}>&rarr;</span>
                <div className={styles.tileYear}>
                  <span className={styles.tileYearLabel}>{y2}</span>
                  <span className={styles.tileYearValue}>
                    {comparison.schools[y2] ?? 0}
                  </span>
                </div>
              </div>
              <DeltaIndicator v1={comparison.schools[y1] ?? 0} v2={comparison.schools[y2] ?? 0} />
            </div>

            <div className={styles.comparisonTile}>
              <div className={styles.tileLabel}>Students</div>
              <div className={styles.tileValues}>
                <div className={styles.tileYear}>
                  <span className={styles.tileYearLabel}>{y1}</span>
                  <span className={styles.tileYearValue}>
                    {(comparison.students[y1] ?? 0).toLocaleString()}
                  </span>
                </div>
                <span className={styles.arrow}>&rarr;</span>
                <div className={styles.tileYear}>
                  <span className={styles.tileYearLabel}>{y2}</span>
                  <span className={styles.tileYearValue}>
                    {(comparison.students[y2] ?? 0).toLocaleString()}
                  </span>
                </div>
              </div>
              <DeltaIndicator v1={comparison.students[y1] ?? 0} v2={comparison.students[y2] ?? 0} />
            </div>

            <div className={styles.comparisonTile}>
              <div className={styles.tileLabel}>Doc Coverage</div>
              <div className={styles.tileValues}>
                <div className={styles.tileYear}>
                  <span className={styles.tileYearLabel}>{y1}</span>
                  <span className={styles.tileYearValue}>
                    {comparison.doc_coverage[y1]?.pct ?? 0}%
                  </span>
                </div>
                <span className={styles.arrow}>&rarr;</span>
                <div className={styles.tileYear}>
                  <span className={styles.tileYearLabel}>{y2}</span>
                  <span className={styles.tileYearValue}>
                    {comparison.doc_coverage[y2]?.pct ?? 0}%
                  </span>
                </div>
              </div>
              <DeltaIndicator
                v1={comparison.doc_coverage[y1]?.pct ?? 0}
                v2={comparison.doc_coverage[y2]?.pct ?? 0}
                suffix="%"
              />
            </div>
          </div>

          <YoYProgress
            data={chartData}
            title="Documentation Coverage by Category"
          />
        </>
      ) : (
        <p className={styles.loading}>No comparison data available.</p>
      )}
    </div>
  );
}

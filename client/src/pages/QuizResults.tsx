import { useState, useEffect, useMemo, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useAcademicYears } from '@/hooks/useAcademicYears';
import { useQuizResults, useQuizResultsFlat } from '@/hooks/useQuizResults';
import { updateQuizResult } from '@/api/quiz-results';
import YearSelector from '@/components/YearSelector';
import Card from '@/components/Card';
import BarByGrade from '@/charts/BarByGrade';
import DataTable from '@/components/DataTable';
import type { Column } from '@/components/DataTable';
import type { QuizResult } from '@/types';
import styles from './QuizResults.module.css';

interface TabDef {
  key: string;
  label: string;
  level: number;
  mode: string;
}

const TABS: TabDef[] = [
  { key: 'l1-offline', label: 'L1 Offline', level: 1, mode: 'Offline' },
  { key: 'l1-online', label: 'L1 Online', level: 1, mode: 'Online' },
  { key: 'l2-offline', label: 'L2 Offline', level: 2, mode: 'Offline' },
];

export default function QuizResults() {
  const { years, currentYear } = useAcademicYears();
  const [selectedYear, setSelectedYear] = useState('');
  const [activeTab, setActiveTab] = useState('l1-offline');
  const queryClient = useQueryClient();

  useEffect(() => {
    if (currentYear && !selectedYear) {
      setSelectedYear(currentYear.label);
    }
  }, [currentYear, selectedYear]);

  const { data: quizGroups, isLoading } = useQuizResults(selectedYear);
  const { data: flatResults } = useQuizResultsFlat(selectedYear);

  const currentTabDef = TABS.find((t) => t.key === activeTab);

  const filteredData = useMemo(() => {
    if (!quizGroups || !currentTabDef) return [];
    const group = quizGroups.find(
      (g) => g.level === currentTabDef.level && g.mode === currentTabDef.mode,
    );
    if (!group) return [];
    return group.results
      .sort((a, b) => a.grade - b.grade)
      .map((r) => ({
        grade: r.grade,
        score: r.avg_score,
        label: `G${r.grade}: ${r.avg_score}`,
      }));
  }, [quizGroups, currentTabDef]);

  const avgScore = useMemo(() => {
    if (filteredData.length === 0) return 0;
    const sum = filteredData.reduce((s, d) => s + d.score, 0);
    return sum / filteredData.length;
  }, [filteredData]);

  const maxGrade = useMemo(() => {
    if (filteredData.length === 0) return null;
    return filteredData.reduce(
      (best, d) => (d.score > best.score ? d : best),
      filteredData[0],
    );
  }, [filteredData]);

  const handleSave = useCallback(async (row: QuizResult) => {
    await updateQuizResult(row.id, {
      avg_score: row.avg_score,
      max_score: row.max_score,
      grade: row.grade,
    });
    queryClient.invalidateQueries({ queryKey: ['quiz-results'] });
    queryClient.invalidateQueries({ queryKey: ['quiz-results-flat'] });
  }, [queryClient]);

  const tableColumns: Column<QuizResult>[] = [
    { key: 'level', label: 'Level', sortable: true },
    { key: 'mode', label: 'Mode', sortable: true },
    { key: 'grade', label: 'Grade', sortable: true, editable: true, inputType: 'number' },
    {
      key: 'avg_score',
      label: 'Avg Score',
      sortable: true,
      editable: true,
      inputType: 'number',
      render: (row: QuizResult) => Number(row.avg_score).toFixed(2),
    },
    {
      key: 'max_score',
      label: 'Max Score',
      sortable: true,
      editable: true,
      inputType: 'number',
    },
  ];

  if (!selectedYear) {
    return <p className={styles.loading}>Loading...</p>;
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.heading}>Quiz Results</h1>
      <p className={styles.subtitle}>
        Average scores by grade, level, and mode (out of 30)
      </p>

      <YearSelector
        years={years}
        value={selectedYear}
        onChange={setSelectedYear}
        className={styles.yearSelector}
      />

      <div className={styles.tabs}>
        {TABS.map((tab) => (
          <button
            key={tab.key}
            className={`${styles.tab} ${activeTab === tab.key ? styles.tabActive : ''}`}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <p className={styles.loading}>Loading quiz results...</p>
      ) : (
        <>
          <BarByGrade
            data={filteredData}
            title={`${currentTabDef?.label ?? ''} - Average Scores by Grade`}
          />

          {filteredData.length > 0 && (
            <div className={styles.summary}>
              <div className={styles.summaryItem}>
                <div className={styles.summaryLabel}>Overall Average</div>
                <div className={styles.summaryValue}>
                  {avgScore.toFixed(2)} / 30
                </div>
              </div>
              <div className={styles.summaryItem}>
                <div className={styles.summaryLabel}>Grades Tested</div>
                <div className={styles.summaryValue}>{filteredData.length}</div>
              </div>
              {maxGrade && (
                <div className={styles.summaryItem}>
                  <div className={styles.summaryLabel}>Highest Avg</div>
                  <div className={styles.summaryValue}>
                    Grade {maxGrade.grade} ({maxGrade.score.toFixed(2)})
                  </div>
                </div>
              )}
            </div>
          )}

          {flatResults && flatResults.length > 0 && (
            <Card className={styles.tableCard}>
              <DataTable
                columns={tableColumns}
                data={flatResults}
                pageSize={10}
                onSave={handleSave}
              />
            </Card>
          )}
        </>
      )}
    </div>
  );
}

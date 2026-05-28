import Card from '@/components/Card';
import EmptyState from '@/components/EmptyState';
import styles from './Roadmap.module.css';

interface YearData {
  label: string;
  badge: string;
  badgeClass: string;
  active: boolean;
  features: Array<{ text: string; status: 'ok' | 'gap' | 'pending' }>;
  empty?: boolean;
  emptyTitle?: string;
  emptyMessage?: string;
}

const YEARS: YearData[] = [
  {
    label: '2023-24',
    badge: 'Baseline',
    badgeClass: styles.badgeBaseline,
    active: false,
    features: [],
    empty: true,
    emptyTitle: 'Data Not Yet Uploaded',
    emptyMessage:
      'The 2023-24 tracker has not been imported. Upload via the admin import page to complete the 3-year view.',
  },
  {
    label: '2024-25',
    badge: 'Partial',
    badgeClass: styles.badgePartial,
    active: false,
    features: [
      { text: 'Documentation tracker (17 items)', status: 'ok' },
      { text: '4 items still unavailable', status: 'pending' },
      { text: 'School enrollment counts missing', status: 'gap' },
      { text: 'Quiz data not yet uploaded', status: 'gap' },
      { text: 'YLP team recordings available', status: 'ok' },
    ],
  },
  {
    label: '2025-26',
    badge: 'Current',
    badgeClass: styles.badgeCurrent,
    active: true,
    features: [
      { text: '26 schools enrolled, 1,340 students', status: 'ok' },
      { text: '3 zones, 4 executives assigned', status: 'ok' },
      { text: 'L1 + L2 quiz results (Offline + Online)', status: 'ok' },
      { text: '24/24 documentation items available', status: 'ok' },
      { text: '10 YLP teams with recordings', status: 'ok' },
      { text: 'State-wise distribution across 8 states', status: 'ok' },
      { text: 'Some school codes still pending', status: 'pending' },
    ],
  },
];

function StatusIcon({ status }: { status: 'ok' | 'gap' | 'pending' }) {
  if (status === 'ok') return <span className={`${styles.featureIcon} ${styles.iconOk}`}>&#10003;</span>;
  if (status === 'gap') return <span className={`${styles.featureIcon} ${styles.iconGap}`}>&#10007;</span>;
  return <span className={`${styles.featureIcon} ${styles.iconPending}`}>&#9679;</span>;
}

export default function Roadmap() {
  return (
    <div className={styles.page}>
      <h1 className={styles.heading}>3-Year Roadmap</h1>
      <p className={styles.subtitle}>
        YP programme data availability across academic years
      </p>

      <div className={styles.timeline}>
        {YEARS.map((year) => (
          <div key={year.label} className={styles.yearColumn}>
            <div
              className={`${styles.yearDot} ${year.active ? styles.yearDotActive : ''}`}
            />
            <div
              className={`${styles.yearCard} ${year.active ? styles.yearCardActive : ''}`}
            >
              <div className={styles.yearLabel}>
                {year.label}
                <span className={`${styles.yearBadge} ${year.badgeClass}`}>
                  {year.badge}
                </span>
              </div>

              {year.empty ? (
                <EmptyState
                  title={year.emptyTitle!}
                  message={year.emptyMessage!}
                />
              ) : (
                <ul className={styles.featureList}>
                  {year.features.map((f, idx) => (
                    <li key={idx} className={styles.featureItem}>
                      <StatusIcon status={f.status} />
                      {f.text}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

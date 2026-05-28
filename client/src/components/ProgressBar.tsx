import styles from './ProgressBar.module.css';

interface ProgressBarProps {
  value: number;
  label?: string;
  color?: string;
}

export default function ProgressBar({
  value,
  label,
  color = 'var(--turquoise-sea)',
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className={styles.wrapper}>
      <div className={styles.header}>
        {label && <span className={styles.label}>{label}</span>}
        <span className={styles.pct}>{clamped.toFixed(0)}%</span>
      </div>
      <div className={styles.track}>
        <div
          className={styles.fill}
          style={{ width: `${clamped}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}

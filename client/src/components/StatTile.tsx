import styles from './StatTile.module.css';

interface StatTileProps {
  label: string;
  value: string | number;
  delta?: number;
  deltaLabel?: string;
}

export default function StatTile({ label, value, delta, deltaLabel }: StatTileProps) {
  return (
    <div className={styles.tile}>
      <span className={styles.label}>{label}</span>
      <span className={styles.value}>{value}</span>
      {delta !== undefined && (
        <span
          className={`${styles.delta} ${delta >= 0 ? styles.deltaUp : styles.deltaDown}`}
        >
          {delta >= 0 ? '▲' : '▼'} {Math.abs(delta)}
          {deltaLabel ? ` ${deltaLabel}` : ''}
        </span>
      )}
    </div>
  );
}

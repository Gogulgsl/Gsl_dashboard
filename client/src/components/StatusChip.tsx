import styles from './StatusChip.module.css';

interface StatusChipProps {
  available: boolean;
  mode?: 'availability' | 'yesno';
}

export default function StatusChip({ available, mode = 'availability' }: StatusChipProps) {
  const label = mode === 'yesno'
    ? (available ? 'Yes' : 'No')
    : (available ? 'Available' : 'Not Available');

  return (
    <span className={`${styles.chip} ${available ? styles.available : styles.unavailable}`}>
      <span className={styles.dot} />
      {label}
    </span>
  );
}

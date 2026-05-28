import type { AcademicYear } from '@/types';
import styles from './YearSelector.module.css';

interface YearSelectorProps {
  years: AcademicYear[];
  value: string;
  onChange: (label: string) => void;
  label?: string;
  className?: string;
}

export default function YearSelector({
  years,
  value,
  onChange,
  label = 'Academic Year',
  className,
}: YearSelectorProps) {
  return (
    <div className={`${styles.wrapper} ${className ?? ''}`}>
      <span className={styles.label}>{label}</span>
      <select
        className={styles.select}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {years.map((y) => (
          <option key={y.id} value={y.label}>
            {y.label}
          </option>
        ))}
      </select>
    </div>
  );
}

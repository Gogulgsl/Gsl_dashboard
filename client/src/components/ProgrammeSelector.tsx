import { useProgramme } from '@/contexts/ProgrammeContext';
import styles from './ProgrammeSelector.module.css';

const OPTIONS = [
  { value: 'YP', label: 'Young Pioneers' },
  { value: 'STEM', label: 'STEM' },
];

export default function ProgrammeSelector() {
  const { programme, setProgramme } = useProgramme();

  return (
    <div className={styles.wrapper}>
      <span className={styles.label}>Programme</span>
      <div className={styles.tabs}>
        {OPTIONS.map((opt) => (
          <button
            key={opt.value}
            className={`${styles.tab} ${programme === opt.value ? styles.active : ''}`}
            onClick={() => setProgramme(opt.value)}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}

import { cx } from '@/shared/lib/cx';
import styles from './OrnamentDivider.module.css';

/** Gold hairline with a diamond in the middle, above page titles (Home, glowing header bands). */
export function OrnamentDivider({ className }: { className?: string }) {
  return (
    <span className={cx(styles.divider, className)} aria-hidden="true">
      <span className={styles.line} />
      <span className={styles.diamond} />
      <span className={styles.line} />
    </span>
  );
}

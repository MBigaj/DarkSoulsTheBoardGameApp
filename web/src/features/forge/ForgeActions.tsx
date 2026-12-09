import { Button } from '@/shared/ui/Button';
import styles from './ForgeActions.module.css';

/**
 * Result actions (ForgeFinal). Only "Add to campaign track" for now, and it isn't built yet:
 * focusable but inert, with "Coming later" in its name.
 */
export function ForgeActions() {
  return (
    <div className={styles.actions}>
      <Button variant="ghost" className={styles.action} aria-disabled="true">
        Add to campaign track
        <span className={styles.soon}>
          <span className="visually-hidden">, </span>
          Coming later
        </span>
      </Button>
    </div>
  );
}

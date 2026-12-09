import { cx } from '@/shared/lib/cx';
import { useEffect, useState } from 'react';
import { useHref } from 'react-router';
import { Button } from '@/shared/ui/Button';
import styles from './ForgeActions.module.css';

/** How long a toast stays up. Its text stays in the live region until the next one. */
const TOAST_MS = 4000;

/**
 * Result actions (ForgeFinal): copy the share link, print the encounter, and "Add to campaign
 * track" (not built yet: focusable but inert, says "Coming later"). The toast is a live region
 * that is always in the page, so screen readers announce each result; a failed copy ends in a
 * message too, never in silence.
 */
export function ForgeActions({ id }: { id: string }) {
  const href = useHref(`/forge/${encodeURIComponent(id)}`);
  // `n` re-keys the text, so the same message twice is announced twice.
  const [toast, setToast] = useState<{ text: string; n: number } | null>(null);
  const show = (text: string) => {
    setToast((last) => ({ text, n: (last?.n ?? 0) + 1 }));
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      setToast(null);
    }, TOAST_MS);
    return () => {
      clearTimeout(timer);
    };
  }, [toast]);

  const copy = async () => {
    const url = new URL(href, window.location.origin).href;
    try {
      // Missing outside a secure context; the TypeError lands in the catch like a refusal.
      await navigator.clipboard.writeText(url);
      show('Link copied. Anyone with it sees this encounter.');
    } catch {
      show("Couldn't copy the link. Copy it from the address bar.");
    }
  };

  return (
    <div className={cx(styles.actions, 'no-print')}>
      <Button variant="ghost" className={styles.action} aria-disabled="true">
        Add to campaign track
        <span className={styles.soon}>
          <span className="visually-hidden">, </span>
          Coming later
        </span>
      </Button>
      <Button
        variant="ghost"
        className={styles.action}
        onClick={() => {
          void copy();
        }}
      >
        Copy link
      </Button>
      <Button
        variant="ghost"
        className={styles.action}
        onClick={() => {
          window.print();
        }}
      >
        Print as encounter card
      </Button>
      <div role="status" className={styles.toast} data-shown={toast ? true : undefined}>
        {toast && <span key={toast.n}>{toast.text}</span>}
      </div>
    </div>
  );
}

import { useMemo, type CSSProperties } from 'react';
import { cx } from '@/shared/lib/cx';
import styles from './Particles.module.css';

type Particle = {
  left: string;
  bottom: string;
  size: string;
  duration: string;
  delay: string;
  drift: string;
};

/**
 * A fixed field of embers: the same pseudo-random spread on every render (and as on the board),
 * so nothing reshuffles when the page re-renders. Negative delays start each one mid-flight.
 */
function field(count: number): Particle[] {
  return Array.from({ length: count }, (_, i) => {
    const r = (n: number) => (((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1) + 1) % 1;
    return {
      left: `${(r(1) * 100).toFixed(1)}%`,
      size: `${(2 + r(2) * 3).toFixed(1)}px`,
      duration: `${(12 + r(3) * 14).toFixed(1)}s`,
      delay: `${(-r(4) * 24).toFixed(1)}s`,
      drift: `${String(Math.round((r(5) - 0.3) * 200))}px`,
      bottom: `${(r(6) * 60).toFixed(0)}%`,
    };
  });
}

type ParticlesProps = {
  /** How many embers (Home: 44). */
  count?: number;
  className?: string;
};

/**
 * Rising embers, CSS only. Fills its nearest positioned ancestor; colour is `--spark`.
 * Decorative, and not rendered at all under reduced motion.
 */
export function Particles({ count = 44, className }: ParticlesProps) {
  const particles = useMemo(() => field(count), [count]);
  return (
    <div className={cx(styles.field, className)} aria-hidden="true">
      {particles.map((p, i) => (
        <span
          // The list is fixed for a given count, so the index is a stable key.
          key={i}
          className={styles.spark}
          style={
            {
              '--left': p.left,
              '--bottom': p.bottom,
              '--size': p.size,
              '--duration': p.duration,
              '--delay': p.delay,
              '--drift': p.drift,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

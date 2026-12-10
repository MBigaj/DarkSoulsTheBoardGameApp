import { Particles } from './Particles';
import styles from './Atmosphere.module.css';

/**
 * The Abyss boards' page-wide atmosphere for tool pages (FiguresAbyss): soft glow pools down the
 * page, a breathing shaft of light from the top right, and rising embers. Put it first inside a
 * `position: relative; overflow: hidden` page wrapper and lift the content above it (z-index 2).
 * Embers sit at a share of the page's height, so they move if the page grows: pass
 * `embers={false}` until the content has its final height (loading), or it counts as layout shift.
 */
export function Atmosphere({ embers = true }: { embers?: boolean }) {
  return (
    <>
      <div className={styles.glow} aria-hidden="true" />
      <div className={styles.beam} aria-hidden="true" />
      {embers && <Particles count={30} className={styles.particles} />}
    </>
  );
}

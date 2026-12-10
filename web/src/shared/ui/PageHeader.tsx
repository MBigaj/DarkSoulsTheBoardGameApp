import type { ReactNode } from 'react';
import { cx } from '@/shared/lib/cx';
import { OrnamentDivider } from './OrnamentDivider';
import styles from './PageHeader.module.css';

type PageHeaderProps = {
  /** e.g. ['Compendium', 'Card archive', 'Treasure']; the first word is shown in accent text. */
  crumbs: readonly [string, ...string[]];
  title: string;
  lede?: ReactNode;
  /**
   * The Abyss boards' glowing band (FiguresAbyss): breathing glow, ornament divider, a larger
   * title and a gold-to-accent rule along the bottom.
   */
  glow?: boolean;
};

/** Full-width header band: mono breadcrumb, page h1 and italic lede. */
export function PageHeader({ crumbs, title, lede, glow = false }: PageHeaderProps) {
  const [first, ...rest] = crumbs;
  return (
    <div className={cx(styles.band, glow && styles.glow)}>
      {glow && <span className={styles.aura} aria-hidden="true" />}
      <div className={styles.inner}>
        <p className={styles.crumbs}>
          {first}
          {rest.length > 0 && <span className={styles.rest}> / {rest.join(' / ')}</span>}
        </p>
        {glow && <OrnamentDivider className={styles.divider} />}
        <h1 className={styles.title}>{title}</h1>
        {lede && <p className={styles.lede}>{lede}</p>}
      </div>
    </div>
  );
}

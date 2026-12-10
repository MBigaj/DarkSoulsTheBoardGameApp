import { Link } from 'react-router';
import type { FigureDef } from '@/shared/api/types';
import { SET_NAMES } from '@/shared/lib/card-types';
import { Frame } from '@/shared/ui/Frame';
import { SECTIONS, sectionOf } from './figures';
import { figureHref } from './links';
import styles from './FigureTile.module.css';

/**
 * One figure on the index (board FiguresAbyss): a 4:5 stage, the name (the link, stretched over
 * the tile), sets and kind. Boss figures go to their boss page and say so.
 */
export function FigureTile({ figure }: { figure: FigureDef }) {
  const section = sectionOf(figure);
  const kind = SECTIONS.find((s) => s.id === section)?.label;
  const isBoss = figure.kind === 'boss';
  return (
    <article className={styles.tile} data-section={section}>
      <Frame className={styles.stage}>
        <FigureThumb />
      </Frame>
      <div className={styles.text}>
        <h3 className={styles.name}>
          <Link to={figureHref(figure)} className={styles.link}>
            {figure.name}
            {isBoss && <span className="visually-hidden">, boss page</span>}
          </Link>
        </h3>
        {isBoss && (
          <span className={styles.bossTag} aria-hidden="true">
            Boss page →
          </span>
        )}
        <p className={styles.meta}>
          {figure.sets.map((set) => SET_NAMES[set].short).join(' · ')}
          {' · '}
          <span className={styles.kind}>{kind}</span>
        </p>
      </div>
    </article>
  );
}

/**
 * Stand-in until the figure photos or models exist: a silhouette on a plinth (board FiguresAbyss).
 * FigureStage (FE-29) takes its place.
 */
function FigureThumb() {
  return (
    <>
      <svg className={styles.silhouette} viewBox="0 0 100 125" aria-hidden="true">
        <ellipse className={styles.plinth} cx="50" cy="112" rx="30" ry="7" />
        <circle className={styles.body} cx="50" cy="34" r="9" />
        <path
          className={styles.body}
          d="M50 44 C38 46 34 60 33 78 L30 106 L70 106 L67 78 C66 60 62 46 50 44 Z"
        />
        <path className={styles.weapon} d="M68 62 L84 34" />
      </svg>
      <span className={styles.stageLabel} aria-hidden="true">
        Figure photo
      </span>
    </>
  );
}

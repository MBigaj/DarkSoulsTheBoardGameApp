import { useMemo } from 'react';
import { Link } from 'react-router';
import { useCatalog } from '@/shared/api/queries';
import { Eyebrow } from '@/shared/ui/Eyebrow';
import { Frame } from '@/shared/ui/Frame';
import { Particles } from '@/shared/ui/Particles';
import { StoreImage } from '@/shared/ui/StoreImage';
import { COUNT_LABELS, LATER, SETS, TOOLS, setCountRows, type CoreSet } from './content';
import { DragonHero } from './DragonHero';
import { ToolIcon } from './ToolIcon';
import styles from './HomePage.module.css';

/** Home (board HomeAbyssMotion): the dragon hero, the three pillars and the three core sets. */
export function HomePage() {
  const { cards, complete, error } = useCatalog();
  const counts = useMemo(() => (complete ? setCountRows(cards) : null), [cards, complete]);
  // Until the catalog is in, each count holds its place; if it fails, a dash, never a spinner.
  const pending = counts === null && !error;

  return (
    <div className={styles.page}>
      <title>Bonfire Ledger</title>

      {/* Page-wide atmosphere: glow carried down from the hero, a slow beam, rising embers. */}
      <div className={styles.glow} aria-hidden="true" />
      <div className={styles.beam} aria-hidden="true" />
      <Particles className={styles.particles} />

      <DragonHero />

      <section className={styles.section} aria-labelledby="tools-title">
        <div className={styles.headingCentred}>
          <Eyebrow>Tools</Eyebrow>
          <h2 id="tools-title" className={styles.h2}>
            The three pillars
          </h2>
        </div>
        {/* Cards use a stretched link: the title is the link (its name matches what's on screen),
            and its ::after covers the card so the whole card is clickable. */}
        <ul className={styles.grid}>
          {TOOLS.map((tool) => (
            <li key={tool.to} className={styles.tool}>
              <span className={styles.toolIcon}>
                <ToolIcon icon={tool.icon} />
              </span>
              <h3 className={styles.toolTitle}>
                <Link to={tool.to} className={styles.stretched}>
                  {tool.title}
                </Link>
              </h3>
              <p className={styles.toolLine}>{tool.line}</p>
              <span className={styles.cta} aria-hidden="true">
                {tool.cta} →
              </span>
            </li>
          ))}
        </ul>
        {/* Navbar "Campaign" links here (/#later). */}
        <p id="later" className={styles.later}>
          Later · {LATER.join(' · ')}
        </p>
      </section>

      <section className={styles.section} aria-labelledby="sets-title">
        <div className={styles.headingRow}>
          <div className={styles.headingStack}>
            <Eyebrow>Core sets</Eyebrow>
            <h2 id="sets-title" className={styles.h2}>
              Three boxes, one rulebook
            </h2>
          </div>
          <p className={styles.note}>Sunless City rules apply to every set.</p>
        </div>
        <ul className={styles.grid}>
          {SETS.map((set) => (
            <li key={set.short} className={styles.setCard}>
              <span className={styles.setHead}>
                <span>Core set</span>
                <span className={styles.setShort}>{set.short}</span>
              </span>
              <SetArt set={set} />
              <div className={styles.setText}>
                <h3 className={styles.setName}>
                  <Link to="/cards" className={styles.stretched}>
                    {set.name}
                  </Link>
                </h3>
                <p className={styles.setLine}>{set.line}</p>
              </div>
              <dl className={styles.counts} aria-busy={pending}>
                {COUNT_LABELS.map((label, i) => (
                  <div key={label} className={styles.count}>
                    <dt className={styles.countLabel}>{label}</dt>
                    <dd>
                      {counts ? (
                        counts[set.code][i]
                      ) : pending ? (
                        <span className={styles.countPending}>
                          <span className="visually-hidden">Loading</span>
                        </span>
                      ) : (
                        '—'
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

/** A set's art slot: one of its tiles, dimmed, with its main boss card in front. */
function SetArt({ set }: { set: CoreSet }) {
  return (
    <Frame className={styles.setArt}>
      <StoreImage className={styles.setTile} art={set.tile} width={1000} height={1000} />
      <span className={styles.setShade} />
      <StoreImage
        className={styles.setBoss}
        art={set.boss}
        alt={`${set.bossName} boss card`}
        width={611}
        height={850}
      />
    </Frame>
  );
}

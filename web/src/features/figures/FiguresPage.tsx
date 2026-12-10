import { useCallback, useId, useMemo } from 'react';
import { useFigures } from '@/shared/api/queries';
import { SET_CODES, SET_NAMES, shownSets, toggleSet } from '@/shared/lib/card-types';
import { useDraftText } from '@/shared/lib/use-draft-text';
import { useUrlValues } from '@/shared/lib/use-url-fields';
import { Atmosphere } from '@/shared/ui/Atmosphere';
import { CheckRow } from '@/shared/ui/CheckRow';
import { Frame } from '@/shared/ui/Frame';
import { PageHeader } from '@/shared/ui/PageHeader';
import { figureFields, figureSections, figureSetCounts } from './figures';
import { FigureTile } from './FigureTile';
import styles from './FiguresPage.module.css';

const SEARCH_DEBOUNCE_MS = 200;
/** Placeholder tiles while the figures load: about one row, so the page doesn't jump. */
const SKELETON_TILES = 5;

/** `/figures` (board FiguresAbyss): every class, enemy and boss figure, by kind. */
export function FiguresPage() {
  const { data: figures, isPending, isError } = useFigures();
  const setsLabelId = useId();
  const [filters, setFilters] = useUrlValues(figureFields);
  const shown = shownSets(filters.sets);

  const sections = figureSections(figures ?? [], filters);
  const setCounts = useMemo(() => (figures ? figureSetCounts(figures) : undefined), [figures]);
  const visible = sections.filter((s) => s.figures.length > 0);

  const commitSearch = useCallback(
    (q: string) => {
      setFilters({ q });
    },
    [setFilters],
  );
  const [draft, setDraft] = useDraftText(filters.q, commitSearch, SEARCH_DEBOUNCE_MS);

  return (
    <div className={styles.page}>
      <title>Figures · Bonfire Ledger</title>
      {/* Embers once the figures are in: the page's height is final then (no layout shift). */}
      <Atmosphere embers={!isPending} />

      <div className={styles.content}>
        <PageHeader
          glow
          crumbs={['Compendium', 'Figures']}
          title="Figures"
          lede="Hand-painted, shown from every side."
        />

        <div className={styles.layout}>
          <aside className={styles.rail} aria-label="Filters">
            <Frame className={styles.panel} role="group" aria-labelledby={setsLabelId}>
              <span id={setsLabelId} className={styles.panelTitle}>
                Core set
              </span>
              {SET_CODES.map((set) => {
                const on = shown.includes(set);
                return (
                  <CheckRow
                    key={set}
                    size="lg"
                    checked={on}
                    // The last ticked set stays: "no set" can't show anything.
                    disabled={on && shown.length === 1}
                    label={SET_NAMES[set].name}
                    count={setCounts?.[set]}
                    onChange={() => {
                      // From the latest URL, so two quick clicks both land.
                      setFilters((latest) => ({ sets: toggleSet(latest.sets, set) }));
                    }}
                  />
                );
              })}
            </Frame>
            <Frame className={styles.panel}>
              <label className={styles.searchField}>
                <span className={styles.panelTitle}>Search</span>
                <input
                  type="search"
                  className={styles.search}
                  value={draft}
                  placeholder="Figure name"
                  onChange={(e) => {
                    setDraft(e.target.value);
                  }}
                />
              </label>
            </Frame>
          </aside>

          <div className={styles.results} aria-busy={isPending}>
            <nav aria-label="Figure sections" className={styles.tabs}>
              {sections.map((section) => {
                const count = (
                  <span className={styles.tabCount}>{figures ? section.figures.length : '–'}</span>
                );
                // An empty section isn't rendered, so its tab has nowhere to go: plain text.
                return section.figures.length > 0 ? (
                  <a key={section.id} href={`#${section.id}`} className={styles.tab}>
                    {section.title}
                    {count}
                  </a>
                ) : (
                  <span key={section.id} className={styles.tab}>
                    {section.title}
                    {count}
                  </span>
                );
              })}
            </nav>

            {isPending && (
              <div className={styles.grid}>
                {Array.from({ length: SKELETON_TILES }, (_, i) => (
                  <span key={i} className={styles.skeleton} />
                ))}
              </div>
            )}
            {isError && <p className={styles.note}>The figures couldn't be loaded.</p>}
            {figures && visible.length === 0 && (
              <p className={styles.note}>
                Nothing stirs in the dark. No figures match these filters.
              </p>
            )}

            {visible.map((section) => (
              <section
                key={section.id}
                id={section.id}
                className={styles.section}
                aria-labelledby={`${section.id}-title`}
              >
                <div className={styles.sectionHead}>
                  <h2 id={`${section.id}-title`} className={styles.h2}>
                    {section.title}
                  </h2>
                  <span className={styles.painted}>{section.figures.length} painted</span>
                </div>
                <div className={styles.grid}>
                  {section.figures.map((figure) => (
                    <FigureTile key={figure.slug} figure={figure} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

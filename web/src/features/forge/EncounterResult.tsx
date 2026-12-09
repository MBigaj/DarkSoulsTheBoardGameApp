import { cx } from '@/shared/lib/cx';
import { lazy, Suspense, useRef, useState } from 'react';
import type { Enemy, ForgedEncounter, SpecialRule } from '@/shared/api/types';
import { useCatalog } from '@/shared/api/queries';
import { KEYWORD_NAMES, SET_NAMES } from '@/shared/lib/card-types';
import { DIFFICULTIES } from './controls';
import { EnemiesToPlace } from './EnemiesToPlace';
import { ForgeActions } from './ForgeActions';
import { EncounterMap } from './EncounterMap';
import styles from './EncounterResult.module.css';
import { enemyFallbackName } from './enemyNames';
import { SPAWN_NAMES, tileLabel } from './mapLayout';

const CardCloseUp = lazy(() => import('@/shared/ui/closeup/CardCloseUp'));

const ROMAN = { 1: 'I', 2: 'II', 3: 'III' } as const;
const plural = (n: number, one: string, many: string) => `${String(n)} ${n === 1 ? one : many}`;

/** Objective in words. Survive has no turn count yet: the draft contract doesn't carry one. */
function objectiveText(encounter: ForgedEncounter): string {
  const tiles = encounter.tiles.length;
  switch (encounter.objective) {
    case 'slay':
      if (tiles === 1) return 'Kill every enemy on the tile.';
      return tiles === 2
        ? 'Kill every enemy across both tiles.'
        : `Kill every enemy across all ${String(tiles)} tiles.`;
    case 'exit': {
      const exit = encounter.tiles.find((t) => t.nodes.some((n) => n.kind === 'exit'));
      return exit
        ? `Get every character onto the exit node on tile ${String(exit.tile)}.`
        : 'Get every character onto the exit node.';
    }
    case 'survive':
      return 'Survive.';
  }
}

/** "Timer 6", "Poison mist · tile 2"; free-text rules have no keyword tag. */
function ruleTag(rule: SpecialRule): string | null {
  if (!rule.keyword) return null;
  const name = KEYWORD_NAMES[rule.keyword];
  const withN = rule.n === undefined ? name : `${name} ${String(rule.n)}`;
  return rule.tile === undefined ? withN : `${withN} · tile ${String(rule.tile)}`;
}

/**
 * The forged encounter (ForgeFinal, 24 Nov): header, map and key, the enemies to place (cards that
 * open the close-up), objective and special rules. The picked enemy stays selected (outlined card,
 * pulsing marker) until another is picked; keyed by encounter, so a new one starts clear.
 */
export function EncounterResult({ encounter }: { encounter: ForgedEncounter }) {
  const catalog = useCatalog('enemy');
  const [selected, setSelected] = useState<number | null>(null);
  const [open, setOpen] = useState(false);
  const cardRefs = useRef(new Map<number, HTMLButtonElement>());
  const pick = (n: number) => {
    setSelected(n);
    setOpen(true);
  };
  const close = () => {
    setOpen(false);
    // Back to the card, also when the close-up was opened from its map marker (not a tab stop).
    const n = selected;
    requestAnimationFrame(() => {
      if (n !== null) cardRefs.current.get(n)?.focus();
    });
  };
  const enemies = new Map(
    catalog.cards
      .filter((card): card is Enemy => card.type === 'enemy')
      .map((card) => [card._id, card]),
  );
  const closeUp =
    selected === null
      ? undefined
      : encounter.enemies
          .map((enemy, i) => ({ n: i + 1, ...enemy }))
          .find((enemy) => enemy.n === selected);
  const level = DIFFICULTIES.find((d) => d.level === encounter.level);

  return (
    <>
      <div className={styles.frame}>
        <div className={styles.header}>
          <div className={styles.titles}>
            <span className={styles.eyebrow}>
              Level {ROMAN[encounter.level]} · {plural(encounter.tiles.length, 'tile', 'tiles')} ·{' '}
              {plural(encounter.partySize, 'player', 'players')}
            </span>
            <h2 className={styles.title}>{level?.name ?? `Level ${ROMAN[encounter.level]}`}</h2>
          </div>
          <span className={styles.sets}>
            {encounter.sets.map((set) => SET_NAMES[set].name).join(' · ')}
          </span>
        </div>

        <EncounterMap encounter={encounter} selected={selected} onPick={pick} />

        <ul className={styles.legend} aria-label="Map key">
          {(
            [
              ['start', 'Character start'],
              ['spawn', 'Enemy spawn'],
              ['terrain', 'Terrain'],
              ['doorway', 'Doorway'],
              ['exit', 'Exit'],
            ] as const
          ).map(([kind, label]) => (
            <li key={kind}>
              <span className={styles.swatch} data-kind={kind} aria-hidden="true" />
              {label}
            </li>
          ))}
        </ul>
      </div>

      <EnemiesToPlace
        encounter={encounter}
        cards={enemies}
        settled={catalog.complete || catalog.error !== null}
        failed={catalog.error !== null}
        selected={selected}
        onPick={pick}
        cardRefs={cardRefs}
      />

      <div className={styles.details}>
        <div className={styles.objective}>
          <h3 className={styles.label}>Objective</h3>
          <p>{objectiveText(encounter)}</p>
          {encounter.trial && <p className={styles.trial}>Trial — {encounter.trial.objective}</p>}
        </div>
        {encounter.specialRules.length > 0 && (
          <div className={styles.column}>
            <h3 className={styles.label}>Special rules</h3>
            <ul className={styles.rules}>
              {encounter.specialRules.map((rule, i) => {
                const tag = ruleTag(rule);
                return (
                  <li key={i}>
                    {tag && <span className={styles.rule}>{tag}</span>}
                    {rule.text && <span className={styles.ruleText}>{rule.text}</span>}
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>

      <ForgeActions id={encounter.id} />

      <p className={cx(styles.note, 'no-print')}>
        Real tiles from the data store, turned so their doorways meet. Enemies and terrain sit on
        each tile&apos;s printed spawn and terrain nodes; boss arenas are left out.
      </p>

      {open && closeUp && (
        <Suspense fallback={null}>
          <CardCloseUp
            key={closeUp.n}
            id={closeUp.enemyId}
            cached={enemies.get(closeUp.enemyId)}
            onClose={close}
            caption={{
              title: (
                <span className={styles.closeTitle}>
                  <span className={styles.closeBadge} aria-hidden="true">
                    {closeUp.n}
                  </span>
                  <span className="visually-hidden">Enemy {closeUp.n}: </span>
                  {enemies.get(closeUp.enemyId)?.name ?? enemyFallbackName(closeUp.enemyId)}
                </span>
              ),
              meta: closeUpMeta(encounter, closeUp, enemies.get(closeUp.enemyId)),
            }}
          />
        </Suspense>
      )}
    </>
  );
}

/** "Tile 1 · SC 3B · Primary spawn · Threat 3 · Health 1 · 2 models" (stats once the card is known). */
function closeUpMeta(
  encounter: ForgedEncounter,
  enemy: { tile: number; spawn: keyof typeof SPAWN_NAMES },
  card: Enemy | undefined,
): string {
  const tile = encounter.tiles.find((t) => t.tile === enemy.tile);
  return [
    `Tile ${String(enemy.tile)}`,
    tile ? tileLabel(tile.tileId) : null,
    SPAWN_NAMES[enemy.spawn],
    card ? `Threat ${String(card.threat)}` : null,
    card ? `Health ${String(card.health)}` : null,
    card ? `${String(card.models)} ${card.models === 1 ? 'model' : 'models'}` : null,
  ]
    .filter(Boolean)
    .join(' · ');
}

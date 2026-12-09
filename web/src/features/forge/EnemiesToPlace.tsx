import type { RefObject } from 'react';
import type { Enemy, ForgedEncounter } from '@/shared/api/types';
import { CardFace } from '@/shared/ui/CardFace';
import styles from './EnemiesToPlace.module.css';
import { enemyFallbackName } from './enemyNames';
import { enemyGroups, SPAWN_NAMES, terrainName, tileLabel } from './mapLayout';

type EnemiesToPlaceProps = {
  encounter: ForgedEncounter;
  /** Enemy cards by id; missing while the catalog loads, or if it failed. */
  cards: ReadonlyMap<string, Enemy>;
  /** True once the catalog has loaded or failed: a missing card then shows a name from its id. */
  settled: boolean;
  failed: boolean;
  selected: number | null;
  onPick: (n: number) => void;
  /** Card buttons by map number, so focus can go back to one after the close-up. */
  cardRefs: RefObject<Map<number, HTMLButtonElement>>;
};

const plural = (n: number, one: string, many: string) => `${String(n)} ${n === 1 ? one : many}`;

/**
 * ForgeFinal (24 Nov) "Enemies to place": the enemy cards grouped by tile, numbered as on the map,
 * then the terrain. A card opens the close-up; the selected one keeps an outline.
 */
export function EnemiesToPlace({
  encounter,
  cards,
  settled,
  failed,
  selected,
  onPick,
  cardRefs,
}: EnemiesToPlaceProps) {
  const groups = enemyGroups(encounter);
  const found = encounter.enemies.map((entry) => cards.get(entry.enemyId));
  // Models are on the cards: counted only once every card is known, never guessed.
  const models = found.every((card) => card !== undefined)
    ? found.reduce((sum, card) => sum + card.models, 0)
    : null;
  const counts = [
    plural(encounter.enemies.length, 'enemy', 'enemies'),
    models === null ? null : plural(models, 'model', 'models'),
  ].filter(Boolean);

  return (
    <section aria-labelledby="enemies-to-place" className={styles.panel}>
      <div className={styles.header}>
        <h3 id="enemies-to-place" className={styles.title}>
          Enemies to place
        </h3>
        <span className={styles.counts}>
          {counts.join(' · ')}
          <span className="no-print"> · click a card to look closer</span>
        </span>
      </div>
      {failed && <p className={styles.note}>Enemy details couldn&apos;t be loaded.</p>}

      <div className={styles.groups}>
        {groups.map((group) => {
          const tile = encounter.tiles.find((t) => t.tile === group.tile);
          return (
            <div
              key={group.tile}
              role="group"
              aria-labelledby={`place-tile-${String(group.tile)}`}
              className={styles.group}
            >
              <h4 id={`place-tile-${String(group.tile)}`} className={styles.groupLabel}>
                Tile {group.tile} · {tile ? tileLabel(tile.tileId) : ''}
              </h4>
              <div className={styles.cards}>
                {group.enemies.map((enemy) => {
                  const card = cards.get(enemy.enemyId);
                  const name =
                    card?.name ?? (settled ? enemyFallbackName(enemy.enemyId) : 'Loading…');
                  return (
                    <button
                      key={enemy.n}
                      ref={(el) => {
                        if (el) cardRefs.current.set(enemy.n, el);
                        else cardRefs.current.delete(enemy.n);
                      }}
                      type="button"
                      className={styles.card}
                      aria-pressed={selected === enemy.n}
                      aria-haspopup="dialog"
                      onClick={() => {
                        onPick(enemy.n);
                      }}
                    >
                      <span className={styles.face} aria-hidden="true">
                        <CardFace name={name} type="enemy" art={card?.art} />
                        <span className={styles.badge} aria-hidden="true">
                          {enemy.n}
                        </span>
                      </span>
                      <span className="visually-hidden">Enemy {enemy.n}: </span>
                      <span className={styles.name}>{name}</span>
                      <span className="visually-hidden">, </span>
                      <span className={styles.meta}>
                        {SPAWN_NAMES[enemy.spawn]}
                        {card && (
                          <>
                            <span aria-hidden="true">
                              {' '}
                              · T{card.threat} · HP {card.health}
                            </span>
                            <span className="visually-hidden">
                              , threat {card.threat}, health {card.health}
                            </span>
                          </>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {encounter.terrain.length > 0 && (
        <div className={styles.terrain}>
          <h4 className={styles.groupLabel}>Terrain</h4>
          <ul className={styles.terrainList}>
            {encounter.terrain.map((entry, i) => (
              <li key={i} className={styles.token}>
                <span className={styles.letter} aria-hidden="true">
                  {terrainName(entry.name).charAt(0)}
                </span>
                {terrainName(entry.name)}
                <span className={styles.tile}>
                  <span aria-hidden="true">T{entry.tile}</span>
                  <span className="visually-hidden">, tile {entry.tile}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

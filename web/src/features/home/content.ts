import type { Card } from '@/shared/api/types';
import { setCounts, type SetCode } from '@/shared/lib/card-types';

/**
 * Static Home content, from the board HomeAbyssMotion and the card data store.
 * Art and video come from the store (paths inside its images/ folder); none is committed to the repo.
 */

/** Hero dragon (DATA-02): the 30 s loop and its first frame, both 960 × 1600. */
export const DRAGON = {
  video: 'home/dragon-loop.mp4',
  poster: 'home/dragon-poster.webp',
  width: 960,
  height: 1600,
} as const;

export type Tool = {
  to: string;
  title: string;
  line: string;
  cta: string;
  icon: 'archive' | 'builder' | 'forge';
};

export const TOOLS: readonly Tool[] = [
  {
    to: '/cards',
    title: 'Card Archive',
    line: 'Every card in the three sets, filtered by set, type, stat requirement and dice.',
    cta: 'Browse the archive',
    icon: 'archive',
  },
  {
    to: '/characters',
    title: 'Character Builder',
    line: 'Build a party of four, buy stat tiers, equip cards and check expected damage.',
    cta: 'Build a party',
    icon: 'builder',
  },
  {
    to: '/forge',
    title: 'Encounter Forge',
    line: 'New encounters from every enemy, tile and terrain token in your pool, shared by link.',
    cta: 'Forge an encounter',
    icon: 'forge',
  },
];

export const LATER = ['Campaign Weaver', 'Game snapshots', 'Figurine viewer'] as const;

export type CoreSet = {
  code: SetCode;
  short: string;
  name: string;
  line: string;
  /** Store art: one of the set's tiles, behind… */
  tile: string;
  /** …its main boss card. */
  boss: string;
  bossName: string;
};

export const SETS: readonly CoreSet[] = [
  {
    code: 'sc',
    short: 'SC',
    name: 'Sunless City',
    line: 'Herald, Pyromancer, Warrior · Titanite Demon, Ornstein & Smough',
    tile: 'tiles/sc/2a.png',
    boss: 'sc/boss/executioner-smough.png',
    bossName: 'Executioner Smough',
  },
  {
    code: 'tog',
    short: 'ToG',
    name: 'Tomb of Giants',
    line: 'Cleric, Pyromancer, Thief · Black Knight, Gravelord Nito',
    tile: 'tiles/tog/3a.png',
    boss: 'tog/boss/gravelord-nito.png',
    bossName: 'Gravelord Nito',
  },
  {
    code: 'pwa',
    short: 'PWA',
    name: 'Painted World of Ariamis',
    line: 'Deprived, Mercenary, Sorcerer · Heavy Knight, Crossbreed Priscilla',
    tile: 'tiles/pwa/1a.png',
    boss: 'pwa/boss/crossbreed-priscilla.png',
    bossName: 'Crossbreed Priscilla',
  },
];

/** The count rows on a set card, in board order. */
export const COUNT_LABELS = [
  'Encounter cards',
  'Event cards',
  'Treasure cards',
  'Enemies + bosses',
] as const;

/**
 * Each set's count rows, from the whole catalog. A card printed in several sets (the store's
 * `shared` folder) counts in every set it ships in, as in the Archive's set filter.
 */
export function setCountRows(cards: readonly Card[]): Record<SetCode, readonly string[]> {
  const encounter = setCounts(cards, 'encounter');
  const event = setCounts(cards, 'event');
  const treasure = setCounts(cards, 'treasure');
  const enemy = setCounts(cards, 'enemy');
  const boss = setCounts(cards, 'boss');
  const rows = (set: SetCode) => [
    String(encounter[set]),
    String(event[set]),
    String(treasure[set]),
    `${String(enemy[set])} + ${String(boss[set])}`,
  ];
  return { sc: rows('sc'), tog: rows('tog'), pwa: rows('pwa') };
}

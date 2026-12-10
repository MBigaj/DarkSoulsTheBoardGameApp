import type { Card, SpecialRuleKeyword } from '@/shared/api/types';

/** The six card types, as stored in card JSON (`type`). */
export const CARD_TYPES = ['treasure', 'enemy', 'boss', 'behaviour', 'encounter', 'event'] as const;
export type CardType = (typeof CARD_TYPES)[number];

/** Core sets, as stored in card JSON (`set`). */
export const SET_CODES = ['sc', 'tog', 'pwa'] as const;
export type SetCode = (typeof SET_CODES)[number];

/** Display names: full, and the short code shown in tags ("ToG"). */
export const SET_NAMES: Record<SetCode, { name: string; short: string }> = {
  tog: { name: 'Tomb of Giants', short: 'ToG' },
  sc: { name: 'Sunless City', short: 'SC' },
  pwa: { name: 'Painted World of Ariamis', short: 'PWA' },
};

/** `set` on a card: a core set, or `shared` for a card printed in several (listed in `sets`). */
export type CardSet = SetCode | 'shared';

/** Every core set a card ships in: its `set`, or its `sets` when it's shared. */
export function cardSets(card: { set: CardSet; sets?: readonly SetCode[] }): readonly SetCode[] {
  if (card.set !== 'shared') return [card.set];
  return card.sets === undefined ? [] : card.sets;
}

/** Cards per core set, of one type or of all; a shared card counts under every set it ships in. */
export function setCounts(cards: readonly Card[], type?: CardType): Record<SetCode, number> {
  const counts = Object.fromEntries(SET_CODES.map((set) => [set, 0])) as Record<SetCode, number>;
  for (const card of cards) {
    if (type !== undefined && card.type !== type) continue;
    for (const set of cardSets(card)) counts[set] += 1;
  }
  return counts;
}

/** Attack/defence dice that appear on cards and in filters. */
export const DICE = ['black', 'blue', 'orange'] as const;
export type Die = (typeof DICE)[number];

/** Special-rule keywords on encounter cards (and forged encounters), as printed. */
export const KEYWORD_NAMES: Record<SpecialRuleKeyword, string> = {
  barrage: 'Barrage',
  bitterCold: 'Bitter cold',
  darkness: 'Darkness',
  eerie: 'Eerie',
  gang: 'Gang',
  hidden: 'Hidden',
  illusion: 'Illusion',
  mimic: 'Mimic',
  onslaught: 'Onslaught',
  poisonMist: 'Poison mist',
  snowstorm: 'Snowstorm',
  timer: 'Timer',
};

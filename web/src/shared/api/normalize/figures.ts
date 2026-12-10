/**
 * Raw figure JSON (`figures/{set}/{slug}.json`, store layout like the cards') → `FigureDef`.
 * A figure in several sets lives under `figures/shared/` with `set: "shared"` and `sets`, as
 * shared cards do; the domain type always carries `sets`.
 */
import { cardSets, SET_CODES, type CardSet, type SetCode } from '@/shared/lib/card-types';
import type { BossTier, FigureDef, FigureModel } from '../types';

type RawFigureBase = {
  slug: string;
  name: string;
  set: CardSet;
  /** Only on shared figures. */
  sets?: SetCode[];
  /** `null` (or absent) until the owner settles models. */
  model?: FigureModel | null;
};

/** No JSON schema yet (PROVISIONAL, plan M8): this is the agreed file shape. */
export type RawFigure = RawFigureBase &
  (
    | { kind: 'class'; classId: string }
    | { kind: 'enemy'; cardId: string }
    | { kind: 'boss'; tier: BossTier; cardId: string; boss: string }
  );

/** Sets in SET_CODES order, without repeats, so filters and labels read the same everywhere. */
function orderedSets(raw: RawFigureBase): SetCode[] {
  const sets = new Set(cardSets(raw));
  return SET_CODES.filter((set) => sets.has(set));
}

export function normalizeFigure(raw: RawFigure): FigureDef {
  const base = {
    slug: raw.slug,
    name: raw.name,
    sets: orderedSets(raw),
    model: raw.model ?? null,
  };
  // Copy only the fields of the figure's kind, so stray keys from the file never leak through.
  switch (raw.kind) {
    case 'class':
      return { ...base, kind: 'class', classId: raw.classId };
    case 'enemy':
      return { ...base, kind: 'enemy', cardId: raw.cardId };
    case 'boss':
      return { ...base, kind: 'boss', tier: raw.tier, cardId: raw.cardId, boss: raw.boss };
  }
}

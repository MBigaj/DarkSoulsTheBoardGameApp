/**
 * Figures index logic (board FiguresAbyss): sections by kind, the set and search filters (in the
 * URL), and counts. Pure, so the page only renders what this returns.
 */
import type { FigureDef } from '@/shared/api/types';
import { SET_CODES, shownSets, type SetCode } from '@/shared/lib/card-types';
import { list, text, type Values } from '@/shared/lib/url-state';

/** `?set=sc,tog&q=knight`. An empty `set` means every set, as in the Archive. */
export const figureFields = {
  sets: list('set', SET_CODES),
  q: text('q'),
};
export type FigureFilters = Values<typeof figureFields>;

export type SectionId = 'classes' | 'enemies' | 'mini-bosses' | 'main-bosses';

/** Sections in board order; the id is the in-page anchor. */
export const SECTIONS: readonly { id: SectionId; title: string; label: string }[] = [
  { id: 'classes', title: 'Character classes', label: 'Class' },
  { id: 'enemies', title: 'Enemies', label: 'Enemy' },
  { id: 'mini-bosses', title: 'Mini bosses', label: 'Mini boss' },
  { id: 'main-bosses', title: 'Main bosses', label: 'Main boss' },
];

export function sectionOf(figure: FigureDef): SectionId {
  switch (figure.kind) {
    case 'class':
      return 'classes';
    case 'enemy':
      return 'enemies';
    case 'boss':
      return figure.tier === 'mini' ? 'mini-bosses' : 'main-bosses';
  }
}

export function matchesFigure(figure: FigureDef, filters: FigureFilters): boolean {
  const sets = shownSets(filters.sets);
  if (!figure.sets.some((set) => sets.includes(set))) return false;
  const needle = filters.q.trim().toLowerCase();
  return needle === '' || figure.name.toLowerCase().includes(needle);
}

/** Box order, then name: the Sunless City figures first, as on the board. */
function compareFigures(a: FigureDef, b: FigureDef): number {
  const box = (f: FigureDef) => {
    const first = f.sets[0];
    return first === undefined ? SET_CODES.length : SET_CODES.indexOf(first);
  };
  return box(a) - box(b) || a.name.localeCompare(b.name);
}

export type FigureSection = (typeof SECTIONS)[number] & { figures: FigureDef[] };

/** Every section with its matching figures, sorted; empty sections included (tabs show 0). */
export function figureSections(
  figures: readonly FigureDef[],
  filters: FigureFilters,
): FigureSection[] {
  const shown = figures.filter((f) => matchesFigure(f, filters)).sort(compareFigures);
  return SECTIONS.map((section) => ({
    ...section,
    figures: shown.filter((f) => sectionOf(f) === section.id),
  }));
}

/** Figures per set, before filtering: a figure in two sets counts in both. */
export function figureSetCounts(figures: readonly FigureDef[]): Record<SetCode, number> {
  const counts = Object.fromEntries(SET_CODES.map((set) => [set, 0])) as Record<SetCode, number>;
  for (const figure of figures) for (const set of figure.sets) counts[set] += 1;
  return counts;
}

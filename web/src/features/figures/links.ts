import type { FigureDef } from '@/shared/api/types';

/** The boss page's figure panel, which `#figure` scrolls to. */
export const FIGURE_ANCHOR = 'figure';

/**
 * Where a figure's tile goes. A boss figure lives on its boss page (one page for Ornstein and
 * Smough, so both go there); every other figure has its own page.
 */
export function figureHref(figure: FigureDef): string {
  return figure.kind === 'boss'
    ? `/bosses/${encodeURIComponent(figure.boss)}#${FIGURE_ANCHOR}`
    : `/figures/${encodeURIComponent(figure.slug)}`;
}

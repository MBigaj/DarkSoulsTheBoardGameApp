import { describe, expect, it } from 'vitest';
import type { FigureDef } from '@/shared/api/types';
import { figureHref } from './links';

const base: Pick<FigureDef, 'name' | 'sets' | 'model'> = { name: 'X', sets: ['sc'], model: null };

describe('figureHref', () => {
  it.each<[string, FigureDef, string]>([
    [
      'class: its figure page',
      { ...base, slug: 'warrior', kind: 'class', classId: 'warrior' },
      '/figures/warrior',
    ],
    [
      'enemy: its figure page',
      { ...base, slug: 'sentinel', kind: 'enemy', cardId: 'sc-enemy-sentinel' },
      '/figures/sentinel',
    ],
    [
      'boss: the boss page figure panel, not its own slug',
      {
        ...base,
        slug: 'executioner-smough',
        kind: 'boss',
        tier: 'main',
        cardId: 'c',
        boss: 'ornstein-and-smough',
      },
      '/bosses/ornstein-and-smough#figure',
    ],
    [
      'odd characters are escaped',
      { ...base, slug: 'a b/c', kind: 'enemy', cardId: 'c' },
      '/figures/a%20b%2Fc',
    ],
  ])('%s', (_, figure, href) => {
    expect(figureHref(figure)).toBe(href);
  });
});

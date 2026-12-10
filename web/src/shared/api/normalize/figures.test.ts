import { describe, expect, it } from 'vitest';
import { normalizeFigure, type RawFigure } from './figures';

describe('normalizeFigure', () => {
  it.each<[string, RawFigure, string[]]>([
    [
      'one set',
      { slug: 'warrior', name: 'Warrior', kind: 'class', set: 'sc', classId: 'warrior' },
      ['sc'],
    ],
    [
      'shared: every set it ships in',
      {
        slug: 'pyromancer',
        name: 'Pyromancer',
        kind: 'class',
        set: 'shared',
        sets: ['sc', 'tog'],
        classId: 'pyromancer',
      },
      ['sc', 'tog'],
    ],
    [
      'shared: put in set order, repeats dropped',
      {
        slug: 'x',
        name: 'X',
        kind: 'enemy',
        set: 'shared',
        sets: ['pwa', 'sc', 'pwa'],
        cardId: 'sc-enemy-x',
      },
      ['sc', 'pwa'],
    ],
    [
      'shared without a list: no sets (never guessed)',
      { slug: 'x', name: 'X', kind: 'enemy', set: 'shared', cardId: 'sc-enemy-x' },
      [],
    ],
    [
      'a single-set figure ignores a stray sets list',
      { slug: 'x', name: 'X', kind: 'enemy', set: 'tog', sets: ['sc'], cardId: 'tog-enemy-x' },
      ['tog'],
    ],
  ])('sets: %s', (_, raw, sets) => {
    expect(normalizeFigure(raw).sets).toEqual(sets);
  });

  it('model: absent or null is null; a model passes through', () => {
    const raw = { slug: 'x', name: 'X', kind: 'enemy', set: 'sc', cardId: 'sc-enemy-x' } as const;
    expect(normalizeFigure(raw).model).toBeNull();
    expect(normalizeFigure({ ...raw, model: null }).model).toBeNull();
    expect(normalizeFigure({ ...raw, model: { src: 'figures/x.glb' } }).model).toEqual({
      src: 'figures/x.glb',
    });
  });

  it('keeps exactly the fields of its kind', () => {
    const raw = {
      slug: 'executioner-smough',
      name: 'Executioner Smough',
      kind: 'boss',
      set: 'sc',
      tier: 'main',
      cardId: 'sc-boss-executioner-smough',
      boss: 'ornstein-and-smough',
      model: null,
      classId: 'stray',
    } as RawFigure;
    expect(normalizeFigure(raw)).toEqual({
      slug: 'executioner-smough',
      name: 'Executioner Smough',
      kind: 'boss',
      sets: ['sc'],
      tier: 'main',
      cardId: 'sc-boss-executioner-smough',
      boss: 'ornstein-and-smough',
      model: null,
    });
  });
});

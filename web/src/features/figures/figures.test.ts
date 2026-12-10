import { describe, expect, it } from 'vitest';
import type { FigureDef } from '@/shared/api/types';
import { emptyValues, readParams } from '@/shared/lib/url-state';
import {
  figureFields,
  figureSections,
  figureSetCounts,
  matchesFigure,
  sectionOf,
  type FigureFilters,
} from './figures';

const fig = (name: string, sets: FigureDef['sets'], kind: Partial<FigureDef> = {}): FigureDef =>
  ({
    slug: name.toLowerCase().replaceAll(' ', '-'),
    name,
    sets,
    model: null,
    kind: 'enemy',
    cardId: `x-enemy-${name}`,
    ...kind,
  }) as FigureDef;

const warrior = fig('Warrior', ['sc'], { kind: 'class', classId: 'warrior' });
const pyromancer = fig('Pyromancer', ['sc', 'tog'], {
  kind: 'class',
  classId: 'pyromancer',
});
const cleric = fig('Cleric', ['tog'], { kind: 'class', classId: 'cleric' });
const sentinel = fig('Sentinel', ['sc']);
const snowRat = fig('Snow Rat', ['pwa']);
const boss = (name: string, sets: FigureDef['sets'], tier: 'mini' | 'main') =>
  fig(name, sets, { kind: 'boss', tier, boss: 'page', cardId: 'b' });
const titanite = boss('Titanite Demon', ['sc'], 'mini');
const heavy = boss('Heavy Knight', ['pwa'], 'mini');
const nito = boss('Gravelord Nito', ['tog'], 'main');
const noSet = fig('Lost', []);

const ALL = [nito, snowRat, cleric, heavy, sentinel, pyromancer, titanite, warrior, noSet];
const filters = (over: Partial<FigureFilters> = {}): FigureFilters => ({
  ...emptyValues(figureFields),
  ...over,
});
const names = (fs: readonly FigureDef[]) => fs.map((f) => f.name);

describe('sectionOf', () => {
  it.each([
    [warrior, 'classes'],
    [sentinel, 'enemies'],
    [titanite, 'mini-bosses'],
    [nito, 'main-bosses'],
  ] as const)('%o → %s', (figure, section) => {
    expect(sectionOf(figure)).toBe(section);
  });
});

describe('matchesFigure', () => {
  it.each<[string, FigureDef, Partial<FigureFilters>, boolean]>([
    ['no filters: every figure with a set', sentinel, {}, true],
    ['no filters: a figure in no set never shows', noSet, {}, false],
    ['set ticked', sentinel, { sets: ['sc'] }, true],
    ['set not ticked', sentinel, { sets: ['tog', 'pwa'] }, false],
    ['shared figure shows under either set', pyromancer, { sets: ['tog'] }, true],
    ['search: part of the name, any case', titanite, { q: 'DEMON' }, true],
    ['search: trimmed', titanite, { q: '  titan ' }, true],
    ['search: whitespace only is no search', titanite, { q: '   ' }, true],
    ['search: no match', titanite, { q: 'nito' }, false],
    ['set and search must both match', nito, { sets: ['sc'], q: 'nito' }, false],
  ])('%s', (_, figure, over, expected) => {
    expect(matchesFigure(figure, filters(over))).toBe(expected);
  });
});

describe('figureSections', () => {
  it('groups by kind in board order, box order then name inside', () => {
    const sections = figureSections(ALL, filters());
    expect(sections.map((s) => [s.id, names(s.figures)])).toEqual([
      ['classes', ['Pyromancer', 'Warrior', 'Cleric']],
      ['enemies', ['Sentinel', 'Snow Rat']],
      ['mini-bosses', ['Titanite Demon', 'Heavy Knight']],
      ['main-bosses', ['Gravelord Nito']],
    ]);
  });

  it('keeps empty sections (their tabs show 0)', () => {
    const sections = figureSections(ALL, filters({ sets: ['pwa'] }));
    expect(sections.map((s) => s.figures.length)).toEqual([0, 1, 1, 0]);
  });

  it('nothing matches: every section empty', () => {
    expect(figureSections(ALL, filters({ q: 'zzz' })).every((s) => s.figures.length === 0)).toBe(
      true,
    );
  });
});

describe('figureSetCounts', () => {
  it('counts a shared figure under each of its sets; ignores filters', () => {
    expect(figureSetCounts(ALL)).toEqual({ sc: 4, tog: 3, pwa: 2 });
    expect(figureSetCounts([])).toEqual({ sc: 0, tog: 0, pwa: 0 });
  });
});

describe('figureFields in the URL', () => {
  it.each([
    ['', { sets: [], q: '' }],
    ['set=tog,sc&q=+knight+', { sets: ['sc', 'tog'], q: 'knight' }],
    ['set=atlantis', { sets: [], q: '' }],
  ])('%s', (search, expected) => {
    expect(readParams(figureFields, new URLSearchParams(search))).toEqual(expected);
  });
});

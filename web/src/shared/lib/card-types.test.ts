import { describe, expect, it } from 'vitest';
import { shownSets, toggleSet, type SetCode } from './card-types';

describe('shownSets', () => {
  it.each<[SetCode[], readonly SetCode[]]>([
    [[], ['sc', 'tog', 'pwa']],
    [['tog'], ['tog']],
    [
      ['pwa', 'sc'],
      ['pwa', 'sc'],
    ],
  ])('%j → %j', (sets, shown) => {
    expect(shownSets(sets)).toEqual(shown);
  });
});

describe('toggleSet', () => {
  it.each<[string, SetCode[], SetCode, SetCode[]]>([
    ['untick one from all (empty = all)', [], 'tog', ['sc', 'pwa']],
    ['tick back to all: written as no filter', ['sc', 'pwa'], 'tog', []],
    ['result in set order, whatever the input order', ['pwa'], 'sc', ['sc', 'pwa']],
    ['untick down to the last set', ['sc', 'tog'], 'sc', ['tog']],
    ['untick the last set: empty, which means all', ['tog'], 'tog', []],
  ])('%s', (_, sets, set, next) => {
    expect(toggleSet(sets, set)).toEqual(next);
  });
});

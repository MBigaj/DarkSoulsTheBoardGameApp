import { describe, expect, it } from 'vitest';
import { byteRange } from './serve-images.ts';

describe('byteRange', () => {
  const size = 1000;
  it.each([
    ['no header', undefined, null],
    ['empty header', '', null],
    ['not bytes', 'items=0-10', null],
    ['several ranges (whole file instead)', 'bytes=0-10,20-30', null],
    ['no numbers', 'bytes=-', 'invalid'],
    ['start past the end', 'bytes=1000-', 'invalid'],
    ['start after end', 'bytes=50-10', 'invalid'],
    ['zero-length suffix', 'bytes=-0', 'invalid'],
    ['open end', 'bytes=0-', [0, 999]],
    ['Safari probe', 'bytes=0-1', [0, 1]],
    ['closed range', 'bytes=100-199', [100, 199]],
    ['end past the file is clamped', 'bytes=900-5000', [900, 999]],
    ['last byte', 'bytes=999-999', [999, 999]],
    ['suffix', 'bytes=-100', [900, 999]],
    ['suffix longer than the file', 'bytes=-5000', [0, 999]],
    ['spaces around', ' bytes=10-20 ', [10, 20]],
  ] as const)('%s', (_, header, expected) => {
    expect(byteRange(header, size)).toEqual(expected);
  });

  it('rejects any range of an empty file', () => {
    expect(byteRange('bytes=0-', 0)).toBe('invalid');
    expect(byteRange('bytes=-10', 0)).toBe('invalid');
  });
});

import { fc, test } from '@fast-check/vitest';
import { expect } from 'vitest';
import levenshtein from '../../src/utils/levehnstein';

// Textbook recursion: slow, but too short to get wrong.
function distanceNaive(a: string, b: string): number {
  if (a.length === 0) {
    return b.length;
  }
  if (b.length === 0) {
    return a.length;
  }
  const cost = a[0] === b[0] ? 0 : 1;
  return Math.min(
    distanceNaive(a.slice(1), b) + 1,
    distanceNaive(a, b.slice(1)) + 1,
    distanceNaive(a.slice(1), b.slice(1)) + cost,
  );
}

const short = fc.string({ unit: fc.constantFrom('a', 'b', 'c', 'A', 'B'), maxLength: 6 });

test.prop([short, short])('levenshtein agrees with the naive recursion', (a, b) => {
  expect(levenshtein(a, b)).toBe(distanceNaive(a.toLowerCase(), b.toLowerCase()));
});

test.prop([fc.string(), fc.string()])('levenshtein is symmetric', (a, b) => {
  expect(levenshtein(a, b)).toBe(levenshtein(b, a));
});

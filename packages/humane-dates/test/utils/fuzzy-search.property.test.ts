import { fc, test } from '@fast-check/vitest';
import { expect } from 'vitest';
import fuzzysearch from '../../src/utils/fuzzy-search';

function isSubsequence(needle: string, haystack: string): boolean {
  let j = 0;
  for (let i = 0; i < haystack.length && j < needle.length; i++) {
    if (haystack[i] === needle[j]) {
      j++;
    }
  }
  return j === needle.length;
}

const text = fc.string({ unit: fc.constantFrom('a', 'b', 'c', 'A', 'B'), maxLength: 8 });

test.prop([text, text])(
  'fuzzysearch is true exactly when the needle is a subsequence, ignoring case',
  (needle, haystack) => {
    expect(fuzzysearch(needle, haystack)).toBe(
      isSubsequence(needle.toLowerCase(), haystack.toLowerCase()),
    );
  },
);

import { test } from '@fast-check/vitest';
import { expect } from 'vitest';
import { en } from '../../src';
import { referenceDate, sentence } from '../arbitraries';

test.prop([sentence, referenceDate])(
  'every suggestion parses as one date that covers it',
  (text, reference) => {
    for (const suggestion of en.suggest(text, reference)) {
      const results = en.parse(suggestion, { referenceDate: reference });
      expect(results.map((result) => result.input)).toEqual([suggestion]);
    }
  },
);

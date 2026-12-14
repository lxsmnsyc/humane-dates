import { fc, test } from '@fast-check/vitest';
import { expect } from 'vitest';
import { en } from '../../src';
import { referenceDate, sentence } from '../arbitraries';

const input = fc.oneof(sentence, fc.string(), fc.string({ unit: 'binary' }));

test.prop([input, referenceDate])('parse never throws', (text, reference) => {
  en.parse(text, { referenceDate: reference });
});

test.prop([input, referenceDate])(
  'parse returns matches in order, without overlap, taken from the input',
  (text, reference) => {
    let cursor = 0;
    for (const result of en.parse(text, { referenceDate: reference })) {
      expect(result.input.length).toBeGreaterThan(0);
      const index = text.indexOf(result.input, cursor);
      expect(index).toBeGreaterThanOrEqual(cursor);
      cursor = index + result.input.length;
    }
  },
);

test.prop([sentence, referenceDate])(
  'parse resolves every match to a real date',
  (text, reference) => {
    for (const result of en.parse(text, { referenceDate: reference })) {
      expect(Number.isNaN(result.date.getTime())).toBe(false);
      expect(result.reference.getTime()).toBe(reference.getTime());
    }
  },
);

test.prop([sentence, referenceDate])(
  'parse gives the same result twice and leaves the reference date alone',
  (text, reference) => {
    const before = reference.getTime();
    const first = en.parse(text, { referenceDate: reference });
    const second = en.parse(text, { referenceDate: reference });
    expect(second).toEqual(first);
    expect(reference.getTime()).toBe(before);
  },
);

test.prop([sentence, referenceDate])('from returns the dates of parse', (text, reference) => {
  const dates = en.parse(text, { referenceDate: reference }).map((result) => result.date);
  expect(en.from(text, { referenceDate: reference })).toEqual(dates);
});

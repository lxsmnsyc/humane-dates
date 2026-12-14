import { fc } from '@fast-check/vitest';

// Words and marks the English grammar reads, so generated input reaches the
// date rules instead of being skipped token by token.
const VOCABULARY = [
  'today',
  'tomorrow',
  'yesterday',
  'now',
  'tonight',
  'noon',
  'midnight',
  'morning',
  'evening',
  'night',
  'the',
  'day',
  'of',
  'on',
  'at',
  'in',
  'an',
  'a',
  'and',
  'ago',
  'after',
  'before',
  'from',
  'later',
  'next',
  'last',
  'this',
  'half',
  'quarter',
  'past',
  'to',
  'o',
  'clock',
  'am',
  'pm',
  'friday',
  'sat',
  'monday',
  'december',
  'dec',
  'feb',
  'march',
  'sept',
  'week',
  'weeks',
  'days',
  'month',
  'months',
  'year',
  'years',
  'hour',
  'hours',
  'minutes',
  'seconds',
  '25th',
  '1st',
  ',',
  '.',
  ':',
  '/',
  '-',
  "'",
];

export const word = fc.oneof(
  { weight: 6, arbitrary: fc.constantFrom(...VOCABULARY) },
  { weight: 3, arbitrary: fc.integer({ min: 0, max: 2100 }).map(String) },
  { weight: 1, arbitrary: fc.string({ maxLength: 4 }) },
);

// A sentence of grammar words, numbers and noise.
export const sentence = fc.array(word, { maxLength: 12 }).chain((words) =>
  fc
    .array(fc.constantFrom(' ', '', '  ', '\n'), {
      minLength: words.length,
      maxLength: words.length,
    })
    .map((gaps) => {
      let out = '';
      for (let i = 0; i < words.length; i++) {
        out += words[i] + gaps[i];
      }
      return out;
    }),
);

// Reference dates across leap and common years, at any time of day.
export const referenceDate = fc.date({
  min: new Date(1990, 0, 1),
  max: new Date(2090, 11, 31),
  noInvalidDate: true,
});

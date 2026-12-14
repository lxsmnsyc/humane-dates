import { describe, expect, it } from 'vitest';
import { en } from '../src';

// Tuesday, September 15 2026, 10:30 local time. 2026 is not a leap year.
const TUESDAY = new Date(2026, 8, 15, 10, 30, 0);
// Tuesday, February 15 2028, 10:30 local time. 2028 is a leap year.
const LEAP = new Date(2028, 1, 15, 10, 30, 0);

// Suggestions that `en.parse` does not read back as one whole date.
function unparseable(input: string, referenceDate: Date): string[] {
  const rejected: string[] = [];
  for (const suggestion of en.suggest(input, referenceDate)) {
    const results = en.parse(suggestion, { referenceDate });
    if (results.length !== 1 || results[0].input !== suggestion) {
      rejected.push(suggestion);
    }
  }
  return rejected;
}

describe('suggest', () => {
  it('completes a partial date', () => {
    expect(en.suggest('5 j', TUESDAY)).toEqual(['5 June', '5 July', '5 January']);
  });

  it.each(['tomorrow', 'dec 25 2026'])('offers no 24:00 when completing %s', (input) => {
    expect(unparseable(input, TUESDAY)).toEqual([]);
  });

  it('offers February 29 only in leap years', () => {
    expect(en.suggest('', TUESDAY)).not.toContain('February 29');
    expect(en.suggest('', LEAP)).toContain('February 29');
  });

  it.each(['815', '142', '4661820'])('offers no out-of-range dates for %s', (input) => {
    expect(unparseable(input, TUESDAY)).toEqual([]);
  });
});

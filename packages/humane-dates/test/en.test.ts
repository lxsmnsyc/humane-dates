import { format } from 'date-fns';
import { describe, expect, it } from 'vitest';
import { en } from '../src';

// Tuesday, September 15 2026, 10:30 local time.
const TUESDAY = new Date(2026, 8, 15, 10, 30, 0);
// Sunday, September 13 2026, 10:30 local time.
const SUNDAY = new Date(2026, 8, 13, 10, 30, 0);

// Formats the only result, which must cover the whole input.
function resolve(input: string, referenceDate = TUESDAY): string | undefined {
  const results = en.parse(input, { referenceDate });
  if (results.length !== 1 || results[0].input !== input) {
    return undefined;
  }
  return format(results[0].date, 'yyyy-MM-dd HH:mm:ss');
}

type Case = [input: string, expected: string];

describe('dates', () => {
  it.each<Case>([
    ['today', '2026-09-15 10:30:00'],
    ['tomorrow', '2026-09-16 10:30:00'],
    ['yesterday', '2026-09-14 10:30:00'],
    ['the day after tomorrow', '2026-09-17 10:30:00'],
    ['day before yesterday', '2026-09-13 10:30:00'],
    ['december 25th', '2026-12-25 10:30:00'],
    ['25th december', '2026-12-25 10:30:00'],
    ['the 25th of december', '2026-12-25 10:30:00'],
    ['dec. 25', '2026-12-25 10:30:00'],
    ['sept 5', '2026-09-05 10:30:00'],
    ['dec 25th, 2026', '2026-12-25 10:30:00'],
    ["5 jan '27", '2027-01-05 10:30:00'],
    ['jun 2026', '2026-06-01 10:30:00'],
    ['2026 jun', '2026-06-01 10:30:00'],
    ['march', '2026-03-01 10:30:00'],
    ['the 20th', '2026-09-20 10:30:00'],
    ['friday, december 25', '2026-12-25 10:30:00'],
  ])('%s', (input, expected) => {
    expect(resolve(input)).toBe(expected);
  });
});

describe('numeric dates', () => {
  it.each<Case>([
    ['2026-12-25', '2026-12-25 10:30:00'],
    ['2026/12/25', '2026-12-25 10:30:00'],
    ['12/25/2026', '2026-12-25 10:30:00'],
    ['12/25/26', '2026-12-25 10:30:00'],
    ['12/25', '2026-12-25 10:30:00'],
    ['05/06/2026', '2026-05-06 10:30:00'],
    ['25/12/2026', '2026-12-25 10:30:00'],
  ])('%s', (input, expected) => {
    expect(resolve(input)).toBe(expected);
  });
});

describe('weekdays', () => {
  it.each<Case>([
    ['friday', '2026-09-18 10:30:00'],
    ['on friday', '2026-09-18 10:30:00'],
    ['on sat', '2026-09-19 10:30:00'],
    ['tuesday', '2026-09-15 10:30:00'],
    ['this friday', '2026-09-18 10:30:00'],
    ['next friday', '2026-09-25 10:30:00'],
    ['last friday', '2026-09-11 10:30:00'],
    ['this sunday', '2026-09-20 10:30:00'],
    ['next sunday', '2026-09-27 10:30:00'],
    ['last sunday', '2026-09-13 10:30:00'],
    ['friday this week', '2026-09-18 10:30:00'],
    ['friday next week', '2026-09-25 10:30:00'],
    ['next week friday', '2026-09-25 10:30:00'],
    ['next next friday', '2026-10-02 10:30:00'],
  ])('%s', (input, expected) => {
    expect(resolve(input)).toBe(expected);
  });

  it.each<Case>([
    ['this sunday', '2026-09-13 10:30:00'],
    ['next sunday', '2026-09-20 10:30:00'],
    ['last sunday', '2026-09-06 10:30:00'],
    ['sunday', '2026-09-13 10:30:00'],
  ])('%s on a sunday', (input, expected) => {
    expect(resolve(input, SUNDAY)).toBe(expected);
  });
});

describe('directional months and units', () => {
  it.each<Case>([
    ['this march', '2026-03-01 10:30:00'],
    ['next december', '2027-12-01 10:30:00'],
    ['last december', '2025-12-01 10:30:00'],
    ['last march 5th', '2025-03-05 10:30:00'],
    ['june this year', '2026-06-01 10:30:00'],
    ['jan 5 next year', '2027-01-05 10:30:00'],
    ['next year june 5', '2027-06-05 10:30:00'],
    ['next week', '2026-09-22 10:30:00'],
    ['last month', '2026-08-15 10:30:00'],
    ['next hour', '2026-09-15 11:30:00'],
  ])('%s', (input, expected) => {
    expect(resolve(input)).toBe(expected);
  });
});

describe('times', () => {
  it.each<Case>([
    ['5pm', '2026-09-15 17:00:00'],
    ['5:30 pm', '2026-09-15 17:30:00'],
    ['5:30:15 a.m.', '2026-09-15 05:30:15'],
    ['12 am', '2026-09-15 00:00:00'],
    ['12 pm', '2026-09-15 12:00:00'],
    ['0:00', '2026-09-15 00:00:00'],
    ['17:45', '2026-09-15 17:45:00'],
    ['noon', '2026-09-15 12:00:00'],
    ['midnight', '2026-09-15 00:00:00'],
    ['at 5', '2026-09-15 05:00:00'],
    ["5 o'clock", '2026-09-15 05:00:00'],
    ['half past 5', '2026-09-15 05:30:00'],
    ['quarter to noon', '2026-09-15 11:45:00'],
    ['10 past 6pm', '2026-09-15 18:10:00'],
    ['8 in the evening', '2026-09-15 20:00:00'],
    ['11:30 at night', '2026-09-15 23:30:00'],
    ['this morning', '2026-09-15 09:00:00'],
    ['tonight', '2026-09-15 21:00:00'],
    ['last night', '2026-09-14 21:00:00'],
  ])('%s', (input, expected) => {
    expect(resolve(input)).toBe(expected);
  });
});

describe('dates with times', () => {
  it.each<Case>([
    ['tomorrow at 5pm', '2026-09-16 17:00:00'],
    ['5pm tomorrow', '2026-09-16 17:00:00'],
    ['at noon on friday', '2026-09-18 12:00:00'],
    ['friday evening', '2026-09-18 18:00:00'],
    ['tomorrow at midnight', '2026-09-16 00:00:00'],
    ['jan 5 10am', '2026-01-05 10:00:00'],
  ])('%s', (input, expected) => {
    expect(resolve(input)).toBe(expected);
  });
});

describe('offsets', () => {
  it.each<Case>([
    ['in 5 days', '2026-09-20 10:30:00'],
    ['5 days ago', '2026-09-10 10:30:00'],
    ['a day ago', '2026-09-14 10:30:00'],
    ['in an hour', '2026-09-15 11:30:00'],
    ['in 1.5 hours', '2026-09-15 12:00:00'],
    ['half an hour ago', '2026-09-15 10:00:00'],
    ['2 weeks and 3 days ago', '2026-08-29 10:30:00'],
    ['1 hour, 30 minutes from now', '2026-09-15 12:00:00'],
    ['5 minutes later', '2026-09-15 10:35:00'],
    ['3 days after tomorrow', '2026-09-19 10:30:00'],
    ['3 days after next friday at 5pm', '2026-09-28 17:00:00'],
    ['in 2 weeks at 5pm', '2026-09-29 17:00:00'],
    ['2 days ago at noon', '2026-09-13 12:00:00'],
    ['3 years before jan 5', '2023-01-05 10:30:00'],
    ['3 days after 2 weeks from now', '2026-10-02 10:30:00'],
    ['2 days before 3 days ago', '2026-09-10 10:30:00'],
    ['1 day after 2 days after tomorrow', '2026-09-19 10:30:00'],
    ['3 days after 2 weeks from now at 5pm', '2026-10-02 17:00:00'],
    [
      '1 day after 1 day after 1 day after 1 day after 1 day after 1 day after tomorrow',
      '2026-09-22 10:30:00',
    ],
  ])('%s', (input, expected) => {
    expect(resolve(input)).toBe(expected);
  });
});

describe('rejected input', () => {
  it.each(['feb 31', '15pm', '5 amazing', '24:00', '13/13/2026', 'in 1.5 months'])(
    '%s',
    (input) => {
      expect(en.parse(input, { referenceDate: TUESDAY })).toEqual([]);
    },
  );
});

describe('parse', () => {
  it('finds dates inside a sentence', () => {
    const results = en.parse('lunch tomorrow at noon, then see you friday.', {
      referenceDate: TUESDAY,
    });
    expect(results.map((result) => result.input)).toEqual(['tomorrow at noon', 'friday']);
  });

  it('marks only the fields the input names', () => {
    const [date] = en.parse('december 25th', { referenceDate: TUESDAY });
    expect(date.specified).toEqual({
      year: false,
      month: true,
      day: true,
      hours: false,
      minutes: false,
      seconds: false,
    });
    const [time] = en.parse('tomorrow at 5pm', { referenceDate: TUESDAY });
    expect(time.specified).toEqual({
      year: true,
      month: true,
      day: true,
      hours: true,
      minutes: false,
      seconds: false,
    });
  });
});

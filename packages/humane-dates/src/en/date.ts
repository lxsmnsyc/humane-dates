import { addDays, getISODay } from 'date-fns';
import { type Parser, choice, map, optional, repeat, sequence } from '../core/combinators';
import {
  type DateUnit,
  type Resolver,
  add,
  isTimeUnit,
  setDate,
  setDateSpecified,
} from './extract';
import { apostrophe, integer, lookup, punct, word } from './terminals';
import {
  DIRECTIONS,
  MONTHS,
  MONTH_ABBREVIATIONS,
  UNITS,
  WEEKDAYS,
  WEEKDAY_ABBREVIATIONS,
} from './words';

// `next next week` adds up to 2.
export const directional: Parser<number> = map(repeat(lookup(DIRECTIONS)), (values) =>
  values.reduce((sum, value) => sum + value, 0),
);

const month = lookup(MONTHS, MONTH_ABBREVIATIONS);
const weekday = lookup(WEEKDAYS, WEEKDAY_ABBREVIATIONS);
const ordinal = word('st', 'nd', 'rd', 'th');
const day = map(sequence(integer(1, 31, 2), optional(ordinal)), ([value]) => value);
const fullYear = integer(1000, 9999, 4, 4);
const shortYear = map(sequence(apostrophe, integer(0, 99, 2, 2)), ([, value]) => 2000 + value);

interface DateParts {
  year?: number;
  yearOffset?: number;
  month?: number;
  day?: number;
}

const yearPart: Parser<DateParts> = choice<DateParts>(
  map(choice(fullYear, shortYear), (year) => ({ year })),
  map(sequence(word('year'), fullYear), ([, year]) => ({ year })),
  map(sequence(directional, word('year')), ([yearOffset]) => ({ yearOffset })),
);

const monthDay: Parser<DateParts> = choice(
  // december, dec 25th
  map(sequence(month, optional(day)), ([monthIndex, dayOfMonth]) => ({
    month: monthIndex,
    day: dayOfMonth,
  })),
  // 25th december, the 25th of december
  map(
    sequence(optional(word('the')), day, optional(word('of')), month),
    ([, dayOfMonth, , monthIndex]) => ({ month: monthIndex, day: dayOfMonth }),
  ),
);

const calendarDate: Parser<DateParts> = choice(
  // dec 25th, 2026 / june this year / 5 jan '27
  map(sequence(monthDay, optional(sequence(optional(punct(',')), yearPart))), ([parts, year]) => ({
    ...parts,
    ...year?.[1],
  })),
  // 2026 jun
  map(sequence(fullYear, month), ([year, monthIndex]) => ({ year, month: monthIndex })),
  // next year june 5
  map(
    sequence(directional, word('year'), month, optional(day)),
    ([yearOffset, , monthIndex, dayOfMonth]) => ({
      yearOffset,
      month: monthIndex,
      day: dayOfMonth,
    }),
  ),
  // the 25th
  map(sequence(word('the'), integer(1, 31, 2), ordinal), ([, dayOfMonth]) => ({ day: dayOfMonth })),
);

// Month first, unless the first number cannot be a month.
function monthFirst(first: number, second: number): DateParts | undefined {
  if (first > 12) {
    return second <= 12 ? { month: second - 1, day: first } : undefined;
  }
  return { month: first - 1, day: second };
}

const numericYear = choice(
  fullYear,
  map(integer(0, 99, 2, 2), (value) => 2000 + value),
);

const numericDate: Parser<DateParts> = choice<DateParts>(
  // 2026-12-25, 2026/12/25
  map(
    sequence(fullYear, punct('-', '/'), integer(1, 12, 2), punct('-', '/'), integer(1, 31, 2)),
    ([year, first, monthNumber, second, dayOfMonth]) =>
      first === second ? { year, month: monthNumber - 1, day: dayOfMonth } : undefined,
  ),
  // 12/25/2026, 25-12-26
  map(
    sequence(integer(1, 31, 2), punct('-', '/'), integer(1, 31, 2), punct('-', '/'), numericYear),
    ([a, first, b, second, year]) => {
      const parts = first === second ? monthFirst(a, b) : undefined;
      return parts ? { ...parts, year } : undefined;
    },
  ),
  // 12/25
  map(sequence(integer(1, 31, 2), punct('/'), integer(1, 31, 2)), ([a, , b]) => monthFirst(a, b)),
);

function resolveParts(parts: DateParts): Resolver {
  return (state) => {
    const year = parts.year ?? state.date.getFullYear() + (parts.yearOffset ?? 0);
    const monthIndex = parts.month ?? state.date.getMonth();
    // A month on its own points at its first day.
    const dayOfMonth = parts.day ?? (parts.month == null ? state.date.getDate() : 1);
    if (!setDate(state, year, monthIndex, dayOfMonth)) {
      return false;
    }
    if (parts.year != null || parts.yearOffset != null) {
      state.specified.year = true;
    }
    if (parts.month != null) {
      state.specified.month = true;
    }
    if (parts.day != null) {
      state.specified.day = true;
    }
    return true;
  };
}

// Without an offset this is the next occurrence, today included. With one,
// weeks run Monday to Sunday: `this sunday` is the end of the current week.
function resolveWeekday(target: number, weekOffset?: number): Resolver {
  return (state) => {
    const current = getISODay(state.date);
    const delta =
      weekOffset == null ? (target - current + 7) % 7 : target - current + weekOffset * 7;
    state.date = addDays(state.date, delta);
    setDateSpecified(state);
    return true;
  };
}

function resolveOffset(unit: DateUnit, offset: number): Resolver {
  return (state) => {
    add(state, unit, offset);
    setDateSpecified(state);
    return true;
  };
}

const relativeDays: Parser<number> = choice(
  map(word('today'), () => 0),
  map(word('tomorrow', 'tmr', 'tmrw'), () => 1),
  map(word('yesterday'), () => -1),
  map(sequence(optional(word('the')), word('day'), word('after'), word('tomorrow')), () => 2),
  map(sequence(optional(word('the')), word('day'), word('before'), word('yesterday')), () => -2),
);

const dateCore: Parser<Resolver> = choice(
  map(choice(calendarDate, numericDate), resolveParts),
  map(relativeDays, (offset) => resolveOffset('days', offset)),
  // next friday
  map(sequence(directional, weekday), ([offset, target]) => resolveWeekday(target, offset)),
  // friday next week
  map(sequence(weekday, optional(punct(',')), directional, word('week')), ([target, , offset]) =>
    resolveWeekday(target, offset),
  ),
  // next week friday
  map(sequence(directional, word('week'), optional(punct(',')), weekday), ([offset, , , target]) =>
    resolveWeekday(target, offset),
  ),
  // next december, last march 5th
  map(sequence(directional, month, optional(day)), ([yearOffset, monthIndex, dayOfMonth]) =>
    resolveParts({ yearOffset, month: monthIndex, day: dayOfMonth }),
  ),
  // next week, last month
  map(sequence(directional, lookup(UNITS)), ([offset, unit]) =>
    isTimeUnit(unit) ? undefined : resolveOffset(unit, offset),
  ),
  // friday, december 25
  map(sequence(weekday, optional(punct(',')), calendarDate), ([, , parts]) => resolveParts(parts)),
  // Bare weekdays must be spelled out, so words like `sat` and `sun` are not
  // read as dates.
  map(lookup(WEEKDAYS), (target) => resolveWeekday(target)),
);

export const date: Parser<Resolver> = choice(
  map(sequence(optional(word('on')), dateCore), ([, value]) => value),
  map(sequence(word('on'), weekday), ([, target]) => resolveWeekday(target)),
);

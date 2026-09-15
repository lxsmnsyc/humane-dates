import { type Parser, choice, map, optional, repeat, sequence } from '../core/combinators';
import {
  type Resolver,
  type Unit,
  add,
  isTimeUnit,
  setDateSpecified,
  setTimeSpecified,
} from './extract';
import { digits, integer, lookup, punct, word } from './terminals';
import { NUMBER_WORDS, UNITS, UNIT_ABBREVIATIONS } from './words';

export const unit: Parser<Unit> = lookup(UNITS, UNIT_ABBREVIATIONS);

const amount: Parser<number> = choice(
  integer(0, 999_999, 6),
  map(sequence(digits, punct('.'), digits), ([whole, , fraction]) =>
    Number.parseFloat(`${whole}.${fraction}`),
  ),
  lookup(NUMBER_WORDS),
);

export interface DurationTerm {
  amount: number;
  unit: Unit;
}

function hasCalendarUnit(value: Unit): boolean {
  return value === 'months' || value === 'years';
}

const term: Parser<DurationTerm> = choice(
  // Months and years vary in length, so they only take whole amounts.
  map(sequence(amount, unit), ([value, current]) =>
    Number.isInteger(value) || !hasCalendarUnit(current)
      ? { amount: value, unit: current }
      : undefined,
  ),
  // half an hour, half a year
  map(sequence(word('half'), word('a', 'an'), unit), ([, , current]): DurationTerm | undefined => {
    if (current === 'years') {
      return { amount: 6, unit: 'months' };
    }
    return current === 'months' ? undefined : { amount: 0.5, unit: current };
  }),
);

// 2 weeks, 3 days / 1 hour and 30 minutes
export const duration: Parser<DurationTerm[]> = repeat(
  term,
  optional(choice<unknown>(punct(','), word('and'), sequence(punct(','), word('and')))),
);

// Marks the date as specified, and the time too when `withTime` is set or a
// term is measured in hours, minutes or seconds.
export function resolveDuration(terms: DurationTerm[], sign: number, withTime: boolean): Resolver {
  return (state) => {
    for (const current of terms) {
      add(state, current.unit, sign * current.amount);
    }
    setDateSpecified(state);
    if (withTime || terms.some((current) => isTimeUnit(current.unit))) {
      setTimeSpecified(state);
    }
    return true;
  };
}

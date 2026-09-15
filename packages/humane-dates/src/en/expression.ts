import { addDays } from 'date-fns';
import { type Parser, choice, lazy, map, optional, sequence } from '../core/combinators';
import { date, directional } from './date';
import { duration, resolveDuration, unit } from './duration';
import {
  type Resolver,
  type TimeUnit,
  add,
  chain,
  isTimeUnit,
  setDateSpecified,
  setTimeSpecified,
} from './extract';
import { punct, word } from './terminals';
import { type Clock, clock, periodAfterDate, resolveClock, standalonePeriod, time } from './time';

function resolveNow(): Resolver {
  return (state) => {
    setDateSpecified(state);
    return true;
  };
}

// next 5pm, last noon. `last 5pm` said after 5pm means today.
function resolveDirectionalClock(offset: number, value: Clock): Resolver {
  return (state) => {
    const previousHours = state.date.getHours();
    resolveClock(value)(state);
    const days = offset < 0 && state.date.getHours() < previousHours ? offset + 1 : offset;
    state.date = addDays(state.date, days);
    setDateSpecified(state);
    return true;
  };
}

// next hour, last minute
function resolveDirectionalUnit(offset: number, value: TimeUnit): Resolver {
  return (state) => {
    add(state, value, offset);
    setDateSpecified(state);
    setTimeSpecified(state);
    return true;
  };
}

const base: Parser<Resolver> = choice(
  date,
  time,
  standalonePeriod,
  map(word('now'), resolveNow),
  // tomorrow at 5pm, friday evening
  map(
    sequence(date, optional(punct(',')), choice(time, periodAfterDate)),
    ([dateValue, , timeValue]) => chain(dateValue, timeValue),
  ),
  // 5pm tomorrow, at noon on friday
  map(sequence(time, optional(punct(',')), date), ([timeValue, , dateValue]) =>
    chain(dateValue, timeValue),
  ),
  map(sequence(directional, clock), ([offset, value]) => resolveDirectionalClock(offset, value)),
  map(sequence(directional, unit), ([offset, value]) =>
    isTimeUnit(value) ? resolveDirectionalUnit(offset, value) : undefined,
  ),
);

const offsetExpression: Parser<Resolver> = choice(
  // 2 weeks and 3 days ago
  map(sequence(duration, word('ago')), ([terms]) => resolveDuration(terms, -1, true)),
  // in an hour
  map(sequence(word('in'), duration), ([, terms]) => resolveDuration(terms, 1, true)),
  // 5 minutes later
  map(sequence(duration, word('later')), ([terms]) => resolveDuration(terms, 1, true)),
  // 3 days after next friday at 5pm, 5 minutes from now. The base can be
  // another offset, so `3 days after 2 weeks from now` reads as
  // `3 days after (2 weeks from now)`.
  map(
    sequence(
      duration,
      word('before', 'after', 'from', 'past'),
      choice(
        base,
        lazy(() => offsetExpression),
      ),
    ),
    ([terms, relation, target]) =>
      chain(target, resolveDuration(terms, relation === 'before' ? -1 : 1, false)),
  ),
);

const expression: Parser<Resolver> = choice(
  base,
  offsetExpression,
  // in 2 weeks at 5pm
  map(sequence(offsetExpression, optional(punct(',')), time), ([offset, , timeValue]) =>
    chain(offset, timeValue),
  ),
);

export default expression;

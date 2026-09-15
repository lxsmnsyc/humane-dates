import { addDays } from 'date-fns';
import { type Parser, choice, map, optional, sequence } from '../core/combinators';
import { type Resolver, setDateSpecified, setTime } from './extract';
import { apostrophe, integer, lookup, punct, word } from './terminals';
import { DAY_PERIODS } from './words';

export interface Clock {
  hours: number;
  minutes?: number;
  seconds?: number;
}

type Meridiem = 'am' | 'pm';

const meridiem: Parser<Meridiem> = choice(
  word('am', 'pm'),
  map(
    sequence(word('a', 'p'), punct('.'), word('m'), optional(punct('.'))),
    ([letter]): Meridiem => (letter === 'a' ? 'am' : 'pm'),
  ),
);

function toHours(hours: number, value: Meridiem): number {
  return (hours % 12) + (value === 'pm' ? 12 : 0);
}

const hour12 = integer(1, 12, 2);
const minute = integer(0, 59, 2, 2);

const minutesPart = map(
  sequence(punct(':'), minute, optional(sequence(punct(':'), minute))),
  ([, minutes, seconds]) => ({ minutes, seconds: seconds?.[1] }),
);

// 5pm, 5:30 pm, 5:30:15 a.m.
const clock12: Parser<Clock> = map(
  sequence(hour12, optional(minutesPart), meridiem),
  ([hours, rest, value]) => ({ ...rest, hours: toHours(hours, value) }),
);

// 0:00, 17:45, 17:45:30
const clock24: Parser<Clock> = map(sequence(integer(0, 23, 2), minutesPart), ([hours, rest]) => ({
  ...rest,
  hours,
}));

// 5 o'clock, 5 o'clock pm
const oclock: Parser<Clock> = map(
  sequence(
    hour12,
    choice<unknown>(sequence(word('o'), apostrophe, word('clock')), word('oclock')),
    optional(meridiem),
  ),
  ([hours, , value]) => ({ hours: value ? toHours(hours, value) : hours, minutes: 0 }),
);

const hourTarget: Parser<number> = choice(
  map(sequence(hour12, optional(meridiem)), ([hours, value]) =>
    value ? toHours(hours, value) : hours,
  ),
  map(word('noon', 'midday'), () => 12),
  map(word('midnight'), () => 0),
);

const casualMinutes: Parser<number> = choice(
  map(sequence(optional(word('a')), word('quarter')), () => 15),
  map(word('half'), () => 30),
  map(
    sequence(integer(1, 59, 2), optional(word('minute', 'minutes', 'min', 'mins'))),
    ([value]) => value,
  ),
);

// half past 5, quarter to noon, 10 past 6pm
const casual: Parser<Clock> = map(
  sequence(casualMinutes, word('past', 'to'), hourTarget),
  ([minutes, direction, hours]) => {
    const total = (hours * 60 + (direction === 'past' ? minutes : -minutes) + 1440) % 1440;
    return { hours: Math.floor(total / 60), minutes: total % 60 };
  },
);

// 8 in the evening, 11:30 at night
const clockInPeriod: Parser<Clock> = map(
  sequence(
    hour12,
    optional(minutesPart),
    choice<string>(
      map(
        sequence(word('in'), word('the'), word('morning', 'afternoon', 'evening')),
        (value) => value[2],
      ),
      map(sequence(word('at'), word('night')), (value) => value[1]),
    ),
  ),
  ([hours, rest, period]) => {
    const isMorning = period === 'morning' || (period === 'night' && (hours < 6 || hours === 12));
    return { ...rest, hours: toHours(hours, isMorning ? 'am' : 'pm') };
  },
);

const named: Parser<Clock> = choice(
  map(word('noon', 'midday'), () => ({ hours: 12, minutes: 0, seconds: 0 })),
  map(word('midnight'), () => ({ hours: 0, minutes: 0, seconds: 0 })),
);

export const clock: Parser<Clock> = choice(clock12, clock24, oclock, casual, clockInPeriod, named);

export function resolveClock(value: Clock): Resolver {
  return (state) => {
    setTime(state, value.hours, value.minutes, value.seconds);
    return true;
  };
}

export const time: Parser<Resolver> = choice(
  map(sequence(optional(word('at')), clock), ([, value]) => resolveClock(value)),
  // A bare hour needs `at` so plain numbers are not read as times.
  map(sequence(word('at'), integer(0, 23, 2)), ([, hours]) => resolveClock({ hours })),
);

const period = lookup(DAY_PERIODS);

function resolvePeriod(hours: number, dayOffset?: number): Resolver {
  return (state) => {
    if (dayOffset != null) {
      state.date = addDays(state.date, dayOffset);
      setDateSpecified(state);
    }
    setTime(state, hours);
    return true;
  };
}

// Follows a date: tomorrow morning, friday in the evening, monday at night.
export const periodAfterDate: Parser<Resolver> = map(
  sequence(optional(choice<unknown>(sequence(word('in'), word('the')), word('at'))), period),
  ([, hours]) => resolvePeriod(hours),
);

// Stands alone: tonight, this morning, last night, in the afternoon.
export const standalonePeriod: Parser<Resolver> = choice(
  map(word('tonight'), () => resolvePeriod(DAY_PERIODS.night, 0)),
  map(sequence(word('this'), period), ([, hours]) => resolvePeriod(hours, 0)),
  map(sequence(word('last'), word('night')), () => resolvePeriod(DAY_PERIODS.night, -1)),
  map(sequence(word('in'), word('the'), period), ([, , hours]) => resolvePeriod(hours)),
  map(sequence(word('at'), word('night')), () => resolvePeriod(DAY_PERIODS.night)),
);

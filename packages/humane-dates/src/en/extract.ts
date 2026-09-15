import {
  addDays,
  addHours,
  addMilliseconds,
  addMinutes,
  addMonths,
  addSeconds,
  addWeeks,
  addYears,
  getDaysInMonth,
} from 'date-fns';

export interface SpecifiedDateProperty {
  year: boolean;
  month: boolean;
  day: boolean;
  hours: boolean;
  minutes: boolean;
  seconds: boolean;
}

export interface ExtractedHumaneDate {
  date: Date;
  reference: Date;
  input: string;

  specified: SpecifiedDateProperty;
}

// Applies a parsed expression to the state. Returns `false` when the result
// is not a real date, such as February 31.
export type Resolver = (state: ExtractedHumaneDate) => boolean;

export function createExtractedHumaneDate(referenceDate: Date, input: string): ExtractedHumaneDate {
  return {
    date: new Date(referenceDate),
    reference: new Date(referenceDate),
    input,

    specified: {
      year: false,
      month: false,
      day: false,
      hours: false,
      minutes: false,
      seconds: false,
    },
  };
}

export function chain(...resolvers: Resolver[]): Resolver {
  return (state) => resolvers.every((resolve) => resolve(state));
}

export type DateUnit = 'days' | 'weeks' | 'months' | 'years';
export type TimeUnit = 'hours' | 'minutes' | 'seconds';
export type Unit = DateUnit | TimeUnit;

export function isTimeUnit(unit: Unit): unit is TimeUnit {
  return unit === 'hours' || unit === 'minutes' || unit === 'seconds';
}

const MILLISECONDS = {
  seconds: 1000,
  minutes: 60 * 1000,
  hours: 60 * 60 * 1000,
  days: 24 * 60 * 60 * 1000,
  weeks: 7 * 24 * 60 * 60 * 1000,
};

export function add(state: ExtractedHumaneDate, unit: Unit, amount: number): void {
  if (amount === 0) {
    return;
  }
  if (!Number.isInteger(amount) && unit !== 'months' && unit !== 'years') {
    state.date = addMilliseconds(state.date, Math.round(amount * MILLISECONDS[unit]));
    return;
  }
  switch (unit) {
    case 'seconds':
      state.date = addSeconds(state.date, amount);
      break;
    case 'minutes':
      state.date = addMinutes(state.date, amount);
      break;
    case 'hours':
      state.date = addHours(state.date, amount);
      break;
    case 'days':
      state.date = addDays(state.date, amount);
      break;
    case 'weeks':
      state.date = addWeeks(state.date, amount);
      break;
    case 'months':
      state.date = addMonths(state.date, amount);
      break;
    case 'years':
      state.date = addYears(state.date, amount);
      break;
  }
}

export function setDateSpecified(state: ExtractedHumaneDate): void {
  state.specified.year = true;
  state.specified.month = true;
  state.specified.day = true;
}

export function setTimeSpecified(state: ExtractedHumaneDate): void {
  state.specified.hours = true;
  state.specified.minutes = true;
  state.specified.seconds = true;
}

// Moves the date without touching the time. Returns `false` if the day does
// not exist in that month.
export function setDate(
  state: ExtractedHumaneDate,
  year: number,
  month: number,
  day: number,
): boolean {
  if (day < 1 || day > getDaysInMonth(new Date(year, month, 1))) {
    return false;
  }
  const next = new Date(state.date);
  next.setFullYear(year, month, day);
  state.date = next;
  return true;
}

// Sets the time of day. Fields that are not given are reset to zero but are
// not marked as specified.
export function setTime(
  state: ExtractedHumaneDate,
  hours: number,
  minutes?: number,
  seconds?: number,
): void {
  const next = new Date(state.date);
  next.setHours(hours, minutes ?? 0, seconds ?? 0, 0);
  state.date = next;
  state.specified.hours = true;
  if (minutes != null) {
    state.specified.minutes = true;
  }
  if (seconds != null) {
    state.specified.seconds = true;
  }
}

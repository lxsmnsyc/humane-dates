import type { Token } from './matcher';

export interface Match<T> {
  value: T;
  // Index of the first token after the match.
  end: number;
}

// A parser returns every way it can match at `start`, so callers can
// backtrack into shorter or alternative readings.
export type Parser<T> = (tokens: Token[], start: number) => Match<T>[];

type Values<T extends Parser<unknown>[]> = {
  [K in keyof T]: T[K] extends Parser<infer U> ? U : never;
};

export function token<T>(read: (current: Token) => T | undefined): Parser<T> {
  return (tokens, start) => {
    if (start < tokens.length) {
      const value = read(tokens[start]);
      if (value !== undefined) {
        return [{ value, end: start + 1 }];
      }
    }
    return [];
  };
}

export function sequence<T extends Parser<unknown>[]>(...parsers: T): Parser<Values<T>> {
  return (tokens, start) => {
    let states: Match<unknown[]>[] = [{ value: [], end: start }];
    for (const parser of parsers) {
      const next: Match<unknown[]>[] = [];
      for (const state of states) {
        for (const match of parser(tokens, state.end)) {
          next.push({ value: [...state.value, match.value], end: match.end });
        }
      }
      if (next.length === 0) {
        return [];
      }
      states = next;
    }
    // Each slot was filled by the parser at the same position in `parsers`.
    return states as Match<Values<T>>[];
  };
}

export function choice<T>(...parsers: Parser<T>[]): Parser<T> {
  return (tokens, start) => {
    const results: Match<T>[] = [];
    for (const parser of parsers) {
      for (const match of parser(tokens, start)) {
        results.push(match);
      }
    }
    return results;
  };
}

export function optional<T>(parser: Parser<T>): Parser<T | undefined> {
  return (tokens, start) => [...parser(tokens, start), { value: undefined, end: start }];
}

export function map<T, U>(parser: Parser<T>, transform: (value: T) => U | undefined): Parser<U> {
  return (tokens, start) => {
    const results: Match<U>[] = [];
    for (const match of parser(tokens, start)) {
      const value = transform(match.value);
      if (value !== undefined) {
        results.push({ value, end: match.end });
      }
    }
    return results;
  };
}

// Looks the parser up when it runs, so a rule can refer to itself.
export function lazy<T>(get: () => Parser<T>): Parser<T> {
  return (tokens, start) => get()(tokens, start);
}

// One or more `parser` matches, optionally split by `separator`.
export function repeat<T>(parser: Parser<T>, separator?: Parser<unknown>): Parser<T[]> {
  const rest: Parser<T> = separator
    ? map(sequence(separator, parser), ([, value]) => value)
    : parser;
  return (tokens, start) => {
    const results: Match<T[]>[] = [];
    let frontier: Match<T[]>[] = parser(tokens, start).map((match) => ({
      value: [match.value],
      end: match.end,
    }));
    while (frontier.length > 0) {
      const next: Match<T[]>[] = [];
      for (const state of frontier) {
        results.push(state);
        for (const match of rest(tokens, state.end)) {
          next.push({ value: [...state.value, match.value], end: match.end });
        }
      }
      frontier = next;
    }
    return results;
  };
}

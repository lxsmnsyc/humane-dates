import type { Match } from '../core/combinators';
import type { Token } from '../core/matcher';
import { type ExtractedHumaneDate, createExtractedHumaneDate } from './extract';
import expression from './expression';
import tokenize from './tokenizer';

export interface ParseHumaneDateOptions {
  referenceDate?: Date;
}

// Tries the longest readings at `start` first. When none of them is a real
// date, nothing matches here, so `feb 31` does not fall back to `feb`.
function resolveAt(
  input: string,
  tokens: Token[],
  start: number,
  referenceDate: Date,
): Match<ExtractedHumaneDate> | undefined {
  const matches = expression(tokens, start);
  let end = start;
  for (const match of matches) {
    end = Math.max(end, match.end);
  }
  if (end === start) {
    return undefined;
  }
  const substring = input.substring(tokens[start].start, tokens[end - 1].end);
  for (const match of matches) {
    if (match.end === end) {
      const state = createExtractedHumaneDate(referenceDate, substring);
      if (match.value(state)) {
        return { value: state, end };
      }
    }
  }
  return undefined;
}

export function parse(
  input: string,
  { referenceDate = new Date() }: ParseHumaneDateOptions = {},
): ExtractedHumaneDate[] {
  const tokens = tokenize(input);
  const results: ExtractedHumaneDate[] = [];
  let index = 0;
  while (index < tokens.length) {
    const resolved = resolveAt(input, tokens, index, referenceDate);
    if (resolved) {
      results.push(resolved.value);
      index = resolved.end;
    } else {
      index += 1;
    }
  }
  return results;
}

export interface FromHumaneDateOptions {
  referenceDate?: Date;
}

export function from(
  input: string,
  { referenceDate = new Date() }: FromHumaneDateOptions = {},
): Date[] {
  const dates: Date[] = [];
  const results = parse(input, {
    referenceDate,
  });

  for (let i = 0, len = results.length; i < len; i++) {
    dates.push(results[i].date);
  }
  return dates;
}

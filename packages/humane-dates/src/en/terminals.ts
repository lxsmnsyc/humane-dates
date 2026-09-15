import { type Parser, choice, map, optional, sequence, token } from '../core/combinators';

export function word<T extends string>(...values: T[]): Parser<T> {
  return token((current) => {
    if (current.tag !== 'word') {
      return undefined;
    }
    const lower = current.value.toLowerCase();
    return values.find((value) => value === lower);
  });
}

export function punct(...values: string[]): Parser<string> {
  return token((current) =>
    current.tag === 'punct' && values.includes(current.value) ? current.value : undefined,
  );
}

export const apostrophe = punct("'", '’');

export const digits: Parser<string> = token((current) =>
  current.tag === 'number' ? current.value : undefined,
);

export function integer(
  min: number,
  max: number,
  maxDigits: number,
  minDigits = 1,
): Parser<number> {
  return map(digits, (value) => {
    if (value.length < minDigits || value.length > maxDigits) {
      return undefined;
    }
    const parsed = Number.parseInt(value, 10);
    return parsed >= min && parsed <= max ? parsed : undefined;
  });
}

// Matches a word from `full`, or a word from `abbreviated` followed by an
// optional period.
export function lookup<T>(full: Record<string, T>, abbreviated: Record<string, T> = {}): Parser<T> {
  const fullTable = new Map(Object.entries(full));
  const abbreviatedTable = new Map(Object.entries(abbreviated));
  const read =
    (table: Map<string, T>): Parser<T> =>
    (tokens, start) =>
      token((current) =>
        current.tag === 'word' ? table.get(current.value.toLowerCase()) : undefined,
      )(tokens, start);
  return choice(
    read(fullTable),
    map(sequence(read(abbreviatedTable), optional(punct('.'))), ([value]) => value),
  );
}

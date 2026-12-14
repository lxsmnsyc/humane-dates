import { fc, test } from '@fast-check/vitest';
import { expect } from 'vitest';
import tokenize from '../../src/en/tokenizer';

const input = fc.oneof(fc.string(), fc.string({ unit: 'binary' }));

test.prop([input])('tokens keep every character except whitespace', (text) => {
  let joined = '';
  for (const token of tokenize(text)) {
    joined += token.value;
  }
  expect(joined).toBe(text.replace(/\s+/g, ''));
});

test.prop([input])('each token is the input slice it points at, in order', (text) => {
  let previousEnd = 0;
  for (const token of tokenize(text)) {
    expect(token.start).toBeGreaterThanOrEqual(previousEnd);
    expect(token.end).toBeGreaterThan(token.start);
    expect(text.slice(token.start, token.end)).toBe(token.value);
    expect(/\s/.test(token.value)).toBe(false);
    previousEnd = token.end;
  }
});

import { createFeed, moreFeed } from '../core/feed';
import { type Token, pattern } from '../core/matcher';

const TOKEN = [
  pattern('whitespace', '\\s+'),
  pattern('number', '[0-9]+'),
  pattern('word', '[a-zA-Z]+'),
  pattern('punct', '[^a-zA-Z0-9\\s]'),
];

// Splits input into words, numbers and single punctuation marks. Whitespace
// is dropped, so `5pm` and `5 pm` read the same.
export default function tokenize(input: string): Token[] {
  const tokens: Token[] = [];
  const feed = createFeed(input);
  const len = TOKEN.length;
  while (moreFeed(feed)) {
    for (let i = 0; i < len; i++) {
      const token = TOKEN[i](feed);
      if (token) {
        if (token.tag !== 'whitespace') {
          tokens.push(token);
        }
        break;
      }
    }
  }
  return tokens;
}

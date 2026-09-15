import { en } from './dist/index.js';

const parsed = en.parse('next friday', {
  referenceDate: new Date(),
});
console.log(parsed[0].date.toUTCString());
console.log(en.suggest('5 j'));

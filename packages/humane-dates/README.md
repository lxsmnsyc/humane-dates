# humane-dates

> Parse dates written in plain English

[![NPM](https://img.shields.io/npm/v/humane-dates.svg)](https://www.npmjs.com/package/humane-dates) [![JavaScript Style Guide](https://badgen.net/badge/code%20style/airbnb/ff5a5f?icon=airbnb)](https://github.com/airbnb/javascript)

## Install

```bash
npm install --save humane-dates
```

```bash
yarn add humane-dates
```

```bash
pnpm add humane-dates
```

## Usage

```js
import { en } from 'humane-dates';

const referenceDate = new Date(2026, 8, 15, 10, 30); // Tue Sep 15 2026, 10:30

en.from('lunch tomorrow at noon', { referenceDate });
// [Wed Sep 16 2026 12:00]

const [result] = en.parse('dec 25th', { referenceDate });
result.input; // 'dec 25th'
result.date; // Fri Dec 25 2026 10:30
result.specified; // { year: false, month: true, day: true, hours: false, ... }

en.suggest('5 j', referenceDate);
// ['5 June', '5 July', '5 January']
```

`parse` finds every date in the input and returns the matched text, the resolved date, and which fields the text actually named. Fields that were not named keep the value from `referenceDate`.

## Syntax

| Kind             | Examples                                                                                   |
| ---------------- | ------------------------------------------------------------------------------------------ |
| Days             | `today`, `tomorrow`, `the day after tomorrow`, `day before yesterday`                      |
| Calendar dates   | `december 25th`, `the 25th of december`, `dec 25, 2026`, `5 jan '27`, `jun 2026`, `march`  |
| Numeric dates    | `2026-12-25`, `12/25/2026`, `25/12/2026`, `12/25`                                          |
| Weekdays         | `friday`, `on sat`, `this friday`, `next friday`, `friday next week`                       |
| Directional      | `next december`, `last march 5th`, `june this year`, `next week`, `next hour`              |
| Times            | `5pm`, `5:30:15 a.m.`, `17:45`, `noon`, `midnight`, `at 5`, `5 o'clock`                    |
| Casual times     | `half past 5`, `quarter to noon`, `8 in the evening`, `11:30 at night`                     |
| Parts of the day | `this morning`, `tonight`, `last night`, `friday evening`                                  |
| Offsets          | `in an hour`, `5 days ago`, `2 weeks and 3 days ago`, `in 1.5 hours`, `5 minutes from now` |
| Combined         | `tomorrow at 5pm`, `5pm on friday`, `in 2 weeks at 5pm`, `3 days after next friday at 5pm` |
| Chained          | `3 days after 2 weeks from now`, `2 days before 3 days ago`                                |

Rules worth knowing:

- `this`, `next` and `last` pick the current, next or previous calendar week or year. Weeks start on Monday.
- A weekday on its own is its next occurrence, today included.
- A month without a day points at the first of that month.
- Slash dates are month first, unless the first number is over 12.
- Parts of the day resolve to 09:00 (morning), 15:00 (afternoon), 18:00 (evening) and 21:00 (night).
- Dates that do not exist, such as `feb 31`, are not returned.

## Sponsors

![Sponsors](https://github.com/lxsmnsyc/sponsors/blob/main/sponsors.svg?raw=true)

## License

MIT © [lxsmnsyc](https://github.com/lxsmnsyc)

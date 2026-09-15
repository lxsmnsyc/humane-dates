---
'humane-dates': minor
---

- The parser now tries every reading of the input and keeps the longest one, so `jan 5 10am` is January 5 at 10:00 instead of the year 10.
- Dates that do not exist, such as `feb 31`, are no longer returned.
- `12 am` is midnight, `midnight` is 00:00, and hours like `15pm` or `5 amazing` are no longer read as times.
- `this`, `next` and `last` now mean the current, next and previous calendar week or year. Weeks start on Monday.
- A month without a day, such as `march` or `next december`, points at the first day of that month.
- A trailing period no longer stops a match, so `see you friday.` finds `friday`.
- Numeric dates are supported: `2026-12-25`, `12/25/2026`, `25/12/2026` and `12/25`. Slash dates are read month first unless the first number is over 12.
- Weekdays on their own (`friday`, `on sat`), `a` and `an` (`in an hour`), spelled numbers up to twelve, `the day after tomorrow`, `the 25th of december`, two-digit years (`'27`) and abbreviations like `sept`, `tues` and `thurs` are supported. Abbreviated weekdays need `on`, `this`, `next` or `last` in front, so words like `sat` are not read as dates.
- Parts of the day are supported: `tonight`, `this morning`, `last night`, `friday evening` and `8 in the evening`.
- Casual times are supported: `at 5`, `5 o'clock`, `half past 5` and `quarter to noon`.
- Durations can be combined and use decimals: `2 weeks and 3 days ago`, `in 1.5 hours`, `half an hour ago`.
- Offsets can be followed by a time or anchored to a full date and time: `in 2 weeks at 5pm`, `3 days after next friday at 5pm`.
- Offsets can be chained, and each one is measured from the result of the next: `3 days after 2 weeks from now`.

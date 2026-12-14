---
'humane-dates': patch
---

`en.suggest` now returns only suggestions that `en.parse` reads back as one date. Before, it could offer `at 24:00`, `February 29` in a common year, and numbers out of range such as `May 142` or `in 4661820 days`.

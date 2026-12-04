# Moodboard: exam map (topic history)

Mobbin, iOS, standard mode, queries `activity heatmap`, `skills progress` (2026-12-03). Heat-map queries returned maps and finance tiles, not useful; structure taken from the progress lists. Structure only.

| Reference | What we take |
|---|---|
| [Imprint topic levels](https://mobbin.com/screens/ad06f5e2-6510-4da9-bda6-6adfacedb21a) | One row per topic: name, a thin bar underneath, a one-line meta on the end side. → topic rows with the year strip and the student's own accuracy. |
| [Open lifetime](https://mobbin.com/screens/4b007651-1507-4c44-9f28-ca99172b0723) | The period covered ("2026") stated plainly above the numbers, and a "select a year" affordance → our header states the years the history covers, never a future year. |
| [Cal AI progress](https://mobbin.com/screens/dc43f6be-c5f3-463f-9b39-1d7cb3fa3975) | A section title + one number + a start/goal line under a bar → own accuracy `3 / 5` with the bar. Streak flames and badges rejected. |

**Rejected:** colour heat tiles (colour-only meaning, and too strong a signal for small samples), maps, gamified badges.

**Resulting structure:** title «تاريخ الأسئلة» → one honest line: which papers it covers ("من 0 ورقة متحقق منها" when empty) and that it is history, not a forecast → backtest link → chapter sections → topic rows: name; year strip (one cell per covered year: filled = appeared, with marks, empty = did not appear); "ظهر في 3 من 5 سنوات · 12% من الدرجات"; own accuracy bar + `7 / 10`. Tap → bank filtered to the topic. Empty history keeps the rows (bank counts + own accuracy) and says why the history column is empty.

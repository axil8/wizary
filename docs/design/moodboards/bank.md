# Moodboard: bank list (chapters → questions)

Mobbin, iOS, standard mode, query `course lessons list` (2026-12-03). Structure only.

| Reference | What we take |
|---|---|
| [stoic. discovery](https://mobbin.com/screens/e2f7e022-e5e2-4661-9c5a-d23119a9cd8a) | Big section title, then numbered rows with a title and a one-line subtitle; number on the start side. → chapter rows. |
| [Headway picked for you](https://mobbin.com/screens/c286afd6-ca76-4d50-8d08-e613484d31c6) | Small uppercase-style meta under each title ("6 STEPS") → our `4 أسئلة` count, Regular, tertiary. |
| [Headspace course overview](https://mobbin.com/screens/7b8764c9-fc7c-4242-adad-24ab3e553dd4) | Progress shown as a compact strip at the top of a course → chapter progress bar on Home. Lock icons rejected (nothing is locked by chapter). |
| [Atoms lessons](https://mobbin.com/screens/13562a56-d404-48c3-bb21-b562ec075207) | Segmented control at the top of a list → our chapter chips (horizontal scroll, starts on the right in RTL). |

**Rejected:** game-map paths (Imprint), XP counters, gradient lesson cards.

**Resulting structure (Bank):** app bar → chapter chips (الكل, ف1 … ف7) → one card per topic with a hairline-divided list of question rows: first line of the statement (KaTeX), then meta `5 درجات · سهل` and the sample badge; chevron on the end side (mirrored). Four states: skeleton rows, empty ("لا توجد أسئلة في هذا الفصل بعد"), error with retry, populated.

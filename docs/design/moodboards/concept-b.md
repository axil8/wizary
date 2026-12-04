# Moodboard: Concept B, "Exam simulator" (محاكي الوزاري)

Mobbin MCP, iOS, mode standard, 4 Dec 2026. Queries: `exam timer`, `test score results`, `weekly report`.
Contract: `DESIGN.md`. B is allowed one darker "exam hall" surface for the timed paper (focus), still on wizary neutrals (`--n-900`), never pure black.

| Reference | What to take | What to leave |
|---|---|---|
| [Open: timer](https://mobbin.com/screens/1c76614e-d60e-4e2f-a515-d2c62d2a186a) | A full-screen countdown with nothing else; one quiet control. → exam-hall mode: `1:47:12` large in tabular figures. | Pure black. |
| [WHOOP: round timer](https://mobbin.com/screens/2b556fce-4fd5-4267-abe9-d1c7409595d3) | "Round 3/3" header + one finish button. → «السؤال 3 من 6» + «سلّمت الورقة». | Glow ring. |
| [Atoms: focus time](https://mobbin.com/screens/4529c952-0fc4-433c-a29c-8eb88540754a) | Setup in a sheet before the timer starts. → pre-exam checklist sheet (paper, pen, phone face-down). | Gradient numerals. |
| [Brainly: you scored 5 / 15](https://mobbin.com/screens/589c4de2-57d9-4dbe-8936-382eeb486e0d) | Score always shown **with its maximum**, then "Review answers". → `68 / 100`, then per-question review. | Mascot, "NICE ONE!", stickers. |
| [DoorDash: ✓ ✗ row](https://mobbin.com/screens/d3fb479d-6b72-4094-9501-01f9cc094cbd) | A row of per-question result marks. → per-question chips coloured **and labelled** (`6/10`). | Colour-only status. |
| [Fitbit: weekly bars](https://mobbin.com/screens/7468a225-2b00-45c6-9e6a-eeae089a3717) | One series of bars with a target line. → mock history: last papers as bars with the pass line at 50. | — |
| [Bevel: this week's changes](https://mobbin.com/screens/19de07f1-4e71-486a-8901-4d83e83f7bea) | Deltas per metric (▲/▼ with words). → "since your last paper": chapter deltas `+4` / `−2`. | — |

**Decisions for the prototype**
- "Ranking against your past self" = a bar chart of your own papers; no other students ever appear.
- The result screen leads with the tally `68 / 100`, then the paper as a grid of questions, then "where the marks went" by chapter.

# Moodboard: maths keypad for the free self-check

Pattern: a student types the result of each key step (from their paper) and the app checks it with code.
Mobbin, iOS, query "math keypad" (standard mode), 2026-12-05.

| Reference | What we take | What we leave |
|---|---|---|
| [Craft, code block](https://mobbin.com/screens/4aca3cec-9e8a-45f8-bc70-8a3687749e2b) | The typed line stays visible above the keys, in LTR, while the keypad is open. Symbols on keys, not words. | The full QWERTY layer: our students only need maths. |
| [Notion, equation](https://mobbin.com/screens/597ec612-a723-4769-891c-0b181fdec00c) | One clear "Done" action beside the field closes the keypad. | LaTeX source as the input language. Students type `√50`, not `\sqrt{50}`. |
| [Opal, answer all questions](https://mobbin.com/screens/3719ca66-9d12-44c0-a83e-041a342061ab) | Several answer boxes on one screen, the active one outlined in the accent; the keypad serves whichever box is active. | Dark glass styling. |
| [Fuse, enter amount](https://mobbin.com/screens/0709fdce-454d-4d0c-80ee-b5215d0fba0a) / [ANZ Plus](https://mobbin.com/screens/da4f237c-f2b3-47de-9ccc-2edeb8d045a8) | Big flat keys on a tinted tray, backspace on the end side of the last row, ≥ 44 px targets. | Letter sub-labels (ABC) under digits. |
| [Duolingo ABC, parent gate](https://mobbin.com/screens/e6128e52-cdb4-42ed-9f4a-b489881650c2) | Instant feedback on a typed answer. | Chunky toy buttons: we are an exam tool for 15–18-year-olds. |

Decisions
- A docked keypad (our own, `inputMode="none"` so the phone keyboard stays shut) over the tab bar, two layers: numbers and operators, then letters and relations (س ص, < > ≤ ≥, ±, ∞, brackets, جا جتا ظا).
- The keypad grid is LTR (maths reads left to right); its labels and the "تم" key follow the page.
- Each step is a card: «الخطوة 1 · درجتان», a one-line prompt for the shape of answer (value, equation, solutions, point, interval), then the field. Prose steps show the stored step with a checkbox instead.
- Result reuses the marking result rows: ✓ / ✗ / not reached, «حصلت على 1 من 2», and the stored step in the indigo tint when marks were lost.

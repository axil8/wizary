# Moodboard: home, mistakes notebook, mock exam

Mobbin, iOS, standard mode, queries `study app home`, `exam timer`, `flashcards review due` (2026-12-03). Structure only.

| Reference | What we take |
|---|---|
| [Atoms home](https://mobbin.com/screens/45490ced-5395-4240-acf6-f02a181520e1) | One "today" card on top with a clear single action, then the library below. → Home leads with «تمرين اليوم» (5 questions), not a dashboard. |
| [5 Minute Journal challenge](https://mobbin.com/screens/ca354fbc-af88-4b61-886b-f2e65388eaeb) | A short, numbered daily set with done/not-done state per item → today's 5 as a numbered list with ✓ for done. Streak counter rejected. |
| [Slack assigned to you](https://mobbin.com/screens/054dcddf-43f1-4e84-9d42-1ae63a06504b) | Filter segments (All / Open / Completed) and rows with a "due date" label → notebook: «للمراجعة اليوم» first, then «لاحقاً» with the date. |
| [Open timer](https://mobbin.com/screens/1c76614e-d60e-4e2f-a515-d2c62d2a186a) | A big `04:57` alone on a quiet screen, label top-start, one control. → mock exam timer in the app bar area, large tabular digits. |
| [stoic. timer](https://mobbin.com/screens/6f6cbec4-56cd-4eac-af61-c4e805bfa2c3) | Thin progress line plus "00:15 left" text — time remaining as text, not only a ring. |

**Rejected:** mascots and tool grids (Brainly), journey maps (Headway), coloured gradient cards.

**Resulting structure:**
- Home: greeting-free header with session line (free/PIN + markings left) and settings icon → «تمرين اليوم» card (5 numbered rows, due reviews first) → «تقدّمك بالفصول» (chapter rows with bar + `score / max`) → mock exam card → disclaimer.
- Mistakes: segmented «للمراجعة الآن» / «كل الأخطاء»; rows show question first line, box (`المراجعة 2 من 5`) and due date; empty state explains how questions get here.
- Mock: intro (questions, marks, minutes, sample badge) → running (timer + question list + "أنهيت") → self-marking per question with solution reveal → total tally.

# Moodboard: Concept C, "Teacher-powered" (مع أستاذك)

Mobbin MCP, iOS, mode standard, 4 Dec 2026. Queries: `class dashboard`, `weekly report`, `daily goal progress`.
Contract: `DESIGN.md`. The teacher surface is the only one with a table-like density; the student surface is the same loop as A.

| Reference | What to take | What to leave |
|---|---|---|
| [Jomo: squad today](https://mobbin.com/screens/7a616de2-4608-496a-84b6-7aecd8ff3d9c) | A small group header ("2 members") and a week strip of who did what. → class header «صف الأستاذ · 28 طالب» + days-active strip. | **Rank medals between people.** Students are never ranked against each other. |
| [MacroFactor: strategy](https://mobbin.com/screens/1b4ce7f7-79c4-4cd5-a8c4-a18cfd850ef2) | "7 days until check-in" as the anchor of a coach's page. → «الاختبار الصفّي بعد 3 أيام». | — |
| [Imprint: learning levels](https://mobbin.com/screens/9b9b488e-ebf9-48e7-88d4-bc11cc1cb41f) | Rows of topics, each with a bar and "N to next level". → class weak topics: share of marks lost per chapter. | Badges/achievements. |
| [Rover: your insights](https://mobbin.com/screens/ff0d392b-efb1-4d37-9e9b-b2e5bf18a4c9) | A plain, private business-insights page ("Only you can view this page"). → teacher page header: «هذه الصفحة لك فقط». | — |
| [Atoms: progress share](https://mobbin.com/screens/2308212f-1826-47b7-82ae-8ce316d85d60) | Card-level "Share" button. → teacher shares the weekly class summary to their Telegram channel (no names). | — |
| [Ladder: weekly bars](https://mobbin.com/screens/933b5f24-7f06-42cf-a5a2-c54aabdd5468) | "0 / 3d goal completed" summary + daily breakdown. → «18 من 28 طالب صحّحوا هذا الأسبوع». | Dark theme. |

**Decisions for the prototype**
- Students appear to the teacher as PIN numbers only (`#07`), with optional teacher-side nicknames stored **on the teacher's device only** (never sent to us).
- The teacher's hook is time saved: «صحّحنا 112 ورقة بدلاً عنك هذا الأسبوع».

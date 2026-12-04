# Moodboard: landing page + teacher pack page

Mobbin, standard mode, queries `education app landing` (web), `invite codes list` (iOS) (2026-12-03). Structure only.

| Reference | What we take |
|---|---|
| [Google Classroom landing](https://mobbin.com/screens/5077704e-9eec-4ba2-81f1-f68b87446ec3) | One-sentence promise as the display line, one supporting paragraph, two CTAs side by side (primary + outline), then sections that each answer one question. |
| [Snowflake getting started](https://mobbin.com/screens/620c1b18-a8ab-453e-a652-1ad8aa1c2749) | Three short "how it works" items with title + one line each → our three steps (solve on paper, photograph, see where marks went). |
| [WHOOP invite code](https://mobbin.com/screens/638be71a-4a4c-4ac0-8992-3bdae8ecfedf) | Code in a pill with a COPY button beside it → each PIN row: code (LTR, tabular) + copy. |
| [Muse invite](https://mobbin.com/screens/65fa40d8-8dc9-4728-aa18-a916fb82172c) | Code large and centred with a copy icon, then a plain sentence of rules and "uses left" → pack header: `12 / 25 مفعّل`, then rules (2 devices, season end). |

**Rejected:** marketing illustrations, mascots, testimonials we don't have, logos of schools.

**Resulting structure:**
- Landing (`/`): display line + paragraph + CTAs («ابدأ مجاناً», «للمدرّسين») → live demo card: a real worked result from the sample bank rendered with the same Result component, labelled «مثال» → three steps → what's honest about it (history not forecast, samples labelled, teacher-verified answers) → pricing via teachers → FAQ (details/summary) → disclaimer.
- Teachers (`/teachers`): what a pack is, three sizes with price per PIN, optional private label, buy → private link to keep + pay button.
- Teacher pack (`/teacher/:token`): status, activated count, copy-all, PIN rows with copy and activated badge. No student names anywhere.

---
name: wizary-design
system: studio
surface: product
direction: rtl
numerals: latin                     # always English digits 0–9, every language (see Content rules)
theme: wizary
description: Exam-prep web app for Iraqi grade-9 students facing the ministerial maths exam. Warm exam paper, one ink-indigo accent, and the mark tally (3 / 5) as the hero of every result.

colors:                             # semantic; runtime truth is apps/web/src/styles/tokens.css + wizary.css
  bg-page: "#F7F5F1"                # n-50, the paper the app sits on
  bg-primary: "#FFFFFF"             # sheets and cards
  bg-secondary: "#FCFBF9"
  text-primary: "#1B1815"
  text-secondary: "#5A5146"
  text-tertiary: "#625A4D"         # darkened 2026-12-07: 4.5:1 on the wash (look check)
  border-primary: "#E3DDD3"
  accent: "#4652C8"                 # ink indigo
  accent-hover: "#3A44AE"
  accent-tint: "#EEF0FB"
  on-accent: "#FFFFFF"
  success: "#1B9E5A"                # marks earned (status only)
  error: "#C53434"                  # marks lost (status only); darkened 2026-12-07 for 4.5:1 text
  warning: "#C9821A"                # sample-content label
typography:
  family: "IBM Plex Sans Arabic, system-ui, sans-serif"   # self-hosted via @fontsource, Latin glyphs included
  display: {size: 32px, weight: 700, lineHeight: 1.1, tracking: -0.02em}
  hero-numeral: {size: 48px, weight: 700, lineHeight: 1}  # the mark tally
  title:   {size: 20px, weight: 600, lineHeight: 1.3}
  body:    {size: 16px, weight: 400, lineHeight: 1.6}
  label:   {size: 13px, weight: 400, lineHeight: 1.5}
  value:   {size: 16px, weight: 600, lineHeight: 1.4}
spacing: {base: 4, scale: [4, 6, 8, 12, 16, 24, 32, 48, 64]}
rounded: {sm: 8px, md: 12px, lg: 16px, xl: 24px, full: 9999px}
elevation: {tiers: 2, shadow: "var(--lift-1) cards · var(--lift-2) floating bars and hero"}   # alive.css
motion: {ease: "cubic-bezier(.22,1,.36,1)", fast: 150ms, base: 200ms, slow: 300ms}
---

# Wizary (وزاري) — design contract

## Overview
A study tool for 14–15-year-olds on cheap Android phones over patchy data. They practise past-style ministerial questions, read a worked solution with marks per step, and photograph their own paper answer to see exactly which step lost marks. The feeling is a calm desk with a marked exam paper on it, in morning light: warm paper neutrals under a soft three-colour wash (indigo, peach, mint), white sheets that float on layered shadows, frosted bars, and an indigo-to-violet accent with a glow for the one thing to do next; green and red only for marks earned and lost. Alive, not loud (Zaid 2026-12-06: "it has to feel alive"). Not childish, not gamified: no mascots, no confetti, no streak flames. The one personality device is **the mark tally** (`3 / 5`), set large in tabular figures, the way a teacher circles the score at the top of a paper.

## System & inheritance
Runs on **studio**, theme `wizary`. Inherits components, states, spacing logic, RTL rules and process from `spine`. Tokens: `apps/web/src/styles/tokens.css` (verbatim copy of studio `default.css`) then `apps/web/src/styles/wizary.css` (the overrides below). Anything not listed = studio default.

## Tokens (overrides)
- Neutral ramp: studio's warm template ramp (paper), replacing the cool default.
- Accent ramp: ink indigo (`--a-500 #4652C8`); dark mode lifts to `--a-300`.
- `--bg-page` (new, theme-level): the paper surface screens sit on; sheets and cards use `--bg-primary`.
- Family: IBM Plex Sans Arabic for both scripts (self-hosted; no Google Fonts request).

## Observable decisions
- «Living paper» layer (`apps/web/src/styles/alive.css`, imported after `app.css`; mood board `docs/design/moodboards/alive.md`): fixed colour wash behind every screen; cards are 80% white, radius 20, `--lift-1`, no hairline; app bar and tab bar are frosted glass (blur only there and on sheets, for cheap phones); the tab bar floats 12px off the edges as a pill with the active tab in an accent pill; primary buttons, pressed chips and numbered dots use the accent gradient with a glow; the mark tally is set in the gradient with a soft halo; Home opens with a pastel hero card for today's questions; empty states show their icon in a soft gradient tile; screen content rises in once (8px, 420ms, staggered 40ms), off under reduced motion.
- Look check (`scripts/e2e/look.cjs`, 2026-12-07): every student screen at 390 px in light and dark is measured on real pixels for 4.5:1 text (3:1 large), maths reading left to right, 44 px targets and the disclaimer clearing the sticky button; lessons and cards on a slow phone and in airplane mode. Fixes it drove: darker grey text and red, darker amber/green label text in light, white text on the gradient button in dark, chips with a 44 px invisible touch area, extra room under screens with a sticky button. Rerun it after any alive.css change.
- `<html lang="ar" dir="rtl">`. Layout uses logical properties only (`margin-inline-start`, `inset-inline-end`, `text-align: start`); no `left`/`right` in CSS.
- Every number (marks, years, counts, PINs, dates) sits in `.num`: an LTR isolate with tabular figures. Digits are 0–9 only; the build fails if Arabic-Indic digits appear (`scripts/check-digits.mjs`).
- Maths renders with KaTeX inside `<span dir="ltr" class="math">`, so formulas read left-to-right inside right-to-left sentences.
- The mark tally (`awarded / max`) is the hero on the marking result and the question header: 48/700 numeral, max in Regular one step smaller, gap 6.
- Per-step marking rows: status icon on the start side (✓ green / ✗ red, never colour alone: each row also says «حصلت على 1 من 2»), the reason, then the corrected step in an indigo-tinted block.
- Sample content carries a visible amber «نموذج تجريبي» badge on every card and question, plus a one-line note that a teacher has not reviewed it yet. Nothing sample-sourced is ever labelled with a year or round.
- The exam map is labelled «تاريخ الأسئلة» (history) and always shows the years it covers. Words banned in UI and code: مرشحات, متوقع, توقعات, تسريبات, predicted, leak.
- The unofficial disclaimer «غير رسمي · لا علاقة له بوزارة التربية» is in the footer of Welcome, Settings and the landing page.
- Bottom tab bar (4 tabs: الرئيسية · البنك · الخريطة · أخطائي) on phones; becomes a top bar ≥ 1024px with a 1120px content column.
- Primary action is a sticky full-width button at the bottom on Question and Mark screens, padded for the home indicator.
- Lists have four states: skeleton (same row shape and count), empty (says why and what to do), error (says what failed and offers retry), populated.
- Sheets over modals, confirmations included (free this device, delete my data).

## Surfaces & components in use
Welcome · PIN entry (segmented 10-char input, `XXXXX-XXXXX`) · Home (chapter progress, today's 5) · Bank (chapter chips, question rows) · Question (statement, hint, stepwise solution with marks, sticky "صحّح حلّي") · Mark (camera/gallery picker, upload progress, result tally + step rows) · Exam map (topic rows with year strip) · Mistakes notebook (due-for-review list) · Mock exam (timer, self-marking) · Settings · Teacher pack page · Landing.
Kit components used: Button (primary / secondary / ghost), Chip, ListRow, Sheet, Badge, ProgressBar, Skeleton, EmptyState, TabBar, AppBar.

## Anti-patterns (named, product-specific)
- Never call anything "predicted", "مرشحة" or "leaked"; the map is history with dates.
- Never show sample content with a year, a round, or the word «وزاري» as if it were a real past question.
- Never show a score without its maximum (`3`, alone, is wrong; `3 / 5` is right).
- Never colour-only status: every ✓/✗ has words.
- No streaks, XP, badges, confetti, mascots or emoji.
- No personal data fields anywhere: no name, phone, email, school.

## Content rules
- Numbers are always English digits (0–9), in every language and on every surface, Arabic and RTL included. Never Arabic-Indic (٠١٢٣٤٥٦٧٨٩) or Persian (۰۱۲۳۴۵۶۷۸۹) digits, no locale exception.
- Iraqi-neutral Modern Standard Arabic: clear, short, verb-first CTAs («صحّح حلّي», «أدخل الرمز»). No heavy dialect in UI copy; tutor replies may be warmer.
- Marks: «درجة» / «درجات», shown as `awarded / max`. Dates: `YYYY-MM-DD` in records.
- All strings live in `apps/web/src/lib/strings.ts`.

## Known gaps
- Studio tokens are still a draft (graduation pass pending in design-ops); values may move.
- Dark mode: checked on Question and Landing at 390 (2026-12-04); other screens only in light.
- No Figma file yet; this build is code-first.
- Chapter and topic names follow the 2023+ grade-9 maths book as best known; a teacher must confirm them.

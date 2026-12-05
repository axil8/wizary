---
name: qubool-design
system: studio
surface: product
direction: rtl
numerals: latin                     # always English digits 0–9, every language
theme: qubool
description: Free Arabic-first web app that tells an Iraqi 6th-prep graduate which departments their معدل reaches across four admission channels, and helps order the official form. Warm paper, one deep teal, the معدل numeral as hero.

colors:                    # as shipped today — web/src/index.css @theme is the runtime truth
  bg-primary: "#faf7f2"    # paper
  bg-secondary: "#f3eee6"  # paper-2
  text-primary: "#1c1917"
  text-secondary: "#57534e"
  text-tertiary: "#a8a29e"
  border-primary: "#e7e0d5"
  accent: "#115e59"
  accent-hover: "#0d4f4a"
  accent-tint: "#e3efec"
  on-accent: "#ffffff"
  success: "#15803d"       # مضمونة
  warning: "#b45309"       # near / errors on input
typography:
  family: "IBM Plex Sans Arabic, Segoe UI, Noto Sans Arabic, system-ui, sans-serif"
  display: {size: 41.6px, weight: 700, lineHeight: 1.08, tracking: -0.022em}
  hero-numeral: {size: 54.4px, weight: 700, lineHeight: 1}
  body: {size: 15px, weight: 400, lineHeight: 1.6}
  label: {size: 13px, weight: 600}
rounded: {md: 12px, lg: 16px, full: 9999px}
elevation: {tiers: 2, card: "0 1px 2px rgba(28,25,23,.04), 0 1px 3px rgba(28,25,23,.03)", lift: "0 2px 4px rgba(28,25,23,.05), 0 8px 20px -6px rgba(28,25,23,.10)"}
motion: {ease: "cubic-bezier(.16,1,.3,1)", press: 140ms, rise: 420ms, sheet: 320ms}
---

# Qubool — design contract

## Overview
A free, no-signup web app for Iraqi 6th-preparatory graduates: type your معدل, see which departments it reaches in the general channel, موازي (private expense), مسائي (evening) and الأهلية, then order an official-form draft. Users are on cheap Androids over patchy data. **Accuracy is a safety property**: every number on screen comes from a ministry PDF, and wrong numbers change someone's next four years. One visual idea: warm paper, deep teal, and the student's own number as the hero.

## System & inheritance
Runs on **studio**, theme `qubool`. Inherits process, states, spacing logic and the RTL rules from `spine`. This file records the tokens as they ship in `web/src/index.css`; that file is the runtime truth.

## Tokens (overrides)
Above, in the frontmatter. Channel colours exist in code but are listed under Known gaps, because they conflict with studio's scarce-accent decision.

## Observable decisions
- RTL base (`dir="rtl"`); Latin digits sit in `.num` (LTR isolate, tabular). Counted Arabic nouns go through `plural()`.
- Academic years always print in full: `2025-2026`, never `2025`.
- Department names are **never truncated**. The name is the thing being chosen.
- Bands, never probabilities. Cutoffs move every year, so the UI never shows a predicted cutoff.
- Nothing is gated: no signup, paywall or form between a student and their result.
- Floating glass chrome only: header and pill tab bar (blur 24 + saturate 190%, bright inner top edge). Content surfaces are never glass.
- Sticky primary CTA sits above the tab bar at 360×640 as well (AUDIT P1).
- Lists get skeletons shaped like the real rows; `prefers-reduced-motion` turns off rise, sheet and shimmer.

## Surfaces & components in use
Home calculator (معدل numeral, track segmented control, province select, متميزين switch) · Results (band sections, search, filter chips) · CollegeRow card · CollegeSheet (3-year cutoff bars, other channels) · Form (ordered list, blocking-choice warning, PDF draft) · Ahli (private colleges + fees) · Guide · Onboarding · ConsentGate · PdfPaySheet · BottomNav.

## Anti-patterns (named, product-specific)
- Never show a probability or a "chance %".
- Never show a bare year (`2025`) for an academic year.
- Never truncate or ellipsize a department name.
- Never gate results behind consent-plus-signup; consent is one tick, once.
- Never ship a number that `harvest/verify.py` hasn't passed.

## Content rules
Numbers are always English digits (0–9), in every language and on every surface, Arabic and RTL included. Never Arabic-Indic (٠١٢٣٤٥٦٧٨٩) or Persian (۰۱۲۳۴۵۶۷۸۹) digits, no locale exception.

Iraqi Arabic, direct and warm ("وين أقبل بمعدلي؟"). IQD with thousands separators; fees say what they are ("بعد خصم 30%"). "غير رسمي · استرشادي" is always visible near results.

## Known gaps
- **Five accent hues on chrome.** Teal, violet (`--color-paid`), indigo (`--color-eve`) and cyan (`--color-ahli`) colour the channels, plus green for مضمونة. Studio's DECISIONS #3 (scarce-monochrome accent) says channels are categories, not status, so they should carry words and figures, not hues. Proposed: teal only; success and warning only for the band status, always paired with a word.
- **The margin isn't shown.** Rows show the cutoff (94.47), so the student subtracts. For a 94.5 student in Baghdad, 5 of the top 10 "ضمن مداك" rows clear the cutoff by less than 0.25 (+0.03 to +0.21) and look identical to comfortable ones. Proposed: lead each row with `+0.03 · على الحافة`.
- **The blocking-choice rule** is a paragraph above the list, not a line drawn at the row where it bites.
- Both proposals are prototyped in design-ops `examples/qubool-mobile.html` (real data, light + dark).
- The studio tokens themselves are still a draft (graduation pass pending), so the theme values above aren't frozen.

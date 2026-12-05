---
name: design-md
description: Write, update, or consume a per-repo DESIGN.md — the single file that tells any agent (Claude Code, Cursor, cloud) which design system a project runs on (baly | studio), its token overrides, and its observable design decisions. Follows the Vercel design.md and getdesign.md conventions (frontmatter tokens + prose + anti-patterns + known gaps). Use when starting a new project, onboarding a client brand, adding design context to an existing repo, or when a repo's DESIGN.md is missing/stale. Pairs with spine (routing + process) and taste (laws).
---

# design-md

Every product repo gets one `DESIGN.md` at its root. It is thin: it names the system and swaps tokens. It never restates the process (`spine`) or the laws (`taste`).

## When to write one

- New freelance/personal project → `system: studio`, theme from the client's brand.
- New Baly app/surface → `system: baly`, overrides are almost always empty (surface name only).
- Existing repo with no DESIGN.md → audit the code for its actual tokens/fonts first (grep `--`, `font-family`, `tailwind.config`), then write what *is*, then what *should be* under "Known gaps."

## Procedure

1. **Discover.** Read the repo (stack, existing CSS variables, Tailwind config, fonts, components). Read the brief / brand assets if given. Never invent a palette when one exists in code or Figma.
2. **Choose the system** per `spine` §1. Say it.
3. **Fill the template** at `templates/DESIGN.md` (design-ops repo root; also reproduced below). Frontmatter = machine-readable tokens. Prose = observable decisions an agent can verify. Anti-patterns = named, specific to this product. Known gaps = honest.
4. **Wire tokens.** Create/point to `tokens.css` (studio: copy `systems/studio/tokens/_template.css`, fill; baly: import the system's `tokens.css`). The DESIGN.md frontmatter and `tokens.css` must agree — the CSS is the runtime truth, the frontmatter is the agent's summary.
5. **Add the agent hooks** so every tool reads it:
   - `CLAUDE.md`: `Design: read DESIGN.md first; it selects the design system (spine skill) and token overrides.`
   - `.cursor/rules/design.mdc` (alwaysApply): same sentence.
   - `AGENTS.md` if the repo uses it: same sentence.
6. **Report** what was discovered vs decided, and list open questions for the client/owner.

**Every DESIGN.md carries the numerals rule** (`numerals: latin` in the frontmatter and the line under Content rules). When you write or update one, add it if it is missing. It is a standing rule from Zaid, not a per-project choice.

## Template (kept in sync with `templates/DESIGN.md`)

```md
---
name: <project>-design
system: studio | baly
surface: product | dashboard | marketing | admin
direction: rtl | ltr | both
numerals: latin                     # always English digits 0–9, every language (see Content rules)
theme: <slug>                       # studio only — name of the token theme
description: <two lines: what this is, who it is for, and the one visual idea>

colors:                             # semantic only; values from tokens.css
  bg-primary: "#"
  bg-secondary: "#"
  text-primary: "#"
  text-secondary: "#"
  text-tertiary: "#"
  border-primary: "#"
  accent: "#"
  accent-hover: "#"
  on-accent: "#"
  success: "#"
  error: "#"
  warning: "#"
typography:
  family: "<Family>, system-ui, sans-serif"
  display: {size: 32px, weight: 700, lineHeight: 1.1, tracking: -0.02em}
  title:   {size: 20px, weight: 600, lineHeight: 1.2}
  body:    {size: 16px, weight: 400, lineHeight: 1.5}
  label:   {size: 12px, weight: 400, lineHeight: 1.4}
  value:   {size: 16px, weight: 600, lineHeight: 1.4}
spacing: {base: 4, scale: [4, 8, 12, 16, 24, 32, 48, 64]}
rounded: {sm: 8px, md: 12px, lg: 16px, full: 9999px}
elevation: {tiers: 1, shadow: "0 4px 12px rgba(0,0,0,.08)"}
motion: {ease: "cubic-bezier(.22,1,.36,1)", fast: 150ms, base: 200ms, slow: 300ms}
---

# <Project> — design contract

## Overview
<What the product is, the reader/user, the one visual idea (e.g. "warm dark boutique, bottle imagery is the hero"). 5–8 lines.>

## System & inheritance
Runs on **<system>**. Inherits components, states, spacing logic, RTL rules and process from `spine`. This file only overrides what is listed under Tokens. Anything not mentioned = system default.

## Tokens (overrides)
<Only the deltas from the system default theme. Studio: name the theme file `tokens/<slug>.css`. Baly: "none".>

## Observable decisions
<Specific, checkable rules an agent can verify in a screenshot or the DOM, e.g. "product cards have no border; separation is 12px of surface", "prices are tabular Semibold 16 with the unit Regular 12 at 6px", "sheets over modals everywhere except destructive confirm".>

## Surfaces & components in use
<List of the 5–15 components this product actually uses, with any product-specific rule.>

## Anti-patterns (named, product-specific)
<e.g. "no 'gap tracker' as four stat tiles — it is one list", "never show scraped prices as local prices".>

## Content rules
- Numbers are always English digits (0–9), in every language and on every surface, Arabic and RTL included. Never Arabic-Indic (٠١٢٣٤٥٦٧٨٩) or Persian (۰۱۲۳۴۵۶۷۸۹) digits, no locale exception.
<Language, tone, number/currency/date formats, string centralization.>

## Known gaps
<What is undecided or inconsistent today. Honest.>
```

## Consuming a DESIGN.md (any agent)

1. Read frontmatter → `system`, `direction`, `theme`. Load `spine`, route to that system.
2. Apply overrides from "Tokens" on top of the system's `tokens.css`. Never apply them to the other system.
3. Treat "Observable decisions" as tests: verify them in the audit checklist.
4. If the file is stale (code contradicts it), say so and propose the edit; don't silently follow the code.

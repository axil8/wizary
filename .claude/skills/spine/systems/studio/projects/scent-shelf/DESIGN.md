---
name: scent-shelf-design
system: studio
surface: product
direction: ltr
numerals: latin                     # always English digits 0–9, every language
theme: scent-shelf
description: Personal perfume-collection app for two users. Warm near-black boutique, bottle imagery is the hero, one amber accent.
colors: {bg-primary: "#14110F", bg-secondary: "#1C1815", text-primary: "#F3EDE6", text-secondary: "#B8AFA5", text-tertiary: "#7E756C", border-primary: "#3A332C", accent: "#D9A15A", accent-hover: "#E6B472", on-accent: "#14110F"}
typography: {family: "Inter Tight, system-ui, sans-serif", display: {size: 32px, weight: 600, lineHeight: 1.1, tracking: -0.02em}, body: {size: 16px, weight: 400, lineHeight: 1.5}}
rounded: {sm: 8px, md: 14px, lg: 20px, full: 9999px}
---

# Scent Shelf — design contract (studio project)

A personal perfume-collection web app for exactly two users (Zaid and his girlfriend). Three shelves — His, Hers, Shared. Hobby/couple app: simple over scalable, obvious over clever.

- **Users:** Zaid (will judge the UI professionally) and a non-technical partner (every flow obvious with zero explanation). Both primarily on phones.
- **Language:** English v1, LTR. Strings centralized so Arabic/RTL can come later.
- **Location:** Iraq — prices are manual IQD fields with a USD display toggle.
- **Stack:** FastAPI + SQLite `/server`, Vite + React + Tailwind `/web`. Project rules live in that repo's `CLAUDE.md` and `perfume-app-plan.md`; this profile covers only the visual language.

## Feel

Modern fragrance boutique. Generous whitespace, large bottle imagery, one accent color. The **accord bars and the note pyramid (Top / Heart / Base)** are the hero of the detail page. Dark mode default; light mode optional.

## Tokens (overrides on studio default → `web/src/tokens/scent-shelf.css`, imported after `default.css`)

```css
:root {
  --font-sans: 'Inter Tight', system-ui, sans-serif;      /* or a similar humanist grotesk; one family only */
  --font-display: 'Fraunces', Georgia, serif;             /* optional: perfume names / shelf titles only */

  /* dark (default) — deep warm near-black, never #000 */
  --bg-primary:   #14110F;
  --bg-secondary: #1C1815;
  --bg-tertiary:  #262119;
  --bg-elevated:  #2E2822;
  --text-primary:   #F3EDE6;
  --text-secondary: #B8AFA5;
  --text-tertiary:  #7E756C;
  --border-primary: #3A332C;
  --border-secondary: #2A2521;
  --accent:         #D9A15A;   /* warm amber — the single accent */
  --accent-hover:   #E6B472;
  --accent-tint:    rgba(217,161,90,.14);
  --success: #7BB47E; --error: #D9736A; --warning: #D9A15A;

  --space-1: 4px; --space-2: 8px; --space-3: 12px; --space-4: 16px; --space-6: 24px; --space-8: 32px; --space-12: 48px;
  --radius-sm: 8px; --radius-md: 14px; --radius-lg: 20px; --radius-full: 9999px;
  --ease: cubic-bezier(.22,1,.36,1);
}
:root[data-theme='light'] {
  --bg-primary: #FAF7F2; --bg-secondary: #FFFFFF; --bg-tertiary: #F1ECE4; --bg-elevated: #FFFFFF;
  --text-primary: #1E1A16; --text-secondary: #5C544C; --text-tertiary: #8E857B;
  --border-primary: #E3DCD2; --border-secondary: #EEE8DF;
  --accent: #B8802F; --accent-hover: #A06F25; --accent-tint: rgba(184,128,47,.12);
}
```

Values above are the intended direction, not a locked system — Zaid may tune them in the first UI session; after that treat them as locked and extend only by adding.

## Surfaces & components

- **Shelf list:** large bottle image cards (aspect 3:4), name + brand, tiny status chip (`owned | wishlist | tried | ruled_out`), rating pair (his / hers). 2 columns on phone, whitespace over borders.
- **Detail:** image hero, name/brand/year, ratings, then accord bars (horizontal, ordered, accent-tinted), note pyramid Top/Heart/Base as three rows of note chips, longevity/sillage meters, manual price IQD/USD, gap tag, notes field.
- **Search / fetch:** result rows; on "fetch from Fragrantica" a **staged loader** ("Opening Fragrantica… reading the notes… saving to your shelf") with progress steps, never a bare spinner — fetch takes 10–20s.
- **User toggle:** His / Hers segmented control in the header; Shared shelf computed (both have an entry, or one entry with `rating_his ≥ 7 AND rating_hers ≥ 7`).
- **Gap tracker:** Zaid's 4 gaps (refined vanilla/amber · fruity winter niche · clean elegant daily · true gourmand vanilla) as a compact card with wishlist counts.
- Every list: skeleton / empty (friendly, with the obvious next action) / error (plain language, retry) / populated.

## Do / Don't

- Numbers: Numbers are always English digits (0–9), in every language and on every surface, Arabic and RTL included. Never Arabic-Indic (٠١٢٣٤٥٦٧٨٩) or Persian (۰۱۲۳۴۵۶۷۸۹) digits, no locale exception.
- Do: big imagery, warm dark, one amber accent, calm type, obvious flows.
- Don't: pure black, gray-blue neutrals, more than one accent, icon-heavy chrome, raw error text, frozen spinners.

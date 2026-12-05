# Mobile-first and RTL rules

Applies to every brand. RTL sections apply whenever Arabic is a first-class language (all Baly; any client in Iraq/MENA unless told otherwise). For LTR-only personal projects, skip §RTL but still centralize strings.

## Mobile first

- **Default artboards:** 390×844 (iOS), 360×800 (Android). Desktop ≥ 1024 is an adaptation designed *after* mobile works.
- **Safe areas:** respect top status bar and bottom home indicator (`env(safe-area-inset-*)` in CSS). Sticky bottom CTAs pad for the indicator.
- **Touch targets:** ≥ 44×44 for anything tappable; 48 preferred for primary actions. Visual size may be smaller than the hit area — extend the hit area, not the icon.
- **Thumb zone:** primary action at the bottom (sticky full-width CTA on transactional screens). Destructive actions away from the primary.
- **One column by default.** Grids only for visual objects (products, images), max 2 columns on phones.
- **Bottom sheet is the default modal surface** for select/dropdown, filters, confirmations, pickers. Center modal only for blocking decisions (destructive confirm, forced update).
- **Navigation:** tab bar for 3–5 top-level destinations; stack push for detail; sheet for tasks. No hamburger menus in product apps.
- **Text sizes:** body ≥ 14px (Arabic reads smaller than Latin at the same size — 14 is the floor for Arabic body; 12 only for labels/meta). Line height 1.4–1.6 for body.
- **Inputs:** 44px tall minimum; label above the field; error text below; never placeholder-as-label. Numeric keyboards for amounts/OTP/phone (`inputmode`).
- **Skeletons over spinners** for lists and cards; the skeleton mirrors the real layout's shape and count. On the web use `skullet`; in RTL its shimmer runs the wrong way, so use `pulse`, and load the Arabic face before it measures.
- **Performance is design:** images sized and lazy-loaded, no layout shift (reserve aspect ratios), transitions on `transform`/`opacity` only.
- **Desktop adaptation:** widen to a max content width (Baly marketing 1240; app/dashboard 1120–1200), keep the mobile hierarchy, add columns only where content is genuinely parallel. Hover states become visible; keep them subtle (tint step, not a jump).

## RTL (Arabic-first)

Build RTL as the base. `dir="rtl"` on `<html>`, logical CSS properties everywhere; LTR is derived.

### Layout
- Reading order: primary content on the **right**, secondary/trailing on the **left**.
- List items: leading media/icon on the right; trailing action/price/chevron on the left.
- Selection controls (radio, checkbox, toggle) on the physical **left**; icon + label on the **right**.
- Horizontal scroll (carousels, chips, tabs) starts at the right and scrolls leftward.
- Progress bars, steppers, trackers advance right → left.
- Text is right-aligned by default. Left-align only LTR-only content (codes, URLs, an LTR numeric run).
- Never build LTR then mirror with `transform: scaleX(-1)` or by flipping a finished frame.

### Icons
- **Mirror:** back/forward, chevrons, arrows, send, progress direction, undo/redo, indent/outdent, list-bullet alignment, "next/previous".
- **Do not mirror:** media controls (play), clocks, checkmarks, logos, brand marks, numerals, question marks, anything depicting a real-world object with a fixed orientation.

### Numerals, currency, dates
- **Always English digits (0–9).** Every language, every surface, Arabic and RTL included: no locale exception. Never Arabic-Indic (٠١٢٣٤٥٦٧٨٩) or Persian (۰۱۲۳۴۵۶۷۸۹) digits. Decimal point `.`, thousands `,`. Format with an English locale (`toLocaleString("en-US")`, `Intl.NumberFormat("en")`); `ar-*` locales output Arabic-Indic digits, so never use them for numbers. Before shipping, search the output for `[٠-٩۰-۹٫٬]` and replace any hit.
- Phone numbers, OTP, amounts, dates, codes are an **LTR run inside RTL text**: wrap in `<bdi>` or `unicode-bidi: isolate; direction: ltr`. Never reorder digits manually.
- Currency: IQD in Iraq. Thousand separators always (`25,000`). Symbol/label position comes from a locale token — never hardcoded. Prices are entered manually in IQD; a USD toggle is a display conversion, not a stored value.
- Dates: prefer relative ("منذ 3 أيام") in feeds; absolute with Western digits in records.

### Text
- Arabic strings run longer/taller than English: every text container hugs or wraps. No fixed-width truncation without an explicit truncation variant.
- Arabic body floor 14px; label floor 12px. Line height ≥ 1.5 for Arabic body (ascenders/descenders and diacritics need it).
- Font: the brand's Arabic-capable family (Baly: Graphik Arabic — no fallback family in the DS; declare a system fallback in CSS only for FOUT, never as a design choice).
- Mixed script: no mixed-script CTAs. Product names may stay Latin; wrap them in `<bdi>`.

### Content & tone
- Clear, modern Arabic; short verb-first CTAs. No idiomatic English left in Arabic UI. English mirror strings are secondary.
- Centralize all strings (one `strings.ts` / `copy.json` / i18n file) even when v1 is single-language.

### CSS checklist
- `margin-inline-start`, `padding-inline-end`, `inset-inline-start`, `text-align: start`, `border-start-start-radius` — never `left/right` for layout.
- Flex/grid direction follows `dir` automatically; don't add `flex-direction: row-reverse` to "fix" RTL.
- Tailwind: use `ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`, `rounded-s-*`; enable `rtl:`/`ltr:` variants only for the icon-mirroring exceptions.
- Icon mirroring: `[dir=rtl] .icon-directional { transform: scaleX(-1); }` scoped to a class, never global.

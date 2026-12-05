# Code conventions — expressing the design in code

The same token, in every layer, with a predictable name:

| Layer | Form | Example |
|---|---|---|
| Figma variable | `group/name` | `bg/accent-primary`, `Space/400`, `Radius/4xl` |
| CSS custom property | `--group-name` | `--bg-accent-primary`, `--space-400`, `--radius-4xl` |
| Tailwind | theme key → utility | `bg-bg-accent-primary`, `p-400`, `rounded-4xl` |
| React prop / TS | camelCase of the CSS name | `tokens.bgAccentPrimary` (only if a JS token object exists) |

Baly ships `tokens.css` and `tailwind.preset.cjs` pre-generated. Other brands: create `tokens.css` by hand with the same shape (see `templates/DESIGN.md (repo root)`).

## CSS custom properties (the base layer; works everywhere)

```css
/* import once, globally */
@import "./tokens.css";

/* components consume semantics only */
.card {
  background: var(--bg-primary);
  border: var(--stroke-border) solid var(--border-secondary);
  border-radius: var(--radius-4xl);
  padding: var(--space-400);
}
.card__title { font: var(--weight-bold) var(--text-16)/var(--leading-24) var(--font-sans); color: var(--text-primary); }
.card__label { font: var(--weight-regular) var(--text-12)/var(--leading-16) var(--font-sans); color: var(--text-tertiary); }
```

Rules:
- `:root` holds light values; dark is `:root[data-theme='dark']` **and** `@media (prefers-color-scheme: dark) { :root:not([data-theme='light']) }`. `body` always has an explicit `background` and `color`.
- Components reference **semantic** tokens (`--bg-*`, `--text-*`, `--icon-*`, `--border-*`). Primitives (`--brand-700`, `--slate-200`) appear only in `tokens.css` itself or in one-off marketing art.
- Logical properties for layout (`padding-inline`, `margin-inline-start`, `inset-inline-end`). See `core/mobile-rtl.md`.
- Transitions: `transition: <prop> 200ms var(--ease)`, where `--ease: cubic-bezier(.22,1,.36,1)`. Animate `transform`/`opacity` only. Wrap in `@media (prefers-reduced-motion: no-preference)` or reduce durations under `reduce`.
- Focus: `:focus-visible { outline: var(--stroke-focus-ring) solid var(--border-accent-primary); outline-offset: 2px; }` — never remove focus without replacing it.
- Never `!important`. Never inline styles in markup except for values computed at runtime (chart widths, positions).

## Tailwind

- Add the brand preset: `presets: [require('./tailwind.preset.cjs')]`, import `tokens.css` globally, and **delete** the default `colors`/`spacing`/`borderRadius` you don't need so raw utilities (`bg-blue-500`, `p-3`, `rounded-md`) don't exist to be misused. The preset already replaces `spacing`, `borderRadius`, `fontSize`, `lineHeight`, `letterSpacing`, `fontFamily`, `fontWeight` and extends `colors` with `bg-*`, `text-*`, `icon-*`, `border-*`, `brand-*`.
- Text roles as component classes or `@apply` recipes, e.g. `.type-title { @apply text-16 leading-24 font-bold; }` — don't repeat 4 utilities on every title.
- RTL: `ms-`/`me-`/`ps-`/`pe-`/`start-`/`end-`/`text-start`/`rounded-s-*`. Use `rtl:` only for icon mirroring.
- Dark mode: `darkMode: ['selector', '[data-theme="dark"]']`; because colors are CSS variables you rarely need `dark:` utilities at all.
- shadcn/ui is acceptable as a **behavioral** base (Radix primitives) only if every visual default is overridden with brand tokens: radius, border color, focus ring, font, shadows, muted colors. Audit the generated component files; strip `rounded-md`, `border-input`, `ring-ring`, `bg-muted` defaults and rebind.

## React / Next.js

- Function components + hooks. Server state via TanStack Query (or the project's choice). No design logic in global state.
- Components in `/components` (or `/web/src/components`), one folder per screen. A component owns its states: pass `loading | empty | error | data` explicitly or derive them from the query; render the skeleton/empty/error variants inside the component, not in the page.
- Strings centralized (`/lib/strings.ts` or `/i18n/*.json`). No literal UI copy in JSX beyond trivial punctuation.
- Icons: one library (Phosphor or Lucide typically; Baly product uses its own set — check the repo). Wrap in an `<Icon name mirror?>` component that handles RTL mirroring via a `directional` prop.
- Images: always sized (`width/height` or `aspect-ratio`), `object-fit: cover`, lazy below the fold, a tinted placeholder from the surface color.
- Motion: `framer-motion`/`motion` for enter/exit and layout; keep durations and eases in tokens (`--ease`, `--dur-fast: 150ms`, `--dur-base: 200ms`, `--dur-slow: 300ms`).

## Single-file HTML prototypes

Used heavily for quick prototypes (Careers, dashboards, admin editors). Keep them honest:

- `<html lang="ar" dir="rtl">` (or `en`/`ltr` for LTR brands); `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`.
- One `<style>` with a `:root` block containing the **subset** of tokens used, copied from `tokens.css` with the same names. Never invent `--blue-l`-style shorthand when a semantic token exists; if a marketing-only value is needed, add it to the brand's marketing token list in `DESIGN.md`, then use it.
- `@font-face` for the brand font with `font-display: swap`; system fallback listed only for FOUT.
- Mobile styles first; `@media (min-width: 768px)` / `(min-width: 1024px)` for adaptation — not `max-width` overrides.
- Real content, four list states, at least Default/Pressed/Disabled on buttons, and a dark mode if the brand has one.
- Keep JS minimal and readable; no frameworks via CDN unless the prototype really needs state (then Preact/htm or Alpine, loaded from cdnjs/jsdelivr).

## Python/FastAPI back ends (personal projects)

Not design, but the design depends on it: every list endpoint must return quickly enough for a skeleton to feel intentional, and every error must be a typed Pydantic error the UI can turn into a friendly message. No raw stack traces to the client.

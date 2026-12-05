# Principles — how Zaid designs

Zaid is a senior product designer (Baly super-app, Iraq). He judges UI professionally and will notice defaults, borrowed patterns, and lazy spacing immediately. Design for that reviewer, and for the non-technical person who has to use the thing on a phone with zero explanation.

## The quality bar

A screen is done when a designer would not want to touch it. Concretely:

1. **Hierarchy is obvious at arm's length.** Squint test: one thing reads first, one second, everything else recedes. If three elements compete, the type scale or spacing is wrong, not the color.
2. **Spacing is rhythmic, not approximate.** All gaps and paddings sit on the brand's space scale. Related items are closer than unrelated ones (Gestalt), and that difference is visible — e.g. label→value 6, between rows 12, between cards 12–16, section title→content 16. Never "looks about right".
3. **Typography does the work.** Weight and size carry hierarchy; color is secondary. Labels, units, helper text, axis labels, legends are always Regular. A child never gets a heavier style than its parent title at the same size. Numbers that matter (amounts, KPIs) are Semibold, never Bold-by-default.
4. **Color is restrained.** One accent. Neutrals come from a single tinted ramp (Baly: slate, brand-tinted whites). Semantic status colors appear only where status is the message. Backgrounds are never pure #000 or pure flat gray when the brand has a tinted alternative.
5. **Surfaces have intent.** Cards exist because content is a discrete object, not to decorate. Prefer whitespace and a single hairline divider over nested boxes. Avoid card-in-card.
6. **Radius is a system.** Primary CTAs / large containers use the brand's large radius; chips and pills are full-round; small tags use the small radius. Do not invent intermediate radii.
7. **Iconography is one family, one stroke weight.** Icons align optically to text (cap height), sized from the icon scale. No emoji as icons in product UI. (Marketing can be looser.)
8. **Motion is purposeful.** Enter/exit and state changes are eased (`cubic-bezier(.22,1,.36,1)` is the house ease for UI; spring-like for gestures). Durations 150–300ms for UI state, up to 600ms for layout/page. Respect `prefers-reduced-motion`. No decorative loops in product UI; marketing may use slow ambient motion (orbs, floats ≥ 12s).
9. **States are designed, not implied.** Default · Hover (documented, mobile-secondary) · Pressed · Focus · Disabled · Loading, plus Error/Invalid for inputs and Selected for selection controls. Missing a state = partial, not done.
10. **Loading is a conversation.** Long waits (>2s) get a staged message ("Opening Fragrantica… reading the notes…"), skeletons mirror the final layout, and errors offer a next step in the user's language.

## Anti-patterns (instant fail)

- Untouched shadcn/Radix/Bootstrap/Material defaults: default `rounded-md`, `border-gray-200`, `shadow-sm` cards, default blue focus rings, Inter/Roboto when the brand has a font.
- Generic dashboard look: 4 KPI cards in a row with icons in colored circles, then a chart, then a table.
- Emoji as UI icons; Lorem ipsum; placeholder avatars with initials in random colors.
- Mixed radii on one screen; mixed icon sets; two accents.
- Hardcoded hex/px in components; `!important`; inline styles in React except for truly dynamic values.
- Centered everything on mobile; text that isn't right-aligned in an Arabic UI.
- Fixed-width text containers that truncate Arabic.
- Toasts for things that need a decision; modals for things that don't.
- Spinners with no copy for waits longer than ~2s; "Something went wrong" with no action.
- Design that only works with perfect data: 1-item lists, 200-item lists, long names, 0 values, missing images must all be considered.

## Taste notes (read once, then just apply)

- **Warm, not sterile.** Even a "clean" UI needs one human touch: a tinted neutral, an oversized number, a photo, a real product image. Baly's neutrals are cool slate; Scent Shelf's dark is warm near-black. Both are deliberate temperatures — never neutral gray.
- **Large imagery earns its space.** When the object is visual (a bottle, a dish, a card), let it be big and let the chrome recede.
- **Numbers are content.** Amounts, ratings, KPIs get the type treatment a headline would. Units sit beside them, Regular, one step smaller, gap 6.
- **Editorial over template.** Asymmetric layouts, one big + several small, a thin display weight against a bold word (Baly marketing: `font-weight:300` display with a `700` blue word) read as designed; equal grids read as generated.
- **Copy is part of the design.** Short, verb-first CTAs. No "Submit". Arabic first where Arabic is the product language; write it well, not machine-translated. Centralize strings so RTL/i18n is possible later.
- **Restraint in marketing too.** Baly marketing allows more energy — coral, yellow, tilts, glow shadows — but still one primary accent (blue) per section and the same font.

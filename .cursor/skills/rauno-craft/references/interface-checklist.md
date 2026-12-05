# Web interface checklist (after Rauno's Web Interface Guidelines)

Paraphrased from https://interfaces.rauno.me (repo has no licence file, so nothing is copied verbatim). Run it as part of any web UI audit. System tokens and `emil-design-eng` override any number here.

## Forms and interactivity
- [ ] Clicking a label focuses its field; fields sit in a `<form>` so Enter submits.
- [ ] Each input uses the right `type`, and spellcheck/autocomplete are off unless they help.
- [ ] Native validation (`required`) is used where it fits.
- [ ] Prefix/suffix icons are overlaid inside the input's padding and focus it when clicked.
- [ ] Toggles apply immediately, with no confirm step.
- [ ] Submit disables after the first press (no duplicate requests).
- [ ] Interactive elements don't allow their inner text to be selected; decorative layers (glows, gradients) have `pointer-events: none`.
- [ ] Lists have no dead gaps between items: grow padding, not margin.

## Type
- [ ] Antialiased smoothing and legibility rendering are on; fonts are subset to the languages actually used (Arabic + Latin for RTL projects).
- [ ] Weight never changes on hover or selected state (layout shift).
- [ ] Nothing below 400 weight; mid-size headings around 500–600.
- [ ] Display sizes scale fluidly with `clamp()`.
- [ ] Tabular figures for tables, timers, amounts (`font-variant-numeric: tabular-nums`).
- [ ] `-webkit-text-size-adjust: 100%` so iOS landscape doesn't resize text.

## Motion
- [ ] Theme switches don't trigger element transitions (temporarily disable them; next-themes does it).
- [ ] Interaction animations stay under ~200 ms.
- [ ] Animation size matches the trigger: dialogs from ~0.8 scale plus fade (never from 0), button press to ~0.96 (never 0.8).
- [ ] High-frequency, low-novelty actions don't animate in (context menu, list add/remove, trivial hovers).
- [ ] Looping animations pause offscreen.
- [ ] In-page anchors use smooth scroll with an offset for sticky headers.

## Touch
- [ ] Hover styles only under `@media (hover: hover)`.
- [ ] Inputs ≥ 16px on mobile (iOS zooms otherwise).
- [ ] No autofocus on touch devices.
- [ ] Autoplay video is `muted playsinline`; offscreen videos pause or unmount.
- [ ] Custom pan/zoom components set `touch-action`.
- [ ] The iOS tap highlight is replaced, never just removed.

## Performance
- [ ] Large blur values are avoided (slow). Blurred solid rectangles band, so use radial gradients.
- [ ] `translateZ(0)` and `will-change` only on proven slow animations, and only while they run.
- [ ] Real-time values (wheel, drag) bypass React renders via refs.
- [ ] Heavy effects adapt to device and network capability.

## Accessibility
- [ ] Disabled buttons carry no tooltip (keyboard users never reach it): say why inline instead.
- [ ] Focus rings via `box-shadow` (or `outline` where radius is respected), following the element's radius.
- [ ] Sequential lists are navigable with ↑/↓ (and ⌘⌫ deletes where deletion exists).
- [ ] Menus open on `mousedown` for instant response.
- [ ] Icon-only controls have `aria-label`; HTML illustrations get one label, not a DOM read-out.
- [ ] Hover tooltips contain nothing interactive.
- [ ] Images use `<img>` (screen readers, right-click copy).
- [ ] Gradient text drops the gradient in `::selection`.
- [ ] Nested menus use a prediction cone so diagonal pointer paths don't close them.
- [ ] SVG favicon follows `prefers-color-scheme`.

## Behaviour
- [ ] Optimistic updates, with rollback and feedback on error.
- [ ] Auth redirects happen on the server (no URL flash).
- [ ] `::selection` is styled with system tokens.
- [ ] Feedback sits next to its trigger: inline check on copy, highlighted fields on error.
- [ ] Empty states offer creation, with templates where useful.

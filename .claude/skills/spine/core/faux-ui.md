# Faux UI: product illustrations and cursor demos (Stageshow)

Source: [Stageshow](https://benji.org/stageshow) by Benji Taylor (31 Oct 2026), skill `benjitaylor/skills --skill stageshow` (MIT). It's vendored verbatim as the `stageshow` skill: its `SKILL.md`, `references/`, about 60 gold examples, `teaching/` bad/good pairs, the React `kit/` and the film scripts. This file covers how it runs under our stack. Don't edit the vendored copy. Write lessons here or in `taste`.

## When it routes here

| Asked for | Use |
|---|---|
| A fake or mocked UI for a web page: a hero demo, a feature card, a bento grid, a docs diagram, a cursor walkthrough, a phone demo that loops on the page | **`stageshow`**. The output is a plain React component that lives in the site's code. |
| A rendered video file (MP4 for X, a reel, a launch film, audio) | **`axil8/motion-stack`** (its skills own the beat grid, audio and render). You can borrow Stageshow's craft rules there (see its `references/library/stageshow`). |
| Real, working product UI | Not this. Use the normal build mode (`process.md` §Build). |

Order of authority stays the same. `family-values` + `emil-design-eng` come first (should it move, how it feels), then `taste`, then the system's `DESIGN.md`. Stageshow fills in the craft *inside* those rules. Its defaults (warm greys, system font, blue accent, Lucide, LTR) are placeholders. Our tokens replace them, following its own `references/looks.md`.

## The one sentence (memorise it)

> It reads as a real product, simplified to what the viewer needs, framed with intent, and every motion has a cause.

Five failures to name in a review: **too much** (real words in every cell), **wireframe** (two grey blobs and a button), **boxed** (the whole window shrunk into a card with even margins), **flat** (everything at one weight), **bland** (the brief's style never shows up).

## Workflow (Stageshow's seven steps, our gates added)

1. **Medium and place**: still, loop, play once or hover; the slot's width. Design at the shown size (hero beside copy ≈ 720×340; full-width 900–1100; card 400×300). Ship a `compact` design at 358 for phone columns. That's a redesign, not a squeeze. This follows our mobile-first rule.
2. **Look**: write a look file from the **active system's tokens** (mapping below), never from the kit defaults. Pick one accent or mono, plus a fidelity (`minimal` / `standard` / `realistic`).
3. **Story**: three to five beats and a payoff, 10–16 s. Our gate: run the `family-values` check first (what is the one thing that happens?), then write the beats.
4. **Start from the closest gold example**: copy its folder and film it. Keep its stage size, crop, row and type sizes. Then replace the look and content.
5. **Screen**: budget 3–7 real strings. Everything else is `Bar` filler. Our copy rules (`better-writing`, taste §7 Content) apply to those few strings.
6. **Choreograph** with the `Act` API. Things stay mounted so exits animate. The loop ends where it began, or resets with a visible cause.
7. **Rehearse**: `film.mjs --gate` at the shown width and at 390, step through every press and the loop seam, then compare against the gold. `REHEARSAL.md` sits next to the component. Then our audit (`process.md` §Audit) on the poster frame.

## Look files from our systems

Keep one file per product next to its demos, e.g. `demos/look-<product>.css`, scoped `.look-<product> .ss-stage { … }`. Map **semantic tokens by name**, never the hex.

### studio (`systems/studio/tokens/<theme>.css`)

| Stageshow | studio |
|---|---|
| `--ss-canvas` · `--ss-surface` · `--ss-raised` | `--bg-secondary` · `--bg-primary` · `--bg-elevated` |
| `--ss-text-strong` · `--ss-text` · `--ss-text-faint` | `--text-primary` · `--text-secondary` · `--text-tertiary` |
| `--ss-icon` · `--ss-icon-faint` | `--icon-primary` · `--icon-secondary` |
| `--ss-line` · `--ss-line-faint` | `--border-primary` · `--border-secondary` |
| `--ss-accent` · `--ss-accent-soft` · `--ss-accent-text` | `--accent` · `--accent-tint` · `--accent-pressed` |
| `--ss-success` · `--ss-danger` · `--ss-warning` | `--success` · `--error` · `--warning` |
| `--ss-font` · `--ss-mono` | `--font-sans` (or `--font-arabic`) · `--font-mono` |
| `--ss-radius-sm` · `-md` · `-lg` · `-window` | `--radius-xs` · `--radius-sm` · `--radius-md` · `--radius-lg` |
| `--ss-control` | `--control-md` |

### baly (`systems/baly/tokens.css`, locked)

| Stageshow | baly |
|---|---|
| `--ss-canvas` · `--ss-surface` · `--ss-raised` | `--bg-secondary` · `--bg-primary` · `--bg-white` |
| `--ss-text-strong` · `--ss-text` · `--ss-text-faint` | `--text-primary` · `--text-secondary` · `--text-tertiary` |
| `--ss-icon` · `--ss-icon-faint` | `--icon-primary` · `--icon-secondary` |
| `--ss-line` | `--border-primary` |
| `--ss-accent` · `--ss-accent-soft` | `--bg-accent-primary` · `--bg-accent-secondary` |
| `--ss-success` · `--ss-danger` · `--ss-warning` | `--bg-success-primary` · `--bg-error-primary` · `--bg-warning-primary` |
| `--ss-font` | `--font-sans` (Graphik Arabic: it must load, or stop and report) |
| `--ss-radius-sm` · `-md` · `-lg` · `-window` | `--radius-xl` (6) · `--radius-2xl` (8) · `--radius-3xl` (12) · `--radius-4xl` (16); confirm against the component in `TOKENS.md` |

Leave the placeholder inks (`--ss-ink-1…5`) alone unless the product's greys are a different temperature.

## Known gaps we handle ourselves

- **RTL is not in the kit.** Nothing in `kit/` reads `dir`. For Arabic-first work (all Baly; studio when the project says so), set `dir="rtl"` on the scene root, then check every part on film: `Row` order, `Field` text alignment, menu anchoring, chevrons, and where `Roll`/`Count` pin. Mirror `framing.md`'s layouts: corner bleed runs off the **left and bottom**, satellites straddle the right edge, and cursor travel reads right → left. Numbers stay LTR (`mobile-rtl.md`). Platform chrome follows the real OS in that language (check a screenshot, don't assume). Record what you checked in `REHEARSAL.md`.
- **Icons.** Stageshow says to choose a set on purpose. Ours: the product's own pack, or the system's chosen set. Lucide only when the system says so.
- **Product studies are borrowed interactions, never identity.** The Linear/Slack/Figma examples, `assets/app-icons.ts` and `kit/brands/` are not ours to ship. App icons are not MIT (see the skill's `NOTICE.md`). Never put another product's identity in Baly or client work.
- **Client repos**: the client's contract is the look. Never a studio theme.
- **Motion values**: Stageshow's two curves (travel `cubic-bezier(0.45,0,0.1,1)`, arrival `cubic-bezier(0.25,0.8,0.25,1)` over 0.8–1 s) are for storytelling motion in a demo. UI feedback inside the demo stays as fast as the real product (emil). Where the system has motion tokens, real controls use those.

## What we took into our own laws

These are true outside demos too, so they now live in `taste` PLAYBOOK §7 (sourced "Stageshow"):
- Centre an amount on its digits; the currency sign hangs outside the centring.
- No near-tangents: edges 1–3 px apart read as an accident. Align them exactly, or part them by ≥ 8 px.
- Centre a label on its letters (`text-box: trim-both cap alphabetic`), not its line box.
- Change only what changed: roll the digits that changed, and move what follows by its measured width.
- Nothing pops: an element stays mounted until its exit finishes. Solid things (windows, cards, phones) arrive by moving, not by fading through.
- Data never rewinds in view; a reset has a seen cause or happens while hidden.
- The poster (first, reduced-motion or thumbnail frame) has to tell the story by itself.
- Check motion by filming it (a contact sheet plus frame-by-frame at the seam), never from a settled screenshot.

## Feedback loop

Stageshow's own rule: when you correct a demo, write the note into the skill. Here, that note goes into **this file** or `taste`. Don't patch the vendored `stageshow/`, because `scripts/vendor-cloud.py` overwrites it on the next upstream refresh.

# Cross-Cutting Taste Playbook

Transferable craft from Linear, Airbnb, Stripe, Raycast, Superhuman, Cursor, Vercel `design.md`, Family Values, and anti-default user rules. Ignore brand hex and logos; keep the laws.

---

## 1. Shared aesthetic laws

Things multiple excellent systems agree on — treat as defaults unless a deliberate tension overrides them.

1. **One voltage.** A single chromatic accent (or white-on-dark CTA) used scarcely. No second brand color on chrome. Extra hues only for meaning, product tiles, or semantics.
2. **Monochrome field first.** Hierarchy comes from type, spacing, surface steps, and alignment — not from rainbow decoration.
3. **Earn every surface.** Prefer spacing and type over cards/borders. When depth is needed: surface ladder + hairlines beat stacked soft shadows. One shadow tier max if any.
4. **Quiet type, loud media.** Display often sits light (300–500) with negative tracking; photography or real product UI carries heft. Do not substitute bold type for missing imagery.
5. **Protagonist content.** The fold’s hero is the product, place, proof, or claim — not chrome, badges, or ornament.
6. **One composition per viewport.** Brand/claim + one supporting line + one CTA group + one dominant visual. No hero overlays, floating badges, stat strips, or card clusters in the first fold.
7. **Signature, not wallpaper.** Gradients, closing bands, stripe motifs, cream canvases — one controlled signature moment, not decoration everywhere.
8. **Chrome coherence.** Marketing chrome should feel like product chrome at scale (Raycast) or a deliberate editorial calm opposite the product (Cursor cream vs IDE). Pick one relationship; don’t invent a third dialect.
9. **Gradual revelation.** Fundamentals first; depth on approach (Family). One job per step/section.
10. **Delight-Impact Curve.** High-frequency → tiny delight; low-frequency/high-meaning → ceremony. Never flatten intensity.
11. **Tests before polish.** Squint: dominant claim obvious. Text-mask: hierarchy survives without words. Stillness default on formal surfaces; motion only for state, continuity, confirm.
12. **Reject the cluster.** Purple-on-white, cream-serif-terracotta, broadsheet hairline density, SaaS identical-card kits — legitimate for some briefs, lethal as unexamined defaults.

---

## 2. Productive tensions (and how to choose)

| Tension | Pole A | Pole B | Choose A when… | Choose B when… |
| --- | --- | --- | --- | --- |
| Canvas | Deep dark | White / warm cream | Tool is the object; screenshots need contrast; developer atmosphere | Consumer trust, photography, editorial calm, long reading |
| Accent | Scarce brand hue | White CTA on dark | Need brand voltage on light or dark | Dark monochrome chrome; keep atmosphere unbroken |
| Depth | Surface ladder + hairline | Soft shadow / photo depth | Product UI, dense tools, dark systems | Marketplace cards, light consumer, floating panels |
| Type muscle | Modest size/weight + media | Large display as hero | Photo/product carries weight (Airbnb, Cursor) | Argument-led marketing without strong media (Linear-scale claims) |
| CTA shape | Pill | Rounded-rect (~6–12px) | Friendly consumer search/CTA; filter chips | Body CTAs in tools (Superhuman, Linear, Cursor); avoid “AI pill soup” |
| Motion | Fluid shared-element | Stillness | Product navigation, money/auth continuity | Reports, formal docs, procurement surfaces |
| Motion budget | Product motion (frequency rules) | Showcase motion (every beat) | UI people use daily: animate to explain or confirm, delight inverse to frequency | A video watched once (UI motion shot, launch video): something happens on every beat, no dead time. Lives in `axil8/motion-stack` |
| Color extras | None on chrome | Category accents in illustrations only | Brand purity | Store/marketplace tiles that need category identity |
| Gradient | Controlled signature | Forbidden | Stripe mesh / one hero motif with job | Reports, evidence pages, anything that already feels decorative |

**Decision shortcut:** Ask *what must the eye believe in 200ms?* If “the product,” go dark/media-led. If “the place/feeling,” go light/photo. If “the claim/number,” go monochrome argument-led (Vercel). If “the path,” go Family fluidity.

---

## 3. Fifteen lethal AI-generated UI failures

Observable reject wording — if you can see it, cut it.

1. **Reject:** First viewport reads as a dashboard or kit of widgets after removing the nav.
2. **Reject:** Floating badges, “NEW” stickers, or info chips overlaid on hero media.
3. **Reject:** Three-or-more equal feature cards as the hero’s primary structure.
4. **Reject:** Purple-to-indigo wash on white, or glow/blob mesh as the only atmosphere.
5. **Reject:** Warm cream + high-contrast serif + terracotta accent as an unbriefed default.
6. **Reject:** Broadsheet layout: hairline rules everywhere, zero radius, dense newspaper columns without editorial intent.
7. **Reject:** Second chromatic accent on chrome (buttons, links, borders) with no semantic job.
8. **Reject:** Nested cards / borders used to fake hierarchy that spacing should own.
9. **Reject:** Soft multi-layer shadows under every tile; depth without a surface system.
10. **Reject:** All-caps tracked eyebrows / numbered “01 02 03” labels on non-sequential content.
11. **Reject:** Div-built fake product UI or fake version footers standing in for screenshots.
12. **Reject:** Scroll-reveal + hover-parallax + pulsing status on a formal or evidence page.
13. **Reject:** Equal visual weight on every section (fails squint + text-mask).
14. **Reject:** Delight spectacle on a high-frequency control (daily tool acting like a launch party).
15. **Reject:** Color encoding “good/important” (green bar, green savings) without a non-color cue — or color with no meaning at all.

---

## 4. Decision tree by UI type

```
START → What is the artifact?
│
├─ PRODUCT APP (daily tool)
│   Laws: 1–4, 8–10, Family revelation + fluidity
│   Canvas: match product (dark tools stay dark)
│   Depth: surface ladder + hairlines; scarce accent
│   Motion: shared-element; Delight-Impact Curve (light daily)
│   CTA: rounded-rect default; pills only for filters/toggles
│   Avoid: marketing gradients, hero badges, card-of-cards
│
├─ MARKETING / LANDING
│   Laws: 1, 5–8, 11–12
│   First viewport IS the argument or the product protagonist
│   One signature (gradient / cream / closing band / stripe) — once
│   Media: real screenshots or real photography — never fake div UI
│   Type: light display + negative tracking OR modest size if photo leads
│   Motion: 2–3 intentional moments max; not every section
│   Avoid: purple SaaS kit, cream-serif-terracotta default, hero overlays
│
├─ REPORT / EVIDENCE / FORMAL DOC
│   Laws: 2–3, 11 + Vercel monochrome discipline
│   Stillness default; color only for state/data + non-color cue
│   Squint + text-mask before any decoration
│   Tables full-width; peers aligned; no card wrapping every metric
│   Delight = clarity and low friction — not confetti
│   Avoid: gradients, glows, icon tiles, repeated summary stacks
│
└─ MOBILE
    Laws: same as parent type, plus density & thumb rules
    Collapse: one column; sticky primary action; sheets over teleport
    Touch ≥44px; search/CTA may go pill for grip; body actions stay clear
    Reveal: trays/sheets (Family); preserve context
    Hero budget even tighter — brand + one claim + one action
    Avoid: hover-only affordances, dense card grids, desktop eyebrow chrome
```

**Compose last check (all types):** Remove one accessory (Chanel). If the page still works, keep it removed. Spend boldness once.

---

## Quick reference

| Lever | Prefer |
| --- | --- |
| Accent | Scarce, singular |
| Depth | Ladder + hairline > shadow soup |
| Type | Sub-bold display; tracking intentional |
| Hero | One composition; media or claim as protagonist |
| Color | Meaning only |
| Motion | Continuity or stillness — never wallpaper |
| Delight | Inverse to frequency |

## 5. X bookmarks corpus

The owner’s bookmarked Design posts on X (306 items) reinforce this playbook. See [references/x-bookmarks-design.md](references/x-bookmarks-design.md).

Extra laws from that feed:

13. **Typography first.** Bad type kills good layout—fix scale/weight/tracking before chrome.
14. **Zero-tolerance standards.** High craft requires refusing one-off deviations.
15. **Depth budget.** Don’t overdo glass/shadow/goop; materials must not steal the task.
16. **Practice volume.** Screenshot → replicate → analyze → modify → mental pattern library.
17. **Historical materials study.** Old OS craft (pre-flat) informs modern glass/skeuomorphism.
18. **Homepage as manifesto.** Marketing lead states purpose/values, not only feature kits.

When the brief is “make it feel like my bookmarks,” apply these laws + the decision tree—do not clone any single tweet’s brand.

## 6. Systems & kit growth

See `SYSTEMS.md` at the design-ops repo root (`~/Documents/design-ops/SYSTEMS.md`).

- **Studio** builds an **owned** kit over time (design and/or code). Third-party kits (Untitled UI, Base, Mobbin apps) are inspiration only.
- **Baly** is Figma-led; code is exceptional.
- Per deliverable: `context` + `medium` (`figma` | `code` | `both`) + optional `theme`. Tokens swap; kit grammar does not.

---

## 7. Laws by material (typography · space · color · surface · composition · motion · content)

### Typography does the work
- Hierarchy = size × weight × space. Color and boxes are the last resort, not the first.
- Two families max (usually one). One display moment per screen is enough; Airbnb runs an entire marketplace on 22–28px headings and lets photography carry weight — and then spends its only loud type on the rating number, because that's the peak trust signal. Spend loudness where meaning peaks.
- Weight discipline: labels, units, helper, captions, axis, legends are Regular. Values are Semibold. Titles are Bold only at the top of a hierarchy. A child is never heavier than its parent at the same size.
- Tracking tightens as size grows (display −2…−3%); body never tracked. Line-height: display ≈ 1.0–1.1, headings 1.2, body 1.5, Arabic body ≥ 1.5.
- Numbers are content. Tabular figures for columns, thousand separators always, unit one step smaller and Regular, 6px from the value.
- Font choice is a statement. The corpus is blunt: a trendy display face (the "Instrument" tell) signals no taste; Inter/Geist/system with excellent hierarchy signals control. Choose the system's face and *use it well* rather than swapping faces to feel designed.

### Space is the primary material
- Everything on the scale. Related closer than unrelated; the difference must be visible (6 vs 12 vs 16 vs 24).
- One rhythm per page: pick a section gap (Airbnb 64, dashboards 24, marketing 96–120) and hold it. Break it once, on purpose, for the hero.
- Whitespace before borders: separate with space and one hairline, not nested boxes. "Open above, dense below" is a valid and common shape (hero breathes, list/grid is tight).
- Concentric radius: nested elements share a center — inner radius = outer radius − padding. Never the same radius inside and out.
- Optical alignment beats mathematical: icons align to cap height, punctuation hangs, big numerals sit optically centered.
- Text and labels sit optically centred in their containers; check at 1:1, because a 6 px drift reads as a mistake. When a label rides an indicator (tabs, segmented controls), the label centre and the indicator centre are the same number.
- Nothing grazes an edge by accident: elements, shadows and cursors either sit clear of the viewport or container edge or are deliberately full-bleed.
- No near-tangents: two edges 1–3 px apart read as an accident. Line them up exactly, or part them by the gutter and never under 8 px (Stageshow).
- Centre a label on its letters, not its line box: capitals sit low in a plain line box, so a label in a pill or an initial in a disc reads low. `text-box: trim-both cap alphabetic` (Stageshow).
- A centred amount centres its digits. The currency sign or code hangs outside the centred box (`IQD`, `$`), or `$45` sits right of centre to the eye. A rolling amount rolls only the digits (Stageshow).

### Color has to mean something
- One accent per surface, used scarcely (Airbnb: 90% white + ink, one or two Rausch moments per page). If an element could be neutral, make it neutral.
- Neutrals are a single tinted ramp — warm or cool, decided once. Pure #000 / #FFF / #808080 read as unfinished.
- Status colors only for status; never as decoration or category coding. Green means success or money, not "brand".
- Dark mode is its own palette (lighter accent, desaturated status, elevated surfaces lighter not shadowed) — never inverted primitives.
- Gradients need a reason (a hero, a photo overlay, a brand moment). Never on buttons, cards, or text by default.

### Surface & depth are a budget
- Depth budget per screen: one elevation tier + flat. Airbnb's whole system is one shadow definition. Sebastiano Guerriero's rule from the corpus: "don't overdo it."
- A card must earn itself: it exists because the content is a discrete, repeatable object (a listing, a product, a transaction). Text under a heading is not a card. Cards inside cards never.
- Borders repair weak hierarchy; if you're adding a border, ask if spacing or weight would have solved it.
- Materials (blur, glass, translucency) are for overlays that need context to bleed through (nav, sheets, floating controls). Not for content surfaces.

### Composition is a choice, not a template
- Every page has one composition specific to its content: hero + list, editorial columns, bento, single column with one big object, split with photo. Choose it; don't default to "centered hero, three feature cards, CTA."
- One big + several small beats a grid of equals. Asymmetry reads designed; equal grids read generated.
- The first viewport answers: what is this, why care, what do I do. Nothing else competes.
- Density is a decision: marketplaces and dashboards go dense; onboarding and transactional flows go sparse. Never medium-everywhere.
- Identical section silhouettes in a row are a tell. Vary rhythm: full-bleed, then contained; image-led, then type-led.

### Motion is purposeful (see `emil-design-eng` for the full framework)
- Animate to explain (where something came from / went), to confirm (a press), or to delight *rarely* (Family's Selective Emphasis: intensity ∝ rarity).
- Don't animate keyboard-initiated or high-frequency actions (Emil: Raycast hundreds of times a day). Don't repeat a snackbar — shake the existing one.
- Origin-aware: popovers/sheets grow from their trigger. Direction matches input direction. Everything is interruptible.
- Eases: `cubic-bezier(.22,1,.36,1)` for UI enter/exit; springs for gestures; `ease-out` for appear, `ease-in` for disappear, `linear` never (except progress/marquee). Durations 150–300ms UI, 400–600ms layout. Transform/opacity only.
- Springs carry a tiny overshoot at most (damping ≈ 0.8). A visibly bouncy spring is a delight moment: use it once, where meaning peaks.
- Motion reads in the direction of meaning. Progress fills in reading direction (left → right; right → left in RTL); nothing that is advancing may look like it is rewinding.
- Shapes keep their geometry while they move: rounded ends stay rounded while a pill stretches (animate width with the radius held, never `scaleX`).
- Change only what changed: a number rolls the digits that changed (last first), and text that follows moves by its measured width. A value that swaps in one frame is a pop (Stageshow).
- Nothing pops: an element stays mounted until its exit has finished. Solid things (windows, cards, phones) arrive by moving, never by fading through as a ghost (Stageshow).
- Data never rewinds in view. A reset in a loop, a demo or an undo has a cause the viewer sees, or it happens while hidden (Stageshow).
- Judge motion by filming it (a contact sheet plus frame-by-frame at each press and the loop seam), never from the settled screenshot. Most motion bugs live between the rest states: a 4 px hop, one frame where everything is faded (Stageshow).
- Showcase motion is a different job (see the Motion budget row in §2). Its pacing rules live in `axil8/motion-stack`; the laws above still govern how everything in the video looks and moves.
- Ambient motion (orbs, floats, marquees) is marketing-only, slow (≥ 12s loops), low opacity, and off under `prefers-reduced-motion`.

### Content is design
- Real data, real lengths, real images. Design the 1-item, 200-item, long-name, zero, missing-image cases.
- Illustrations of a product are the exception: budget 3–7 real strings (the title, what is acted on, what is typed, the result) and quiet placeholder lines for the rest. Simplify the words, not the context (Stageshow; `spine/core/faux-ui.md`).
- Copy is short, verb-first, specific. Concrete claims with honest caveats (Vercel). No em-dash tics, no "Submit", no "Something went wrong" without an action.
- Empty states teach; loading states talk (staged copy for waits > 2s); errors offer the next step.
- The homepage is a manifesto (Katie Dill, corpus): it states purpose and values, not just features.

## 8. Additional reject tells (product / dashboard / RTL specific)

Observable wording so an agent can self-check:

1. Centered hero headline + subline + two buttons, then a 3-card feature grid with icon-in-colored-circle.
2. All-caps tracked eyebrow/kicker above every heading; decorative numbered section labels.
3. Purple/indigo→pink gradient anywhere; glow, blob, mesh backgrounds by default.
4. Default `rounded-md` / `rounded-lg` cards with `border-gray-200` and `shadow-sm` repeated across the page; card-in-card.
5. Metric boxes ×4 in a row, then a chart, then a table, all with identical silhouettes.
6. Badges/pills for ordinary metadata; a pill for everything.
7. Emoji as icons; mixed icon sets; oversized icon tiles.
8. Lorem ipsum, "John Doe", initials avatars in random colors, placeholder gray boxes shipped as final.
9. Every element the same weight; hierarchy attempted with color only.
10. Same radius, same shadow, same spacing on everything — no rhythm, no emphasis.
11. Decorative charts, legends replacing direct labels, color without meaning.
12. Visible theme toggle as a feature; "Made with ❤️"; fake screenshots; stock imagery.
13. Text that isn't right-aligned in an Arabic UI; LTR built then mirrored; digits reordered.
14. Toast for a decision, modal for a notice, spinner for a 10-second wait.
15. Sterile "anti-slop" — pure black/white, thin rules, huge margins and nothing else. Restraint is precise hierarchy and deliberate tension, not emptiness (Vercel).

## 9. Decision-tree additions: dashboard · onboarding · AI-native

**Product app (consumer, mobile)** — native navigation, product-object cards, one accent for primary actions, bottom sheets, four list states, skeletons matching layout, delight on rare high-value moments (first order, wallet setup). Image-led if the object is visual. Study: Uber Eats, Spotify, Airbnb, Apple Invites, Flighty.

**Dashboard / dense data** — type-led; typographic roles strictly enforced (see system `typography-roles.md`); spacing 6/8/12/16; one chart color + neutrals; direct labels over legends; filters as chips; compare-to-previous as a toggle not a second chart. Study: Stripe dashboard, Linear, Wise, Tide, Starling.

**Marketing / landing** — one composition chosen for the material; display type at one place; a single accent; photography or one illustration system; sections vary silhouette; motion slow and rare; the page is a manifesto. Study: Cursor, Raycast, Vercel, Linear.

**Report / editorial data page** — reader's question first, strongest answer, then evidence; tables full width; no repeated summaries; captions state takeaways; restrained shell with excellent type (Vercel design.md).

**Mobile onboarding / transactional** — one task per screen (Family's Gradual Revelation), sticky primary CTA, progress you can feel, directional transitions, contextual continuity (the thing you tapped becomes the next screen).

**AI-native surfaces** — show state honestly: loading with elapsed time, thinking traces expandable, streaming text with sources, approval cards for human-in-the-loop, tool chips for actions taken. Confidence shown, never faked (Beautiful UI primitives).

## 10. The corpus in its own voices

289 Design bookmarks; the repeated signals, in the corpus' own voices:

- **Practice volume over theory.** Replicate what you admire, then analyze why it works (Kuleszo, Miskov). Screenshot → rebuild → compare. Keep a reference file (Drice's 4,400-frame Figma); Mobbin, posts.design, Tiny UI, uigoodies as the feeds.
- **Typography first.** "Bad typography kills good design" (Kuleszo). The typeface tell (Rudnick). Inter's reach (rsms) — familiarity is not a flaw.
- **Depth budget.** "Don't overdo it" (Guerriero). Concentric scaling (Bunin). Logos lost their shine and depth for a reason.
- **Motion with judgment.** Don't animate keyboard actions; shake instead of re-toasting; arcs not straight lines for clustering (Grajeda); in-house motion is a product signal (Benji, launch videos); dynamic trays (Benji → X).
- **Taste can be engineered** — constraints written down (Guo, Tastelint, Slop.md, Marvin's constraints, DESIGN.md by rauchg). That is this repo.
- **Design engineers build.** The deliverable is the built thing, not the mockup (Koen Bok, soleio, zendadddy working close to production; Maggie Appleton's definition). Figma is the finish line, not the start (ai-native-product-designer).
- **Manifesto homepage.** The homepage carries purpose and values (Dill); craft in the thing that sells you is the trust signal (jsngr).
- **Libraries worth trusting** (Emil): NumberFlow, input-otp, Liveline, Vaul/Sonner-class primitives; shadcn now on Base UI. Use them for behavior, restyle to the system.

## 11. Gaps closed from design-taste

Rules adapted from the craft skills in [madebymustafa/design-taste](https://github.com/madebymustafa/design-taste) (MIT), reworded, and kept only where §7 had no rule. Those skills are not installed. We left out their genre packs (one fixed identity each, which fights one-system-per-repo) and their uppercase mono labels with 01/02 section numbers (reject §3 #10). Where a rule here and the active system disagree, the system wins.

### Typography
- Body measure 45–75 characters; constrain text columns even on wide screens.
- Headlines get `text-wrap: balance` and paragraphs `text-wrap: pretty`, which even out lines and stop widows at every width and in every language. Hand-placed breaks go stale at the next breakpoint or translation; use one only where the break carries meaning, and only at the widths where it holds.
- No faux styles: never synthesize bold or italic from a family that lacks the cut (`font-synthesis: none`). Load the real face or don't use the style.
- Fluid type is `clamp()` with a rem floor; never bare `vw`.
- Latin text at ≤ 12 px may take +0.02em tracking; nothing under 10 px outside dense data tables. Arabic is never tracked at any size, because tracking pulls joined letters apart.

### Color & contrast
- Exact floors: body text 4.5:1; large text (≥ 24 px, or ≥ 18.66 px bold) 3:1; UI edges, icons and the focus ring 3:1 against what is next to them. Compute the ratio; never judge it by eye.
- A muted, premium look desaturates the *background*, never the text.
- Text on an accent fill is checked like any other pair: pale or yellow accents take ink text, not white.
- Token names carry the job, not the hue: `danger-text`, not `red-700`.
- Build ramps in OKLCH so lightness steps look even; ship hex if the stack needs it.
- Data series use a colour-blind-safe categorical set (e.g. Okabe-Ito), never a rainbow default.

### Motion
- Reveal distance 8–16 px (≤ 20). Scale entrances stay at 0.96 → 1 or tighter, and only on dialogs and popovers, never whole sections.
- Stagger is hierarchy: 60–120 ms between heading → body → action, same duration and ease. Reveal once; nothing re-animates on every scroll pass.
- Exits are shorter than entrances.
- One kind of loop per page, ambient status only (a live dot, a loader). Any other loop is a bug.
- CSS first, no animation JS. Enter/exit: `transition` + `@starting-style` (and `transition-behavior: allow-discrete` for `display`/popovers). Scroll reveals and progress: `animation-timeline: view()` / `scroll()`. Page and list → detail moves: the View Transitions API. All of it sits under `@media (prefers-reduced-motion: no-preference)`, and anything a browser doesn't support simply shows the finished state.
- No GSAP, ScrollTrigger, Lenis, smooth-scroll or scroll-jacking libraries. JS motion is allowed only where CSS cannot follow the input: a finger dragging a sheet, a spring tied to a gesture (Vaul, Motion's drag). Then it goes through the system's motion tokens like everything else.
- The still frame is the page: with every animation off it must be complete and good. If the still screenshot is boring, the animation is makeup.

### Copy
- Errors in three beats: what happened, why (one clause), the fix (a verb or a link). Field errors sit next to the field, never in a toast. Never blame the reader ("This field needs…", not "You entered…").
- Empty states: name the emptiness, say why it is empty, give one next action.
- Completion says what changed ("8 files uploaded to Reports"), not "Done". Progress counts, it doesn't promise ("Uploading 3 of 8…").
- One action has one label everywhere on the page; the hero CTA and the closing CTA use the same words.
- Banned: leverage, streamline, robust, seamless, cutting-edge; "just / simply / easily" (they belittle the reader's situation).
- Write for translation: no variables in the middle of a sentence ("Friends: {count}", not "Your {count} friends"), no idioms, numbers precise where precision matters. This matters doubly for Arabic.

### Access
- Pointer targets ≥ 24 × 24 px on desktop, ≥ 44 on touch. The focus ring is 2 px, 3:1, offset 2 px, checked against *its own* surface in both themes.
- A placeholder is never the only label. Esc closes a dialog or menu and focus returns to the trigger.
- At 200% zoom (up to 1280 px wide) nothing scrolls sideways or clips.

### Speed is design
- Budgets at p75 on a mid-range phone: LCP < 2.5 s, CLS < 0.1, INP < 200 ms. A marketing page weighs ≤ 1.5 MB; a simple page ≤ 500 KB.
- Every image has `width`/`height` or `aspect-ratio`. Below-the-fold images are lazy; the hero image is `fetchpriority="high"` and never lazy.
- Preload the one hero font face (woff2), `font-display: swap`, no CSS `@import`, no fonts the route doesn't use.
- Decorative backgrounds (gradients, grain, patterns) are CSS or a shader, never a 400 KB image.

### Marketing proof
- Metrics carry their denominator and source ("18.4% trial → paid across 4,120 teams"). Quotes carry name, title and company. Logos: ≤ 6, monochrome, placed before the claims.
- Pricing: three tiers at most. The featured tier is the one the eye lands on (never three equal columns), and it comes first when stacked on mobile.
- One guarantee, placed where the risk is felt (beside the form or the price), not in the footer.

### Identity work
- A mark reads at 16 px (favicon) before it is loved at 400 px. Two colours at most, plus a reversed and an all-ink version.
- The og-image (1200 × 630) is designed on purpose, never a page screenshot.

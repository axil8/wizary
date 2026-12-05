# studio kit — inventory & contract

Our own reusable kit. Not shadcn, not Untitled — but we borrow their *discipline*: registry-style reuse, built-in variants, semantic tokens only, exhaustive states (Uber Base), Figma↔code token pairing (Untitled UI). Behavior primitives (Base UI / Radix, Vaul, Sonner, NumberFlow, input-otp) may be used underneath; visuals are always ours.

Status legend: ☐ not started · ◐ spec'd · ● code · ◉ code + Figma

## Contract (every component)

- **Themeable by tokens only.** Reads `--bg-*`, `--text-*`, `--border-*`, `--accent*`, `--space-*`, `--radius-*`, `--dur-*`, `--ease`. Zero literals. Swapping the theme file must fully restyle it.
- **Variant axes** as props/data-attributes: `size` (sm | md | lg), `variant` (primary | secondary | ghost | destructive as applicable), `tone` (neutral | accent | status), booleans (`iconStart`, `iconEnd`, `fullWidth`, `loading`).
- **State matrix** implemented and visible: default · hover · pressed · focus-visible · disabled · loading (+ invalid for inputs, selected for selection). Press feedback ≤ 100ms.
- **Direction-aware.** Logical properties; `[dir=rtl]` only for directional icon mirroring.
- **Accessible.** Keyboard, roles, labels, ≥ 44px touch target (hit area may exceed visual), AA contrast in both themes.
- **Motion budget.** Enter/exit with `--dur-base` + `--ease`; origin-aware for overlays; nothing on frequent keyboard actions; respects reduced motion.
- **Concentric radius** for anything nested (button inside card: inner = outer − padding).
- **Files:** `components/<name>/spec.md` (purpose, anatomy, variants, states, RTL notes, do/don't), `<name>.css` (tokens only), `<Name>.tsx` (React; thin, no styling logic), and a Figma component set with the same variant names (`figma.md`).
- **Definition of Done** = `spine/core/process.md` §DoD (component) + a usage example + Known gaps line.

## Inventory & build order

Tier 1 — foundations (build first, in this order)

| # | Component | Status | Notes |
|---|---|---|---|
| 1 | Button | ● (exemplar; Figma pending) | sizes sm/md/lg (32/40/48), primary/secondary/ghost/destructive, icon start/end, loading, full-width |
| 2 | Icon | ☐ | one set (Phosphor default), `directional` prop for RTL mirroring, sizes 16/20/24 |
| 3 | Text / typography roles | ☐ | `.type-display .type-title .type-body .type-label .type-value .type-caption` recipes |
| 4 | Field (Text input) | ☐ | 44/48 tall, label above, helper/error below, prefix/suffix (currency, phone), clear, char count |
| 5 | Textarea, Search field | ☐ | search opens suggestions sheet on mobile |
| 6 | Select → Bottom Sheet picker | ☐ | native `<select>` on desktop optional |
| 7 | Checkbox · Radio · Switch | ☐ | label on the start edge, control on the end edge (LTR: right; RTL: left — matches Baly's rule); switch is the mobile default for booleans |
| 8 | Chip / Filter chip · Tag | ☐ | pill = full radius; tag = xs radius |
| 9 | Card · List item | ☐ | card earns itself; list item = start media, content, end action; hairline separators |
| 10 | Sheet (bottom) · Tray (morphing) | ☐ | Vaul-class behavior; morph height between steps (family-values) |
| 11 | Modal (blocking only) · Toast (shake on repeat) | ☐ | Sonner-class behavior |
| 12 | Tabs · Segmented control | ☐ | directional slide on switch |
| 13 | Skeleton · Empty state · Error state | ☐ | the four-states kit; empty has an action. Skeleton = `skullet` (`<Skeleton data sample>`) themed from tokens, not a hand-drawn component |
| 14 | Stepper (quantity) · Amount field | ☐ | NumberFlow for animated numbers; IQD/USD formatting hooks |
| 15 | OTP field · Phone field | ☐ | input-otp; LTR-isolated digits |
| 16 | Avatar · Badge (count) | ☐ | no random-color initials |
| 17 | Progress · Meter · Rating | ☐ | meters for longevity/sillage-type data |
| 18 | Top bar · Tab bar · Sticky CTA bar | ☐ | safe-area aware |

Tier 2 — patterns (composed from Tier 1)

| Pattern | Status | Notes |
|---|---|---|
| Auth / OTP flow | ☐ | phone → OTP → done; trays |
| Onboarding (gradual revelation) | ☐ | one question per step, morphing tray |
| Object detail (image hero + facts) | ☐ | Scent Shelf detail as first instance |
| Feed / grid with four states | ☐ | |
| Settings list | ☐ | |
| AI surfaces: loading w/ elapsed, thinking, streaming, approval card, tool chip | ☐ | Beautiful UI vocabulary, our visuals |
| Data: KPI block, comparison row, chart frame | ☐ | Baly typography roles as the density reference |

## Working rule

Need a component that isn't here? Add it to the kit (spec → css → tsx → Figma), then use it. One component per PR, DoD checklist in the description. Never a one-off in a project repo.

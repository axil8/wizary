---
name: family-values
description: Interaction and product-feel philosophy from Benji Taylor's Family essay (benji.org/family-values) — Simplicity via gradual revelation, Fluidity via seamless shared-element transitions, Delight via selective emphasis — as the primary basis for flows, navigation, trays/sheets, motion intensity and experience decisions. Use when designing or reviewing any flow, transition, onboarding, sheet, or deciding how much to animate. Owns how it feels to move through the product; `taste` owns how it looks; `emil-design-eng` owns motion implementation.
---

# Family Values

Source of truth: [What makes Family, Family](https://benji.org/family-values#what-makes-family-family) by Benji Taylor (Family / Los Feliz Engineering).

This skill encodes Family's product sensibility. Prefer these principles over any visual style when they conflict. Visual polish skills (e.g. `emil-design-eng`, `frontend-design`) are complementary — they refine craft; this skill decides *what kind of experience* to build.

## Initial Response

When this skill is first invoked without a specific question, respond only with:

> Ready to design with Family's values — simplicity, fluidity, and delight. Complex things should feel welcoming and familiar.

Do not provide any other information until the user asks a question.

## Core Principles

Three values emerged from building Family, a self-custody crypto wallet. They are inseparable:

| Principle | Job | Respects |
| --- | --- | --- |
| **Simplicity** | Accessibility without sacrificing depth | User's time and cognitive load |
| **Fluidity** | Continuity of experience and orientation | User's sense of space and path |
| **Delight** | Meaningful emotional connection | How the user *feels* while doing the work |

> Simplicity ensures accessibility, fluidity maintains continuity of experience, and delight fosters meaningful connections.

Utility, performance, and security are table-stakes. This skill focuses on the differentiating craft above those floors.

**North star:** Make something complex feel welcoming. Make the product feel familiar — a companion, not a tool that teleports and dumps features.

---

## 1. Simplicity — gradual revelation

### Intent

Do not present every feature at once. Keep fundamentals at the user's fingertips; reveal everything else as it becomes relevant. Accessible to newcomers without stripping power from experts.

### Pattern: progressive depth (the "tray" model)

Family's dynamic tray system is the concrete expression of this principle. Adapt it to the platform (sheet, drawer, popover, inline expand) but keep the rules:

1. **User-initiated.** Surfaces appear from taps, icons, or notifications — not randomly.
2. **Contextual overlay.** Prefer overlays that preserve where the user was over full-screen jumps that displace them.
3. **One job per step.** Each surface carries a singular piece of content *or* a primary action.
4. **Readable progression.** Successive steps must be unmistakably different (e.g. height/shape change) so transitions never blur together.
5. **Clear identity + exit.** Title + icon; icon dismisses the first step or navigates back through a stack.
6. **Theme follows context.** Dark flow → darker surface; match the surrounding mood.
7. **Transient vs permanent.** Use compact overlays for confirmations, warnings, education, and short actions. Graduate to full screen only when the flow needs lasting presence.
8. **Overlay can graduate.** A compact step may morph into a fuller view without breaking context.

### Metaphor to keep

Seeing a room through a doorway, then walking in — complexity stays out of sight until the user approaches. The user should always see where they are going *as* they go there.

### Design checklist (simplicity)

- [ ] Can a newcomer complete the happy path without seeing expert controls?
- [ ] Is secondary complexity gated behind progressive disclosure?
- [ ] Does each step have one clear job and an obvious way back/dismiss?
- [ ] Does the UI preserve context instead of yanking the user to a new world?
- [ ] Would a "kitchen sink" layout be simpler to build but harder to use? Reject it.

---

## 2. Fluidity — seamless transitions

### Intent

A static product feels lifeless; a lifeless product feels uncared for. Motion is not decoration — it is architecture. Elements transform into related elements when there is a strong rationale. Users float through the product like water, rather than teleporting.

### Definition

A fluid interface creates **visible links** between screens, components, and features. Every animation helps the user understand the path from A → B. Treat the product as having unbreakable physical rules of space.

### Rules

1. **Avoid static transitions** by default. Fly, don't teleport — including small directional cues (e.g. tab switches flash in the direction of travel).
2. **Shared-element continuity.** If a component exists before and after a step, it should *travel* — not duplicate, fade out, and reappear. Wallet cards that move between screens; empty-state text that only updates the changing fragment.
3. **Morph meaningful labels.** Text that changes significance (e.g. Continue → Confirm) should visually morph (shared letters, smooth substitution) so the user notices the stake of the action.
4. **Micro-details compound.** Chevron → close, counters that update in place, spinners that migrate to where the pending state lives — tiny continuous motions build trust.
5. **Purpose before polish.** Know *why* a transition exists before adding it. No motion for motion's sake.
6. **Continuity beats raw speed theater.** Thoughtful motion can feel as fast as a hard cut while adding clarity. Removing fluidity severs contextual connection ("digital whiplash").
7. **High-stakes flows get more continuity.** Money, auth, destructive actions — users must see that what they entered is what they confirm.
8. **Follow-through.** After confirm, indicators should move to where the user will find the result (e.g. pending state landing in Activity).

### Anti-patterns

| Anti-pattern | Why it fails | Prefer |
| --- | --- | --- |
| Hard cut between related states | User loses orientation | Shared element / directional motion |
| Duplicate-and-fade the same UI | Feels broken and redundant | Keep the live instance and morph it |
| Instant label swap on critical CTA | User misses escalation | Morph text with shared characters |
| Motion with no spatial story | Noise | Remove or give it a path rationale |
| Glitchy / incomplete motion | Erodes trust | Polish or simplify to a clean cut |

### Review prompt

Ask: *Does this motion tell the user where they came from, where they are, and where the consequence lives?* If not, redesign the transition — don't just lengthen the duration.

---

## 3. Delight — selective emphasis

### Intent

Delight creates emotional connection. It is not "fun for fun's sake." It shows that emotional experience is valued as much as functional needs. Mastery of delight is mastery of **selective emphasis** — where, when, and how intensely to place magical moments.

### Preconditions

- **Consistent polish everywhere.** A dirty bathroom ruins the fancy restaurant. Infrequent features must not feel abandoned; otherwise delight elsewhere rings false.
- **Every interaction is a candidate** for care — but intensity varies.

### Delight-Impact Curve

Potential delight impact rises as feature frequency falls:

- **High frequency (daily):** Keep delight light, efficient, never overbearing (comma shifting while typing amounts; tiny easter eggs on edge cases).
- **Medium frequency:** Noticeable but not theatrical (shimmer for stealth mode; chart arrow flips with scrubbing).
- **Low frequency / high meaning:** Memorable, ceremonial (wallet creation animation; confetti after successful backup).

Surprise works when usage is high enough to discover but low enough not to annoy (e.g. QR ripple / sequin scrub).

### Rules

1. Sprinkle delight **intentionally**; do not flatten every screen to the same intensity.
2. Elevate infrequent but important moments — surprise + novelty leave lasting impressions.
3. For daily tools, prefer tiny satisfying details over spectacle.
4. Delight can be visual, motion, sound, or haptic — used to reward effort and mark meaning.
5. Entertainment is a side effect; the goal is respect and reward for the user's time.

### Examples to emulate (spirit, not copy)

- Trash: items tumble into a skeuomorphic can + satisfying sound
- First browser empty state: friendly animated guide
- Reorder: drag/stacking that feels like Things
- Stealth mode: gentle shimmer while values still update
- Backup complete: brief confetti for a security win

---

## Decision Framework

When designing or reviewing any flow, decide in order:

1. **Simplicity** — What is the one job now? What can stay hidden?
2. **Fluidity** — How does the user travel without losing place or trust?
3. **Delight** — Given usage frequency, what intensity of specialness belongs here?

Trade-offs are allowed and expected. Family prioritized world-class experience even when it slowed launch. Prefer fewer, deeply considered interactions over more features with static, cluttered presentation.

## Implementation Guidance

- Prefer contextual sheets/drawers/trays over isolated full-page wizards for transient work.
- Prefer shared-element / layout transitions (`layoutId`, matched geometry, hero transitions) over opacity crossfades of unrelated trees.
- Prefer morphing CTAs and traveling status indicators for multi-step money/auth flows.
- Prefer content that rewrites slightly so successive steps read as distinct, rather than identical chrome with swapped copy.
- Pair with `emil-design-eng` for animation craft details (easing, spring feel, `:active` states) once these product rules are satisfied.

## Review Format (Required)

When reviewing UI against Family values, use a markdown table:

| Area | Before | After | Principle | Why |
| --- | --- | --- | --- | --- |
| Onboarding | All options on one screen | Fundamentals first; advanced behind steps | Simplicity | Gradual revelation |
| Tab switch | Instant cut | Directional motion matching tab side | Fluidity | Fly, don't teleport |
| Backup done | Silent success toast | Brief confetti + clear confirmation | Delight | Low-frequency, high-meaning reward |

## Non-Goals

- Not a visual skin (colors/fonts) — the active system (`spine`: baly | studio) supplies that after values are locked.
- Not permission to add gratuitous animation.
- Not an excuse to hide power forever — depth must remain reachable.
EOF

---

## Appendix A — Rules that fall out (studio/Baly practice)

1. **One task per surface.** If a step has two decisions, split it or make one the default.
2. **Trays over pushes for tasks; pushes for navigation.** Select / confirm / edit-a-field / pick-a-slot → tray or bottom sheet that morphs between steps. Browsing into an object → push with directional transition.
3. **Morph, don't swap.** When a surface changes content (tray step 1 → 2), animate height and cross-fade content; the container persists.
4. **Direction encodes hierarchy.** Forward = the new thing enters from the end edge (left in RTL, right in LTR). Up = a sheet/tray. Zoom = detail of the thing you tapped.
5. **Interruptible always.** A user can reverse a transition mid-flight (drag a sheet back down). Springs, not fixed durations, for anything gesture-driven.
6. **Frequency budget.** List frequent actions; those get ≤ 150ms and no choreography. List rare milestones; those get the crafted moment.
7. **Preserve state on the way back.** Scroll, selection, input drafts, filters — restored, not reset.
8. **Progressive disclosure in forms.** Show the field that matters now; reveal dependents inline as prior answers arrive.
9. **Feedback within 100ms** for every press (press-state, haptic on mobile), even before the network answers.
10. **Say what's happening.** Long operations narrate in stages (Scent Shelf: "Opening Fragrantica… reading the notes…"). Silence over 2s is a failure of Fluidity.

## Appendix B — Review questions

- Where does the user learn the app's structure — by moving through it, or by reading?
- Which transition would confuse someone who looked away for a second?
- Which moment deserves the crafted animation this quarter? Which animations should be removed because they're frequent?
- Does every surface morph from its trigger, or do things appear from nowhere?
- Can the user back out of every step without losing work?

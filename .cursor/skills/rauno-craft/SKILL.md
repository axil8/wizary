---
name: rauno-craft
description: Interaction mechanics from Rauno Freiberg (rauno.me; Staff Design Engineer at Vercel, ex-Arc, author of cmdk and Devouring Details) — gesture thresholds by consequence, responsiveness before threshold, spatial consistency, frequency × novelty (90% familiar / 10% novel), depth by layering and choreography, controls that are the content, generous invisible hit areas, feedback at the trigger, inferring intent — plus his field notes as worked case studies and a paraphrased web interface checklist. Use when designing or reviewing a specific interaction (a gesture, a stack, a menu, a scroll aid, an inline edit), deciding whether something should animate, placing controls in a tight space, or auditing a web UI's interaction details. Owns the mechanics of a single interaction; `family-values` owns the flow, `emil-design-eng` owns the motion code, `taste` owns the look.
---

# Rauno Craft

Sources (read the originals; this skill paraphrases them, nothing is copied):
- Essays on [rauno.me/craft](https://rauno.me/craft): *Invisible Details of Interaction Design* (2023), *Contrasting Aesthetics* (2024), *Designing Depth* (2024), *Novelty* (2026).
- [Field Notes](https://rauno.me/notes) #1–5: worked problems from Vercel. Distilled in `references/field-notes.md`.
- [Web Interface Guidelines](https://interfaces.rauno.me) ([repo](https://github.com/raunofreiberg/interfaces), no licence file, so paraphrased). Rewritten as an audit list in `references/interface-checklist.md`.
- [Devouring Details](https://devouringdetails.com): paid ($249) reference manual, 23 chapters with React source. Not vendored. If Zaid owns it, its Principles chapters (inferring intent, metaphors, ergonomics, physics, choreography, responsive interfaces, contained gestures) are the deep version of this file.

## Where it sits

`family-values` decides *what experience* (should this flow exist, how much delight). This skill decides *how one interaction behaves*: when it triggers, where its controls live, whether it moves. `emil-design-eng` then implements the motion. When this conflicts with `family-values` or `emil-design-eng`, they win (spine's holy grail).

## The laws

1. **Trigger by consequence.** Light, reversible actions (reveal an overlay, peek a panel) fire *during* the gesture once elements reach their logical end. Destructive or committing actions fire only on release, whatever the distance travelled, so a change of mind mid-gesture is always free.
2. **Respond before the threshold.** A gesture that only animates after a threshold feels dead. Apply the delta directly under the finger/pointer from the first pixel, then animate past the threshold. Every animation is interruptible; a mistap can be reversed mid-flight.
3. **Motion says where things live.** Things enter from where they came from and leave toward where they go (an app from its icon, a sheet from its trigger). Keep that geography consistent, and break it only when there is one possible source.
4. **Frequency kills novelty.** The more often an action is performed, the less it should move. Command menus, context menus, list add/remove and keyboard-driven UI: no entrance animation (an exit fade is fine). Keyboard and mouse input tolerates no motion better than touch does.
5. **90% familiar, 10% novel.** Novelty is an exclamation mark: spend it on once-only moments (onboarding, first unlock, first login; replay *never* on reload) and on the product's one signature interaction. The same idea as the film three-colour rule (60/30/10). New interaction patterns carry a *novelty tax*; only charge it to an audience that came for it.
6. **Contrast invites curiosity, in doses.** Pure minimalism can register as nothing; one deliberately contrasting element (a different form, a second typeface, an unexpected image) makes people pause. One per composition, with visible intent, on first-impression surfaces, not in productivity flows.
7. **Depth comes from layers and timing, not decoration.** Put something in front and something behind the subject (blurred, faded or offset *real* content, not ornaments). Blur or dim what isn't interactive when an overlay opens. Choreograph: move what's nearest the trigger first; delay what would visually collide until the space is clear; stagger siblings slightly, as schools of fish do. Staggering must never make the UI *feel* slower.
8. **Controls can be the content.** When there's no good place for a control (arrows beside a dismiss ×, prev/next in a crowded composer), make the content itself the control: stacked cards you press, the conversation as its own minimap. One design that solves several problems beats several buttons.
9. **Hit areas are invisible and generous.** Pad interactive regions with invisible hit area so people don't have to be precise. No dead gaps between list items (grow padding, not margin). Keep the primary action far from anything that demands precision nearby. Corners and edges are infinitely large targets (Fitts); radial menus put every action at equal distance.
10. **Hints fade once learned.** An affordance nudge (a peeking card lifting on hover) stops once the person has shown they understand. Don't keep teaching what's already learned.
11. **Show what the finger covers.** On touch, when a finger hides the thing being manipulated, show it elsewhere (loupe, enlarged key) or keep the drag alive after the finger slides off a tiny control.
12. **Infer intent; context is input.** The best input is none: brighten for a scan, blur sensitive content in the app switcher, jump straight through when the user already knows where they're going (fast ⌘-Tab). Use real user text for navigation aids, never AI summaries the user has no memory of.
13. **Feedback lives at the trigger.** Inline checkmark on copy, not a toast; highlight the failing field, not a banner. A tooltip that has to explain a button is a design miss: try motion or form first (hovering "dismiss all" collapses the stack, so the scope is obvious).
14. **Mock at production fidelity or not at all.** Explorations are screenshots of the real app with real data and states. Near-real mockups mislead. Ideas move faster in a GUI than by prompting an agent; code comes once a direction holds. Then ship and let fresh eyes catch the last detail.
15. **Articulate the why.** "It feels nice" is not a reason. Name the metaphor, curve, threshold or law. Rebuild good interactions to understand them.

## Review questions (add to an audit)

- Does each gesture trigger at the right time for its consequence (law 1)? Is it responsive before the threshold and interruptible (law 2)?
- What's the interaction frequency? Is anything high-frequency animating on entrance (law 4)?
- Where is novelty spent? More than one signature per surface fails (law 5).
- Could a control be removed by making the content the control (law 8)? Are hit areas generous, with no dead gaps (law 9)?
- Is feedback next to what triggered it (law 13)?
- Run `references/interface-checklist.md` on web UIs.

## New field notes

Rauno publishes numbered notes at rauno.me/notes/N. `scripts/check-rauno-notes.sh` in design-ops reports notes newer than the last one recorded in `references/field-notes.md`. For each new note: read it, add an entry (problem → iterations that failed and why → the move → reusable rule), fold any genuinely new law into the list above, then run the product-repo sync.

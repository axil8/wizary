# studio — locked decisions

From the one-shot vote applied 2026-09-10 (`VOTE.md` in the design-kit). Overrides only by explicit reject from Zaid; the agent then revises the approved set and records it here with a date.

| # | Decision | Meaning in practice |
|---|---|---|
| 1 | **Dual chrome by job** | Two chrome registers, chosen by the surface's job: *tool* chrome (dense, dark-capable, keyboard-friendly) and *consumer* chrome (airy, photo-capable, thumb-first). Never a third dialect. |
| 2 | **Home by job** | The home screen is composed around the user's job on that product (a numeral, a question, a list, a photo card) — not a generic dashboard or feed. |
| 3 | **Scarce-monochrome accent** | Monochrome field first; one accent, used sparingly. Status colors only for status. |
| 4 | **Light + dark + viewports: yes** | Every theme ships light and dark; every screen is designed at mobile and a desktop/tablet adaptation where the product has one. |

Pillars A–G and reference cards F–AK approved as per the design-kit moodboard; Card B discarded; Card V bans stand. Process A/C/D/E approved.

## Sequencing

**Token graduation pass comes before components.** The studio `tokens/default.css` is the working draft; it must be graduated (reviewed against the pillars, both themes checked for contrast, names frozen) before Tier-1 components are built out. `components/button/` exists as the *contract exemplar* only — it demonstrates the file shape and token binding, not a shipped component. Do not extend the kit past the exemplar until the graduation pass is recorded here.

## Log

- 2026-09-10 — direction locked (vote applied).
- 2026-09-20 — repo established; tokens draft written; Button contract exemplar added; graduation pass **pending**.

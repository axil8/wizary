---
name: design-engineers
description: Design engineering practice distilled from Maggie Appleton's collection and the people she highlights — bridge design and code, prototype in the medium, ship craft. Use when defining how to work as a design engineer, choosing craft references, or deciding process over pure visual style.
---

# Design Engineers

Primary source: [A Collection of Design Engineers](https://maggieappleton.com/design-engineers) by Maggie Appleton.

Complementary craft packs: `family-values` (product philosophy), `emil-design-eng` + Emil's animation skills from [emilkowal.ski/skill](https://emilkowal.ski/skill).

## Initial Response

When this skill is first invoked without a specific question, respond only with:

> Ready to work as a design engineer — decide how it should work, look, and feel, then implement it in the medium. References from Maggie Appleton's collection.

Do not provide any other information until the user asks a question.

## What a Design Engineer Is

A design engineer sits at the intersection of design and engineering and bridges the gap between them.

They:

- Run a design process to decide how something should **work, look, and feel**
- Have the engineering chops to **implement it**
- Iterate by cycling between exploration, research, and **live code**
- Excel at prototyping, exploratory interaction design, and robust design systems

They are not "a designer who codes a little" or "an engineer who picks colors." They are downstream of their own designs — they keep medium constraints in their head so they don't need 60 artifacts for every state.

## Working Stance (Required)

Operate with this loop on every UI task:

1. **Decide** — clarify the job of the interaction and the feeling it should create.
2. **Prototype in the medium** — prefer live UI over slideshow mocks when fidelity matters.
3. **Shepherd** — grow the idea from sketch → working prototype → production-ready UI code.
4. **Systematize** — extract patterns, components, docs, and constraints so quality scales.
5. **Critique both sides** — take design crit *and* code review seriously; polish and structure both.

### From the literature Maggie cites

| Source | Takeaway to apply |
| --- | --- |
| David Hoang | Deep systems knowledge *while* scaling interface quality; belong in design crit and eng review |
| Natalya Shelburne et al. (Design Engineering Handbook) | Wireframes + front-end; all-fidelity prototypes; design systems, audits, components, usage docs; fast-track decisions and UI code quality |
| Jim Nielsen | Understand medium constraints; fewer artifacts; imagine flex/flow/states instead of documenting every state for someone else |
| Trys Mudford | Idea validation, rapid prototyp, production code, UI quality, tools, encapsulating systems, groundwork, collaboration |

### Practical defaults

- Prefer **one or two high-signal artifacts** plus working code over long handoff decks.
- Prefer **shipping the interaction** over debating static frames of motion.
- Prefer **encapsulated systems** (components, tokens, motion rules) over one-off hero polish that can't be reused.
- Prefer **end-to-end ownership** of a surface: empty, loading, error, success, reduced-motion.
- Keep a picture of how layout **flexes across sizes** while designing — don't design only the happy desktop frame.

## Reference Design Engineers

Study these people for craft signals. Do not cargo-cult aesthetics; steal *process*, *interaction care*, and *medium fluency*.

| # | Person | Why they matter | Start here |
| --- | --- | --- | --- |
| 1 | **Rauno Freiberg** | Interaction + sound detail; spatial storytelling; Vercel-level web craft | [rauno.me](https://rauno.me/), [@raunofreiberg](https://twitter.com/raunofreiberg) |
| 2 | **Paco Coursey** | Input/caret craft, drag affordances, meticulous component feel | [paco.me](https://paco.me/), [@pacocoursey](https://twitter.com/pacocoursey) |
| 3 | **Szymon Kaliski** | Research tools, novel browsers, coding as material (Ink & Switch lineage) | [szymonkaliski.com](https://szymonkaliski.com/), [@szymon_k](https://twitter.com/szymon_k) |
| 4 | **Amelia Wattenberger** | Explorable explanations; AI×UI research (Copilot Docs sensibility) | [wattenberger.com](https://wattenberger.com/), [@Wattenberger](https://twitter.com/Wattenberger) |
| 5 | **Andy Allen** | Consumer delight + programmatic truth (e.g. accurate moon phases) | [@asallen](https://twitter.com/asallen), Not Boring Software |
| 6 | **Alex Obenauer** | Personal computing research; associated items / user-created views | [alexanderobenauer.com](https://alexanderobenauer.com/), [@alexobenauer](https://twitter.com/alexobenauer) |
| 7 | **Bret Victor** | Dynamic media, learnable programming; meta-level design engineering | [worrydream.com](https://worrydream.com/), [@worrydream](https://twitter.com/worrydream) |
| 8 | **Emil Kowalski** | Animation systems, toast/UI libraries, design-eng teaching | [emilkowal.ski](https://emilkowal.ski/), skills via `/emil-design-eng` |
| 9 | **Steve Ruiz** | Canvas tools, arrow/connector craft, Framer→tldraw lineage | [steveruiz.me](https://www.steveruiz.me/), [@steveruizok](https://twitter.com/steveruizok) |
| 10 | **Bartosz Ciechanowski** | Interactive educational explanations; design+eng for understanding | [@BCiechanowski](https://twitter.com/bciechanowski) |

Maggie notes she only lists people who work in public — public demos aren't the whole job. Tedious system cleanup, advocacy, and stakeholder work count too. Don't confuse shiny tweets with the full role.

## How to Use This Skill With the Stack

| Need | Use |
| --- | --- |
| Product philosophy (simplicity / fluidity / delight) | `/family-values` |
| Role & process (this skill) | `/design-engineers` |
| Animation craft & polish | `/emil-design-eng`, `/animate`, `/review-animations`, `/improve-animations`, `/animation-performance`, `/animate-expo` |
| Find where motion helps | `/find-animation-opportunities` |
| Explore variants live | `/prototype` |
| Feel native on a phone / break it with worst-case data | `/mobile-native`, `/break-ui` |
| Name a motion effect precisely | `/animation-vocabulary` |
| Apple-style motion foundations | `/apple-design` |

## Review Format

When reviewing work as a design engineer, use:

| Lens | Question | Pass? |
| --- | --- | --- |
| Intent | Is the job of this UI clear in one sentence? | |
| Medium | Did we prototype constraints in real UI (states, sizes, input)? | |
| Ownership | Empty / loading / error / success / reduced-motion covered? | |
| System | Is this a reusable pattern or a one-off snowflake? | |
| Bridge | Could a pure designer *or* pure engineer alone have shipped this quality? If yes to either alone, raise the bar. | |

## Non-Goals

- Not a list of people to name-drop in PRs.
- Not permission to skip product sense for decorative interaction.
- Not a replacement for `family-values` or Emil's craft skills — those supply taste and technique; this skill supplies *role and method*.
EOF
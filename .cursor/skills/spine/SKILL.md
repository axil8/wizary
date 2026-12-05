---
name: spine
description: Zaid's universal design process — the entry point for any UI, visual design, front-end, prototype, Figma, or design-review task. Routes the task to a SYSTEM (baly = locked company DS · studio = Zaid's own themeable kit for freelance/personal) and a PROJECT (its DESIGN.md overrides), then applies the shared quality bar, mobile-first + RTL rules, working process, and code conventions. Pairs with the `taste` skill (visual laws + AI-slop rejects), `family-values` (interaction philosophy), `rauno-craft` (interaction mechanics), `design-md` (per-repo contract), and Emil's `emil-design-eng` for polish. Formerly named zaid-design (also use it when someone types /zaid-design).
---

# spine: the process layer (formerly `zaid-design`)

```
PROCESS   family-values + emil-design-eng (holy grail) · rauno-craft · spine (this) · taste · design-md
              │
     ┌────────┴────────┐
  SYSTEM: baly      SYSTEM: studio
  company DS,       Zaid's own kit,
  locked tokens     swappable themes
     │                  │
  Baly apps         freelance / personal
  (thin overrides)  (each repo: DESIGN.md swaps tokens only)
```

**The holy grail is Family + Emil.** Every product decision passes through `family-values` (what kind of experience: simplicity via gradual revelation, fluidity, selective delight) and `emil-design-eng` (how it feels in the hand: animation decisions, feedback, invisible details) *before* any visual choice. `taste` then governs how it looks. Nothing in this repo overrides those two; when a rule here conflicts with them, they win and the rule gets fixed.

Read in this order: this file → `family-values` + `emil-design-eng` → `core/*` (5 short files; `recipes.md` only when stuck, `faux-ui.md` only for illustrations/demos) → `taste` → `systems/<system>/DESIGN.md` (+ `DECISIONS.md` for studio) → the project's own `DESIGN.md` if the repo has one. Read `TOKENS.md` / `typography-roles.md` / `figma.md` only when needed.

## 1. Route: which system, which project

| Signal | System | Read |
|---|---|---|
| "Baly", superapp, Food/Market/TopUps/BNPL, owners/vendor dashboard, careers site, Graphik Arabic, `#0043FF`, path contains `Baly/` | **baly** | `systems/baly/DESIGN.md` |
| Freelance client, personal project, experiment, "studio", anything not Baly | **studio** | `systems/studio/DESIGN.md` |
| Repo has a `DESIGN.md` with `system:` in its frontmatter | that system | that `DESIGN.md` (its overrides win over the system defaults, never over `core/`) |
| Nothing matches and it's clearly new | **studio** | Create the repo's `DESIGN.md` from `templates/DESIGN.md` (repo root) via the `design-md` skill, then build |

Hard wall: Baly tokens never leak into studio work; studio themes never land in Baly. When unsure, say which system you assumed in the first line of your reply.

Projects under studio each get a `DESIGN.md` that swaps **tokens only** (palette, type family, radius scale, theme name). Components, spacing logic, states, RTL rules and the process are inherited. Example: `systems/studio/projects/scent-shelf/DESIGN.md`.

## 2. Non-negotiables (every system)

- **Mobile first.** 390×844 first; desktop is the adaptation. Min touch target 44×44.
- **Tokens, not values.** Every color, space, radius, type size binds to a token. Raw hex/px in a component is a defect. No tokens yet → create `tokens.css` first.
- **No template look.** No untouched shadcn/Bootstrap/Material defaults. See `taste` for the reject list.
- **One accent per surface.** Status colors are not accents.
- **Every list has four states**: skeleton · empty · error · populated. Waits > 2s get staged copy. On the web, build the skeleton with `skullet` (measured from the real content, so nothing moves when data lands).
- **RTL is structural** where Arabic is first-class (all Baly; studio when the project says so). See `core/mobile-rtl.md`.
- **Reuse → extend → create.** Never fake a variant with overrides. Never delete/detach DS assets.
- **Mobbin queries stay basic:** one to three words, mode `standard`, several short searches over one long one. See `core/mobbin-search.md`.
- **Verified vs assumed** — say which. Never claim a token, component, or Figma node exists without reading it.

## 3. Working modes

| Asked to… | Do |
|---|---|
| Build a screen/component in code | `core/process.md` §Build → system `DESIGN.md` + `TOKENS.md` → `core/code-conventions.md`. Wire `tokens.css` before the first component. |
| Single-file HTML prototype | Same; inline the token subset in `:root` with the same names. |
| Work in Figma | System `figma.md` (baly: company file · studio: Zaid's kit file). Load `figma-use` before any `use_figma` write. One component per turn to Definition of Done. |
| Review / critique | `core/process.md` §Audit + `taste` review table + `rauno-craft` review questions (web UIs: its `interface-checklist.md`). Evidence per finding; system violations separated from taste. For facilitated feedback sessions use `design-critique`. |
| Normalize type/spacing | System `typography-roles.md`. |
| Motion / polish | `family-values` (should it move, how much) → `rauno-craft` (when a gesture triggers, frequency × novelty, where controls live) → `emil-design-eng` (how) → `apple-design` for gesture/spring/materials → `transitions-dev` / `transitions-polish` for the token scale → `animation-vocabulary` for naming. Workflow on an existing UI: `find-animation-opportunities` (where motion earns its place, read-only) → `animate` (build each one) → `review-animations` (strict review). Whole-codebase audit → `improve-animations`; dropped frames → `animation-performance`; React Native / Expo → `animate-expo`. State icons that change on the same control (menu ↔ close, play ↔ pause, copy → check) → `morphing-icons`. |
| Mobile web feel / stress test | `mobile-native` (hover, tap highlight, 100vh, input zoom, safe areas) · `break-ui` (worst-case data behind a toggle; for Baly include long Arabic names and large IQD amounts). |
| New client / personal project | `design-md` skill → write the repo's `DESIGN.md` on the studio system → build. |
| Explore directions / find a component | `21st-ui-explore` for 2–3 grounded directions, `21st-cli-use` to search/pull registry code, `21st-ui-build` to implement — always on top of the active system's `tokens.css`; every pulled component's visuals get rebound to system tokens before use. `21st-ui-review` complements the audit mode. Stuck on direction, a section, motion, glass/loaders, maps or assets → `core/recipes.md` (step-by-step, with install commands). AI-native effects (thinking orbs, bot avatars, voice glow, gooey, metal, image-gen loader) → `libraries-dev` skill. Landing page from zero → `design-taste-frontend`; redesign an existing one → `redesign-existing-projects`; screenshot → code → `image-to-code`. Those taste-skill defaults yield to the active system's tokens. |
| Faux product UI for a page: hero demo, feature card, bento grid, docs diagram, cursor walkthrough, phone demo (a React component, not a video) | `core/faux-ui.md` → `stageshow` skill (Benji Taylor's; start from its closest gold example, film it with `film.mjs --gate`). Look file built from the active system's tokens; RTL is ours to add. |
| Make a motion video (UI motion shot, micro-interaction reel, launch video) | Work in `axil8/motion-stack`: its skills and render engine own pacing, beat grid and audio. `taste` still governs the look; that repo's `DESIGN.md` holds its canvas and accent. |
| Extend the studio kit | `systems/studio/components/KIT.md` — the kit is ours; grow it one component at a time, in code and Figma together. |

## 4. Files

```
spine/
├── SKILL.md                       ← this
├── core/
│   ├── principles.md              quality bar, anti-patterns, taste notes, motion
│   ├── mobile-rtl.md              mobile-first + RTL/Arabic rules
│   ├── process.md                 build / audit / normalization / Figma / DoD / handoff
│   ├── code-conventions.md        CSS vars ↔ Tailwind ↔ Figma naming, dark mode, React, HTML protos
│   ├── mobbin-search.md           how to query Mobbin (short, standard mode)
│   ├── faux-ui.md                 product illustrations + cursor demos via `stageshow`: token maps, RTL, our gates
│   └── recipes.md                 when stuck: which resource, what to do, how to connect it
└── systems/
    ├── baly/                      LOCKED company system
    │   ├── DESIGN.md · TOKENS.md · typography-roles.md · figma.md
    │   ├── tokens.css · tailwind.preset.cjs · tokens/ (+ raw Figma DTCG exports)
    └── studio/                    Zaid's own kit — themeable
        ├── DESIGN.md · DECISIONS.md (locked direction) · figma.md
        ├── tokens/ default.css · _template.css
        ├── components/ KIT.md (inventory + contract) · button/ (exemplar)
        ├── references/ mobbin-boards.md · systems.md
        └── projects/<slug>/DESIGN.md   per-project token swaps (e.g. scent-shelf)
```

Repo root (`~/Documents/design-ops`): `SYSTEMS.md` (how to choose), `templates/DESIGN.md`, `scripts/build-tokens.py` (Baly regen), `scripts/sync-local.sh`, sibling skills `taste/`, `family-values/`, `design-md/`.

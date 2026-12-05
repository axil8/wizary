---
name: taste
description: Cross-cutting visual taste playbook — transferable aesthetic laws, AI-slop reject tests, and decision rules by UI type — distilled from Zaid's X design bookmarks (289), Family's values, Emil Kowalski, Vercel's design.md, and design.md analyses of Airbnb / Stripe / Raycast / Cursor, plus Untitled UI, Uber Base, shadcn, Astryx, Beautiful UI and Mobbin boards. Use when designing or reviewing any UI for "does this look designed or generated?", typography-first hierarchy, depth budget, accent scarcity, composition choices, or when asked for something "like my bookmarks". Owns visual craft; `spine` owns routing/process, `family-values` owns interaction philosophy.
---

# Taste

Shared craft across excellent systems — never brand copying. Brand tokens come from the active system (`spine` → baly | studio); this skill decides how those tokens are *used*.

## Initial response

Invoked with no specific question, reply only:

> Ready to apply cross-cutting taste — one composition, scarce accent, earned surfaces, meaning-only color, typography does the work.

## Source of truth

[PLAYBOOK.md](PLAYBOOK.md) holds:

1. Shared aesthetic laws (one voltage, monochrome field, earn every surface, quiet type/loud media…)
2. Productive tensions and how to choose
3. Fifteen lethal AI-generated UI failures — observable reject wording
4. Decision tree by UI type (product / marketing / report / mobile)
5. X bookmarks corpus laws · 6. Systems & kit growth
7. Laws by material · 8. Additional reject tells · 9. Dashboard / onboarding / AI-native branches · 10. The corpus in its own voices · 11. Gaps closed from design-taste (type measure, contrast floors, reveal limits, error/empty copy, access, speed budgets, marketing proof, identity)

References (structure & laws only — not brand defaults for Baly or studio):

- [references/x-bookmarks-design.md](references/x-bookmarks-design.md) — distilled laws from the Design bookmarks; [x-bookmarks-voices.md](references/x-bookmarks-voices.md) — law → handle table; [x-bookmarks-raw.md](references/x-bookmarks-raw.md) — the sorted corpus (read only when hunting a specific reference); `inspiration/x-bookmarks-design.json` — raw items
- [references/inspiration/{linear,airbnb,stripe,raycast,cursor}/DESIGN.md](references/inspiration/) — design.md analyses; study their *structure* and restraint
- [references/inspiration/systems.md](references/inspiration/systems.md) — Vercel design.md, Untitled UI, Uber Base, shadcn/Base UI, Astryx, Beautiful UI, Apple HIG, Mobbin: take / ignore; plus per-system notes [untitled-ui.md](references/inspiration/untitled-ui.md), [uber-base.md](references/inspiration/uber-base.md), [opal-ios.md](references/inspiration/opal-ios.md), [beautiful-ui.md](references/inspiration/beautiful-ui.md), [impeccable.md](references/inspiration/impeccable.md), [opensource-ui.md](references/inspiration/opensource-ui.md), [layers.md](references/inspiration/layers.md), [pm-skills.md](references/inspiration/pm-skills.md)
- [references/design-links-and-tools.md](references/design-links-and-tools.md) — curated feeds, skills, libraries, motion/Figma tools and people from the bookmarks + 21st.dev
- Mobbin boards for mobile patterns: `spine/systems/studio/references/mobbin-boards.md`

## Review format

| Check | Pass/Fail | Law / Reject | Fix |
|---|---|---|---|
| First viewport — one thing reads first | | | |
| Typography carries hierarchy (not color/boxes) | | | |
| Accent scarcity — one voltage, used ≤ 3× per view | | | |
| Surface & depth budget — cards earned, one shadow tier | | | |
| Space rhythm — on scale, related < unrelated | | | |
| Squint / text-mask test | | | |
| Motion fit — purposeful, interruptible, none on keyboard actions | | | |
| Content honesty — real data, edge lengths, no lorem | | | |
| Slop tells — none from PLAYBOOK §3 present | | | |

Then three lines: what's strong · fix first · optional. Label taste calls as taste; label system violations as violations.

Pair with `family-values` for flow/interaction, `rauno-craft` for single-interaction mechanics and the web interface checklist, `emil-design-eng` for polish and motion, `frontend-design` / `design-taste-frontend` when starting a landing page from zero, `design-critique` when facilitating feedback with humans.

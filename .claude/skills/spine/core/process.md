# Process — build, audit, handoff

Short, repeatable. Every mode ends with a checklist the human can verify.

## Build (screen or component)

1. **Brand + surface.** Confirm the active brand (`SKILL.md` §1) and the surface (product app / dashboard / marketing site / client). Say it in one line.
2. **Tokens in place.** Locate the brand's `tokens.css` (or Figma collections). If the project has none, wire them first: import `tokens.css` globally, or copy the needed `:root` subset into the single HTML file. Only then write UI.
3. **Inventory before creating.** Search the codebase / Figma for an existing component that does the job (Button, Field, ListItem, Sheet, Card…). Reuse → extend → create. Name what you found and what you're adding.
4. **Content first, real data.** Use realistic Arabic/English content, real amounts with separators (`25,000 د.ع`), real image aspect ratios, plausible name lengths. Include one long, one short, one empty case.
5. **Structure with the role table.** Assign every text a role (title / value / label / unit / delta / helper / body / caption) and map roles to the brand's type styles. Assign every gap a relationship (label→value, row→row, card→card, section→content) and map to the space scale. Baly's tables are in `systems/baly/typography-roles.md`.
6. **Build mobile RTL (or mobile LTR for LTR brands).** Then the four list states. Then the interaction states. Then desktop.
7. **Self-audit** with the checklist below before showing anything.
8. **Report**: what exists vs what was created, any token you couldn't find, any assumption, and the checklist.

## Audit / critique (existing UI)

Screenshot first (390 · 768 · 1440 for web), never audit from code alone, and don't fix while auditing. Score each line pass/fail with evidence (selector, node id, screenshot crop). Separate **system violations** (objective) from **taste** (subjective, labelled as such).

**System**
- [ ] Every color/space/radius/type bound to a token; zero raw values (grep for `#[0-9a-f]{3,6}` and `\d+px` in component code)
- [ ] Font family is the brand font everywhere; no fallback family visibly rendering
- [ ] Text roles use the correct style; labels/units/helpers/axis/legend are Regular; no child heavier than its parent title
- [ ] Spacing on the scale; relationships consistent across similar blocks
- [ ] Radii from the scale; consistent per element class
- [ ] One accent; status colors only for status
- [ ] Touch targets ≥ 44; focus visible; WCAG AA contrast for text (4.5:1) and UI (3:1)
- [ ] RTL: alignment, control placement, mirrored directional icons, LTR-isolated numerals
- [ ] All four list states present; loading has copy for waits >2s; errors have an action
- [ ] Interaction state matrix complete for each interactive component
- [ ] Dark mode (if the brand has it) uses the dark semantic tokens, not inverted primitives
- [ ] Reduced motion respected; animations on transform/opacity
- [ ] Web vitals within budget (LCP < 2.5 s, CLS < 0.1, INP < 200 ms); images dimensioned; one preloaded hero font (taste PLAYBOOK §11)

**Taste** (say why, propose the fix, don't just object)
- Hierarchy at squint distance · surface intent (card vs. whitespace) · density · imagery scale · copy quality · "does it look designed or generated?"

Deliver as a table: `# · Location · Finding · Rule · Fix`. Then a 3-line summary: what's strong, what to fix first, what's optional.

## Typography & spacing normalization (existing Figma file or codebase)

Light-touch pass. Only apply existing styles and snap existing gaps to tokens. Never change fills, copy, structure, or create styles. Log every unclear case instead of guessing. Baly's exact role → style and relationship → gap tables, rounding rules and report format live in `systems/baly/typography-roles.md`; follow them verbatim there and use them as the template for other brands.

## Figma work

- Read the brand's `figma.md` (file key, pages, node ids, known variable ids).
- Run a discovery pass for variable/style **names** before referencing them (`getLocalVariableCollectionsAsync` → `getLocalVariablesAsync`). Names in token JSON ≠ Figma names.
- Load `figma-use` (and `figma-generate-library` / `figma-generate-design` as relevant) before any `use_figma` write.
- Never `resize()` after setting auto-layout sizing to AUTO. Use `layoutSizingHorizontal/Vertical` = `HUG | FILL | FIXED`.
- One component per turn to Definition of Done; wait for sign-off. Write findings to the `DS Audit` page with node ids.
- Never delete/detach existing DS assets; deprecate by naming + description.

## Definition of Done (component)

- [ ] Full variant axes + state matrix (Default · Hover · Pressed · Focus · Disabled · Loading · Error · Selected as applicable)
- [ ] RTL rules applied and verified (or explicitly N/A for an LTR-only brand)
- [ ] 100% token-bound; zero hardcodes; zero detached styles
- [ ] ≥ 44px touch target; AA contrast
- [ ] Doc block: purpose, usage, do/don't, content rules, RTL notes
- [ ] Code Connect / story / usage example where the pipeline exists
- [ ] Legacy equivalent mapped or marked "new"

## Definition of Done (screen)

- [ ] Assembled only from existing/new DS components — no one-off styled frames or divs
- [ ] Four list states + interaction states designed
- [ ] Mobile RTL (or LTR) complete before desktop; desktop adaptation done if in scope
- [ ] Real content, edge lengths tested
- [ ] Sticky primary CTA on transactional screens
- [ ] Passes the audit checklist above

## Handoff notes

- Tokens: reference by name, not value (`bg/accent-primary`, not `#0043FF`).
- Spacing and type: reference by token (`Space/400`, `Text/M/Regular`).
- RTL: list which icons mirror; list LTR-isolated runs.
- States: a one-line note per state that isn't obvious from the visual.
- Copy: final strings in the strings file, not in the design.

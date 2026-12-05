# studio — Figma (Zaid's account)

The studio kit has a Figma twin so Figma-first projects use the same components and variable names as code.

## File plan (create once; fill in the key here)

- **File:** `Studio Kit` — key: `<fill after creating>`
- Pages: `00 · Read First` (this DESIGN.md + KIT.md as text) · `01 · Foundations` (variables, type styles, grid) · `02 · Components` (Tier 1, one section per component) · `03 · Patterns` (Tier 2) · `04 · Playground` · `📌 References` (Mobbin pins, structure only)
- Per project: duplicate the kit file → `<Project> — Design`, add a **theme mode** on the `Semantics` collection (or switch the existing mode) — never edit the kit's default mode inside a project file.

## Variable collections (mirror `tokens/default.css` names 1:1)

| Collection | Groups | CSS twin |
|---|---|---|
| `Primitives` | `n/0…950` neutral ramp, `a/50…900` accent ramp | `--n-*`, `--a-*` |
| `Semantics` (modes: Light, Dark; + one mode per project theme) | `bg/*`, `text/*`, `icon/*`, `border/*`, `accent/*`, `status/*` | `--bg-*`, `--text-*`, … |
| `Specs` | `space/*`, `radius/*`, `control/*`, `icon/*`, `stroke/*` | `--space-*`, `--radius-*`, … |
| `Type` | family, weights, sizes, leading, tracking | `--font-*`, `--text-*`, `--leading-*` |

Text styles: `Display/*`, `Title/*`, `Body/*`, `Label/*`, `Value/*`, `Caption/*` — same role names as the CSS recipes in the kit.

## Build rules

- Load `figma-use` (and `figma-generate-library`) before any `use_figma` write. Discovery pass for names/ids each session.
- Component sets named `Studio/<Category>/<Component>` with variant props identical to the code props (`Variant`, `Size`, `Full Width`, `Loading`, `Icon Start`, `Icon End`).
- Never `resize()` after AUTO sizing; use `layoutSizing*`. Logical padding for RTL.
- Code Connect stubs once the pipeline exists; until then, the spec.md is the contract.
- One component per turn to Definition of Done. Update `KIT.md` status (● → ◉) when the Figma set exists.

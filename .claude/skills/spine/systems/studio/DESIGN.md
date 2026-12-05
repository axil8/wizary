# studio — Zaid's own system

The system for everything that isn't Baly: freelance clients, personal apps, experiments. Not a ready-made kit — **ours**, designed and coded one component at a time, in code and in Figma (account B), themeable per project by swapping a token file.

- **Owner:** Zaid. **Figma:** Zaid's personal account → `figma.md`.
- **Principle:** the kit is the constant; the theme is the variable. A client project is `studio` + one `tokens/<theme>.css` + a thin `DESIGN.md`. Nothing else changes.
- **Some work is code-first, some Figma-first** (see `SYSTEMS.md` at the repo root for the decision rule). Both must stay in sync through tokens: same names in CSS variables and Figma variables.

## Philosophy (the studio default look)

Typography-led, quiet chrome, one accent, one depth tier, warm-or-cool neutral ramp chosen per theme, radius system with concentric nesting, motion with judgment. It should feel like a small studio that ships polished products — closer to Family / Linear / Airbnb restraint than to a template marketplace. Personality enters through *one* thing per project: a display face, a photo style, an illustration system, or a signature interaction — never through more chrome.

Defaults (theme `default`, overridable):

| Aspect | Default |
|---|---|
| Family | Inter (variable) — Latin; IBM Plex Sans Arabic or Graphik Arabic (if licensed for the project) — Arabic. One family per script. |
| Display moment | One per screen. Weight 600–700, tracking −0.02em, line-height 1.05–1.1. |
| Body | 16 / 400 / 1.5. Arabic body ≥ 15 / 1.6. Labels 12–13 / 400. Values 600. |
| Neutrals | One tinted ramp (`--n-0…--n-950`), temperature chosen per theme. Never pure #000/#FFF on surfaces. |
| Accent | One (`--accent`), with `-hover`, `-tint`, `-on`. Status: success/error/warning/info, muted. |
| Space | 4-base: 4 8 12 16 24 32 48 64 96. Dense UI uses 6 for value↔unit. |
| Radius | sm 8 · md 12 · lg 16 · xl 24 · full. Concentric: inner = outer − padding. |
| Elevation | Flat + one shadow tier (`--shadow-1`) + scrim. Materials (blur) only for floating nav/sheets. |
| Motion | `--ease: cubic-bezier(.22,1,.36,1)`; fast 150 · base 200 · slow 300 · layout 450. Springs for gestures. |
| Dark mode | Every theme ships light + dark. Dark is its own palette (accent lifted, surfaces lighter as they rise). |
| Direction | LTR default; `direction: rtl` in the project DESIGN.md flips the base — then all `core/mobile-rtl.md` rules apply. |

## Files

```
studio/
├── DESIGN.md               ← this
├── figma.md                ← account B file plan, naming, variable collections
├── tokens/
│   ├── default.css         ← the studio default theme (light + dark)
│   └── _template.css       ← copy per project → tokens/<theme>.css
├── components/
│   ├── KIT.md              ← inventory, contract, build order, Definition of Done
│   └── button/             ← exemplar: spec.md · button.css · Button.tsx
├── references/
│   ├── mobbin-boards.md    ← the apps to study per pattern (Opal, Creme, Wise…)
│   └── (systems.md lives in taste/references/inspiration/)
└── projects/
    └── scent-shelf/DESIGN.md
```

## How a project uses studio

1. `design-md` skill → write the repo's `DESIGN.md` with `system: studio`, `theme: <slug>`.
2. Copy `tokens/_template.css` → repo `tokens/<slug>.css`; fill only the values that change (usually accent, neutral temperature, family, radius scale). Everything else falls through to `default.css`.
3. Import both: `default.css` then `<slug>.css` (later wins).
4. Build from the kit (`components/KIT.md`). Missing a component? Build it *in the kit*, themeable, then use it — never a one-off in the project.
5. Figma: duplicate the studio kit file, switch the theme variables mode to the project (or add a mode), design with kit components. Code and Figma stay in sync through variable names.

## Do / Don't

- Numbers: Numbers are always English digits (0–9), in every language and on every surface, Arabic and RTL included. Never Arabic-Indic (٠١٢٣٤٥٦٧٨٩) or Persian (۰۱۲۳۴۵۶۷۸۹) digits, no locale exception.
- Do: pick one personality device per project; keep the kit unchanged; ship light + dark; test with real content in both scripts if bilingual.
- Don't: import shadcn/Untitled visuals wholesale (behavior yes, visuals rebound); invent per-project components; more than one accent; per-project spacing scales.

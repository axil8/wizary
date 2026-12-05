# Recipes: when you're stuck, do this

Step-by-step uses of the resources catalogued in `taste/references/design-links-and-tools.md` §Where to look when stuck. Every recipe runs *after* the routing in `SKILL.md` §1 (system known) and ends inside the system's tokens. Family + Emil still win every conflict.

## 1. New studio project, no direction yet
1. Write down the job in one line and who it's for (Family: what is the one job?).
2. **Refero Styles:** search by product category and mood; shortlist 3 styles. With the Refero MCP connected, ask the agent to run `refero_search_styles` for the brief. Otherwise copy their DESIGN.md files by hand.
3. For each, name the *one* thing it proves (e.g. "type-led hierarchy with a single warm accent"). Discard the rest.
4. **kage.design** (free MCP): pull one real-product design closest to the job as a layout brief. Kage is website-heavy (SaaS/dev-tool marketing), so for app screens use Mobbin.
5. Write the project's own `DESIGN.md` with the `design-md` skill: our template, our token names, values chosen for this brand. Record the three references under Overview. **Never paste a reference's values**.
6. Build the home screen around the job (studio DECISIONS #2) before any other screen.

## 2. Speccing a new kit component (studio)
1. **component.gallery:** open the component, compare at least 5 design systems. Note naming, anatomy, states and the a11y notes they share.
2. **Mobbin** (MCP): 3 real in-product uses, ideally from apps in `studio/references/mobbin-boards.md`.
3. Write `components/<name>/spec.md` per `components/KIT.md`: anatomy, states (default · pressed · focus · disabled · loading · error/selected), tokens used, RTL behaviour.
4. Behaviour source, in order of preference: shadcn on Base UI → **UIAble** (Base UI, MIT) → **Motion Primitives** (MIT) for motion. Install through the shadcn CLI, then rebind every class to system tokens before the first commit.
5. Figma set in the same PR (`SYSTEMS.md`: kit components are code + Figma together).

## 3. One section won't come together
| Section | Look at | Then |
|---|---|---|
| Website nav | navbar.gallery (pick the type first: static / mega-menu / mobile) | Product apps ignore this: tab bar or floating pill |
| Footer | footer.design | Marketing only; keep it to what users actually look for |
| CTA, form, pricing, modal | cta.gallery | One primary CTA per viewport; a modal only if it carries a decision |
| 404 / error | 404s.design | Always a next step; a little delight is fine here (rare page) |
| Landing section | kage.design section of a real product, a vibeprompts.dev prompt **rewritten** around the user's job, or getlayers.ai for a single cinematic hero (paid: the free set is evaluation-only) | Squint test: one thing reads first |

## 4. Motion: making it feel expensive
1. `family-values`: should it move at all? How often is it seen? Frequent → ≤150 ms and no choreography.
2. Borrow, don't paste:
   - **Kinetics** for spring stiffness/damping values and ideas. Its code has no licence, so reimplement.
   - **MicroKit** (MIT) for micro-interactions.
   - **Motion Primitives** (MIT) for component motion.
3. `emil-design-eng`: easing, origin, interruptibility; `prefers-reduced-motion` path.
4. Marketing timelines: CSS (`@starting-style`, `animation-timeline: view()`, View Transitions). No GSAP/Anime.js/Lenis; JS motion only for gesture-driven pieces (taste PLAYBOOK §11).

## 5. Glass, loaders, text effects
- **Glass** → `@samasante/liquid-glass` (MIT) on floating nav, sheets and media controls only. Required fallback: `prefers-reduced-transparency` → solid `--bg-elevated`. Never on content cards.
- **AI "working" states** → `thinking-orbs` (Libraries.dev, MIT) when the surface can carry colour; Circle Loaders (monochrome agent-status set, no licence stated, so draw our own in that idea) when it can't. Always add staged copy after 2 s ("Reading the notes… saving…").
- **Agent avatars, voice input, image-generation waits** → `bot-avatars`, `voice-glow`, `img-fx` (Libraries.dev). Load the `libraries-dev` skill first; it has the props. Rebind colours to system tokens where the prop allows.
- **Gooey / liquid metal / border beam** (`liquid-gooey`, `metal-fx`, `border-beam`) → signature moment only: one per surface, and `family-values` decides if it earns its motion. Not on frequent actions.
- **Text effects** → marketing display only; never body, labels, numbers. Colorion Text Effects is MIT (stated on the site) and paints with an `--ink` token: rebind that to the system's text token.
- **Gradient buttons** → no, in product UI. In marketing, one signature at most.

## 6. Maps and location (delivery tracking, store finders)
1. `npx shadcn@latest add @mapcn/map` (MIT, MapLibre, no API key; CARTO tiles by default).
2. Restyle the tile style to the system's neutrals. The **route is the one accent**; markers use the system's icon family.
3. RTL: map controls follow logical positioning; don't mirror the map itself.
4. Baly is Figma-led: prototype here, but the map UI lands in the company file per `systems/baly/figma.md`.

## 7. Illustration and 3D assets
- **3dicons** (CC0): marketing heroes, empty states, onboarding. One colour style and one camera angle per project.
- **Kitbitz** (CC0, themed game-style kits): only when the product is playful or world-building; one kit per project. Its MCP (`https://mcp.kitbitz.art`) can search, `curate_scene` and `prepare_asset_pack`.
- Product iconography never mixes with either. It stays one stroke family (`core/principles.md` #7).

## 8. App Store screenshots
**appshot.gallery**: filter by genre and tone, pick 3 layouts, then compose the store images from real screens of the build. No fake UI.

## Connecting the agent tools (once per machine)
Template: `templates/mcp.json`. Always add machine-wide servers with `-s user`; without it Claude Code scopes them to the folder you ran the command in.

| Tool | Command / config | Cost |
|---|---|---|
| shadcn MCP (all registries above) | `claude mcp add -s user shadcn -- npx shadcn@latest mcp` (all projects). `npx shadcn@latest mcp init --client claude` only inside a project: it writes `.mcp.json` and installs deps in the current folder | Free |
| Magic UI MCP | `npx -y @magicuidesign/mcp@latest` | Free |
| Refero skill (craft references, MIT) | `npx skills add https://github.com/referodesign/refero_skill --skill refero-design -g -a claude-code -a cursor -y` | Free |
| Kage MCP (real-product designs → prompts) | `claude mcp add -s user --transport http kage https://kage.design/mcp` | Free, no key |
| designmd.ai MCP (community DESIGN.md files) | `claude mcp add -s user designmd -e DESIGNMD_API_KEY=<key> -- npx designmd-mcp` | Free (key only for downloads) |
| Refero MCP (live styles, screens, flows) | Claude Code: `/plugin marketplace add referodesign/refero_skill` then `/plugin install refero@refero` | Paid Refero plan |
| Kitbitz MCP | `claude mcp add -s user --transport http kitbitz https://mcp.kitbitz.art` | Free, no auth |
| GetLayers MCP | `https://mcp.getlayers.ai/mcp` | Full Stack plan only ($199 lifetime) |

Refero's skill sits *under* our stack: its anti-slop and craft references are advice, while `family-values` / `emil-design-eng` / `taste` / the active system decide.

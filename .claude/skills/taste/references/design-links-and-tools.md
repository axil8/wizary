# Design links & tools — from the bookmarks feed

Curated from the X Design bookmarks (handle in parentheses = who surfaced it) plus the tools wired into this repo. Use as: *where to look* (inspiration), *what to install* (skills/libraries), *what to run* (tools). Nothing here overrides the active system's tokens.

## Inspiration feeds (structure & craft, never brand)

| Source | For | Via |
|---|---|---|
| **Mobbin** (mobbin.com) — MCP connected | Mobile/web flows, screens, sections; boards in `studio/references/mobbin-boards.md` | @jiholimm, @Abhinavstwt |
| **21st.dev** — CLI + skills installed | Grounded component inspiration + installable registry items; `21st-ui-explore` for directions, `21st-cli-use` to pull code | this repo |
| posts.design | Real companies' social/marketing posts, daily | @baseddesigner |
| uigoodies.com/daily-goods | Curated SaaS/branding/design-eng resources | @jesseddy |
| Tiny UI (Jaytel + Schwaibold collection) | Dense, unusual micro-UI — density as a deliberate choice | @Jaytel, @colderoshay |
| noiced.com, designminis.com | Mini design tools and references | @tranmautritam, @MotreskuKosta |
| Landing-page galleries (900+/1000+ live pages) | Marketing composition variety | @Hartdrawss |
| namethatui.com | Name a UI pattern you can picture | corpus |
| Interfaces (jakubkrehel) | Design-engineering magazine, issue per week | @jakubkrehel |
| Dribbble / Behance / Awwwards / 60fps / Pinterest | Only as last resort; the feed itself says "bye bye dribbble" | @dariusdan, @Abhinavstwt |
| Drice's 4,400-frame launch-video Figma | Keep your own reference file the same way | @driceroland |
| Figma Community: Apple Design Kits iOS/iPadOS/macOS, Akoya Mockups presentation system | Native components, presentation frames | @lindadong, @TweetsByTBI |
| oguz.design, lucasmartinic.com, ilyamiskov portfolio | Portfolio craft benchmarks | @moguzbulbul, @ilyamiskov |

## Where to look when stuck (user list, browsed first-hand 2026-09-26)

Each site was opened in a real browser (screenshot + page text) and, where a GitHub repo exists, its LICENSE file was read. 28 of 29 were browsed; **Uiverse blocks cloud IPs via Cloudflare**, so its row rests on search results and its GitHub mirrors. **Verdict** says how this repo uses it. Step-by-step use is in `spine/core/recipes.md`. Universal rule: take structure and behaviour, rebind every visual to the active system's tokens, spend boldness once.

Verdicts: **Core** = wire into the workflow · **Use** = go-to for its job · **Reference** = look, don't copy code · **Marketing-only** = signature moments on marketing pages, never product UI · **Niche** = rare fit.

### Direction

| Resource | What it actually is | Cost · licence | Agent access | Verdict |
|---|---|---|---|---|
| [Refero Styles](https://styles.refero.design) | 2,000+ design systems extracted from real product sites. Each style page shows the **full DESIGN.md**, readable and copyable without signing in. Checked on the shadcn/ui style: overview, colour/type/spacing tokens, components, do's & don'ts, elevation, agent prompt guide, quick-start CSS + Tailwind v4 | Style library free; live MCP research needs a paid Refero plan | Refero MCP `https://api.refero.design/mcp` (OAuth) · skill `refero-design` (MIT, free craft references) | **Core.** Direction research for new studio projects. Read 2–3 styles, then write our own DESIGN.md. Never paste a brand's values |
| [component.gallery](https://component.gallery) | 60 components × 95 design systems = 2,671 examples; each component page defines it, lists alias names and links every system's docs. By Iain Bean | Free | Browse (repo `inbn/component-gallery`) | **Core.** Mandatory first step before speccing any kit component |
| [kage.design](https://kage.design) | 335 designs and 1,778 components from 187 real products, mostly SaaS and developer-tool **websites** (hero, feature grid, pricing, footer, OG images), each turnable into an agent prompt; also 17 skills and 9 tools | Free: "No API key, no sign-up" | **MCP:** `claude mcp add --transport http kage https://kage.design/mcp` | **Use.** The best free web-marketing reference with a free MCP; strip its palette and type before use |
| [minimal.gallery](https://minimal.gallery) | Hand-curated live sites since 2013 (Piet Terheyden), ~40 category filters; also sells Framer/Webflow templates | Free to browse | Browse | **Reference.** Marketing and portfolio composition |
| [getlayers.ai](https://getlayers.ai) | Prompt library by Textura Agency: website templates, WebGL 3D scenes, interactive gradients, motion sections | Free set is **for evaluation, not for shipping**. Unlimited **$139** lifetime (prompts + commercial licence). Full Stack **$199** lifetime (adds source code + MCP) | Copy prompt · MCP `https://mcp.getlayers.ai/mcp` (Full Stack) | **Marketing-only.** One hero moment per page; never on product/report surfaces. Buy only when a client marketing site needs it |
| [appshot.gallery](https://appshot.gallery) | 821 apps' **App Store listing screenshots** (plus an app-icons section), filterable by genre, tone of voice, style, colour, font. Not in-app UI | Free | Browse | **Niche.** Only when designing store screenshots or icons. For in-app flows use Mobbin (MCP) |

### One section

| Resource | What it actually is | Cost · licence | Verdict |
|---|---|---|---|
| [navbar.gallery](https://navbar.gallery) | Website navbars by type (static, dropdown, mega-menu, sidebar, search, announcement, full-screen, breadcrumbs); sponsored by Mobbin | Free | **Reference.** Websites. Product apps stay tab bar / floating pill |
| [footer.design](https://footer.design) | Curated website footers by type (typographic, small type, illustrative, grid, animated, cards, bright, dark) | Free | **Reference.** Marketing only |
| [cta.gallery](https://cta.gallery) | CTAs by type (button, call-to-buy, download, form, modal, navigation, newsletter, pricing) and by industry; mostly studio and agency sites | Free | **Reference.** One primary CTA per viewport; popups only when they carry a decision |
| [404s.design](https://404s.design) | Creative 404 pages filterable by style (16), interaction (animated, game, custom cursor…) and industry | Free | **Reference.** A 404 still gives a next step; it's a rare page, so delight is allowed (Delight–Impact curve) |

### Feeding the agent

| Resource | What it actually is | Cost · licence | Agent access | Verdict |
|---|---|---|---|---|
| [designmd.ai](https://designmd.ai) | Community DESIGN.md files (hundreds, community-made) + a format guide | Free | **MCP:** `claude mcp add -s user designmd -e DESIGNMD_API_KEY=<key> -- npx designmd-mcp` (search works without a key; free key for downloads) | **Reference.** Shape examples for client contracts. Refero is the stronger source |
| [vibeprompts.dev](https://vibeprompts.dev) | 286 section prompts in 15 categories (auth, pricing, bento, hero, dashboards, onboarding…) that return Tailwind markup; by @domi_kissi | Free | Copy prompt | **Reference, with caution.** Generic prompts produce the template look (PLAYBOOK §3, §8 #5). Rewrite around the job first |
| [21st.dev](https://21st.dev) | 12,000+ React/Tailwind components, templates and shadcn themes | Free tier + paid | `21st-*` skills (installed) | **Use.** Already wired |
| [Kinetics](https://kinetics.colorion.co) (Csaba Kissi) | 153 spring-physics interactions, each as CSS, React and an AI prompt, with live stiffness/damping/mass readouts | **No licence on the site or in the repo**, so the code isn't licensed for copying | Copy prompt | **Reference.** Borrow the spring *values* and ideas; implement ourselves with Emil's rules |

### Components (all are shadcn-style: code is copied into the repo and owned)

| Resource | What it actually is | Licence | Install | Verdict |
|---|---|---|---|---|
| [shadcn/ui](https://ui.shadcn.com) | Behavioural base + registry protocol + official MCP | MIT | `claude mcp add -s user shadcn -- npx shadcn@latest mcp` | **Core.** Every registry below installs through it |
| [Motion Primitives](https://motion-primitives.com) ([ibelick/motion-primitives](https://github.com/ibelick/motion-primitives)) | ~33 animated React/Tailwind/Motion parts: text effects (scramble, shimmer, morph, roll, loop), morphing dialog/popover, dock, expandable toolbar, magnetic, tilt, progressive blur, sliding/animated number, infinite slider, in-view, scroll progress. Paid Pro tier adds advanced components | MIT | shadcn registry / copy | **Use.** Closest to product-grade motion. Morphing dialog/popover, toolbar and sliding number fit product UI; the text effects are marketing-only |
| [UI Layouts](https://www.ui-layouts.com) ([ui-layouts/ui-layouts](https://github.com/ui-layouts/ui-layouts)) | Large copy-paste library: effects (liquid glass, image mouse trail, globe, clip-path reveal), inputs (datetime picker, tags input, file upload, password) and 100+ free page blocks (hero, feature, about, team, stats, testimonial); paid Pro blocks; has an MCP | MIT | Copy / shadcn | **Pattern source.** Quality varies; the inputs are the most useful. The blocks are the generic template look (§3 #3, §8 #1), so rewrite them around the job first |
| [Hyperiux Vault](https://vault.hyperiux.com) ([Hyperiux-Immersion-Labs/hyperiux-components](https://github.com/Hyperiux-Immersion-Labs/hyperiux-components)) | 130–150 Awwwards-style effects for React/Next.js (scroll, text, WebGL scenes, page transitions, navigations, cursors, loaders) on GSAP, Motion, three.js and Lenis; free core of 50+, Pro $179/yr; MCP at /docs/mcp | CLI MIT · free effects under the *Hyperiux Effects License* (read it before shipping) · Pro proprietary | `npx hyperiux add <effect>` | **Reference only.** Built on GSAP + Lenis scroll JS, which we don't ship (PLAYBOOK §11 Motion). Study an effect, rebuild it in CSS (scroll-driven animations, View Transitions) or skip it |
| [UIAble](https://uiable.com) (CodedThemes) | 790+ components, 390+ blocks, 7 templates, 2 dashboards on shadcn + Base UI; paid all-access tier alongside the MIT community set | MIT (Community) | shadcn CLI | **Use.** Base UI aligns with our shadcn-on-Base-UI stance; restyle fully |
| [MicroKit](https://microkit.co) | 49 micro-interactions (buttons, tabs, inputs, hover, drag), keyboard focus + reduced-motion aware | MIT | Official shadcn registry: `npx shadcn@latest add @microkit/<name>` | **Use.** Check durations against the frequency budget |
| [mapcn](https://mapcn.dev) | Map, markers, popups, routes, clusters on MapLibre; no API key (CARTO/OSM tiles); site has a "copy prompt for your agent" button; React Native and Vue ports | MIT | `npx shadcn@latest add @mapcn/map` | **Use.** Location and delivery tracking; restyle tiles to the system |
| [Magic UI](https://magicui.design) | 150+ free animated React/Tailwind/Motion components; Magic UI Pro sells 50+ landing blocks | MIT (free set) | shadcn registry · MCP `npx -y @magicuidesign/mcp@latest` | **Marketing-only** for the showy pieces |
| [Aceternity UI](https://ui.aceternity.com) | 200+ animated React/Tailwind/Motion components, blocks and landing templates; paid All-Access | Aceternity licence: unlimited end products incl. client work | shadcn registry `ui.aceternity.com/registry/{name}.json` | **Marketing-only.** Signature source like RewampUI |
| [Uiverse](https://uiverse.io) | 3,000+ community CSS/Tailwind elements (not browsable from the cloud: Cloudflare blocks it) | MIT (per its GitHub repo) | Copy | **Reference.** Uneven quality; glass/neumorphism collections are rejects for product |

### Details that read as expensive

| Resource | What it actually is | Licence | Verdict |
|---|---|---|---|
| [Liquid Glass](https://glass.samasante.com) (`@samasante/liquid-glass`) | Headless React lens: SVG displacement that refracts the **live DOM** (text stays selectable), with a live playground for strength, depth, dispersion, sheen; Chrome/Safari/Firefox; zero deps; **v0.1.0, early** | MIT | `pnpm add @samasante/liquid-glass` | **Use, narrowly.** Floating nav, sheets, media controls only; must fall back under `prefers-reduced-transparency`; pin the version |
| [Circle Loaders](https://circleloaders.dominikakissi.com) (Domi Kissi) | 24 monochrome **agent-status** loaders, hairlines clipped to a disc; each a standalone animated SVG (runs in `<img>`, CSS background or inline), light/dark, tempo and size controls, reduced-motion aware | **No licence stated** | **Use as reference / ask the author** before shipping one as-is. The idea fits AI-native "working" states (studio agent console); pair with staged copy for waits over 2 s |
| [Text Effects](https://text-effects.colorion.co) | 90 pure-CSS text animations (aurora, glitch, split-flap, liquid fill…); each paints with `--ink` colour tokens and respects `prefers-reduced-motion`; copy CSS or an agent prompt | **The site states MIT** (the GitHub repo has no licence file) | **Marketing-only.** Never body, labels or numbers; the `--ink` token hook makes rebinding easy |
| [Gradient Buttons](https://gradientbuttons.colorion.co) | ~5 pages of CSS gradient buttons; visibly dated styling | Not stated | **Skip for product.** Gradients never go on buttons (PLAYBOOK §7). A marketing signature at most |

### Assets

| Resource | What it actually is | Licence | Agent access | Verdict |
|---|---|---|---|---|
| [3dicons](https://3dicons.co) | 1,500+ rendered 3D icons (4 colour styles × 3 angles) + .blend/.fbx/Figma; a paid online colour/angle editor is in early access | CC0 (open-source set) | Download · Figma | **Use** for marketing heroes and empty states; product icons stay one stroke family |
| [Kitbitz](https://kitbitz.art) | 2,000+ illustrations in 13 **themed kits** (nature, cyberpunk, medieval, western, space, pirate, dungeon…), in a chunky game-asset style; SVG/PNG, Figma kits and plugin | CC0 (site/plugin/MCP code proprietary) | **MCP:** Streamable HTTP `https://mcp.kitbitz.art`, no auth; tools `search_illustrations`, `curate_scene`, `prepare_asset_pack`… | **Niche.** Game-like and playful worlds; one kit per project |
| [Anime.js](https://animejs.com) v4 | Tree-shakeable JS animation engine | MIT | `npm i animejs` | **Avoid.** A JS animation engine; CSS (`@starting-style`, scroll-driven animations, View Transitions) covers marketing timelines now (PLAYBOOK §11). Product UI prefers CSS / Motion |

## Skills & agent rules (installed or referenced)

| Skill | Source | Installed |
|---|---|---|
| All 15: `emil-design-eng`, `apple-design`, `animate`, `animate-expo`, `review-animations`, `improve-animations`, `find-animation-opportunities`, `animation-performance`, `animation-vocabulary`, `mobile-native`, `break-ui`, `prototype`, `pick-ui-library`, `ask-sonner`, `write-swift` | emilkowalski/skills (emilkowal.ski/skill), MIT | ✔ all, vendored into every product repo |
| `make-interfaces-feel-better` (30k+ installs) | @jakubkrehel | ✔ Cursor |
| `transitions-dev`, `transitions-polish` | @Jakubantalik / transitions.dev | ✔ Cursor |
| `web-design-guidelines` | Vercel | ✔ Cursor |
| `frontend-design` | anthropics/skills | ✔ |
| All 13: `design-taste-frontend` (+ `-v1`), `gpt-taste`, `redesign-existing-projects`, `minimalist-ui`, `high-end-visual-design`, `industrial-brutalist-ui`, `stitch-design-taste`, `brandkit`, `image-to-code`, `imagegen-frontend-web`, `imagegen-frontend-mobile`, `full-output-enforcement` | Leonxlnx/taste-skill, MIT (tasteskill.dev; @MengTo, @milesdeutscher) | ✔ all, vendored into every product repo |
| `libraries-dev` — knows the seven Libraries.dev packages, finds where each fits, installs with the right props | Jakubantalik/Libraries.dev, MIT | ✔ vendored into every product repo |
| `design-critique`, `ai-native-product-designer`, `ux-writing`, `accessibility-expert` | slb2248/ai-ux-skills | ✔ two of them |
| `apple-ui-designer` | heyman333/atelier-ui | ✔ |
| `sleek-design-mobile-apps` | sleekdotdesign/agent-skills | ✔ |
| `layers-*` (7 layers of product design) | jamiemill/layers-skills | ✔ |
| `21st-ui-build`, `21st-ui-explore`, `21st-ui-review`, `21st-design-sync`, `21st-cli-use`, `21st-registry`, `21st-ai` | 21st.dev CLI (`npx @21st-dev/cli`) | ✔ |
| ui-skills.com, coss.com/ui, designsystemchecklist.com, impeccable.style, Slop.md (80k-char anti-slop guide), elayadesign landing-page skill, "How I Design with AI" (@reactiverobot) | Rules packs surfaced by the feed — read, don't install blindly | @eptwts, @aaayandev, @elayadesigns, @AmirMushich |
| Tastelint (@shl) — design feedback on every PR; Crit (@jp) — Figma review plugin | Review automation ideas for this repo's audit mode | corpus |
| DESIGN.md pattern (vercel.com/design.md, getdesign.md, agents.md) | The per-repo contract this repo uses (`design-md` skill) | @rauchg, @leerob |
| **ui-skills.com** (ibelick) — directory of UI skills, `npx ui-skills` (interactive TUI) | Where the ten below came from | @kail_designs |
| `rauno-craft` — Rauno Freiberg's essays, field notes and Web Interface Guidelines distilled (own words; sources have no licence) | rauno.me, interfaces.rauno.me · Devouring Details (devouringdetails.com, $249, not vendored) · cmdk | ✔ design-ops skill |
| `beautiful-shadows` — exact Tailwind arbitrary shadows, layered neutral elevation, no default scales or colored tints | MengTo/Skills | ✔ |
| `accessibility` — WCAG 2.2 audit: contrast, keyboard, screen reader | addyosmani/web-quality-skills | ✔ |
| `design-review` — prioritized critique of a URL/screenshot/component, blocking → polish, can apply fixes | Superfuture/design-review | ✔ |
| `interaction-design` — microinteractions, motion, loading states, feedback patterns | wshobson/agents | ✔ |
| `impeccable` — broad interface design/redesign/critique incl. live browser iteration (the post called it "adapt") | pbakaus/impeccable · impeccable.style | ✔ |
| `better-interface` — rolls up the `better-*` set: a11y, layout, writing, type, color, polish | jakubkrehel/skills | ✔ |
| design-taste (24 skills: core anti-slop, 10 genre packs, 13 craft skills) | madebymustafa/design-taste, MIT | ✗ not installed. The useful craft rules are reworded into PLAYBOOK §11; the genre packs fight one-system-per-repo |
| `superdesign` — drives the Superdesign canvas from the agent: variants across models, design systems from a URL, decks, graphics | superdesigndev/superdesign-skill, MIT (the old IDE extension at superdesigndev/superdesign is AGPL and unmaintained) | Optional, own machines only: needs a superdesign.dev account and a shell, so it isn't vendored |
| `better-design` — thin wrapper over the Better Design MCP (DESIGN.md/tokens/UI rules + review); free 25 calls without an account, Pro $20/mo | marvkr/better-design, MIT | ✗ skipped: it does nothing without the paid MCP, and it tells the agent to rank that MCP above our skills and to pull in catalog systems |

## Libraries & primitives (behavior yes, visuals rebound to the system)

| Library | Use | Via |
|---|---|---|
| **NumberFlow** | Animated numbers (amounts, counters) | @emilkowalski |
| **input-otp** | OTP / PIN fields | @emilkowalski |
| **Liveline** | Real-time charts | @emilkowalski |
| Vaul (drawer), Sonner (toast), cmdk | Sheet/tray, toast-with-shake, command palette | @emilkowalski, corpus |
| **shadcn/ui on Base UI** | Behavioral base + private-registry pattern; every visual default rebound | @shadcn |
| ThreeUI (160+ three.js components, free) | 3D hero moments, marketing only | @MengTo |
| Canvas UI ([canvasui.dev](https://canvasui.dev) · [DavidHDev/canvas-ui](https://github.com/DavidHDev/canvas-ui)) — 35 effects drawn on canvas over the live, interactive DOM (liquid, glass, shatter, particle reveal, VHS, ripple, droplets, magnify…), WebGL or WebGPU; React/Solid/Preact/Vue/Svelte/vanilla; shadcn registry (`npx shadcn@latest add @canvas-ui/<name>-react`) and the shadcn MCP. **MIT + Commons Clause**: free to use, including commercially, but not to resell or redistribute the code | Signature moments on marketing surfaces only; one per surface | @davidhdev |
| **Paper Shaders** ([shaders.paper.design](https://shaders.paper.design) · [paper-design/shaders](https://github.com/paper-design/shaders), Apache-2.0) | Zero-dependency WebGL shaders from the Paper team: mesh/grain/radial gradients, dithering, halftone (dots, CMYK), paper texture, fluted glass, water, god rays, metaballs, warp, swirl, smoke ring, liquid-metal and heatmap logo animations. `npm i @paper-design/shaders-react` (or the vanilla `@paper-design/shaders`). **Signature moments:** one shader per surface, the hero or a closing band, with colours bound to the system's tokens; a static frame under `prefers-reduced-motion`. Grain and paper texture can also be a quiet material on studio marketing pages. Never on Baly product screens | user |
| Cursify ([cursify.vercel.app](https://cursify.vercel.app) · [ui-layouts/cursify](https://github.com/ui-layouts/cursify)) — 10 animated React cursors (fairy dust, spotlight, springy, follow, bubble, rainbow, canvas…) | **Look, don't copy:** the repo has no licence file. Custom cursors are a portfolio/marketing signature at most; never in product UI, and there is no cursor on touch | user |
| Matrix (100+ dot-matrix SwiftUI loaders) | Loading vocabulary for native | @simon_aking |
| dialkit.dev | Dial / knob controls | corpus |
| **RewampUI** (rewampui.com · [palakonweb/Rewamp-UI](https://github.com/palakonweb/Rewamp-UI)) | Copy-paste React "components that feel alive": animated backgrounds (caustics, aurora, pixel snow), liquid cursor gradients, kinetic text, morphing search capsules, novelty toggles. React 19 + Tailwind 4 with **CSS-variable theme tokens** (compatible with our token architecture) + Framer Motion + three.js. CLI: `npx rewampui add <slug>`, or `--all`. **Use as a signature-moment source only** — one per surface, marketing or a rare delight beat. Wiring several of these into one screen is exactly the wallpaper the depth budget forbids (PLAYBOOK §1 surface, §3 tells). Author states the designs are adapted from others, so treat them as patterns, not as a brand. | user |
| **Libraries.dev** ([libraries.dev](https://libraries.dev) · [Jakubantalik/Libraries.dev](https://github.com/Jakubantalik/Libraries.dev), MIT; the `libraries-dev` skill has every prop) | Seven React effect packages for AI-era UI, each one job: **`thinking-orbs`** (AI thinking/loading states, nine states), **`bot-avatars`** (animated agent avatars, canvas, no deps), **`voice-glow`** (mic-reactive glow on a chat input), **`border-beam`** (rainbow glow riding a border), **`liquid-gooey`** (Gooey: pieces that merge like goo, e.g. a FAB that splits into actions), **`metal-fx`** (liquid-metal buttons/badges/text), **`img-fx`** (WebGL image-generation placeholder, needs `three`). Orbs, avatars and voice are **Use** for AI-native surfaces (studio agent console). Beam, Gooey, Metal and Image are **signature moments**: one per surface, never on a Baly screen or a client repo unless its contract asks. The Pro Studio ($9/mo) only adds tuning knobs; the free packages are enough. | user |
| Beautiful UI (beautifului.dev) | AI-native primitives vocabulary | this repo |
| Untitled UI, Uber Base, Astryx | Kit architecture references | `inspiration/systems.md` |

## Motion & video tools

| Tool | Use | Via |
|---|---|---|
| transitions.dev | Motion token scale + production CSS transitions | @Jakubantalik |
| animations.dev (Emil's course) | The underlying framework | @emilkowalski |
| Figma Motion → LottieFiles export plugin | Motion handoff | @LottieFiles, @figma |
| Motion (motion.so) | Launch videos / motion graphics from a URL or prompt | @motion_so, @_adishj |
| Remotion / After Effects (Claude Design → AE) | Launch video pipelines | @wesbos, @trq212 |
| Rive / Lottie assets | `~/Downloads/Animations & Lottie` (local) | local |

## Figma & design tooling

| Tool | Use | Via |
|---|---|---|
| Figma MCP (connected) + `figma-use`, `figma-generate-library`, `figma-generate-design` skills | Write-to-canvas builds (`systems/*/figma.md`) | this repo |
| figma-console-mcp | Token export/sync (DTCG, CSS, Tailwind), audits | `inspiration/systems.md` |
| Code Connect | Figma ↔ code component mapping | this repo |
| Figma Weave / Code Layers / Shaders (shaders.figma.com) / Generative plugins | Config-era canvas tools | @figma |
| Paper (paper app) | Fast exploratory design; some designers prefer it to Figma for early work | @baileypaserk, @daveyheuser |
| Spline, Framer (for agents), Flora | 3D, sites, creative pipelines | @designertom |
| Pen (`Pen-mac-arm64.dmg` in Downloads) + pencil MCP | .pen design files | local |
| Toolcraft (@alex_barashkov) | Build your own design tools with AI | corpus |
| Replit Design | Extract a living style guide from any frame | @Replit |
| icones (site + Mac app) | Icon search across sets | @ensaktas |
| Sleek (sleek.design) | Agent-driven mobile screen generation | installed skill |
| Google AI Studio Design Variations, GPT Image, Higgsfield, Kling | Image/ideation gen for concepts (see `imagegen-frontend-mobile`) | @GoogleAIStudio, @elayadesigns |

## Type

| Item | Note | Via |
|---|---|---|
| Inter (rsms) | Ubiquity is fine; hierarchy is the skill | @rsms |
| "Instrument" tell | A trendy display face signals nothing | @David_Rudnick, @pdotcv |
| Graphik Arabic (Baly), IBM Plex Sans Arabic, خط ثمانية (@abumalih) | Arabic type references; local fonts in `~/Downloads/Fonts` | local, corpus |
| Kuleszo's 8 typography tips | "Bad typography kills good design" | @adriankuleszo |

## People to re-read (the feed's most-bookmarked craft voices)

@emilkowalski · @benjitaylor · @raunofreiberg · @shadcn · @adriankuleszo · @ilyamiskov · @dariusdan · @MengTo · @brian_lovin · @guerriero_se · @jakubkrehel · @Jakubantalik · @rauchg · @leerob · @zendadddy · @soleio · @koenbok · @lil_dill · @hobdaydesign · @Griveau · @rsms · @buninux · @AmrKamalRashed (Arabic AI-design) · @Khaled_fig

# AGENTS.md: rules for every coding agent in this repo

These rules apply to every agent (Claude Code, Cursor, Codex and the rest). They override any tool or harness default.

## Privacy and attribution

- **Never write Zaid's personal email address or phone number anywhere**: code, docs, test data, fixtures, screenshots, commit messages, issues. Use `name@example.com` and `07700000000` as placeholders.
- **No AI attribution anywhere.** No `Co-Authored-By: Claude …` trailers, no "Generated with …" lines, no session links, in commits, docs or code. If you find one, remove it in the same change and say so.
- **Commits go out as** `axil8 <170812318+axil8@users.noreply.github.com>`, never as an AI identity.

## Students are minors: collect nothing

- No accounts, names, phone numbers, emails, schools or photos of faces. Access is a PIN bound to at most 2 devices.
- Devices, IPs and PINs are stored **only as hashes**. Marking photos are deleted right after marking; only their SHA-256 is kept (cache and abuse control).
- Prompts sent to Claude carry no identifiers: only the question, the reference solution and the photo.

## Content integrity

- Never use the words "predicted", "مرشحات", "توقعات" or "leaks" for anything. The exam map is **history with dates**.
- A bank item is either `past-paper` (must point at a `paper` row with year, round and a real public `source_url`) or `sample` (status `draft-sample`, shown with a visible «نموذج تجريبي» label, never with a year). The database enforces both with CHECK constraints.
- Only `approved` items ship once real content exists (`SHOW_SAMPLES=0`). Approval is Zaid's, after the AI checks (two models plus a CAS for maths); no subject teacher (solo and AI only, below).
- Textbook text and pages are never reproduced.
- Always show the disclaimer: unofficial, not affiliated with the Ministry of Education.

## Money

- Never spend money, create paid resources, or turn on paid plans or features (Workers Paid, Workers Caching, R2 Infrequent Access …). Cloudflare free tier only.
- Never request or paste credentials. Secrets go in `wrangler secret put` by Zaid.
- Amounts are integer IQD. The wayl webhook takes the amount from our database, never from the payload, and verifies `x-wayl-signature-256` before doing anything.
- Every paid AI call goes through the per-PIN budget and the global daily cap (`packages/shared/src/limits.ts`).

## Engineering

- English digits (0–9) only, everywhere, Arabic included. `npm run build` fails on Arabic-Indic digits.
- Logical CSS only (`inline-start`, never `left`). Every list has four states.
- `npm run typecheck && npm test && npm run build` must be green before every commit.
- `docs/TECH.md` is the true map of the system: update it in the same commit as the change it describes.
- After a milestone, update `docs/STATUS.md`.

Design: read `DESIGN.md` first; it selects the design system (spine skill, studio) and the token overrides.

## Modules and switches (Zaid, 2026-12-06)
Every feature is a module that Zaid can switch on or off from his phone (`/switches`, admin token). Build every new feature this way, from day one.
- **Registry:** `packages/shared/src/modules.ts` (id, Arabic name and line, default, screens). Its API paths: `MODULE_ROUTES` in `apps/api/src/lib/modules.ts`. One middleware (`moduleGate`) answers 404 `module_off` for any path of a switched-off module; the web app reads `GET /api/modules`, and `Link` and `App` hide its links and screens.
- **A new module:** add its registry row, its API paths and a `PROBES` row in `apps/api/test/modules.test.ts` (the test fails until every path family is probed). No migration: the database stores only switches Zaid changed (`feature_switch`). Default **off** until it is finished, tested and its content approved by Zaid.
- **Stages and subjects** are switches too: `stage:<6|9|12>` and each `exam_subject.live`. Every student-facing query filters through `visibleWhere` / `examOpenWhere` (`apps/api/src/lib/bank.ts`); a new query over questions, topics or subjects must use them. A new grade or subject is a data row, never code.
- **Paid AI modules** (`photo_marking`, `tutor`) also need their server setting (`PHOTO_MARKING` / `TUTOR_LIVE` = `1`), so a tap on the phone never starts spending.
- **Core, never switched:** health, `/api/modules`, `/api/exams`, `/api/catalog`, PIN and session, data delete, the wayl webhook (payments already made must land), admin and review.
- Students have no accounts, so there are no per-user switches.

## Solo and AI only (Zaid, 2026-12-05)
Standing rule for everything built here, until Zaid says otherwise: it is Zaid, the AI and the tools.
- No hires, teachers, human checkers, partners, field sales, interviews, quote calls or other third parties with people, in how the product is made, checked, sold or run.
- Where a plan needs a person, replace it with an AI pipeline, desk research or self-serve flow plus Zaid's review, and say what is lost.
- No spending on anything that isn't ready: free tiers only; any paid tool needs Zaid's yes in chat.

## Several agents at once (Zaid, 2026-12-05)
More than one agent may work here at the same time. The risks are duplicate work, two agents taking the same numbered file, and production changing under someone.
1. **Claim before you build.** List open PRs and PRs merged in the last day. If one covers the same area or files, don't start: tell Zaid. Open a draft PR on your first push, titled with the area (e.g. `WIP: billing page`). Open PRs are the claims board.
2. **No direct pushes to `main`.** Every change goes through a PR. `main` deploys live.
3. **Production changes only by merging to `main`.** Never redeploy, promote or roll back by hand (dashboard, API or CLI) without Zaid's yes. A hand redeploy of an older build silently drops everything merged after it.
4. **Merge one at a time.** Right before merging, merge the latest `origin/main` into your branch. If that touched files your PR changes, or the lockfile, rerun build and tests first.
5. **Numbered files** (`apps/api/migrations/`): take the next number from `origin/main` right before committing, and check open PRs for the same number. Never edit a migration after it is merged.
6. **At most 3 agents in this repo at once**, each in a different area (e.g. app, website, docs).
7. **Never create, rotate or print** Cloudflare tokens or app secrets.
8. **Who merges:** an agent may merge its own PR once CI is green on its latest commit and the steps above are done (Zaid, 2026-12-05). Anything that changes production by hand still needs his yes.

<!-- design-ops:begin -->
## Design (managed by design-ops, edit it in axil8/design-ops, not here)

- **Contract:** `DESIGN.md`. Read it before any UI work.
- **System:** `studio` · tier `personal` · theme `wizary`. Route through the `spine` skill.
- **Priority:** `family-values` and `emil-design-eng` win every conflict; `taste` governs how it looks.
- **Numbers:** always English digits (0–9) in every language, Arabic and RTL included. Never Arabic-Indic (٠–٩) or Persian (۰–۹) digits, no locale exception. Rule: `spine/core/mobile-rtl.md`.
- **Third-party skills** (Emil's set, taste-skill, `libraries-dev`, `better-*`, `impeccable`, `stageshow`, Layers and the rest listed in `.design-ops.json`) are advice under that stack: the contract, the system's tokens and `taste` override their defaults (fonts, palettes, effects). Use them only where `spine` routes to them.
- **Mobbin:** keep queries basic (one to three words, mode `standard`, several short searches rather than one long one). Rule: `spine/core/mobbin-search.md`.
- Baly tokens, components and fonts (Graphik Arabic is licensed to Baly) never appear here.
- Skills are vendored in `.claude/skills/` and `.cursor/skills/` from design-ops 5108154 2026-11-07. Don't edit them here; they are overwritten on the next sync.
<!-- design-ops:end -->

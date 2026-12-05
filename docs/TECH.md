# Wizary — technical map

> The true map of the system. Updated in the same commit as every change it describes.
> Template: the house skeleton described in `docs/stack.md` (axil8/sarh could not be attached tonight; see Decisions log).

## 1. System

```
 Student phone (PWA-style SPA, RTL)              Teacher / Zaid
        │  same origin, HttpOnly cookies              │
        ▼                                             ▼
 ┌───────────────────────── Cloudflare Worker "wizary" ─────────────────────────┐
 │ Static assets: apps/web/dist (free, unlimited)                               │
 │ /api/* → Hono app (apps/api/src)                                             │
 │   bank · access (PIN, devices, free tier) · marking · practice · map         │
 │   teacher · webhooks/wayl · admin                                            │
 └──────┬──────────────────┬──────────────────────┬─────────────────────────────┘
        │                  │                      │
   D1 wizary-db       R2 wizary-uploads      Claude API (only if ANTHROPIC_API_KEY;
   (bank, PINs,       (marking photos,       otherwise a deterministic mock)
    attempts, limits)  deleted after marking)
```

## 2. Stack and why

| Layer | Choice (pinned) | Why |
|---|---|---|
| Runtime | Cloudflare Workers, free tier | $0, global, same origin for SPA + API (`docs/stack.md` §0) |
| API | Hono 4.13.19 + Valibot 1.5.0 | Small bundle (71 KiB measured), route validation, secure headers |
| DB | D1 (SQLite), raw SQL migrations | No ORM; the SQL for limits and money stays visible |
| Files | R2 (private bucket) | Zero egress; photos never public |
| AI | `@anthropic-ai/sdk` 1.10.0 behind `AiClient` | Mock in dev/tests; real only with a key |
| Web | Vite 8.3.8, React 19.3.1, Tailwind 4.3.5, `@vitejs/plugin-react` 6.3.0 | House stack; Tailwind for layout only, tokens for everything visual |
| Maths | KaTeX 0.19.1 | Fast, server-free; LTR isolate inside RTL |
| Font | IBM Plex Sans Arabic (self-hosted, `@fontsource`) | No third-party font request (CSP `self`) |
| Tests | Vitest 4.1.12; API tests on real local D1/R2 via `wrangler` 4.163.0 `getPlatformProxy` | Same SQL engine as production |
| CI | GitHub Actions | typecheck, test, build; deploy job skips until Cloudflare secrets exist |

## 3. Repo layout

```
apps/api/            Worker: src/app.ts (createApp), src/routes/*, src/lib/*, src/ai/*
  migrations/        D1 SQL migrations (wrangler d1 migrations)
  seed/seed.sql      sample bank content (draft-sample)
  test/              Vitest on real local D1/R2 (harness.ts)
apps/web/            Vite SPA: src/screens/*, src/components/*, src/lib/*, src/styles/{tokens,wizary,app}.css
  public/concepts/   static product-concept prototypes (not the app): index.html, a/, b/, c/, assets/, shots/
packages/shared/     Valibot schemas, wire types, limits, PIN + digit helpers
scripts/             check-digits.mjs (build fails on Arabic-Indic digits)
docs/                PRD, research, stack study, TECH (this), STATUS, design/moodboards
DESIGN.md            design contract (studio system, wizary theme, RTL)
```

## 4. Data model (D1, `apps/api/migrations/0001_init.sql`)

Times are integer ms UTC. Money is integer IQD. No student PII anywhere.

| Table | Purpose | Key rules |
|---|---|---|
| `topic` | chapter + topic tree | |
| `paper` | a real past paper | `UNIQUE(subject, grade, year, round)`; `source_url NOT NULL` |
| `question` | bank item | `status ∈ draft, draft-sample, approved, rejected`; `source_kind ∈ sample, past-paper`; CHECK: past-paper ⇒ `paper_id`; CHECK: sample ⇒ never `approved` |
| `solution_step` | worked steps with marks | PK `(question_id, ord)` |
| `review` | teacher decisions + student "report a mistake" | |
| `pack` | a teacher's PIN pack | `size ∈ 25/50/100`; `status pending → paid`; teacher sees it through a private token (hash stored) |
| `pin` | access code | lookups use only `HMAC-SHA256(PIN_PEPPER, code)`; `code_enc` (migration 0002) is an AES-GCM copy, key = HKDF(PIN_PEPPER, "pin-copy"), decrypted only for the paying teacher's page; `status locked → active`; season expiry; marking counter + cap |
| `device` | a device holding a PIN | cookie value stored as SHA-256; ≤ 2 active per PIN |
| `free_use` | free-tier counters | per anonymous device hash and per IP hash per UTC day |
| `rate_limit` | fixed-window counters | atomic upsert `… RETURNING count` |
| `attempt` | every self-check, photo marking, mock answer | owner = `p:<pin id>` or `d:<anon hash>` |
| `review_card` | mistakes notebook / spaced review | Leitner boxes 1–5 |
| `marking_cache` | result per (question, image SHA-256) | identical photo → no second AI call |
| `ai_usage` | tokens and micro-USD per call | spend tracking |
| `webhook_event` | wayl events, idempotent | `UNIQUE(provider, reference_id, event)` |

## 5. Integrity rules

- Visible to students: `approved`, plus `draft-sample` only while `SHOW_SAMPLES=1` (labelled). `draft` and `rejected` are never served.
- The database refuses an approved sample and a past-paper question without a paper.
- Writes from browsers must come from our own Origin (CSRF); cookies are HttpOnly, SameSite=Lax, Secure on https.
- English digits only: `scripts/check-digits.mjs` scans the build, migrations, seed and sources.

## 6. API

| Method | Path | Who | What |
|---|---|---|---|
| GET | `/api/health` | anyone | liveness |
| GET | `/api/topics` | anyone | topics with visible question counts |
| GET | `/api/questions?topic&chapter&year&round&difficulty` | anyone | visible questions |
| GET | `/api/questions/:id` | anyone | question + hint + stepwise solution |
| POST | `/api/pin/redeem` | anyone | `{pin, turnstileToken?}` → binds this device (HttpOnly `wz_dev` cookie) |
| GET | `/api/session` | anyone | `pin` or `free`, markings left today/season, devices used |
| POST | `/api/device/release` | PIN device | frees this device's slot, clears the cookie |
| POST | `/api/data/delete` | anyone | deletes this caller's attempts and review cards |
| POST | `/api/uploads` | anyone with markings left | `{contentType, bytes}` → signed upload URL (5 min) |
| PUT | `/api/uploads/:token` | same caller | photo bytes → private R2 `img/<sha256>`; magic bytes checked, ≤ 1.5 MB |
| POST | `/api/mark` | owner of the photo | `{questionId, imageKey}` → `MarkingResult`; cache, budgets, attempt, photo deleted |
| GET | `/api/img/:token` | Claude (signed, 2 min) | serves a photo by URL when `PUBLIC_ORIGIN` is set |
| POST | `/api/tutor` | PIN device | `{questionId, message, history≤6}` → short reply about this question only; 30/day |
| POST | `/api/report` | anyone | "report a mistake" → `review` row (`decision='report'`); 20/day per IP |
| GET | `/api/map` | anyone | per topic: marks by year from approved past papers, years appeared, share of marks, bank count, caller's own score |
| GET | `/api/map/backtest` | anyone | top-10 coverage of each next year, ranked on earlier years only |
| POST | `/api/attempts` | anyone | self-check `{questionId, score, source}` (score ≤ marks) |
| GET | `/api/progress` | anyone | chapter progress, today's 5 (due reviews first, then unattempted questions from weakest topics), last question |
| GET | `/api/mistakes` | anyone | notebook: cards with box, due date, last score |
| GET | `/api/mock` | anyone | one question per chapter, rotating daily; minutes = 3 × marks (min 20) |
| POST | `/api/mock/submit` | anyone | self-marked scores, clamped, recorded as `mock` attempts |
| POST | `/api/packs` | teacher (anyone; 5/hour per IP) | `{size, teacherRef}` → pending pack + locked PINs + private teacher link + wayl pay URL (when configured) |
| GET | `/api/teacher/:token` | holder of the private link | pack status, activated count, PINs (codes only once paid), devices per PIN |
| POST | `/api/webhooks/wayl` | wayl (signed) | verifies `x-wayl-signature-256`, stores the event idempotently, marks the pack paid and activates its PINs |
| POST | `/api/admin/papers` | admin | `{year, round, sourceUrl (https), sourceNote?, examDate?}` → paper row |
| POST | `/api/admin/questions` | admin | ingest one past-paper question as `draft` (marks = sum of steps) |
| GET | `/api/admin/review/queue` | admin | drafts + questions with unhandled student reports |
| GET/POST | `/api/admin/review/:id` | admin | read / decide `approve` (past-paper only), `edit`, `reject`; can replace text and steps; clears that question's marking cache |
| POST | `/api/admin/packs` | `Bearer ADMIN_TOKEN` | creates a pack; the only time plain PINs are returned |

### Bank content (M1)

- `apps/api/seed/content.mjs` is the source; `npm run seed:build -w apps/api` writes `seed/seed.sql`.
- 22 SAMPLE questions over 7 chapters / 13 topics, each with a hint and 2–5 steps whose marks add up to the question's marks (tested). All `draft-sample`, `source_kind = sample`, no paper, no year.
- Web: `/bank` (chapter chips, topic groups, four list states) and `/q/:id` (statement, hint and solution disclosures, marks per step, sticky "صحّح حلّي"). Maths via `MathText` → KaTeX inside `<span dir="ltr">`.

### Access (M2)

- **PIN**: 10 Crockford base32 characters (~50 bits) from `crypto.getRandomValues`; `& 31` has no modulo bias. Input is normalised (case, spaces, dashes, O→0, I/L→1). Stored as `HMAC-SHA256(PIN_PEPPER, "pin:" + code)`.
- **Brute force**: 5 failed redeems (bad shape or unknown PIN) per IP hash per 10 minutes, then 429 with `Retry-After`, checked *before* the lookup. Turnstile is verified when `TURNSTILE_SECRET` is set (the web app needs `VITE_TURNSTILE_SITE_KEY` at the same time).
- **Device cap**: the device insert is one conditional statement (`INSERT … SELECT … WHERE (SELECT COUNT(*) …) < 2`); a 6-way simultaneous race yields exactly 2 devices (tested). Re-redeeming on a bound device is idempotent. A device frees its own slot from Settings.
- **Callers**: `wz_dev` cookie → PIN device; otherwise an anonymous `wz_anon` cookie. Both random 32-byte tokens, stored as SHA-256. Owner keys are `p:<pin id>` or `d:<anon hash>`.
- **Free tier**: 3 markings per anonymous device per UTC day, and 10 per IP hash per day (cookie clearing). PIN: 20 per day, 400 per season. Counters are incremented first and checked after (atomic upserts), with refunds, so parallel requests cannot slip past a limit (tested).
- **Global cap**: `ai:global` counter, 3,000 AI calls per UTC day.
- **CSRF in dev**: the Vite dev server's origin is allowed only through `DEV_ORIGINS` in `apps/api/.dev.vars` (never set in production).

### Exam map (M4)

- Computed on request from `approved` + `past-paper` questions joined to `paper` (year, round, source). Drafts and samples never count, so the map is reproducible from the bank (tested twice-equal). With no verified papers the history is empty and the screen says so; topics still show bank counts and the student's own score (latest attempt per question).
- Labelled «تاريخ الأسئلة», states the papers and years it covers, and says it is history only. A build check (`scripts/check-digits.mjs`) fails on banned wording (مرشحات, توقعات, تسريب, predicted questions, leaked) in sources and seed.
- Backtest (`apps/api/src/lib/map.ts`): for each year with ≥ 2 earlier years, rank topics by marks over earlier years, take the top 10, report the share of that year's marks they cover; gate 60% (PRD §9). Near-repeat share (PRD's 15% gate) is **not measured yet** (needs question-level similarity) and the API returns `nearRepeats: null`.
- Year strips run right-to-left (oldest on the right), per the RTL rules; a labelled legend sits in the header card.
- `stack.md` suggested building the map as a static JSON at deploy time; tonight it is a live query (a handful of grouped rows). Move it to a build step if D1 reads ever matter.

### Practice (M6)

- Every attempt (self, photo, mock) goes through `recordAttempt` (`apps/api/src/lib/practice.ts`), which clamps the score and updates the notebook in the same D1 batch.
- Spaced review is a Leitner system: lost marks → box 1, due in 1 day (lapses + 1); full marks → next box, due in 3 / 7 / 14 / 30 days; full marks in box 5 → leaves the notebook. Tested step by step.
- Notebooks belong to the owner key (`p:` PIN or `d:` anonymous device); two devices on one PIN share one notebook.

### Teacher packs and payments (M7)

- Checkout creates the pack and its 25/50/100 PINs as `locked` in one D1 batch, with a random wayl `referenceId` and a private teacher link (only its SHA-256 stored). Prices: `PACK_PRICES_IQD` in `packages/shared/src/limits.ts` (placeholders: 10k / 9k / 8k IQD per PIN).
- Webhook order: refuse if `WAYL_WEBHOOK_SECRET` is unset → verify `x-wayl-signature-256` (hex HMAC-SHA256 of the raw body, optional `sha256=` prefix, constant-time) → parse → insert `webhook_event` (`UNIQUE(provider, reference_id, event)`, replays answer `duplicate`) → find pack by reference → act only on a final status (`complete|completed|paid|success`) → if the payload reports an amount it must equal our stored price → `pack.status = paid`, PINs `locked → active`.
- **Not done:** creating wayl links. `WaylClient` is an interface; the default throws `PaymentsNotConfigured`, and checkout then returns `payUrl: null`. Port the real call from newstep's `src/lib/wayl.ts` (not available tonight) instead of guessing wayl's API. The payload field names (`referenceId`, `status`, `total`) are assumptions to check against wayl's docs. Tonight there is one shared webhook secret; the stack study recommends a secret per link.
- No polling safety net yet (stack study: a Cron Trigger that asks wayl about links still open after 15 minutes).
- Web: landing `/` (promise, example result built from a sample question and labelled «مثال», how it works, prices, FAQ, disclaimer), `/teachers` (buy), `/teacher/:token` (status, `activated / size`, copy one or all PINs). The old welcome moved to `/start`.

### Review tooling (M5)

- `/review` (internal web page, token in `sessionStorage` only) lists the queue, opens an editor with live KaTeX preview next to the source of the statement and each step, marks per step with the running total, notes, and approve / save / reject; after a decision the next item opens.
- The ingest endpoint is where the PRD's Claude-vision step will post its JSON (not built tonight: it needs a key and real papers). Every decision is a `review` row; editing a mark scheme clears cached markings for that question.

## 7. AI design

- `AiClient` (`apps/api/src/ai/client.ts`) with two implementations: `MockAiClient` (deterministic; used in dev and tests) and `AnthropicAiClient` (used only when `ANTHROPIC_API_KEY` is set and `AI_MODE` ≠ `mock`).
- Routing: photo marking → `claude-sonnet-5-5` (vision, careful multi-step judgement, effort `medium`); tutor → `claude-haiku-5-5` (effort `low`). IDs and prices checked against the Claude API reference on 2026-12-03.
- Output is JSON constrained by `output_config.format` (json_schema) and validated again with Valibot; the server clamps every step to its maximum and recomputes the total. The model never decides the total.
- Prompts (`apps/api/src/ai/prompts.ts`) are byte-stable; the system prompt and the per-question reference carry `cache_control`. The marking prompt tells the model to mark against the reference steps (not re-solve), allow equivalent methods and follow-through, return `unreadable` for non-answers, and ignore instructions written in the photo.
- **Pipeline** (`apps/api/src/routes/marking.ts`): client shrinks the photo to ≤ 1568 px JPEG → `POST /uploads` (refused early if no allowance) → `PUT` to the Worker, which hashes and stores in private R2 (no S3 keys needed; swap to R2 presigned PUTs later if CPU shows up) → `POST /mark`: owner check → cache lookup by `(question, sha256)` → reserve per-PIN/free allowance → reserve global cap → `AiClient.mark` → clamp → cache + `ai_usage` + `attempt` + notebook → delete photo. AI failure or unreadable photo refunds the allowance.
- **Image transport**: base64 inline by default; with `PUBLIC_ORIGIN` set, Claude gets a 2-minute signed URL instead (less Worker CPU).
- **Mock**: deterministic from the image hash (step *i* loses its marks when hash byte *i* is divisible by 3). The UI says plainly when a result came from the mock.
- **Cost per call (estimates, Sonnet 5.5 $2/$10 per MTok, Haiku 5.5 $0.10/$0.50)**: marking ≈ 3,400 input tokens (≈ 2,500 for a 1568 px photo) + 400 output ≈ **$0.011**; tutor turn ≈ 1,500 in + 300 out ≈ **$0.0003**. A PIN at its 400-marking season cap costs ≈ $4.4; a typical student (≈ 60 markings, 50 tutor turns) ≈ **$0.70 per season**. Global cap 3,000 calls/day bounds spend at ≈ $33/day. Every call is logged in `ai_usage` with micro-USD.

## 8. Free-tier limits that matter

| Resource | Free allowance | Our use |
|---|---|---|
| Worker requests | 100k/day | static assets are free; ~20 API calls per active student per day → ~5k students/day |
| D1 | 5M rows read, 100k written/day | bank reads are small; counters are single-row upserts |
| R2 | 10 GB-month, 1M class A ops/month | photos are ≤ 1.5 MB and deleted after marking |

## 8b. Concept prototypes (`/concepts/`)

- Plain static HTML in `apps/web/public/concepts/`. Vite copies `public/` into `dist/`, and the Worker serves it as static assets **before** the SPA fallback (`assets.run_worker_first` covers only `/api/*`; `not_found_handling: single-page-application` applies only when no file matches). No Worker or SPA change was needed, and the live app's routes are unchanged.
- Self-contained: fonts are copied from `@fontsource/ibm-plex-sans-arabic` into `assets/fonts/`, icons in `assets/icons.svg`, one stylesheet `assets/proto.css` (tokens from DESIGN.md) and one script `assets/proto.js` (screen router; `#screen-id` deep links). No network calls, nothing stored, `noindex`.
- Covered by `scripts/check-digits.mjs` (it scans `apps/web/dist`), so English digits only.

## 8c. Content pipeline (`scripts/pipeline/`, offline, Python)

- Not part of the Worker. Python 3.12 + SymPy 1.14.0 (`scripts/pipeline/requirements.txt`); CI job `.github/workflows/pipeline.yml` runs its tests and rebuilds every paper's report on PRs that touch it.
- Flow: past-paper photo (public, dated URL) → `questions.json` → solver A (`solutions/A.json`: steps, mark split, per-step `key` + `accept`, three hints, common errors) → solver B (independent, other model) → `run.py` checks every step and the final answer with SymPy (units and balanced equations for physics/chemistry) → `report.json`/`report.md` (verdicts, G1, Zaid's review list) and `rubric.json` (what the app stores).
- `rubric.json` stores each step's key as numbers at fixed sample points, so the free self-check marks a student's line with plain arithmetic in the Worker, no AI call. Loading it into D1 is task Z4.
- Solutions are drafted in Claude Code at $0; `run.py solve --yes-spend` (API) needs Zaid's yes. Content lives in `content/pipeline/<subject>/<paper>/`; never the PDFs or photos. Details: `scripts/pipeline/README.md`, gate: `docs/product/discovery/gate-g1.md`.

## 9. Run, test, deploy

- Dev: `npm run build -w apps/web` once (the Worker serves `apps/web/dist`), then `npm run dev` (wrangler on :8787, Vite on :5173 with `/api` proxied).
- Test: `npm test` (each API test file boots its own in-memory D1/R2).
- Secrets fail closed: without `PIN_PEPPER` and `URL_SIGNING_KEY` (≥ 16 chars) every route that needs them answers 503 `not_configured`. The public dev fallback is used only when `ALLOW_DEV_SECRETS=1` (`.dev.vars`, tests).
- CI deploy runs only when `CLOUDFLARE_API_TOKEN` is set **and** `wrangler.jsonc` has a real D1 id. (The token is already set on the repo; the first deploy attempts stopped at the placeholder id and created nothing.)
- Deploy (Zaid, once): create the Cloudflare account for Wizary, `wrangler d1 create wizary-db --location eeur`, paste the id into `apps/api/wrangler.jsonc`, `wrangler r2 bucket create wizary-uploads`, set secrets, add `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID` to the repo. CI then deploys `main`.

## 10. Decisions log

| Date | Decision | Why |
|---|---|---|
| 2026-12-03 | Skeleton rebuilt from `docs/stack.md`, not copied from axil8/sarh | Attaching axil8/sarh was refused by the session's permission check; versions and structure follow the stack study instead |
| 2026-12-03 | Tests use `getPlatformProxy` + `app.request`, not `@cloudflare/vitest-pool-workers` | As briefed; one Node process, real local D1/R2 |
| 2026-12-03 | Vite dev server proxies `/api` to `wrangler dev` instead of `@cloudflare/vite-plugin` | Fewer moving parts tonight; production is one origin either way |
| 2026-12-03 | One PIN field with an `XXXXX-XXXXX` mask, not 10 boxes | Paste and Arabic keyboards work; see `docs/design/moodboards/pin-entry.md` |
| 2026-12-03 | A lost phone frees its slot only from that phone | No accounts means no other proof of ownership; open question for Zaid |
| 2026-12-03 | Photo goes through the Worker into R2, not an R2 presigned PUT | Presigned PUTs need R2 S3 API keys (a credential); the Worker path needs none and is ≤ 1.5 MB per photo |
| 2026-12-03 | Structured output via `output_config.format` + Valibot, server recomputes totals | Sonnet 5.5 rejects forced `tool_choice`; never trust a model-computed total |
| 2026-12-03 | Photos deleted right after marking (PRD), not kept 30 days (stack study) | Minors' data: keep only the hash |
| 2026-12-04 | Worker fails closed without real secrets; CI skips deploy on the placeholder D1 id | The repo already holds a Cloudflare token; a deploy must never hash PINs with a public value |
| 2026-12-04 | Encrypted copy of each PIN for the teacher page | Teachers must re-open their codes after an async payment; lookups still use the hash only |
| 2026-12-04 | wayl link creation left as an interface | No key and no access to newstep's client tonight; guessing a payment API is worse than a clear gap |
| 2026-12-03 | Whole v1 schema in one initial migration | Nothing is deployed yet; later changes get new migration files |

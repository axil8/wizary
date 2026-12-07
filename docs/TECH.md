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
   D1 wizary-db       R2 wizary-uploads      Workers AI (Gemma, photo reading + tutor;
   (bank, PINs,       (marking photos,       both off). Claude only if *_ENGINE=claude
    attempts, limits)  deleted after marking)  and a key; otherwise a deterministic mock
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
| CI | GitHub Actions | typecheck, test, build; every push to `main` applies D1 migrations and deploys the Worker (live since 2026-12-05) |

## 3. Repo layout

```
apps/api/            Worker: src/app.ts (createApp), src/routes/*, src/lib/*, src/ai/*
  migrations/        D1 SQL migrations (wrangler d1 migrations)
  seed/seed.sql      sample bank content (draft-sample)
  test/              Vitest on real local D1/R2 (harness.ts)
apps/web/            Vite SPA: src/screens/*, src/components/*, src/lib/*, src/styles/{tokens,wizary,app}.css
  public/concepts/   static product-concept prototypes (not the app): index.html, a/, b/, c/, assets/, shots/
packages/shared/     Valibot schemas, wire types, limits, PIN + digit helpers
apps/web/src/modules/ one folder per switchable module (paper/: weekly paper + offline mode)
apps/web/sw.template.js  service worker source; vite.config.ts fills in the file list at build
scripts/             check-digits.mjs (build fails on Arabic-Indic digits), check-content.mjs (content integrity, below), page-fonts.mjs (fonts for the public pages)
  pipeline/          offline content pipeline and factory (Python + SymPy, §8c), load.mjs (loader into D1)
  e2e/               Playwright browser walks per module (390 px)
content/             pipeline/ (question banks per subject), learn/ (lessons), factory/ (queue + run reports), quran/ (Tanzil text), wordlists/
docs/                PRD, research, stack study, TECH (this), STATUS, design/moodboards
DESIGN.md            design contract (studio system, wizary theme, RTL)
```

## 4. Data model (D1, `apps/api/migrations/0001_init.sql` … `0015_step_probe.sql`; 0006 is unused)

Times are integer ms UTC. Money is integer IQD. No student PII anywhere.

| Table | Purpose | Key rules |
|---|---|---|
| `grade` | one school year 1–12 (migration 0012, Z23): `level` (primary/intermediate/preparatory), `branches` (JSON array of tracks), `ministerial` (6, 9, 12), `band` (early 1–3, primary 4–6, teen 7–9, senior 10–12), `live` = the grade's switch, `sort` (welcome order) | `stage BETWEEN 1 AND 12`; only 6, 9, 12 seeded on. Replaced the `feature_switch` `stage:<n>` rows (carried over, then deleted) |
| `exam_subject` | one examined subject of one grade and branch (migration 0003, rebuilt in 0012), e.g. `g12-sci-math`, `g4-science` | `stage` → `grade(stage)`; `branch ∈ general/scientific/literary` and one of the grade's `branches` (triggers `exam_subject_branch_*`); `subject` any lowercase key (no fixed list since 0012); `marking_kind ∈ steps/short/choice/essay`; `live` = the subject's switch (ZF). 28 ministerial subjects (0003) + 70 for grades 1–5, 7, 8, 10, 11 (0012, all off, lists UNCONFIRMED); live: `g9-math`, `g12-sci-math` |
| `topic` | chapter + topic tree, per exam subject | `exam_subject_id NOT NULL` (FK); chapter numbers repeat across subjects |
| `paper` | a real past paper | `exam_subject_id NOT NULL`; `round ∈ 1/2/3/4` (3 = special/التكميلي, 4 = third round); `legacy_branch ∈ biology/applied` only for pre-2023-24 grade-12 papers; unique per (exam subject, year, round, legacy branch); `source_url NOT NULL` |
| `question` | bank item | `status ∈ draft, draft-sample, approved, rejected`; `source_kind ∈ sample, past-paper`; CHECK: past-paper ⇒ `paper_id`; CHECK: sample ⇒ never `approved`; trigger: a past-paper question's topic and paper are the same exam subject |
| `solution_step` | worked steps with marks | PK `(question_id, ord)` |
| `review` | review decisions (Zaid) + student "report a mistake" | |
| `pipeline_item` | one row per question loaded from the content pipeline (migration 0007): run, content hash, verdict, why it is queued (`unproven` / `spot-check` / `none`), `review_json` (both solvers' finals and steps, CAS answer, step-by-step proof state, reasons in English and Arabic), `released_at` | never served while `released_at IS NULL` (`visibleWhere`); trigger `pipeline_item_approve_gate`: a loaded question cannot become `approved` before it is released; `ON DELETE CASCADE` from `question` |
| `hint_rung` | three-rung hint ladder per question (migration 0004) | PK `(question_id, rung)`; rung 1 = `nudge`, 2 = `goal`, 3 = `step` (CHECK ties kind to number) |
| `step_mistake` | "why this step loses marks": common error + reason, per solution step (0004) | FK `(question_id, step_ord)` → `solution_step`, `ON DELETE CASCADE` (replacing a question's steps in review drops its notes) |
| `step_probe` | guiding question per solution step (0015, Z28): `ask_md`, `options_json` (2–4), `correct`, `after_md` (why, never the step's result) | PK `(question_id, step_ord, sort)`, `sort ∈ {1, 2}` (2 = narrower, after a wrong pick); CHECKs on JSON, option count and `correct`; FK → `solution_step` `ON DELETE CASCADE` |
| `help_state` | where a caller is on a question's ladder (0004) | PK `(owner, question_id)`; `rungs_seen` 0–3, only ever +1; `attempted_at` set by "I solved it on paper" |
| `pack` | a teacher's PIN pack | `size ∈ 25/50/100`; `status pending → paid`; teacher sees it through a private token (hash stored) |
| `pin` | access code | lookups use only `HMAC-SHA256(PIN_PEPPER, code)`; `code_enc` (migration 0002) is an AES-GCM copy, key = HKDF(PIN_PEPPER, "pin-copy"), decrypted only for the paying teacher's page; `status locked → active`; season expiry; marking counter + cap |
| `pin_entitlement` | what a PIN paid for (migration 0003) | one row = one exam subject, or `exam_subject_id NULL` = every subject of that stage and branch (the branch pass, which also covers subjects that go live later); `source ∈ legacy/pack/pass/admin`; trigger: a single-subject grant must match its stage and branch; PINs that existed before 0003 got all of grade 9 (`legacy`) |
| `pass` | a student pass (migration 0008): one exam subject (`kind = subject`) or a whole stage and branch (`kind = branch`) | `status pending → paid`; `pin_id` = the caller's PIN when they had one (`new_pin = 0`), else a new locked PIN (`new_pin = 1`, `pack_id NULL`); private pass link stored as SHA-256; `wayl_reference` unique; CHECK subject ⇔ `exam_subject_id`; trigger: the subject matches the stage and branch |
| `device` | a device holding a PIN | cookie value stored as SHA-256; ≤ 2 active per PIN |
| `free_use` | free-tier counters | per anonymous device hash and per IP hash per UTC day |
| `rate_limit` | fixed-window counters | atomic upsert `… RETURNING count` |
| `attempt` | every self-check, photo marking, mock answer | owner = `p:<pin id>` or `d:<anon hash>` |
| `review_card` | mistakes notebook / spaced review | boxes 1–3: back after 3, 7, 14 days (Z7; the CHECK still allows 1–5) |
| `lost_step` | which solution steps a caller lost at their latest marked attempt (0009) | PK `(owner, question_id, step_ord)`; only real steps are stored; cleared on full marks |
| `question_variant` | a CAS-proven variant made by `variants.py` from a parent question (0009) | PK `question_id`, `parent_id` FK; always a sample; variants are offered as similar questions and kept out of the bank list, chapter totals, today's 5, the mock paper and the map |
| `solution_step.check_json`, `.accept_md`; `question.choice_json` | free self-check keys (migration 0005, ADD COLUMN only) | `check_json`: the step's result as a `StepKey` (below), NULL = prose step, ticked; `accept_md`: what earns the step (key-point text for short answers); `choice_json`: `{options, correct}` for multiple choice. Both JSON columns have a `json_valid` CHECK |
| `feature_switch` | module switches Zaid changed (migration 0010): `module:<id>` | only overrides are stored; a missing row = the module's default in code (`packages/shared/src/modules.ts`). Grade switches moved to `grade.live` in 0012 |
| `switch_log` | every switch change (module, stage, `subject:<id>`), who and when (0010) | append-only (triggers) |
| `family_link` | a student's parent link (0011, Z21) | only the token's SHA-256; one live link per owner (partial unique index) |
| `referral_code` | one 6-character invite code per owner (0013, Z26) | plain (a public coupon); `owner` UNIQUE |
| `referral_use` | one row per device that entered a code (0013) | PK `invitee` (once per device, ever); `rewarded_at` set after the friend's first attempt |
| `bonus_use` | extra photo markings spent per owner (0013) | earned is counted from `referral_use`, so the balance can't exceed the rules |
| `exam_window` | one round of a grade's national exam: first and last day, results day, internet-cut hours (0014, Z27) | PK `(stage, round, year)`; `confirmed = 1` needs a `source_url`; edited on `/dates` |
| `exam_sitting` | which subject is sat on which day of a round (0014) | FK → `exam_window` `ON DELETE CASCADE`; trigger: the day falls inside the round |
| `marking_cache` | result per (question, image SHA-256) | identical photo → no second AI call |
| `ai_usage` | tokens and micro-USD per call | spend tracking |
| `webhook_event` | wayl events, idempotent | `UNIQUE(provider, reference_id, event)` |

## 5. Integrity rules

- Visible to students: `approved`, plus `draft-sample` only while `SHOW_SAMPLES=1` (labelled). `draft` and `rejected` are never served.
- The database refuses an approved sample and a past-paper question without a paper.
- Writes from browsers must come from our own Origin (CSRF); cookies are HttpOnly, SameSite=Lax, Secure on https.
- English digits only: `scripts/check-digits.mjs` scans the build, migrations, seed and sources.
- **Security audit (2026-12-07, `apps/api/test/security.test.ts`)** proves four promises from outside, through the real routes: (1) no route serves a draft, rejected, unreleased-pipeline, switched-off-subject or switched-off-grade item (each planted with a marker and scanned for in every response, for a PIN holder and a free visitor, with every module on); (2) the wayl webhook never decides an amount or a grant: our price and our pass row only, and any reported `total`/`amount` that is not exactly our price (lower, garbled, contradictory) is ignored; (3) after a busy session no table holds a PIN, device or anonymous cookie, family or teacher link token, or IP in the clear (PINs keep one AES-GCM copy for the buyer's page, by design); (4) with either the module switch or its server setting off, no AI path answers, under any spelling, and no model is called (recording Workers AI binding and a fetch trap, production picker).
- Content integrity: `scripts/check-content.mjs` (runs in `npm run build`) scans `content/` (pipeline, learn, factory; not the Tanzil Quran text), the seed and the migrations for Arabic-Indic digits and banned framing words; fails a `sample` paper with a year, round or source, a sample item that names an exam year or round, a `past-paper` without year, round and public `source_url`, and a learn method note that cites book pages before its edition is confirmed.
- Disclaimer: rendered once in `App.tsx` under every screen (not screen by screen), and in the footer of every public HTML page.

## 6. API

| Method | Path | Who | What |
|---|---|---|---|
| GET | `/api/health` | anyone | liveness |
| GET | `/api/modules` | anyone | effective state of every module and every grade's switch (`stages`: `'1'`…`'12'`); the web app hides screens from it |
| GET | `/api/admin/switches` | admin | every module (switch, default, server setting), every grade 1–12 (on, ministerial, tracks) and subject (with question count), last 20 changes |
| POST | `/api/admin/switches` | admin | `{key: 'module:<id>' \| 'stage:<n>' \| 'subject:<exam id>', on}`; 404 `unknown_switch`; writes `switch_log` |
| GET | `/api/exams` | anyone | every exam subject (stage, branch, subject, Arabic name, marking kind, live) with its visible question count |
| GET | `/api/topics?stage&branch&subject&exam` | anyone | topics with visible question counts |
| GET | `/api/questions?stage&branch&subject&exam&topic&chapter&year&round&difficulty` | anyone | visible questions; each carries `examSubjectId`, `stage`, `branch`, `subject` |
| GET | `/api/questions/:id` | anyone | question + this caller's `help` (`rungTotal`, opened `rungs`, `solutionUnlocked`, `unlockedBy`); `steps` (each with `mistakes`) and `hintMd` only once unlocked, else `steps: []` and `stepCount` |
| POST | `/api/questions/:id/hints` | anyone | `{rung}` opens the next rung; 409 `hint_out_of_order` for any other rung; 404 for a non-bank question or `no_hints` |
| POST | `/api/questions/:id/attempted` | anyone | "I solved it on paper": counts as an attempt and unlocks the solution |
| GET | `/api/check/:id` | anyone | the self-check form: `mode` (steps/short/choice), per step `input` (type/tick), `expect` (value/equation/set/tuple/interval), `tickMd` for ticked steps; never the typed answers |
| GET | `/api/probes/:id` | anyone (module `guided`, off) | the question's guiding questions (`StepProbe[]`, step order); stored, the app checks the pick itself |
| GET | `/api/levels?exam=` | anyone with a device (module `levels`, off) | earned level 0-5 per topic from this device's marks (`topics[]`) and one surprise review question due (`check`, or null) |
| POST | `/api/check` | anyone, no limit | `{questionId, answers:[{order, value?, ticked?}], choice?}` → `CheckResult`; marked by code, recorded as a `self` attempt; 422 `answer_unreadable` (message `step N`) records nothing |
| POST | `/api/pin/redeem` | anyone | `{pin, turnstileToken?}` → binds this device (HttpOnly `wz_dev` cookie) |
| GET | `/api/session` | anyone | `pin` or `free`, markings left today/season, devices used, the PIN's entitlements |
| POST | `/api/device/release` | PIN device | frees this device's slot, clears the cookie |
| POST | `/api/data/delete` | anyone | deletes this caller's attempts, review cards and hint progress |
| POST | `/api/uploads` | anyone with markings left | `{contentType, bytes}` → signed upload URL (5 min) |
| PUT | `/api/uploads/:token` | same caller | photo bytes → private R2 `img/<sha256>`; magic bytes checked, ≤ 1.5 MB |
| POST | `/api/mark` | owner of the photo | `{questionId, imageKey}` → `MarkingResult`; 422 `marking_kind_unsupported` unless the subject is `steps`; 403 `subject_not_entitled` for a PIN without that subject (checked before the cache, budgets or any AI call); cache, budgets, attempt, photo deleted |
| GET | `/api/img/:token` | Claude (signed, 2 min) | serves a photo by URL when `PUBLIC_ORIGIN` is set |
| POST | `/api/tutor` | **off by default** (module `tutor` and `TUTOR_LIVE=1`). When on: PIN device entitled to the question's subject | `{questionId, message, history≤6}` → `{reply, offTopic, guarded, asks, solutionUnlocked, leftToday}`: the Socratic tutor (§7b), one question back, the answer guard applied while the solution is locked; 30/day per PIN, `LIMITS.tutorTurnsPerDay` (250) for everyone on Workers AI |
| POST | `/api/report` | anyone | "report a mistake" → `review` row (`decision='report'`); 20/day per IP |
| GET | `/api/map?exam` | anyone | per topic: marks by year from approved past papers, years appeared, share of marks, bank count, caller's own score |
| GET | `/api/map/backtest` | anyone | top-10 coverage of each next year, ranked on earlier years only |
| GET | `/api/history` | anyone | every open exam subject with its approved past papers: count, questions, first and last year (Z16, module `exam_history`) |
| GET | `/api/history/:exam` | anyone | papers newest first (year, round, exam date, source, questions, marks); chapters → topics → each time asked (year, round, printed number, marks) |
| POST | `/api/attempts` | anyone | self-check `{questionId, score, source, lostSteps?}` (score ≤ marks; `lostSteps` = step numbers, feeds the notebook) |
| GET | `/api/similar/:id?limit` | anyone | 1–10 similar questions: untried first; variants of the same question (or its parent and siblings) before others of the same topic; then closest difficulty. Each with `reason` (`variant`/`topic`) and `tried` |
| GET | `/api/progress?exam` | anyone | chapter progress with `readiness` (% of marks at the latest marked attempt of each question, null until something is marked), today's 5 (due reviews first, then unattempted questions from weakest topics), last question |
| GET | `/api/mistakes` | anyone | notebook: cards with box of `boxes` (3), due date, last score, `lostSteps` (step number + first stored why note) |
| GET | `/api/mock?exam` | anyone | one exam subject (the given one, else the first with questions), one question per chapter, rotating daily; minutes = 3 × marks (min 20) |
| POST | `/api/mock/submit` | anyone | self-marked scores, clamped, recorded as `mock` attempts |
| GET | `/api/offline/pack?exam` | anyone (module `weekly_paper`) | one exam subject's whole visible bank (not variants): questions, worked steps with check keys and key points, why notes, hint ladder, choices, topics; `ETag` = SHA-256 of the content, `If-None-Match` → 304; 404 `no_questions` |
| GET | `/api/paper/weekly?exam` | anyone (same module) | this week's paper as the server builds it (same function as the device): `week`, `questionIds`, `marks`, `minutes`, `questions` |
| POST | `/api/paper/submit` | anyone (same module) | `{examSubjectId, week, finishedAt, questions:[{questionId, answers, choice?}]}` → re-marked from our keys (unreadable = 0 once time is over), recorded as `mock` attempts at `finishedAt` (clamped to the last 30 days); a resend of the same paper records nothing (`recorded: 0`); 400 for a future or 6+ weeks old `week` |
| POST | `/api/packs` | teacher (anyone; 5/hour per IP) | `{size, teacherRef}` → pending pack + locked PINs + private teacher link + wayl pay URL (when configured) |
| GET | `/api/teacher/:token` | holder of the private link | pack status, activated count, PINs (codes only once paid), devices per PIN |
| GET | `/api/passes` | anyone | `{open, prices}` (per stage, `null` = not sold): `open` only when `WAYL_API_KEY` and `WAYL_WEBHOOK_SECRET` are both set |
| POST | `/api/passes` | anyone (5/hour per IP) | `{kind:'subject', examSubjectId}` or `{kind:'branch', stage, branch}` → wayl link at our price + private `/pass/<token>` link; 503 `passes_not_open` while closed; 404 `subject_not_found` (not live); 409 `already_entitled` for a PIN that holds it |
| GET | `/api/pass/:token` | holder of the private link | status, what it covers, price; the new PIN's code only once paid (never the code of an existing PIN the pass was added to) |
| POST | `/api/webhooks/wayl` | wayl (signed) | verifies `x-wayl-signature-256`, stores the event idempotently, then pays a pack (PINs active) or a student pass (below) |
| POST | `/api/admin/papers` | admin | `{examSubjectId, year, round 1–4, legacyBranch?, sourceUrl (https), sourceNote?, examDate?}` → paper row `<exam>-<year>-r<round>[-<legacy>]` |
| POST | `/api/admin/questions` | admin | ingest one past-paper question as `draft` (marks = sum of steps) |
| GET | `/api/admin/review/queue` | admin | pipeline items the checks could not prove, then the 10% spot checks, then other drafts, then unhandled student reports. Proved, unsampled pipeline items are not listed (they wait for approve-rest) |
| GET | `/api/admin/review/runs` | admin | every loaded pipeline run with counts: total, queued, queue_open, rest_open, released, rejected |
| POST | `/api/admin/review/runs/:runId/approve-rest` | admin | `{reviewer}`: releases (and, for past papers, approves) every proved item of the run that was not queued; 409 `queue_not_done` while the run's queue has open items |
| GET/POST | `/api/admin/review/:id` | admin | read (with `pipeline`: verdict, why queued, both solvers, proof per step) / decide `approve` (past-paper → approved; a pipeline sample is released and stays `draft-sample`; any other sample → 409), `edit`, `reject`; same step count edits steps in place (keeps their check keys and why notes); clears that question's marking cache |
| POST | `/api/admin/packs` | `Bearer ADMIN_TOKEN` | creates a pack, optionally with `entitlements` (default: all of grade 9); the only time plain PINs are returned |
| GET | `/papers` | anyone (HTML) | public hub: every exam subject with approved past-paper questions (Z6) |
| GET | `/papers/:exam` | anyone (HTML) | that subject's papers, newest first, each with its questions; 404 when none is public |
| GET | `/solution/:id` | anyone (HTML) | one approved past-paper question: text, hint ladder, worked solution with marks and why notes, link to the free self-check (`/q/:id`), source link, disclaimer; 404 otherwise |
| GET | `/sitemap.xml`, `/robots.txt` | crawlers | the public pages only; robots keeps `/api/`, `/review`, `/teacher/` out |

### Module switches (ZF, migration 0010)

- **Every feature is a module** with a global switch (students have no accounts, so nothing is per user). Registry: `packages/shared/src/modules.ts` (25 modules: `bank`, `self_check`, `similar`, `progress`, `notebook`, `mock`, `map`, `report`, `public_pages`, `teacher_packs`, `passes`, `photo_marking`, `weekly_paper`, `family`, `tutor`, `guided`, `levels`, `companion`, `admission`, `exam_history`, `share_cards`, `referral`, `exam_season`, `learn`, `daily_cards`), each with its web screens. API paths per module: `MODULE_ROUTES` in `apps/api/src/lib/modules.ts`.
- **Server:** `moduleGate` runs before every route; a path of a switched-off module answers 404 `module_off` (public pages: plain 404). One single-row read per gated request. Core paths (health, modules, exams, catalog, PIN/session, data delete, wayl webhook, admin) belong to no module.
- **Paid AI modules** need both their switch and their server setting (`PHOTO_MARKING`, `TUTOR_LIVE`), which replaced the old env-only guards in `app.ts` and `routes/marking.ts`.
- **Grades and subjects:** `examOpenWhere(alias)` = `live = 1` and the grade's `grade.live = 1` (Z23; was the `stage:<n>` feature switch); it is part of `visibleWhere`, `loadTopics`, `loadExamSubjects` (`live` in `/api/exams` is the effective state), `PUBLIC_WHERE` and the passes on sale. A switched-off subject or stage disappears everywhere students look.
- **Web:** `lib/modules.ts` loads `/api/modules` once per page load (defaults until it answers). `Link` renders nothing for a switched-off screen, so tabs and buttons disappear by themselves; `App` shows `ModuleOff` for a direct visit; sections that call a module's API inline (similar questions, report, the mock card, the self-check button) check `useModuleOn`. `/switches` is Zaid's phone page (admin token in `sessionStorage`, shared with `/review`).
- **Tests:** `apps/api/test/modules.test.ts`: for each module, every path family answers while on, 404 while off, and again when back on; the registry test fails if a module path has no probe.

### All grades 1 to 12 (Z23, migration 0012)

- **A grade or subject is data.** `grade` rows (level, tracks, ministerial, age band, switch) and `exam_subject` rows (any lowercase subject key) are all it takes: once both switches are on, the catalogue, welcome flow, landing cards, bank, topics, exams, companion and `/switches` carry it. Proof: `apps/api/test/grades.test.ts` adds a subject in grade 4 and re-adds grade 7 by SQL alone, and a static check fails if a screen or route hard-codes a grade list or name.
- **Names** are derived from the number (`packages/shared/src/grades.ts`: `gradeLabel` «الرابع الابتدائي», `stageAr` «الخامس الأدبي»). `Stage` is now any number; `ExamStage = 6 | 9 | 12` types what exists only for the national exams: passes and entitlements (CHECKs unchanged), `PASS_PRICES_IQD`, `SEASON_ENDS_AT`, `EXAM_DATES` (other grades: no countdown card), `PAPER_MINUTES` (other grades: `PAPER_MINUTES_OTHER` = 60, assumed). Nothing is sold for other grades (`passPrice` → null; POST /api/passes 400).
- **Switches:** `examOpenWhere` = `exam_subject.live` and `grade.live`. `/switches` lists 12 grades; a grade that is off folds its subjects away. New grades start off. `switch_log` still logs `stage:<n>`.
- **Age band** (`lib/band.ts`): picking a grade stores its `band` (`wz.band`, on the device) and sets `<html data-band>`. `app.css`: primary = 18px body, 15px small, 54px keypad keys, 52px buttons; early = 20/16/60px. Teen and senior keep the base. Wording: `BAND_WORDS` in `lib/strings.ts` swaps the hint, solution and self-check lines for early and primary (`applyBandWords`); `App` re-renders on a band change.
- **Reading level (absorbs Z18):** every word of the young lines must be in `content/wordlists/young-ar.txt` (clitics و ف ب ل ك ال and endings stripped), early sentences ≤ 8 words, primary ≤ 12, never longer than the line they replace (`apps/web/test/wording.test.ts`). The list is our own desk judgement, no expert review.
- **Browser walk:** `scripts/e2e/grades.cjs` (against `wrangler dev`): grade 6 at 390 px → band primary, 18px text, plain wording, 54px keys, no sideways scroll; grade 2 (when on) → early; grade 12 → back to base.
- **Loader:** `scripts/pipeline/load.mjs` names subjects of grades 10–12 with their branch (`g11-sci-physics`).
- **Family card (Z21):** `familyStageAr` names any grade; «نراجع معاً» (`FAMILY_REVIEW_STAGES`) now covers grades 1–9, not only 6 and 9.

### Exam-year companion (Z20, no migration)

- **Module `companion`, default off** (waits for Zaid, and for him to accept the assumed 2027 exam dates). On: `/home` renders `screens/Companion.tsx` instead of `Home.tsx`; off: the earlier home comes back. It also owns `/goal` (`screens/Goal.tsx`). `/home` itself still belongs to `progress`, so switching `progress` off closes both.
- **API:** `GET /api/companion?stage&branch&since` (`routes/companion.ts`): every exam subject of the stage and branch (open or not), with questions available, marked, latest-attempt score/max, readiness, last attempt time and the next two unattempted questions (weakest topic, then easiest); due mistakes (up to 5); question ids marked since `since` (at most 2 days back; the app sends Baghdad midnight). Stored data only, `visibleWhere` + `NOT_VARIANT` on every question query.
- **Pure logic** in `packages/shared/src/season.ts`: `EXAM_DATES` (round 1 per stage, ASSUMED 2027 until the ministry announces: change the date and set `confirmed`), Baghdad-day helpers (UTC+3, no DST), `average` / `marksToTarget` (every subject out of 100), `buildPlan` (up to two due mistakes, then new questions one per subject per round, subjects ordered: untouched for 7 days, lowest readiness, most room to the expected mark; inside the daily minutes but never empty when work exists; ties rotate by day).
- **On the device only** (`lib/companion.ts`, key `wz.companion`): target average, expected mark per subject, daily minutes (15/25/40/60), and today's plan frozen per Baghdad day so it does not reshuffle. Ticks come from the server (`doneSince`). "Delete my data" in settings clears it.
- **Not here:** admission minimums (Z22 قبول, dated history only), and no live AI.
- **Tests:** `packages/shared/test/season.test.ts` (dates, average, plan order and budget), `apps/api/test/companion.test.ts` (off by default, per-subject counts, today's ticks, due mistakes, other device sees nothing, stage/subject switches, bad filters), plus the `companion` row in `modules.test.ts`.

### Exam season mode (Z27, migration 0014)

- **Module `exam_season`, default off** (waits for Zaid to see it and check the dates). On: `/home` renders `modules/season/SeasonHome.tsx`, which shows a season screen when the calendar says so and falls back to the companion or the old home otherwise. It owns `/season/results` and `GET /api/season/*`.
- **Dates are data, not code.** `exam_window` (grade × round × year: first and last day, results day, `confirmed` + `source_url` (a CHECK: confirmed needs a source), results site, internet-cut hours) and `exam_sitting` (exam subject × day; a trigger refuses a paper outside its round or of another grade; deleted with its round). Seeded with ASSUMED 2027 rounds 1 and 2 for grades 6, 9, 12 (round 1 = `EXAM_DATES`; results and round 2 from the 2026 pattern; cut 06:00–08:00), all unconfirmed. Zaid edits them on `/dates` (linked from `/switches`; admin token): `GET /api/admin/calendar`, `PUT/DELETE /api/admin/calendar/window`, `PUT/DELETE /api/admin/calendar/sitting`. Moving a round away from its papers answers 409 `papers_outside_round`.
- **`GET /api/calendar`** is core (not gated, cached 10 min): this and last year's rounds and papers. The companion's countdown reads round 1 from it too (`roundOneStart`); `EXAM_DATES` is only the fallback before the first read.
- **Phases** (pure, `packages/shared/src/exam-season.ts` `seasonPhase`, per Baghdad day): `quiet` from `QUIET_DAYS` (7, assumed) before a round's first day to its last (today's paper, the next one, the student's own timetable; review only: due mistakes then the next paper's questions, at most 3; no plan, mock, weekly paper, share or invite); `waiting` until results day (forever while it is unknown); `results` (type your marks) until `AFTER_DAYS` (30) after results day or the end of the next round; `passed` for 30 days; `retake`: once marks are typed with subjects to sit again, the next round's track opens by itself (countdown, today's plan from `buildPlan` over those subjects only), then that round's quiet week with only those papers. A later round never shows for a student who typed no subjects for it.
- **Results** (`/season/results`, `modules/season/Results.tsx`): marks 0–100 per subject of the student's stage and branch (a later round: only the subjects carried into it); average; subjects under `PASS_MARK` (50, assumed for every grade) are ticked for the next round and the student can change the ticks. Kept on the phone only (`wz.season`), cleared by "delete my data".
- **Internet cut.** The module state (`wz.modules`), the calendar (`wz.calendar`), subject names and the day's lists (`wz.season`) are kept on the phone, so the season screen opens offline; while online in the quiet week the student's remaining subjects are saved as offline packs by themselves (needs `weekly_paper`). `GET /api/season/subjects?stage&branch&since&exams=a,b` (≤ 20 ids) is the companion's read (`lib/companion.ts companionData`) limited to those subjects.
- **Tests:** `packages/shared/test/exam-season.test.ts` (every phase and its edges, Baghdad day), `apps/api/test/season.test.ts` (seed, admin auth, validation reasons, DB CHECKs and trigger, cascade, module off by default, subject filter), the `exam_season` row in `modules.test.ts`. Browser walk: `scripts/e2e/season.cjs` (moves the browser clock through a grade-9 season at 390 px, including an exam morning offline).

### قبول admission guide (Z22, no migration)

- **Module `admission`, default off** until Zaid checks the numbers (`ADMISSION.approved` is false too). Owns `/qabool` (`screens/Qabool.tsx`) and `GET /api/admission`. Entry points: a card on the companion home and a button on `/goal`, both for grade 12 only; `Link` hides them when the module is off.
- **Data:** `apps/api/src/lib/admission-data.ts`, static, no D1. Published minimum averages of central admission (general channel) per programme (university, college/department, branch `sci`/`lit`, gender), newest year first, each point with its year and source id. Sources: the ministry's files for 2024-2025 (dirasat.mohesr.gov.iq) and 2020-2021 (copy on the University of Baghdad site), and a secondary site for 2025-2026 (shown «لم يُدقَّق بعد»). 2021-2024 missing. 2020-2021 points carry the old track (احيائي/تطبيقي). No estimates or forecasts anywhere. Programme id = `branch:gender:university:college`, stable across data updates. Types and `standing()` (within / edge = within 1 point / above): `packages/shared/src/admission.ts`.
- **API:** `GET /api/admission` returns the whole set (≈85 programmes) with `cache-control: public, max-age=3600`. No input, no database read, no model call.
- **On the device only** (`lib/qabool.ts`, key `wz.qabool`): branch, the seven marks per branch (first visit starts from the companion's expected marks), and the ordered list of colleges. "Delete my data" clears it.
- **Tests:** `apps/api/test/admission.test.ts` (every point has a same-year source with an https link, total/7 matches the average, newest first, unique ids, nothing after 2025-2026, off and unapproved, spot values from the 2024-2025 file, the API closed when off), plus the `admission` row in `modules.test.ts`.

### Exams and entitlements (Z1, migration 0003)

- **One engine for every exam** (PLAN-2027 §D.1). The bank's unit is an *exam subject*: stage (6 / 9 / 12) × branch (`general`, or `scientific` / `literary` for grade 12) × subject. Topics belong to one; papers belong to one; a question inherits it from its topic. All grade-9 content sits under `g9-math`, unchanged.
- **Rounds** are integers: 1, 2, 3 = special round (التكميلي, Oct), 4 = third round (Nov). Labels in `packages/shared/src/exams.ts` (`ROUND_AR`, `stageAr`).
- **Entitlements**: `isEntitled(db, pinId, examSubjectId)` is one query (direct grant or the stage-and-branch pass). Marking and the tutor refuse a PIN outside its entitlements; the free tier may try any `steps` subject within its daily limit. Teacher packs default to all of grade 9; `createPack` and the admin route take an `entitlements` list; `grantEntitlements` is the hook for student passes (Z9).
- **Season**: a PIN expires at the latest season end of the stages it covers (`SEASON_ENDS_AT`, 30 Nov 2027: through the third round).
- **Bank screen**: a subject row (e.g. «السادس العلمي · الرياضيات») appears once more than one live subject has questions; the first is the default.
- **Migration on live data**: D1 keeps foreign keys on, so `topic` and `paper` are rebuilt by copy → drop → create under the same name → copy back. Renaming a `_new` table fails at commit (tested: `exams.test.ts` runs 0001–0003 over grade-9 rows, and the file was applied with `wrangler d1 migrations apply --local` over the old seed).
- **Not yet**: the AI prompts still say grade-9 maths (`apps/api/src/ai/prompts.ts`); they must name the question's stage and subject before grade-12 marking goes live.

### Learning loop (Z3, migration 0004)

- **Teach, not only mark.** Each bank question has a three-rung hint ladder: 1 a nudge (where to start), 2 the next step's goal, 3 the next step written out. Rungs open one at a time and in order: the server refuses a skipped or repeated rung with one conditional upsert, so two taps at once cannot skip either (`lib/help.ts`, tested in `help.test.ts`).
- **The worked solution is locked** for each caller until an attempt or the last rung. An attempt is any `attempt` row for that owner and question (self-check, typed check, mock, photo) or the "I solved it on paper" button. `GET /api/questions/:id` returns `steps: []` and `hintMd: null` while locked; server code that needs the full solution (marking) uses `loadQuestion` directly.
- **"Why this step loses marks"**: `step_mistake` rows, one per common error on a step, served with the unlocked solution and shown under each step (`WhyLoses` in `Question.tsx`; the "ليش؟" sheet in `Tutor.tsx` lists them all).
- **All stored text, no model call** on this path (tested with an AI client that fails on any call, and `ai_usage` stays empty). The live Socratic tutor (§7b) is off (`TUTOR_LIVE` unset or `"0"`); when on, it sits under the same lock.
- **Content format** for the pipeline and loader (Z2, Z4): per question, `hint_rung` rows `(question_id, rung 1–3, kind nudge/goal/step, text_md)` and `step_mistake` rows `(question_id, step_ord, sort from 1, mistake_md, why_md)`. Same `$…$` maths and English digits as the rest of the bank. Rung 3 must not be the final step. In the seed: `help` in `seed/content.mjs` (`[step, mistake, why]` triples; the build fails without exactly 3 rungs).
- **Grade-9 samples**: all 22 have a ladder and 1–3 mistake notes (43 notes), labelled samples like their questions.

### Free self-check (Z5, migration 0005)

- **Marking with no AI, for every subject and every caller, no daily limit.** The student solves on paper, then on `/q/:id/mark` types each key step's result on the maths keypad (`components/MathKeypad.tsx`, `inputMode="none"` so the phone keyboard stays shut) or ticks a prose step against the stored step. `routes/check.ts` marks it; no AI client is built on this path (tested with a client that fails on any call; `ai_usage` stays empty after 60 checks in a row).
- **Modes**: `choice_json` set → multiple choice, checked instantly. Else the exam subject's `marking_kind`: `steps` → steps in order, marks stop at the first wrong, empty or unticked step (the rest are `not-reached`), like the ministerial scheme; anything else (`short`) → an independent checklist, one tick per key point (`accept_md`, else the step text).
- **Stored step result (`StepKey`, `packages/shared/src/stepkey.ts`)** is the pipeline's format `wizary.pipeline.rubric/1` (`scripts/pipeline/wz_pipeline/rubric.py`), stored verbatim: `{kind:"expr"|"equation", vars, points, values:[[re,im]…]}` (the result evaluated at fixed sample points: each free variable, sorted by name, index j, takes `[0.5, 1.3, 2.1][(k+j) % 3]` at sample k; one sample without variables), `{kind:"interval", parts:[{lo, hi, lo_open, hi_open}]}` (`"inf"`/`"-inf"` ends), `{kind:"set"|"tuple", items:[StepKey…]}` (unordered / ordered), `{kind:"none"}` (prose: ticked). A malformed key is treated as `none`. Z4 loads `rubric.json` into these columns.
- **Equivalence (`packages/shared/src/equiv.ts`, no library)**: the typed line is parsed (keypad symbols, implicit multiplication, Arabic or English digits, س ص ع ن → x y z n, جا جتا ظا ظتا قا قتا → sin cos tan cot sec csc, لو → log10, لط → ln, °, %, ±, ∪/أو) and evaluated in complex numbers at the key's points; equal within 1e-6 (relative) at every point = same result. Equations match up to a non-zero constant factor; `x = 5` and `5` both match `x = 5`; a label (`x =`, `y =`, `f(x) =`) and a trailing unit (سم, وحدة, cm) are ignored; linear inequalities are solved to intervals (`-2x < 8` ≡ `x > -4` ≡ `(-4, ∞)`). Any method that reaches the same checkpoints gets the marks. A line that cannot be parsed comes back as 422 and costs nothing. 271 tests, over 230 of them equivalent/different pairs (`packages/shared/test/equiv.test.ts`).
- **Seed**: `checks` in `seed/content.mjs` gives each sample step a reference as a student would type it plus its kind; `seed/build.mjs` runs `equiv.ts` directly (Node type stripping) to store the same numbers the pipeline would. 69 of the 75 sample steps are typed, 6 prose steps are ticked.
- **Photo marking is off** (`PHOTO_MARKING` unset): `/api/uploads`, `/api/mark` and `/api/img` answer 404 and nothing in the app links to them. It comes back later as a cheap paid extra (Zaid, 2026-12-05).

### Bank content (M1)

- `apps/api/seed/content.mjs` is the source; `npm run seed:build -w apps/api` writes `seed/seed.sql`.
- 22 SAMPLE questions over 7 chapters / 13 topics, each with a hint and 2–5 steps whose marks add up to the question's marks (tested). All `draft-sample`, `source_kind = sample`, no paper, no year.
- Web: `/bank` (chapter chips, topic groups, four list states) and `/q/:id` (statement, hint ladder, locked or open solution with marks and "why" notes per step, sticky "صحّح حلّي"). Maths via `MathText` → KaTeX inside `<span dir="ltr">`.

### Access (M2)

- **PIN**: 10 Crockford base32 characters (~50 bits) from `crypto.getRandomValues`; `& 31` has no modulo bias. Input is normalised (case, spaces, dashes, O→0, I/L→1). Stored as `HMAC-SHA256(PIN_PEPPER, "pin:" + code)`.
- **Brute force**: 5 failed redeems (bad shape or unknown PIN) per IP hash per 10 minutes, then 429 with `Retry-After`, checked *before* the lookup. Turnstile is verified when `TURNSTILE_SECRET` is set (the web app needs `VITE_TURNSTILE_SITE_KEY` at the same time).
- **Device cap**: the device insert is one conditional statement (`INSERT … SELECT … WHERE (SELECT COUNT(*) …) < 2`); a 6-way simultaneous race yields exactly 2 devices (tested). Re-redeeming on a bound device is idempotent. A device frees its own slot from Settings.
- **Callers**: `wz_dev` cookie → PIN device; otherwise an anonymous `wz_anon` cookie. Both random 32-byte tokens, stored as SHA-256. Owner keys are `p:<pin id>` or `d:<anon hash>`.
- **Free tier**: 3 markings per anonymous device per UTC day, and 10 per IP hash per day (cookie clearing). PIN: 20 per day, 400 per season. Counters are incremented first and checked after (atomic upserts), with refunds, so parallel requests cannot slip past a limit (tested).
- **Global cap**: `ai:global` counter, 3,000 AI calls per UTC day.
- **CSRF in dev**: the Vite dev server's origin is allowed only through `DEV_ORIGINS` in `apps/api/.dev.vars` (never set in production).

### Exam history by year and round (Z16)

- **What:** `/history` lists every open exam subject (the student's own stage first); `/history/:exam` shows its approved papers (year, round, exam date, source link) and, per chapter and topic, every time it was asked as a chip (year, round, printed question number) that opens the question. A year filter narrows the chips. Linked from the map screen. Code: `apps/api/src/routes/history.ts`, `apps/web/src/screens/History.tsx`, types in `packages/shared/src/history.ts`.
- **Only approved past papers:** uses the public pages' `PUBLIC_WHERE` (approved, past-paper, a paper row, no unreleased `pipeline_item`, subject and stage open), whatever `SHOW_SAMPLES` says. A subject with none shows its empty state. Labelled as history only; the banned wording is tested against both responses (`test/history.test.ts`).
- **Module `exam_history`, off by default** until Zaid has approved real past papers. No migration, no model call.

### Exam map (M4)

- Computed on request from `approved` + `past-paper` questions joined to `paper` (year, round, source), counting only released items of open subjects and grades (`COUNTED_PAST_PAPER` in `lib/map.ts`, same rule as the public pages). Drafts and samples never count, so the map is reproducible from the bank (tested twice-equal). With no verified papers the history is empty and the screen says so; topics still show bank counts and the student's own score (latest attempt per question).
- Labelled «تاريخ الأسئلة», states the papers and years it covers, and says it is history only. A build check (`scripts/check-digits.mjs`) fails on banned wording (مرشحات, توقعات, تسريب, predicted questions, leaked) in sources and seed.
- Backtest (`apps/api/src/lib/map.ts`): for each year with ≥ 2 earlier years, rank topics by marks over earlier years, take the top 10, report the share of that year's marks they cover; gate 60% (PRD §9). Near-repeat share (PRD's 15% gate) is **not measured yet** (needs question-level similarity) and the API returns `nearRepeats: null`.
- Year strips run right-to-left (oldest on the right), per the RTL rules; a labelled legend sits in the header card.
- `stack.md` suggested building the map as a static JSON at deploy time; tonight it is a live query (a handful of grouped rows). Move it to a build step if D1 reads ever matter.

### Practice (M6)

- Every attempt (self, photo, mock) goes through `recordAttempt` (`apps/api/src/lib/practice.ts`), which clamps the score and updates the notebook in the same D1 batch.
- Spaced review (Z7): lost marks → box 1, back after 3 days (lapses + 1); full marks → box 2, back after 7 days → box 3, after 14 days; full marks in box 3 → leaves the notebook. Any new slip → box 1. Tested with a fake clock (`practice.test.ts`).
- Lost steps (Z7): `recordAttempt` replaces the caller's `lost_step` rows for that question on every marked attempt, from `lostSteps` (self-check ticks) and from per-step verdicts with `awarded < max` (photo or typed marking). The notebook shows each lost step with its first stored "why" note.
- Similar questions (Z7, `findSimilar` in `lib/practice.ts`): after a lost step the question screen and the notebook offer a similar question. No model call: stored questions only.
- Readiness per chapter comes only from marked work (`attempt` rows). Opening a question, hints, "I solved it on paper" and similar-question lookups never move it (tested). Marked variants count toward readiness but not toward the bank's done/total.
- Notebooks belong to the owner key (`p:` PIN or `d:` anonymous device); two devices on one PIN share one notebook.

### Teacher packs and payments (M7)

- Checkout creates the pack and its 25/50/100 PINs as `locked` in one D1 batch, with a random wayl `referenceId` and a private teacher link (only its SHA-256 stored). Prices: `PACK_PRICES_IQD` in `packages/shared/src/limits.ts` (placeholders: 10k / 9k / 8k IQD per PIN).
- Webhook order: refuse if `WAYL_WEBHOOK_SECRET` is unset → verify `x-wayl-signature-256` (hex HMAC-SHA256 of the raw body, optional `sha256=` prefix, constant-time) → parse → insert `webhook_event` (`UNIQUE(provider, reference_id, event)`, replays answer `duplicate`) → find pack by reference → act only on a final status (`complete|completed|paid|success`) → if the payload reports an amount it must equal our stored price → `pack.status = paid`, PINs `locked → active`.
- **Not done:** creating wayl links. `WaylClient` is an interface; the default throws `PaymentsNotConfigured`, and checkout then returns `payUrl: null`. Port the real call from newstep's `src/lib/wayl.ts` (not available tonight) instead of guessing wayl's API. The payload field names (`referenceId`, `status`, `total`) are assumptions to check against wayl's docs. Tonight there is one shared webhook secret; the stack study recommends a secret per link.
- No polling safety net yet (stack study: a Cron Trigger that asks wayl about links still open after 15 minutes).
- Web: landing `/` (promise, example result built from a sample question and labelled «مثال», how it works, prices, FAQ, disclaimer), `/teachers` (buy), `/teacher/:token` (status, `activated / size`, copy one or all PINs). The old welcome moved to `/start`.

### Public question pages (Z6)

- **What:** one server-rendered page per approved past-paper question (`/solution/:id`), an index per exam subject (`/papers/:exam`), a hub (`/papers`), `sitemap.xml` and `robots.txt`, for search traffic («حل س3 الرياضيات السادس العلمي وزاري 2025 الدور الأول»). Code: `apps/api/src/routes/public.ts`, `apps/api/src/lib/render.ts`. The Worker runs first for these paths (`run_worker_first` in `wrangler.jsonc`); everything else is still the SPA.
- **Only approved past-paper questions, always.** `PUBLIC_WHERE`: `status = 'approved'`, `source_kind = 'past-paper'`, a paper row, and no unreleased `pipeline_item`. It ignores `SHOW_SAMPLES`, so a sample, draft, rejected or held-back item is a 404 (`noindex`) and never in the sitemap or a list (`test/public.test.ts`). With today's bank (samples only) the hub says nothing is published yet.
- **No JavaScript.** Full HTML; maths is KaTeX rendered on the server to MathML (`output: 'mathml'`), which browsers draw natively, so no KaTeX CSS or fonts. Hints and the worked solution are `<details>` (one tap each, closed by default: try first). CSP `default-src 'none'`; style, font and connect from `self` only.
- **Assets:** `apps/web/public/pages.css` (wizary theme values, light and dark, logical properties) and two IBM Plex Sans Arabic weights copied to stable names by `scripts/page-fonts.mjs` before the web build (`apps/web/public/fonts/`, git-ignored). A page is about 129 KiB in total. KaTeX brings the Worker to 359 KiB gzipped (`wrangler deploy --dry-run`), far under the free plan's 3 MiB.
- **Cache:** pages `public, max-age=300`, so an approval or a rejection shows within 5 minutes; sitemap 1 hour.
- **Copy:** English digits in `.num`; Arabic counted nouns (`marksAr`, `stepsAr`); the disclaimer on every page; the mark split labelled as ours; no banned framing (tested).
- **Lighthouse 12** on one question page (mobile, simulated throttling, `wrangler dev`, 2026-12-05): performance 99, accessibility 100, best practices 100, SEO 100; FCP 1.5 s, LCP 1.8 s, TBT 0 ms, CLS 0.001.
- **Not yet:** nothing links to `/papers` from the app or landing page (Z12 owns the landing page); no structured data (JSON-LD); questions with figures (`figure_svg`) render without the figure.

### Student passes (Z9, migration 0008)

- **Prices** (`PASS_PRICES_IQD`, `packages/shared/src/limits.ts`, PLAN-2027 price row): grade 12 one subject 25,000 IQD or the whole branch 50,000; grade 9 one pass for the whole grade 20,000; grade 6 15,000 (a single-subject pass there answers 400 `pass_kind_not_sold`). A branch pass also covers subjects that go live later in the season (PLAN-2027 §D.1). Only live subjects are sold. The price always comes from this constant and the `pass` row, never from the client or the webhook payload.
- **Closed until wayl is set up**: `GET /api/passes` says `open: false` and `POST` answers 503 unless both `WAYL_API_KEY` and `WAYL_WEBHOOK_SECRET` exist. The web page `/passes` then shows a disabled «الدفع غير مفتوح بعد» button. Even with the key, link creation still goes through `WaylClient`, whose default throws `PaymentsNotConfigured` (→ 503, nothing written) until the real call is ported.
- **Buy**: make the wayl link first (reference `wzs_<uuid>`, redirect to `/pass/<token>`), then write the rows in one batch, so a refused link leaves nothing. A caller already on a PIN gets the pass added to that PIN; anyone else gets a new `locked` PIN with no pack.
- **Paid** (webhook, after signature, dedupe and amount check against the pass row): one batch, every statement idempotent: pass `paid`, PIN `locked → active`, `expires_at` raised to the pass's season end, `pin_entitlement` row with `source = 'pass'` (`lib/passes.ts`, `payPassStatements`).
- **Web**: `/passes` (year, subject or whole set, price, buy; pass links bought on this device kept in `localStorage` as bare tokens), `/pass/:token` (status; the new code with «فعّله على هذا الجهاز», which redeems it). Linked from Settings and the landing prices.
- Tested in `apps/api/test/passes.test.ts` (closed states, prices, upgrade, replay, wrong amount, rate limit, DB checks).

### Review tooling (M5, Z4)

- `/review` (internal web page for Zaid, token in `sessionStorage` only, built for a 390-wide phone): each loaded run as a card ("review these N first, then approve the rest in one go"), then the queue. An item shows why it is there (reasons in plain Arabic), the two solvers' final answers side by side, the maths checker's own answer, each step of solver A with proved / wrong / not checked in words, solver B on demand, an optional note and two sticky buttons: «موافق، يظهر للطلاب» and «رفض». After a decision the next item opens. Editing steps stays in the API (`edit`), not on the phone page.
- The ingest endpoint is where the PRD's Claude-vision step will post its JSON (not built tonight: it needs a key and real papers). Every decision is a `review` row; editing a mark scheme clears cached markings for that question.

### Landing, welcome flow and product name (Z12)

- **Product name** is one constant, `PRODUCT_NAME` in `packages/shared/src/brand.ts` (now وزاري; خطوة is the open proposal). The web strings (`S.appName`), `index.html` (`%PRODUCT_NAME%`, replaced by a small Vite plugin), the public pages' titles and header all read it. The word «الوزاري» for the exam itself stays in copy.
- **`GET /api/catalog`** (`routes/catalog.ts`): `grades` (every grade 1–12, on or off, `GradeInfo`) and every exam subject with `approved` (approved and released), `published` (has a public `/papers` page, same rule as `PUBLIC_WHERE`) and `samples` (0 when `SHOW_SAMPLES` is off). Counts only; cached 5 minutes.
- **Landing `/`**: all three stages; per stage the subjects with approved questions (linking to `/papers/<exam>` when published), samples labelled «نموذج تجريبي», and the rest as «قيد التحضير». Promises the free self-check only, never photo marking. Links to `/papers` with a plain `<a>` (server-rendered, not the SPA router). Teacher packs are no longer advertised there.
- **Welcome `/start`**: one question per screen: grade (every switched-on grade, ministerial first, then «صفوف أخرى»), branch (grades with two tracks), subjects (preselected: those with content). The choice (`StudyChoice`) stays in `localStorage` (`wz.study`), never sent to the server; `cleanChoice` drops anything the catalogue no longer has. The bank opens on the first chosen subject that has questions; Settings shows the choice with a link back to `/start`.

### Weekly paper and offline mode (Z13)

- **One module, one switch.** Module `weekly_paper` in the ZF registry (default on; screen `/paper`; API `/api/offline/pack`, `/api/paper/*`). Worker: `apps/api/src/routes/paper.ts`. App: `apps/web/src/modules/paper/` (`index.ts` exports the screen, the Settings card, start-up sync and the service worker). Shared rules: `packages/shared/src/paper.ts`. Stage and subject switches apply too: the pack uses `visibleWhere`, and a pack whose subject was switched off is deleted from the phone at its next refresh.
- **Same marks everywhere.** The free self-check's rules moved from `routes/check.ts` into `markSelfCheck` (shared, unchanged behaviour; `/api/check` uses it via `lib/selfcheck.ts`), so the phone marks offline exactly as the server would. A test compares the two.
- **The paper** (`buildWeeklyPaper`): seeded by subject and week, so everyone gets the same paper that week and a new one each Sunday 00:00 Baghdad. Questions are taken chapter by chapter in turn (each chapter shuffled by the seed) until 100 marks or the bank runs out, then ordered by chapter and difficulty. Time = full paper time × marks / 100, between 20 minutes and the full time. **Assumed** full times (`PAPER_MINUTES`): grade 12 180, grade 9 150, grade 6 120 minutes; not checked against this year's ministry instructions. It uses whatever the bank shows (`visibleWhere`): approved questions, plus samples labelled «نموذج تجريبي» while `SHOW_SAMPLES=1`.
- **Taking it** (`/paper`): typed step results and choices while the timer runs (nothing stored is shown); after the time, prose steps and short-answer key points are ticked against the stored solution; then marks per question, step by step. Progress is saved in `localStorage` (`wz.paper.<exam>.<week>`), so closing the app loses nothing. The result is sent to `/api/paper/submit`; offline it waits in the outbox.
- **Airplane mode.** (1) `public/sw.js` is generated at build (`vite.config.ts`, from `apps/web/sw.template.js`) with every built file except `.woff`/`.ttf` fallbacks (about 1.2 MB, once); it never touches `/api/*` or the Worker's own pages. (2) Packs live in the Cache API (`wz-packs-v1`), listed in `localStorage` `wz.packs`; saved from Settings «بدون نت» or automatically when the paper opens; refreshed at start-up when older than 12 hours (304 when unchanged; g9 sample pack ≈ 50 KB). (3) `lib/api.ts`: when `fetch` fails for lack of network, `modules/paper/answer.ts` answers from the packs in the Worker's own shapes: `/api/exams` (only saved subjects), `/api/topics`, `/api/questions`, `/api/questions/:id` (locked until an attempt, as online), hints, «حليته على الورقة», `/api/check/:id`, `POST /api/check`, `/api/attempts`, `/api/similar/:id`. Writes go to an outbox (`wz.outbox`, max 200) sent in order when the phone is back online; the server re-marks every one.
- **Not offline:** home progress, the map, the notebook, passes and PIN entry still need the network and show their usual "no internet" state.
- **Privacy:** the pack holds bank content only. "Delete my practice" in Settings also clears the outbox, hint state and any paper in progress on the phone. The solutions sit on the phone in the pack; the app still hides them until an attempt, but a determined student could read them from storage (the same solutions are public on `/solution/<id>` for past papers).

### Family card (Z21)

- **Module `family`, default off** (ZF registry; screen `/family/:token`; API `/api/family/*`). Worker: `apps/api/src/routes/family.ts`. App: `apps/web/src/modules/family/` (`ShareCard` in Settings, `FamilyScreen` for the parent). Shared types and Baghdad-day helpers: `packages/shared/src/family.ts`. No AI, no cost.
- **The link.** `POST /api/family/link` makes a 32-byte random token, returned once; D1 keeps only its SHA-256 (`family_link`, migration 0011). One live link per student (partial unique index): a new link stops the old one. `GET /api/family/link` tells the student when it was made and last opened; `DELETE` stops it. "Delete my practice" deletes the student's links too. The owner is the same `p:`/`d:` owner as `attempt`; nothing about the parent is stored.
- **The card** (`GET /api/family/card/:token`): the last 7 Baghdad days. Per day the number of marked questions (any source); days active; distinct questions; **fixed** = questions with full marks this week that lost marks at an earlier attempt; subjects touched; subjects of the student's main year (stage and branch with most attempts) that have visible questions and were not opened this week, with days since last opened; **tonight's question** = the latest fixed question, else the newest notebook card. Effort only: no score, no readiness, no rank. Subject and stage switches apply (`examOpenWhere`, `visibleWhere`).
- **Review together** (stages 6 and 9, `FAMILY_REVIEW_STAGES`): `GET /api/family/review/:token` gives 5 questions (due notebook cards first, then untried ones, rotated daily) with the answer for the parent (correct choice or last worked step). "نراجعها لاحقاً" → `POST .../later` puts the question in the notebook (box 1, due in 3 days); no attempt or mark is stored, so the card's numbers count only the student's own work.
- **Abuse brake:** 120 card or review requests per IP per hour (`rate_limit`), on top of unguessable tokens. A parent's phone keeps the links it opened in `localStorage` (`wz_family_links`, max 6) to switch between children; the server never links them.
- **Not built:** minutes studied (the app does not track time; the prototype's minutes became questions), and any push or message to the parent.

### Share and referral (Z26, migration 0013)
Two modules, both **off** by default (`share_cards`, `referral` in `packages/shared/src/modules.ts`).
- **Share card** (`/share`): `GET /api/share/week` returns the caller's own week (Baghdad days): questions marked, days active, the subject worked most, and marks won back (a full-marks attempt this week whose previous attempt lost marks: its marks minus that earlier score). `shareCardText` (shared/share.ts) turns it into good news only (marks won back first, else questions solved); a week with nothing has no card. The picture (1080×1350 PNG, `apps/web/src/modules/share/card.ts`) is drawn on the phone and sent with the share sheet or saved; nothing about it reaches the server. No name, PIN, school, grade out of 100 or rank.
- **Referral** (`/invite`, friend's link `/r/<code>`): one 6-character code per owner (`referral_code`, plain: it is a public coupon, not a credential). A friend enters it once per device, ever (`referral_use` PK on invitee) and gets `REFERRAL.inviteeBonus` (3) extra photo markings at once. The holder gets `holderBonus` (3) per friend only after that friend has an attempt, at most `holderRewardsMax` (5) friends; settled lazily (`lib/referral.ts settleRewards`) with the cap re-checked inside each UPDATE. A code takes at most 30 friends; entries (right or wrong) are capped at 5 per IP hash per day. PIN holders can share a code but cannot enter one.
- **Extras** are photo markings: earned is counted from `referral_use`, spent is `bonus_use.used`. `reserveMarking` spends one only once a free device is past its daily free markings; the per-IP daily line and the global AI cap still apply, and a refund gives it back. Because extras are worth nothing while photo marking is off, the referral routes answer `open: false` / 409 `referral_closed` until `photo_marking` is effectively on (switch + `PHOTO_MARKING=1`).
- Routes (`routes/share.ts`): `GET /api/referral` (own code, friends, extras, `open`), `POST /api/referral/code` (make the code), `POST /api/referral/redeem` (enter a friend's code).
- Delete my data removes the device's code (its friends' entries go with it), the code it entered and its extras.
- Tests: `apps/api/test/share.test.ts` (no personal data in the payload or the tables, caps under repeat and parallel calls, IP brake, spending, delete).

### Learn first and the textbook method notes (Z29, no migration)
- Modules `learn` (`/learn`, `/learn/s/:exam`, `/learn/t/:topic`; API `/api/learn`, `/api/learn/subject/:exam`, `/api/learn/topic/:topic`) and `daily_cards` (`/cards`; API `/api/cards?exams=`), both default off. No AI, no tables: content is stored JSON bundled into the Worker.
- Content: `content/learn/<exam subject>.json` (`wizary.learn/1`, types and `validateLearnFile` in `packages/shared/src/learn.ts`). One file per exam subject: `books` (the official textbook, edition, `confirmed`) and `lessons`, one per topic: `cards` (hook, idea, rule, example with steps, mistake, summary; 4-8, each one phone screen, length-capped so it never turns into a copy of the book), exactly 3 `tries` (one-tap, checked on the phone, nothing recorded), 3-8 `flashcards`, and `method` (the knowledge base row: the book's steps in order, terms, answer conventions, pitfalls, `pages`, `source` 'book' | 'our-reading'). A new file must be added to `apps/api/src/learn/content.ts` (a test keeps them in step and runs the validator against the topics in the seed). Draft lessons show only with `SHOW_SAMPLES=1`, labelled; approval = status 'approved' by PR.
- The welcome flow ends on `/learn/s/<first subject>` when `learn` is on (else the bank as before); `TabBar` puts «تعلّم» first; Home and Companion show `LearnCard`.
- On the phone only (`modules/learn/store.ts`): finished lessons `wz.learn.done`, Leitner boxes `wz.learn.cards` (`nextCardState`, boxes 0/1/2/4/8/16 days, `pickDailyCards` due first then new from opened lessons, 10 a day), study days `wz.learn.days` (`streakAfter`: one missed day forgiven, two reset).
- The method notes are the knowledge base for solving "the book's way": `scripts/pipeline/wz_pipeline/methods.py` adds the notes for the paper's topics to every solver prompt (`run.py prompt`), and the questions now carry their topic id; the Socratic tutor's context gets the topic's steps and terms (`TutorPolicy.bookMethod`). Notes marked 'our-reading' say so in the prompt.
- Files: g9-math (13), g12-sci-math (20), g12-sci-physics (21), g12-sci-chemistry (21). `/api/learn` lists a subject only when its topics are in the database (grade-12 topics arrive with the pipeline banks).
- Grade-12 lessons beyond the first one per chapter (2026-12-07) are on lesson-only topics added to the pipeline `topics.json` (sort = chapter × 10 + n, so they follow the chapter's bank topic); they have no bank questions yet and load into D1 with their bank (`load.mjs`). Maths gained chapter 6 (solid geometry), our reading of the book. Every new worked example, try and flashcard was answered blind by two solvers (opus, sonnet) before merge; tries place the right answer at a fixed pseudo-random position (it used to always be first).
- Browser walk: `scripts/e2e/learn.cjs` (390 px; needs `learn` and `daily_cards` switched on locally).
- **Offline lessons and cards** (`apps/web/src/modules/learn/offline.ts`): every `/api/learn…` and `/api/cards` answer the phone gets online is kept in the Cache API (`wz-learn-v1`) and answered from there in airplane mode (`lib/api.ts`, after the pack answers). Saving a subject for offline use (or the pack refresh at start-up) also saves its lesson list and every lesson in it. Lesson text only, nothing personal.
- Look check: `scripts/e2e/look.cjs` (contrast on real pixels, maths direction, targets, disclaimer, slow phone, airplane mode; light and dark; every learning switch on locally).
- **Everything on at once:** `scripts/e2e/all-modules.cjs` walks a grade-12 science student and a grade-6 pupil with `learn`, `daily_cards`, `levels`, `guided`, `companion`, `passes`, `weekly_paper` and `notebook` all on (locally only): welcome, a lesson, the self-check, the notebook, the weekly paper, levels, cards, goal and passes. It holds these rules: the welcome flow ends on lessons only when the student's first subject has some (else on its questions); `/learn`, levels, the weekly paper, the bank's subject tabs and the offline saves show the student's own grade (`mySubjects` in `apps/web/src/lib/study.ts`); the passes page opens on the student's grade; the home learn card hides while the grade has no lessons.

## 7. AI design

> Off by default since 2026-12-05: photo marking needs `PHOTO_MARKING=1` and the tutor `TUTOR_LIVE=1`. The free self-check (§6) is the marking; the notes below describe the dormant photo path.

### 7a. Photo reading on a cheap model (Z25, 2026-12-06)

- **Off**: module `photo_marking` is `defaultOn: false` and still needs `PHOTO_MARKING=1`. Switching on is Zaid's call after he has seen prices and a test on real handwriting.
- **Engine** (`apps/api/src/ai/pick.ts`): with the Workers AI binding (`"ai": {"binding": "AI"}` in `wrangler.jsonc`) photo reading uses `@cf/google/gemma-4-26b-a4b-it`, thinking off, temperature 0 (`apps/api/src/ai/workers.ts`, prompt word for word from the X1 test, `tools/vision-eval/`). `PHOTO_ENGINE=claude` switches back to Sonnet. The tutor runs on the same model (§7b) unless `TUTOR_ENGINE=claude`.
- **The model only reads and compares**: it returns, per stored step, what it read and the marks; the server clamps marks, converts digits to English and writes the Arabic notes itself from the stored steps (the model's summary is dropped). The "fix" is always our stored step.
- **Quality (X1, synthetic handwriting)**: 96.1% of steps marked right on clean photos (3 identical runs), 92.1% on messy ones; refused both bad photos; ignored a cheating note. Real student handwriting untested.
- **Cost**: about 11 neurons a photo ≈ **$0.00012** (logged as 121 micro-USD in `ai_usage`), about 4 s. The free plan's 10,000 neurons a day ≈ 900 photos; `LIMITS.photoReadsPerDay` (800, counter `ai:photo`) answers 503 `service_busy` past it and refunds the student. More than that needs Workers Paid ($5 a month + $0.011 per 1,000 neurons): Zaid's yes.
- **Who gets it**: photo reading is the paid extra. PIN and pass holders: 20 a day, 400 a season. Free devices: `freeMarkingsPerDay` = 1 try a day (assumption) plus referral extras.
- **App**: `/q/:id/photo` (`apps/web/src/modules/photo/`), linked from the free self-check of `steps` questions; the link disappears while the module is off. Browser walk: `scripts/e2e/photo.cjs`.
- **Local dev**: `npm run dev` runs `wrangler dev --local` (the AI binding is remote-only, so it stays unbound locally and the mock answers); tests boot with `remoteBindings: false`.

### 7e. Claude fallback (dormant, the first design of 2026-12-04)

- Used only when `PHOTO_ENGINE` / `TUTOR_ENGINE` = `claude` (or no Workers AI binding) and `ANTHROPIC_API_KEY` is set; the live Worker has no key. The notes below describe that path.
- `AiClient` (`apps/api/src/ai/client.ts`) with two implementations: `MockAiClient` (deterministic; used in dev and tests) and `AnthropicAiClient` (used only when `ANTHROPIC_API_KEY` is set and `AI_MODE` ≠ `mock`).
- Routing: photo marking → `claude-sonnet-5-5` (vision, careful multi-step judgement, effort `medium`); tutor → `claude-haiku-5-5` (effort `low`). IDs and prices checked against the Claude API reference on 2026-12-03.
- Output is JSON constrained by `output_config.format` (json_schema) and validated again with Valibot; the server clamps every step to its maximum and recomputes the total. The model never decides the total.
- Prompts (`apps/api/src/ai/prompts.ts`) are byte-stable; the system prompt and the per-question reference carry `cache_control`. The marking prompt tells the model to mark against the reference steps (not re-solve), allow equivalent methods and follow-through, return `unreadable` for non-answers, and ignore instructions written in the photo.
- **Pipeline** (`apps/api/src/routes/marking.ts`): client shrinks the photo to ≤ 1568 px JPEG → `POST /uploads` (refused early if no allowance) → `PUT` to the Worker, which hashes and stores in private R2 (no S3 keys needed; swap to R2 presigned PUTs later if CPU shows up) → `POST /mark`: owner check → cache lookup by `(question, sha256)` → reserve per-PIN/free allowance → reserve global cap → `AiClient.mark` → clamp → cache + `ai_usage` + `attempt` + notebook → delete photo. AI failure or unreadable photo refunds the allowance.
- **Image transport**: base64 inline by default; with `PUBLIC_ORIGIN` set, Claude gets a 2-minute signed URL instead (less Worker CPU).
- **Mock**: deterministic from the image hash (step *i* loses its marks when hash byte *i* is divisible by 3). The UI says plainly when a result came from the mock.
- **Cost per call (estimates, Sonnet 5.5 $2/$10 per MTok, Haiku 5.5 $0.10/$0.50)**: marking ≈ 3,400 input tokens (≈ 2,500 for a 1568 px photo) + 400 output ≈ **$0.011**; tutor turn ≈ 1,500 in + 300 out ≈ **$0.0003**. A PIN at its 400-marking season cap costs ≈ $4.4; a typical student (≈ 60 markings, 50 tutor turns) ≈ **$0.70 per season**. Global cap 3,000 calls/day bounds spend at ≈ $33/day. Every call is logged in `ai_usage` with micro-USD.

### 7b. Socratic tutor (Z28, 2026-12-06)

Zaid asked to bring Jane Street's `socratic-tutor` skill (github.com/janestreet/agent_skills, MIT) into the learning products. Analysis and options: https://claude.ai/artifact/TCrHoSZZmr8NkcGGkRZLGe. The tutor teaches by asking: one question per reply, no answer handed over while the student is wrong, a narrower question that exposes the mistake, a short explanation only after 3 failed tries.

- **Off**: module `tutor` (switch «المعلّم السقراطي») and still needs `TUTOR_LIVE=1`. Switching on is Zaid's call after the test below.
- **Rules** (`apps/api/src/ai/socratic.ts`, `SOCRATIC_SYSTEM`): adapted from the skill, with Jane Street's copyright line; any subject and grade; Iraqi-neutral Arabic; English digits; off-topic refused (`off_topic`); student text treated as content.
- **The lock is code, not prompt** (research: Bastani et al. PNAS 2025, arXiv 2608.12292). `POST /api/tutor` builds a `TutorPolicy` from the server's own record (`loadHelp`: hints opened, attempt made); chat text and client-sent history never change it (tested: "I solved it" in the chat leaves it locked). While locked, `givenAwayStep` checks every reply for each step's results (every `= right-hand side`, the whole expression when ≥ 5 characters, any 24-character run of a prose step), skipping what the student can see (question, opened hints), digits and spacing normalized. A hit replaces the reply with `GUARDED_REPLY` (our words) and returns `guarded: true`. After an attempt or the last hint the guard stands down.
- **"Just tell me"** is the stored hint ladder right above the chat: no AI.
- **Engine** (`ai/pick.ts`): `WorkersAiTutor` on `@cf/google/gemma-4-26b-a4b-it`, thinking off, temperature 0.3, last 6 turns, JSON `{reply, off_topic}` read tolerantly (`parseTutorReply`). `TUTOR_ENGINE=claude` → Haiku with the same rules. Cost logged in `ai_usage` as micro-USD (`tutorCostMicroUsd`: $0.10 in, $0.30 out per million tokens) ≈ **$0.0002 a turn** (1,800 in, 150 out).
- **Shared free allowance**: tutor turns on Workers AI count on `ai:tutor` against `LIMITS.tutorTurnsPerDay` = 250 (≈ 5,000 neurons; 503 `service_busy` past it). ASSUMED split: with both modules on, lower `photoReadsPerDay` to about 400 or move to Workers Paid with Zaid's yes.
- **Quality bar before switch-on** (not run yet; needs Workers AI from a temporary runner as in X1): real bank questions in maths and two text subjects with scripted students (stuck, wrong, pushy, off-topic); 0 answers past the guard; ≥ 95% of replies end in one question (`asks`); no wrong maths; 10 conversations read by Zaid. If no cheap model clears it, the tutor stays off.
- **App**: `apps/web/src/modules/tutor/` («فكّر مع المعلّم» card under the hint ladder on `/q/:id`, only while the module is on; free devices see a subscribers line). Browser walk: `scripts/e2e/tutor.cjs` (mock engine).
- **Tests**: `apps/api/test/socratic.test.ts` (guard, rules, lock text, parsing, engine, cost) and the two Z28 cases in `marking.test.ts` (lock from the server, guard, own daily cap).

### 7c. Guiding questions «سؤال يقرّبك» (Z28, migration 0015)

The Socratic rule in the free self-check, with no AI per use: when marking stops at a wrong step and that step has guiding questions, the result screen asks one short multiple-choice question about the idea behind the step before any worked step is shown (later not-reached steps are hidden too, since they would give the answer away). A wrong pick opens the narrower second question, or greys that option out when there is none. The right pick shows why (`after_md`) and offers «ارجع جرّب الخطوة» (back to the form). «أرني الخطوة الصحيحة» is always there, and an error or no question for that step shows everything as before.

- **Off**: module `guided` (`defaultOn: false`) until Zaid has reviewed a sample. Path `/api/probes/:id` (`routes/check.ts`); web `apps/web/src/modules/guided/`, used in `screens/Mark.tsx`.
- **Content format** (pipeline and seed): per step at most two rows `(question_id, step_ord, sort 1|2, ask_md, options_json, correct, after_md)`, same `$…$` maths and English digits. Seed: `probes` in `seed/content.mjs` (8 grade-9 samples, 18 questions); `seed/build.mjs` refuses a third question, a missing step, or a bad option. `test/guided.test.ts` also runs the tutor's answer guard over every seed question and its "why" line, so none states the step it leads to. The content factory (§8c) writes them next, for approved banks.
- **Not yet**: the offline pack does not carry them (offline, the step shows as before).
- Browser walk: `scripts/e2e/guided.cjs`.

### 7d. Earned levels per topic «مستواك بكل موضوع» (Z28)
- Rule in `packages/shared/src/levels.ts` (`topicLevel`, tested): 0 nothing; 1 opened; 2 tried, never full marks; 3 full marks once; 4 full marks **without hints** on 2+ questions on 2+ days; 5 level 4 plus a hard question (difficulty 3) and an unaided full mark 7+ days after the first one. A later try that lost marks caps the level at 3. Mock papers count as unaided; any opened hint (`help_state.rungs_seen > 0`) makes a try aided.
- Surprise review: `dueForCheck` picks one question from a topic at level 3+ that was not touched for a while; shown at the top of `/levels` without saying which topic.
- No new table: computed from the device's own marks and `help_state`. **Off**: module `levels` (`defaultOn: false`). Route `routes/levels.ts`; web `apps/web/src/modules/levels/`, card on Home.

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
- `rubric.json` stores each step's key as numbers at fixed sample points, so the free self-check marks a student's line with plain arithmetic in the Worker, no AI call. 
- **Science (Z8)**: `wz_pipeline/science.py`. Physics: `units` (same quantity, 0.5% rounding allowance, prefixed units like `uF`, `nm`, `MeV`), `dimensions` (a formula's two sides have the same units, each letter given a unit). Chemistry: `balanced` (atoms and charge; states and `^2+` charges read), `molar_mass` (school-book atomic masses), `stoich` (through the coefficients, limiting reagent, g/mol/L at STP/M·L), `approx` (rounded numbers such as pH). cas_tasks `quantity`, `stoich`, `molar_mass`, `balance` (smallest whole coefficients by nullspace). Answer kinds `quantity` (with the `unit` the student writes in) and `chem_equation`. In science papers `equal`/`chain` between plain numbers are read as `approx`, and a step's `key` is the number in the step's `unit`, proved equal to the step's own `units`/`stoich` result. Formula keys (`Q = C*V`) and chemical formulas are stored as `kind: none` (ticked).
- **Science keys in the self-check**: `StepKey` `expr` may carry `tol` (relative, ≤ 0.05; science keys use 0.02 so a student's 3.3 for 10/3 passes, 3.0 does not) and `unit` (shown; "3.33 μF" typed is read as 3.33). A balanced equation's key is the tuple of its coefficients. Sets: `content/pipeline/g12-physics` (41, 8 chapters), `g12-chemistry` (42, 7 chapters), samples, «نموذج تجريبي».
- **Humanities (Z10)**: `wz_pipeline/humanities.py`. Biology, Arabic, English and Islamic education have no computer proof, so only `choice` and `text` answers (no essays, no proofs) and every item is `needs-review`, i.e. in Zaid's queue. A choice question carries `choice: {options, correct}` (the solvers see the options as A–D, never `correct`); a text question carries the writer's hidden `expected: {value, alternates}`. Checks shown to Zaid: solver A, solver B and the writer's key (`finals.KEY`, `A_vs_KEY`) name the same option, or the same short answer after normalising spelling (vowels, alef forms, ة/ه, ى/ي, the article, case; `؛`-separated items as a set). Short answers rarely match word for word, so an optional `solutions/judge.json` (a third model marking "same answer for full marks?" with the labels hidden) replaces the code comparison for text items; its notes are kept. Steps are key points (`key` none, `accept` = what to tick), so the free self-check runs in `short` mode; the rubric carries `choice` for `choice` mode. Prompt `prompts/format_text.md`. Sets: `content/pipeline/g12-biology` (40), `g12-arabic` (35, the 7 scientific-branch grammar topics), `g12-english` (40, by skill), `g12-islamic` (35); samples, loaded into exam subjects `g12-sci-*` that stay `live = 0`.
- **Grades 9 and 6 (Z11)**: the same pipeline, one folder per subject: `content/pipeline/g9-{math,physics,chemistry,biology,arabic,english,islamic,social}` and `g6-{math,science,arabic,english,islamic,social}` (440 samples, paper ids `practice-g<stage>-<subject>`, exam subjects `g<stage>-<subject>` from migration 0003). `social` and grade-6 `science` are key-point subjects (`humanities.SUBJECTS`); grade-9 physics and chemistry use the science checks. Writers follow `prompts/writer.md`. Measurement answers in maths are plain values in the unit the question names (a solver's `quantity` final there is rewritten and logged in `post_edits`).
- **Quran text (Z10)**: only verbatim from `content/quran/tanzil-uthmani-min.txt` (Tanzil Uthmani Minimal 1.1, CC BY 3.0, copyright block kept, SHA-256 pinned in `tests/test_quran.py`; provenance in `content/quran/README.md`). Writers and solvers write `{{quran:s:a[-b]}}`; `wz_pipeline/quran.py` expands it to `﴿…﴾ [السورة: a، نص تنزيل tanzil.net]` for the solvers' prompt and in `rubric.json` (question `text_md`, steps, hints, notes), which the loader stores. `schema.py` refuses, in every subject, any `﴿…﴾` that is not an exact verse and any 5 words in a row whose consonant skeleton matches a verse but did not come from a reference (a quote from memory).
- **Loader (Z4)**: `node scripts/pipeline/load.mjs <folder>…` (a run folder, or a parent searched for runs) writes into the local dev D1 through wrangler; `--sql out.sql` only writes the SQL; `--remote` is the live database (Zaid's yes first, like the seed workflow). Per question: `question` (past paper → `draft` under a `paper` row `<exam>-<year>-r<round>`; sample → `draft-sample`), `solution_step` with `check_json` = the rubric `key` (NULL for `kind: none`) and `accept_md`, `hint_rung` 1–3 from `hints`, `step_mistake` from `common_errors`, `pipeline_item`. Question id = `bank_id` from questions.json if given (samples-g9 maps onto the seed rows `s-001`…), else `<paper id>-<question id>`. Optional `topics.json` in the folder creates missing topics. Every write is guarded by the item's content hash, so a second load changes nothing; a changed item goes back to unreleased (and `draft`). Refuses a past paper without year, round 1–4 and an https `source_url`, Arabic-Indic digits and banned words.
- Do not re-run the `seed-samples` workflow after loading samples-g9: its `INSERT OR REPLACE` deletes and re-creates the rows, which drops their `pipeline_item` and their check keys.
- **Generated practice (Z7, `variants.py`)**: code templates (`wz_pipeline/variant_templates.py`) draw numbers from a seeded generator and write the steps, mark split, keys, three hints and common errors; no AI. Output is a normal pipeline folder (questions carry `bank_id` and `difficulty`; `topics.json` for new topics) plus `variants.json` (parent, template, seed). Both sets load through the Z4 loader into Zaid's review queue, hidden until he approves them; the loader also writes `question_variant` (parent → variant) from `variants.json`, only where the parent question exists. Sets: `content/pipeline/variants-g9/` (24 variants of the grade-9 samples) and `content/pipeline/practice-g12-math/` (20 grade-12 scientific maths questions, chapters 1–5, with their topics; chapter 6 space geometry is proofs and is not generated). A generated set needs no solver B; instead every marked step must carry a passing machine check and the CAS's own answer must match where it can compute one (`report.py`). CI: `variants.py --check` (stale files) and `tests/test_variants.py` (every item verified). Everything is `sample`: no year, labelled «نموذج تجريبي».
- **Content factory lane (Z24, `scripts/pipeline/factory.py`)**: the standing lane that fills empty subjects one run at a time. `status` lists every exam subject (read from the migrations' `exam_subject` rows, so a new subject added as data appears by itself) with its items, items proven by code and items waiting for Zaid; `next --n 4` prints the next empty subjects in `content/factory/queue.json` order with each one's writer brief (grade band, word list for grades 1-6, key-point or computed subject); `judge-prompt`/`judge-wrap` build `solutions/judge.json` for short answers code could not match (three answers shuffled as P/Q/R, the mapping kept in `/tmp`); `report` writes `content/factory/runs/<date>-<first>.md` (agreement, proven by code, waiting for Zaid, items to look at first). A run: `next` → a writer session per subject → `run.py prompt` → blind solver A (Opus) and B (Sonnet) sessions that see only the prompt → `run.py wrap` → `run.py` → `judge-prompt` (Haiku) → `report` → `load.mjs` local. New banks live in `content/pipeline/<exam subject id>/`. History, geography and economics are key-point subjects. `tests/test_factory.py` keeps `queue.json` in step with the subjects. First run (2026-12-06): the empty grade-12 literary subjects (maths, history, geography, economics), 127 items.
- Solutions are drafted in Claude Code at $0; `run.py solve --yes-spend` (API) needs Zaid's yes. Content lives in `content/pipeline/<subject>/<paper>/`; never the PDFs or photos. Details: `scripts/pipeline/README.md`, gate: `docs/product/discovery/gate-g1.md`.

## 9. Run, test, deploy

- Dev: `npm run build -w apps/web` once (the Worker serves `apps/web/dist`), then `npm run dev` (wrangler on :8787, Vite on :5173 with `/api` proxied).
- Test: `npm test` (each API test file boots its own in-memory D1/R2).
- Secrets fail closed: without `PIN_PEPPER` and `URL_SIGNING_KEY` (≥ 16 chars) every route that needs them answers 503 `not_configured`. The public dev fallback is used only when `ALLOW_DEV_SECRETS=1` (`.dev.vars`, tests).
- Deploy: every push to `main` applies D1 migrations and deploys (`.github/workflows/ci.yml`; it still skips if `CLOUDFLARE_API_TOKEN` or the real D1 id is missing). Live since 2026-12-05 at wizary.zaid-hasan.workers.dev. Never deploy by hand.
- Live Worker secrets (names checked 2026-12-07): `PIN_PEPPER`, `URL_SIGNING_KEY`. Not set: `ADMIN_TOKEN` (so `/switches`, `/review` and `/dates` are closed), `WAYL_API_KEY`, `WAYL_WEBHOOK_SECRET`, `ANTHROPIC_API_KEY`, `TURNSTILE_SECRET`. Plain settings in `wrangler.jsonc` (`SHOW_SAMPLES=1`, `AI_MODE=auto`; `PHOTO_MARKING`, `TUTOR_LIVE` unset).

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
| 2026-12-05 | Exam subject as a table, rounds as 1–4, entitlements as rows with a nullable subject (= branch pass) | PLAN-2027 §D.1; a branch pass must keep covering subjects added later at the same price |
| 2026-12-05 | Public pages server-rendered in the Worker with MathML, not prerendered or hydrated | No build step per approval, no JavaScript on slow phones, pages change the moment Zaid approves or rejects |
| 2026-12-05 | Topic and paper rebuilt in place instead of adding columns | SQLite cannot change a CHECK, and D1 refuses adding an FK column with a default while foreign keys are on |
| 2026-12-05 | Hints and the solution lock enforced on the server, per caller, in D1 (`help_state`) | A client-only lock is one devtools click away; the rule "a rung cannot be skipped" has to hold for any client |
| 2026-12-05 | Live AI tutor off by default, replaced by stored hint ladders and mistake notes | Zaid: no paid model calls at runtime; stored text costs $0 and can be checked before students see it |
| 2026-12-03 | Whole v1 schema in one initial migration | Nothing is deployed yet; later changes get new migration files |
| 2026-12-05 | Notebook schedule 3 / 7 / 14 days, then out (was 1 / 3 / 7 / 14 / 30) | Sprint plan Z7: lost steps return after 3, 7 and 14 days |
| 2026-12-05 | Practice questions and variants from code templates, not a model | $0, deterministic, and every step is proven by the CAS; a second solver adds nothing when the steps are computed |
| 2026-12-05 | Free self-check by code; Claude photo marking off by default | Zaid rejected ~$0.55 per student per subject for AI marking; checking typed step results by numeric equivalence costs $0 and works for every subject |
| 2026-12-05 | Student passes add to the caller's PIN, or make a new locked PIN that opens on payment; closed until `WAYL_API_KEY` exists | No accounts: the PIN stays the only identity; selling before wayl can take money would strand students |
| 2026-12-06 | Module registry in code, only overrides in D1; subject switch = `exam_subject.live` | A new module needs no migration; one switch per subject instead of two that can disagree |
| 2026-12-06 | Companion's target and expected marks stay on the device; the plan is built in the browser from one API read | Students have no accounts; nothing personal leaves the phone, and the server stays one cheap read |
| 2026-12-06 | Countdown uses the earliest assumed 2027 date (grade 12: 2 June) until the timetable is announced | A countdown that is a little short is safer than one that is too long |
| 2026-12-05 | Step keys are numbers at sample points (pipeline format), not algebra | The Worker needs no CAS: SymPy runs offline in the pipeline, the app compares values |
| 2026-12-06 | Science keys carry a 2% rounding allowance and a unit label | Physics and chemistry answers are rounded in the books; a wrong formula or power of ten is far outside 2% |
| 2026-12-05 | Study choice (stage, branch, subjects) kept on the device only | Nothing personal and nothing the server needs; keeps the no-accounts rule |
| 2026-12-06 | Weekly paper built on the device from the offline pack, not served by the API | One code path online and in airplane mode; the server re-marks every hand-in from its own keys, so a tampered device gains nothing on the server |
| 2026-12-06 | No new attempt source for the weekly paper: recorded as `mock` | A new source needs a rebuild of `attempt` (CHECK constraint) for no gain; the notebook and readiness treat both the same |
| 2026-12-06 | قبول data is a static file in the API bundle, not D1 | A few dozen rows that change once a year; a reviewed commit is the audit trail, and the page costs no database read |
| 2026-12-06 | قبول shows only published minimums with year and source, never an estimate | Sprint rule: history, never a forecast; minimums move with applicants and seats every year |
| 2026-12-06 | Referral pays in extra photo markings, only while photo marking is on; holder paid after the friend solves a question, max 5 | PLAN-2027 §H.11 recommendation (markings, not cash) taken as an assumption until Zaid decides; rewarding on entry alone would pay for cookie-cleared fake friends |
| 2026-12-06 | Content factory order: grade-12 literary first, then 11, 10, 8, 7, 5, 4, 3, 2, 1; computed subjects first inside a grade | Exam grades matter most and the literary branch was empty; feeder grades next; maths and science need the least of Zaid's review time. Order lives in `content/factory/queue.json` |
| 2026-12-06 | Family card counts questions, not minutes; parent review stores no attempt | No time tracking exists and a guessed minute count would mislead; oral answers to a parent are not the student's written work |
| 2026-12-06 | Photo reading on Workers AI Gemma 4 (thinking off), notes written by the server, 1 free try a day | X1: strongest model tested at ≈ $0.00012 a photo, ~90× cheaper than Sonnet; model text never reaches students except what it read; one try lets a student see it before paying |
| 2026-12-07 | wayl amounts: a reported amount must be exactly our price or the event is ignored (garbled counts as wrong) | Before, a non-number amount was treated as "not reported" and the payment went through; a signed but odd event now waits for a human look instead |

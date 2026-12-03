# Tech stack for Mujamaat, Wizary and Atfal

> Decided 2026-12-03. Scope: three new products for one solo developer in Baghdad. Hard rules: Cloudflare free tier only (no Vercel, no Supabase, nothing paid), Arabic-first RTL, English digits only, cheap Android phones on patchy data, wayl.io links + webhooks for IQD, WhatsApp for messaging, Anthropic API for Wizary only.

Confidence tags: **CONFIRMED** means I read Cloudflare's own docs (through the Cloudflare docs search tool; `developers.cloudflare.com` itself was blocked by this session's network proxy), the npm or crates.io registry, the founder's own code, or ran it myself. **REPORTED** means a secondary source (search snippet, third-party page). **UNVERIFIED** means it was not checked this pass. Measured results come from `stack-lab` experiments run on 2026-12-03 (see §10).

---

## 0. The answer in one screen

**Reuse the house stack from `canvas` (`docs/stack.md`) for all three products, with five changes.** Canvas already runs, Cloudflare-only, at $0: a Vite + React SPA served as Workers Static Assets, one Worker API on the same origin, D1 scoped by `workspace_id`, Google OIDC (WebCrypto) + passkeys (`@simplewebauthn`) + HttpOnly session cookies, invite links, hashed bearer tokens, a Durable Object for realtime, rate limits in D1, and GitHub Actions running `wrangler deploy`. Nothing found in this research is a concrete reason to leave it. The five changes:

1. **Hono 4.13.19 instead of the hand-written fetch router**, for new code only. It adds 71 KiB in total with Valibot (measured), gives route-level validation, secure-headers and CSRF middleware, and a typed client (`hc`) that a Capacitor app reuses unchanged. A plain router stays acceptable. This is a convenience, not a rule.
2. **Valibot 1.5.0 (or `zod/mini`) instead of full Zod.** Full Zod 4.6.7 on its own made a **768 KiB** Worker bundle; `zod/mini` made 28 KiB and Hono + Valibot made 71 KiB (measured). Size no longer blocks a deploy (§1), but it still costs startup time on every cold isolate.
3. **No ORM.** Use raw SQL with `wrangler d1 migrations`, as Canvas does. Drizzle added about 240 KiB and hides the SQL you need to see for a money ledger.
4. **One Cloudflare account per product.** Free limits are **per account** (100k Worker requests/day, 5M D1 rows read/day, 10 D1 databases). Three products on one account share one allowance, and a Wizary exam-week spike would take Mujamaat down. UNVERIFIED: I did not check Cloudflare's terms on multiple free accounts. Read them before you set this up.
5. **Per-product access layers on top of the house auth.** Mujamaat staff use Google, passkeys and invite links (unchanged), plus invite links sent by `wa.me`. Wizary and Atfal use access codes with device binding, which is a new shared module (§4).

**Rust: no, in all three products.** Details and evidence in §2.

---

## 1. Cloudflare free tier, checked 2026-12-03 (CONFIRMED unless tagged)

| Product | Free allowance | Notes |
|---|---|---|
| Workers | **100,000 requests/day** per account, **10 ms CPU** per request, 128 MB memory, 50 subrequests per request, 5 Cron Triggers per account, 100 Workers | Limits reset 00:00 UTC (03:00 Baghdad, GMT+3). |
| Worker size | **64 MiB uncompressed on all plans**. The old 3 MB compressed limit on Free was **removed on 2026-09-04** (changelog "Deploy larger Workers") | The 3 MB worry in the brief no longer applies. |
| Static assets | **Free and unlimited requests**; 20,000 files per version; 25 MiB per file | Turning on *Workers Caching* makes static-asset requests billable, so leave it off. |
| D1 | **5M rows read/day, 100k rows written/day, 5 GB total, 10 databases, 500 MB per database**; Time Travel **7 days** (Paid: 30 days); 50 MB maximum result from 2026-11-04 | Enforced: queries fail when over the limit (changelog 2026-09-01). Each index adds a written row. `batch()` is one transaction. |
| D1 read replicas | No extra charge; needs the Sessions API | No D1 region in the Middle East (`me` is not a valid hint). Use `--location eeur`. |
| Durable Objects (SQLite) | **100k requests/day, 13,000 GB-s/day, 5 GB storage**; free accounts get SQLite-backed classes only | 13,000 GB-s ≈ 28 object-hours a day at 128 MB. Hibernating WebSockets cost nothing while idle. |
| KV | 100k reads/day, **1,000 writes/day**, 1 GB | 1,000 writes is far too few for sessions or rate limits. Keep those in D1 (Canvas already does). |
| R2 | **10 GB-month, 1M Class A + 10M Class B operations per month, zero egress** | Free tier covers Standard storage only. |
| Queues | 10,000 operations/day, 24 h retention (free since 2026-02-04) | About 3 operations per message, so roughly 3,300 messages/day. |
| Rate Limiting binding | GA (2025-09-19). Counts are per Cloudflare location and approximate | **UNVERIFIED whether the Free plan includes it.** The docs page names no plan or price. Use the D1 window counter from Canvas as the primary limiter. |
| Turnstile | Free; 20 widgets per account; 10 hostnames per widget | |
| Email Routing (inbound) | Free, unlimited | |
| **Email Sending (outbound)** | **Not on Workers Free** (Paid includes 3,000/month). Free sends only to *verified* destination addresses | So there are no transactional emails at $0. MailChannels is not an option either (REPORTED ended). Resend's free tier is 3k/month, 100/day (from Canvas's price check). |
| Workers Logs | 200k events/day, 3-day retention | Moves to "Cloudflare Observability pricing" from 2026-12-01 (UNVERIFIED what that means for Free). |
| Workflows | Shares the 100k/day request budget; 3,000 steps/day | Useful for D1 → R2 backups. |

### Which limit each product hits first

| Product | First limit to bite | Rough math | Fix built in from day one |
|---|---|---|---|
| **Mujamaat** | **D1 rows read (5M/day)** | 30 compounds × 8 staff × 30 map loads × 2,000 units = 14.4M rows/day | Load one building at a time (about 200 rows). Keep an `inventory_version` counter per compound so the API can answer `304` without touching `units`. Precompute overdue lists into a summary table with a nightly Cron. Index every `(tenant_id, …)` query, and check `meta.rows_read` in tests. |
| **Wizary** | **Worker requests (100k/day)** in exam weeks, then **10 ms CPU** if images pass through the Worker | 5,000 active students × 20 calls = 100k | The client shrinks the photo to ≤1568 px JPEG and **PUTs it straight to R2 with a presigned URL**. The Worker hands Claude a short-lived R2 GET URL, so it never base64-encodes the image. Cache answers by image hash. Real money goes to Anthropic, not Cloudflare. |
| **Atfal** | **Worker requests**, but only if audio runs through the Worker | 1,000 families × 100 clip fetches = 100k | Serve audio and images as **static assets (free, unlimited)** in per-week packs under unguessable hashed paths. The Worker gates only the manifest and entitlement, about one request per session. The service worker caches each pack once. |

**Upgrade trigger:** Workers Paid is $5/month and lifts all of the above. Mujamaat is B2B with setup fees of 1M IQD or more, so the first paying compound covers it. That would break the "nothing paid" rule, so it stays the founder's call.

---

## 2. Rust (workers-rs) — verdict

**What I measured** (`stack-lab/rs-d1`, `worker` crate **0.9.0**, released 2026-11-11; `worker-build` 0.9.0; Rust 1.97):

| | TypeScript (Hono + Valibot) | TypeScript (Hono + Zod + Drizzle) | Rust (workers-rs + serde, LTO, `opt-level=z`) |
|---|---|---|---|
| Upload (uncompressed / gzip) | 71 KiB / 18 KiB | 1,008 KiB / 170 KiB | **164 KiB / 60 KiB** (128 KiB wasm + 24 KiB glue) |
| Cold compile | under 1 s | under 1 s | **31 s** (the first `cargo install worker-build` took several minutes more) |
| D1 atomic ledger (`batch`) | works | works | works. Duplicate idempotency key returned an error and rolled the batch back |
| Binding ergonomics | native | native | Integers are bound as `f64` `JsValue`s (`(amount as f64).into()`). That is safe for IQD below 2^53 but clumsy for money code |

**Maturity (CONFIRMED from Cloudflare docs):** D1, KV, R2, Durable Objects with SQLite (`state.storage().sql()`), Queues, the Rate Limiter and the Secrets Store all have bindings in workers-rs. Panics recover since 0.6.5. The crate is still pre-1.0 (0.8 → 0.9 in November), so expect API churn.

**Why not, product by product:**
- **The work is I/O-bound.** It waits on D1, R2, Claude and wayl. That waiting is not CPU time, so Rust saves almost nothing against the 10 ms CPU limit.
- **The ecosystem gaps fall exactly where these products need code.** WebAuthn has SimpleWebAuthn in JS; `webauthn-rs` depends on OpenSSL, which is UNVERIFIED on wasm32. There is no official Anthropic Rust SDK. Canvas's OIDC, invite and session code, and newstep's wayl client (`src/lib/wayl.ts`, WebCrypto HMAC), are all TypeScript you already have.
- **It splits the codebase.** A Rust API means types are duplicated between the API and the React or Capacitor client. TypeScript gives you one type graph, with `hc` from Hono, end to end.
- **Coding agents write less reliable Rust.** They are much more reliable at TS, Hono and SQL than at wasm-bindgen glue, and you rely on agents heavily.

**Where Rust would be worth it:** a measured CPU hotspot in a Worker that is pure compute, needs more than about 5 ms per request, and cannot move to the client (for example, rendering a PDF receipt on the server). None exists in these three. For Mujamaat, render receipts in the browser (`window.print()` with a print stylesheet) and the hotspot never appears. **Tauri 2 mobile** (Rust) adds nothing over Capacitor here: both wrap a WebView, Tauri's mobile plugin ecosystem is smaller, and your API stays on Workers either way.

---

## 3. Database

**D1 for all three.** Use Durable Objects only for realtime (an optional live inventory board in Mujamaat, the Canvas `DocRoom` pattern). Hyperdrive needs an external Postgres, which means paid hosting or the Supabase you are dropping, so it is out.

### Multi-tenancy (Mujamaat)
- **One D1 database with `tenant_id` on every row.** This is the Canvas `workspace_id` rule. The free plan allows **10 databases per account**, so a database per tenant is impossible at $0. The 500 MB per-database cap is plenty for "a few hundred thousand rows" (about 100–200 MB with indexes).
- Make `tenant_id` the **first column of every composite index and primary key**: `(tenant_id, building_id, floor, unit_no)` and `(tenant_id, due_date)`. One query helper takes `tenant` from the session, never from the request body. A test runs every route as tenant A and asserts it never returns a row belonging to tenant B.
- Way out later: on Workers Paid (100k databases included), split into a database per tenant without changing the API. Canvas `docs/stack.md` notes the same path.

### Money ledger: integrity and no lost writes
- **Amounts are integer IQD** (no floats, no decimals). `CHECK(amount_iqd <> 0)`.
- **Append-only `ledger` table**: never `UPDATE` or `DELETE` a row; corrections are reversal rows. Every write carries an **idempotency key**, with `UNIQUE(tenant_id, idem)`. The client generates the key before sending, so a retry on a flaky connection cannot double-post.
- **`db.batch([...])` is one SQL transaction.** If any statement fails, the whole batch rolls back (CONFIRMED in the docs and measured: a duplicate receipt left the balance unchanged). Put the ledger insert, the balance upsert (`version = version + 1`) and the audit-log insert in **one batch**.
- **D1 has no interactive transactions** (no read-then-write inside one transaction). Use **conditional writes** instead, for example `UPDATE units SET status='reserved', version=version+1 WHERE tenant_id=? AND id=? AND status='available' AND version=?`, then check `meta.changes === 1`. Two salespeople cannot reserve the same unit; the loser gets a 409.
- Each D1 database is single-threaded and serializes queries. That gives strong consistency at this size.
- **Audit log**: an `audit` row in the same batch as every mutation (who, tenant, action, entity, before/after JSON, `cf-connecting-ip`). It costs one written row per action, well under 100k/day.

### Backups
- **Time Travel**: 7 days on Free, always on, restore to the minute (`wrangler d1 time-travel restore`).
- **Nightly copy outside D1**: a Cron Trigger calls the D1 export REST API and writes the SQL dump to R2 (Cloudflare's "Export D1 into R2 using Workflows" example). Keep 30 dailies; R2's 10 GB is plenty. Don't rely on GitHub scheduled workflows: the newstep rules already record that they run late or get skipped. Download a monthly copy by hand for an off-Cloudflare backup.

### Migrations
`wrangler d1 migrations create|apply --local|--remote`, with numbered SQL files in `apps/api/migrations` (the house practice). CI applies them before deploy. Don't add Drizzle or Kysely at first. If typed queries become painful, add **Kysely 0.29.9** as a query builder only; its D1 dialect `kysely-d1` 0.4.0 was last published in 2025-04 (stale, so check it first).

---

## 4. Auth per product (no Supabase, no paid email)

**Libraries considered:**
- **Lucia**: **deprecated in March 2025** (REPORTED from the Lucia site and repo). It is now a learning resource. The npm package `lucia` 3.2.2 was last published in 2024-10.
- **OpenAuth** (`@openauthjs/openauth` 0.4.3): last published 2025-03, still 0.x. Treat it as stalled.
- **Better Auth** 1.7.26: active, but it has **no native D1 adapter**. It needs Drizzle or Kysely and a per-request factory on Workers (REPORTED from community guides). Its plugins (phone OTP, passkey) would need wiring, and it duplicates what Canvas already has working.
- **Verdict: reuse Canvas's hand-rolled auth.** That means WebCrypto OIDC, `@simplewebauthn/server` 14.1.0 with `@simplewebauthn/browser` 14.0.0, SHA-256-hashed session, invite and token rows in D1, and `HttpOnly; Secure; SameSite=Lax` cookies. Extract it into a shared `auth` package.

| Product | Who signs in | Method | Cost |
|---|---|---|---|
| **Mujamaat** | Staff of each compound, with roles (owner, manager, sales, accountant, viewer) | (1) The owner is created with a one-time setup token. (2) Staff join through **one-use invite links**, which the manager sends by **`wa.me` link** (free, opens their WhatsApp with the text ready). (3) On first open they **register a passkey** (Google Password Manager on Android 9+) or use **Continue with Google**. (4) Recovery: the manager issues a new invite link. **WhatsApp OTP only if needed later**: Meta's authentication template for Iraq is about **$0.008 per message** (REPORTED, third-party page citing Meta rates from 2026-10-01), and you need a verified Business number. It is cheap but not $0, so leave it out of v1. | $0 |
| **Wizary** | Minors, no accounts | **PIN access codes**: 10 characters of Crockford base32 (about 50 bits), sold in wholesale packs. D1 stores `HMAC-SHA256(pepper, code)` only. Redeeming a code needs Turnstile and goes through the D1 rate limiter (5 failed attempts per IP per 10 minutes). Device binding: on redeem, the server makes a random `device_id`, stores its hash, and sets it as an HttpOnly cookie. A `devices` table allows at most **2 active devices per PIN**; a third device is refused until one is freed. No name, phone or email is stored. | $0 |
| **Atfal** | Parent, paid link or code | The **same access-code module** as Wizary. The code comes in the WhatsApp message after the wayl payment, as a link `/#c=CODE` with the code in the URL fragment so it never reaches logs or `Referer`. On redeem the server issues a **signed entitlement** (HMAC token: code id, weeks unlocked, expiry) that the PWA stores in IndexedDB, so lessons open **offline**. Allow at most 3 devices per code. | $0 |

**Email:** none at $0 except to verified addresses. If you need email later, use Resend's free tier (3k/month, 100/day) once you own a domain (the Canvas plan).

---

## 5. Frontend, PWA and the route to a native app

- **Web (all three):** Vite 8.3.8 SPA + React 19.3.1 + Tailwind 4.3.5 (`@tailwindcss/vite` 4.3.5), served by the API Worker as static assets (`assets.directory`, `run_worker_first: ["/api/*"]`, `not_found_handling: "single-page-application"`), exactly as Canvas does. **`@cloudflare/vite-plugin` 1.70.0** runs the SPA and the Worker in one dev server, inside workerd.
- **Data on patchy networks:** TanStack Query 5.108.0 with retries, `networkMode: 'offlineFirst'` and an IndexedDB persister. Queue Mujamaat receipts offline with their idempotency key, so replaying them later is safe.
- **PWA:** `vite-plugin-pwa` 2.0.0 (Workbox 7.4). Atfal precaches the app shell and each week pack on demand. Wizary caches the question bank by topic. Mujamaat caches the app shell only; its data is live.
- **Atfal game:** vendor FeedTheMonsterJS (MIT, TypeScript + canvas) as `packages/game`. Remove Firebase. Load levels from your own JSON.
- **Math (Wizary):** KaTeX 0.19.1 for rendering (RTL text around LTR math, wrapped in `<span dir="ltr">`). MathLive 0.111.4 only if students type math.

**Native app later, cheapest route: Capacitor (pin 8.6.2; 9.0.0 came out on 2026-11-30 and is too new).**
- It wraps the **same Vite build**, so the API stays on Workers and the same cookies or `hc` client work. Add `@capacitor/push-notifications` (FCM is free) when Mujamaat staff want overdue alerts.
- **RTL is the web's RTL.** The WebView renders `dir="rtl"`, logical Tailwind classes and the `.num` LTR isolate exactly as in the browser, so nothing needs re-doing.
- **Expo SDK 58** (pin 58.0.26, expo-router 58.0.32) only if one product later needs a truly native feel. RN RTL means `I18nManager.forceRTL` plus a reload, and every layout has to be checked again. Share `packages/shared` (Valibot schemas, money and date helpers, the API client), not UI.
- **Store billing:** Google Play forbids external payment for digital content (see `atfal.md`). So **Atfal and Wizary stay web/PWA** (a TWA wrapper is under the same policy). **Mujamaat** is B2B and sells a service to companies, so a staff app in the store is fine; it is a "companion app" for an account bought outside the store (UNVERIFIED against the current Play policy text).

**Keep from the existing repos:**
- **qubool:** `<html lang="ar" dir="rtl">`; the `.num { direction:ltr; unicode-bidi:embed; font-variant-numeric:tabular-nums }` isolate; IBM Plex Sans Arabic with Noto Sans Arabic as fallback; tokens kept in one CSS file; Tailwind v4 through `@tailwindcss/vite`; the Cloudflare static deploy.
- **newstep-platform:** tokens as the single source (`src/styles/tokens.css`, no raw hex); the DESIGN.md contract; **`src/lib/wayl.ts`**, a pure WebCrypto wayl client that ports to Workers as-is; the wayl webhook flow; Meta `X-Hub-Signature-256` verification; the "no Iraqi dialect in UI copy" and "English digits" rules.
- **Leave behind:** OpenNext/Next.js, Supabase, Vercel analytics, and anything Baly (Graphik Arabic).
- Always format numbers with `new Intl.NumberFormat('ar-IQ-u-nu-latn')` or `'en-US'` so Arabic-Indic digits never appear. Add a test that greps the build output for `[٠-٩۰-۹]`.

---

## 6. Types, validation, testing, CI, local development

- **Validation:** Valibot 1.5.0 schemas in `packages/shared`, used by the Hono validator and by the client. Hono RPC (`hc<AppType>`) gives end-to-end types without tRPC. tRPC adds a runtime protocol for no gain here.
- **Testing:** **Vitest 4.1.12 + `@cloudflare/vitest-pool-workers` 0.23.0**. The pool's peer dependency is **`vitest ^4.1.0`** (CONFIRMED on npm), so **do not take Vitest 5.1.x**. Tests run inside workerd with real local D1, R2 and Durable Objects, and migrations are applied in setup. Must-have tests: tenant isolation, ledger idempotency, the reservation race (two conditional updates, one wins), the wayl signature, the PIN device cap, and the digit check.
- **TypeScript 5.9.3.** TS 7.0.2, the native compiler, has been out since 2026-07. Move to it once typescript-eslint and the Vite plugins say they support it.
- **CI:** GitHub Actions free minutes. On a PR: `npm ci && npm run typecheck && npm test && npm run build`. On main: `wrangler d1 migrations apply --remote` then `wrangler deploy`. This is Canvas's `ci.yml`. `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` are repo secrets; app secrets are pushed with `wrangler secret put`.
- **Local:** `npm run dev` runs Vite with the Cloudflare plugin, workerd and local D1/R2/DO. `wrangler dev --remote` only when a test needs a real binding.

---

## 7. Security baseline

| Area | Rule |
|---|---|
| Secrets | `wrangler secret put` (`ANTHROPIC_API_KEY`, `WAYL_API_KEY`, `PIN_PEPPER`, `ENTITLEMENT_KEY`, `WHATSAPP_APP_SECRET`). Never `NEXT_PUBLIC`/`VITE_` for secrets; the client bundle is public. |
| Headers | Canvas's `SEC` set (nosniff, `no-referrer`, HSTS, `Permissions-Policy`), plus a strict **CSP**: `default-src 'self'`, `img-src 'self' blob: <r2 domain>`, `connect-src 'self'`, no inline scripts. Wizary needs `camera` allowed in Permissions-Policy. |
| CSRF | Reject non-GET requests whose `Origin` ≠ own origin (Canvas does this), plus SameSite=Lax cookies. |
| Rate limits | D1 fixed-window counters (Canvas `limit.ts`) on auth, PIN redeem and the Claude endpoint (per PIN: N per day; per IP: N per 10 minutes; global daily Claude budget). The Workers Rate Limiting binding is an extra layer if the free plan includes it (UNVERIFIED). |
| Bots | Turnstile on PIN and code redemption, public lead forms (Mujamaat), and the first Claude call of each session. |
| wayl webhooks | Each payment link gets its **own random `webhookSecret`**. Verify `x-wayl-signature-256` = **HMAC-SHA256 hex of the raw body**, constant-time (CONFIRMED in newstep `src/lib/wayl.ts` and `docs/INTEGRATIONS.md`). Store each event idempotently (unique `reference_id` + event). **Take the amount from your own database, never from the payload.** Add a **polling safety net**: a Cron Trigger asks wayl for links still open after 15 minutes. That is newstep's pattern, moved from pg_cron to Cron Triggers. |
| WhatsApp webhooks (Cloud API, Mujamaat leads) | Verify `X-Hub-Signature-256` with the app secret (port newstep's `verifyMetaSignature`), answer 200 at once, and process in `ctx.waitUntil`. |
| R2 | Buckets stay private. Uploads go through presigned PUTs (`aws4fetch`, S3 API keys as secrets) with a short expiry and a content-type and size check. Reads go through presigned GETs (5 min) or a Worker route that checks ownership. Atfal's public packs use hashed, unguessable paths. |
| Minors (Wizary) | No personal data. Images are deleted from R2 after 30 days (an R2 lifecycle rule). Claude prompts carry no identifiers. |
| Audit | `audit` rows in the same D1 batch as the change. Mujamaat exports to CSV/Excel on demand so compounds keep their own copy ("record only, never legal truth", per `mujamaat.md`). |

---

## 8. Product notes (what each adds to the shared base)

- **Mujamaat:** a tenant data model (`tenants`, `members` with role, `buildings`, `floors`, `units`, `reservations`, `contracts`, `installments`, `ledger`, `receipts`, `leads`, `audit`). Reservations use conditional updates. The overdue list is a nightly Cron job into `overdue_snapshot`. The WhatsApp lead inbox uses the Cloud API webhook into `leads`, with replies through `wa.me` deep links (free) or Cloud API service messages (free inside the 24-hour window; template messages are paid). Optional: a DO per compound for a live inventory board using hibernating WebSockets, as Canvas `DocRoom` does.
- **Wizary:** question bank as D1 rows plus KaTeX source strings. Topic frequency is precomputed JSON built as a static asset at deploy time (zero requests to D1). Marking flow: client compresses the photo → presigned PUT to R2 → `POST /api/mark {imageKey, questionId}` → Worker checks PIN and device, quota and cache (`sha256(image)+questionId`) → calls Claude with an **image URL** (presigned GET) → stores the result. Pin an exact model ID from Anthropic's current model list when you build. The `@anthropic-ai/sdk` 1.10.0 works on Workers (Canvas uses it), or use plain `fetch`.
- **Atfal:** almost static. Week packs (Opus audio at about 24 kbps, WebP images, a JSON manifest) live in `apps/web/public/packs/<hash>/`. They count toward the 20,000-file limit, so bundle clips per lesson if the count grows. The Worker handles only code redemption, entitlement, the wayl webhook and progress sync (optional, batched).

---

## 9. Pinned versions (all at least 2 weeks old on 2026-12-03, from the npm and crates.io registries)

| Package | Pin | Released | Latest (not pinned) |
|---|---|---|---|
| wrangler | **4.165.0** | 2026-11-18 | 4.171.0 (12-03) |
| @cloudflare/vite-plugin | **1.70.0** | 2026-11-17 | 1.72.0 |
| @cloudflare/workers-types | **5.20261118.1** | 2026-11-18 | 5.20261202.1 |
| @cloudflare/vitest-pool-workers | **0.23.0** | 2026-10-07 | same |
| vitest | **4.1.12** (pool needs ^4.1) | 2026-10-15 | 5.1.2 |
| hono | **4.13.19** | 2026-11-16 | 4.13.23 |
| valibot | **1.5.0** | 2026-09-09 | same |
| zod (only if needed; use `zod/mini`) | 4.6.7 | 2026-10-12 | same |
| vite | **8.3.8** | 2026-11-11 | 8.4.1 |
| @vitejs/plugin-react | **6.3.0** | 2026-11-09 | 6.3.1 |
| react / react-dom | **19.3.1** | 2026-10-14 | same |
| tailwindcss / @tailwindcss/vite | **4.3.5** | 2026-11-06 | same |
| react-router | **8.5.2** | 2026-11-18 | 8.5.3 (v7 line: 7.18.6) |
| @tanstack/react-query | **5.108.0** | 2026-11-17 | 5.108.4 |
| vite-plugin-pwa | **2.0.0** | 2026-10-03 | same |
| @simplewebauthn/server / browser | **14.1.0 / 14.0.0** | 2026-11-06 | same |
| @anthropic-ai/sdk (Wizary) | **1.10.0** | 2026-11-17 | 1.17.0 |
| katex | **0.19.1** | 2026-10-23 | same |
| typescript | **5.9.3** (TS 7.0.2 available) | 2025-09-30 | 7.0.2 |
| @capacitor/core / cli (later) | **8.6.2** | 2026-11-12 | 9.0.0 (11-30, too new) |
| expo (only if needed) | **58.0.26**, expo-router 58.0.32 | 2026-11-17 | 58.1.1 |
| drizzle-orm / drizzle-kit (not recommended) | 0.45.4 / 0.31.11 | 2026-10 / 09 | same |
| better-auth (not recommended) | 1.7.26 | 2026-11-18 | 1.7.29 |
| kysely (optional) | 0.29.9 | 2026-11-12 | same |
| Rust `worker` / `worker-build` (not recommended) | 0.9.0 | 2026-11-11 | same |
| Node (CI) | 22 LTS | | |

---

## 10. Starter repo layout (scaffold into each product repo)

```
<product>/
  package.json              # npm workspaces: apps/*, packages/*
  apps/
    web/                    # Vite SPA + PWA (React, Tailwind v4, dir="rtl")
      src/{app,routes,components,styles/tokens.css}
      public/               # static assets (Atfal packs/, Wizary topic-map.json)
      vite.config.ts        # react(), tailwindcss(), cloudflare(), VitePWA()
    api/                    # the one Worker: serves web/dist + /api/*
      src/index.ts          # Hono app: headers, CSRF, rate gate, routes; export DO classes
      src/routes/*.ts       # one file per area (auth, tenants, ledger, pay, mark, codes)
      src/lib/{db,auth,limit,wayl,whatsapp,r2,audit}.ts
      migrations/0001_init.sql …
      test/*.test.ts        # vitest-pool-workers (tenant isolation, ledger, webhook, digits)
      wrangler.jsonc        # assets, d1 (location eeur), r2, crons, DO (optional)
  packages/
    shared/                 # valibot schemas, IQD money helpers, formatNum (latn digits), API types
    auth/                   # extracted from canvas: oidc, passkeys, sessions, invites, access-codes+devices
  .github/workflows/ci.yml  # PR: typecheck+test+build; main: migrate --remote + deploy
  DESIGN.md                 # per design-ops contract
```

Root scripts:

```json
{
  "dev": "npm run dev -w apps/web",
  "build": "npm run build -w apps/web",
  "typecheck": "npm run typecheck --workspaces --if-present",
  "test": "npm test -w apps/api && npm test -w packages/shared",
  "db:new": "wrangler d1 migrations create DB -c apps/api/wrangler.jsonc",
  "db:local": "wrangler d1 migrations apply DB --local -c apps/api/wrangler.jsonc",
  "db:remote": "wrangler d1 migrations apply DB --remote -c apps/api/wrangler.jsonc",
  "deploy": "npm run build && npm run db:remote && wrangler deploy -c apps/api/wrangler.jsonc",
  "size": "wrangler deploy --dry-run --outdir .size -c apps/api/wrangler.jsonc"
}
```

---

## 11. Evidence log

- **Experiments** in `/tmp/claude-0/-home-user/3b21b8de-28d3-5c50-a64e-bb01ee79742a/scratchpad/stack-lab` (scratch, not kept):
  - `hono-d1`: Hono + Zod + Drizzle came to 1,007.79 KiB (gzip 169.67 KiB); Hono + Valibot 71.02 KiB; Zod alone 767.86 KiB; `zod/mini` 27.98 KiB; a plain fetch handler 0.31 KiB. All measured with `wrangler deploy --dry-run`. Against local D1: receipt 1 → balance 250,000; the same idempotency key again → 409 and balance unchanged; receipt 2 → 350,000, version 2.
  - `rs-d1`: `worker` 0.9.0 with the same ledger logic. Compile took 31 s; upload was 163.55 KiB (gzip 60.18 KiB). Local D1 behaviour was identical (the duplicate got a UNIQUE error and the batch rolled back).
- **Cloudflare docs read** (through the docs search tool, since `developers.cloudflare.com` was blocked for direct fetch): Workers limits and pricing; changelog for 2026-09-04 (64 MiB size); D1 limits, pricing, FAQ, Time Travel, `batch()`, read replication and data location; changelog for 2026-09-01 (D1 free enforcement) and 2026-10-30 (50 MB result); Durable Objects pricing and limits; KV pricing and limits; R2 pricing; Queues pricing and changelog for 2026-02-04; Rate Limit binding (locality and accuracy); Email Service pricing and limits; Turnstile plans; Workers Logs; the Rust language page and changelog (panic recovery, bindings).
- **Founder repos read:**
  - `canvas/docs/stack.md`, `apps/api/src/{index,auth,limit}.ts`, `wrangler.jsonc`, `.github/workflows/ci.yml`
  - `newstep-platform/src/lib/wayl.ts`, `src/app/api/webhooks/wayl/route.ts`, `docs/INTEGRATIONS.md`, `src/styles/tokens.css`, `wrangler.jsonc`
  - `qubool/web/{package.json,index.html,src/index.css}`, `DESIGN.md`, `ARCHITECTURE.md`
- **Secondary sources (REPORTED):**
  - Lucia deprecation: lucia-auth.com, github.com/lucia-auth/lucia
  - Better Auth on D1: community guides (flaviocopes.com, dev.to, better-auth-cloudflare README)
  - WhatsApp authentication rate for Iraq: useinvent.com/whatsapp-pricing/iraq, Meta's pricing page
  - wayl API shape: unofficial docs mirror, consistent with newstep's code
- **Could not verify:**
  - whether the Rate Limiting binding is on Workers Free
  - Cloudflare's terms on several free accounts per person
  - the exact current Meta rate card for Iraq
  - `webauthn-rs` on wasm32
  - GitHub repo metadata (workers-rs stars, releases); the GitHub API was not enabled for this session
  - Play policy wording for B2B companion apps

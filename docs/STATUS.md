# Status

## M0 — skeleton (2026-12-03)

**Done:** npm workspaces (`apps/api`, `apps/web`, `packages/shared`), Hono Worker with secure headers + Origin check, D1 schema, R2 binding, Vite/React/Tailwind RTL shell with studio tokens + wizary theme, KaTeX helper, digit check, CI, AGENTS.md/CLAUDE.md, DESIGN.md, TECH.md.

**How verified:** `npm run typecheck && npm test && npm run build` green locally (API tests on a real local D1 through `getPlatformProxy`).

**Not tested:** the CI workflow itself (runs on push); any deploy (no Cloudflare account or secret yet).

**Decisions:** see `docs/TECH.md` §10.

**Open questions for Zaid:**
- axil8/sarh could not be attached tonight (permission refused), so the skeleton follows `docs/stack.md`; compare with sarh when you can.

## M1 — bank model, sample seed, question screen (2026-12-03)

**Done:** 22 sample grade-9 questions (13 topics, 7 chapters) with hints and mark-allocated steps, stored as `draft-sample` and labelled «نموذج تجريبي» everywhere; bank API with chapter/topic/year/round/difficulty filters; Bank and Question screens; KaTeX inside RTL; moodboards `docs/design/moodboards/{bank,question}.md`.

**How verified:** API tests (counts, labels, steps sum to marks, filters, drafts never served, `SHOW_SAMPLES=0` hides samples, DB refuses an approved sample). Screens checked by Playwright screenshots at 390 and 1280 (mixed Arabic + LaTeX reads correctly; back arrow points right).

**Not tested:** a real cheap Android device (PRD "done means" for M1); dark mode screens; very long questions with figures (no figures yet).

**Decisions:** samples are visible only while `SHOW_SAMPLES=1`, which reconciles the PRD rule "unverified items are hidden" with tonight's brief (show samples, labelled). Chapter list is my best reading of the grade-9 book.

**Open questions for Zaid:**
- Please have a teacher check the chapter/topic names and all 22 sample solutions and mark splits.
- Should sample questions stay visible at launch (labelled), or disappear the day the first verified paper lands?

## M2 — PIN access, devices, free tier, rate limits (2026-12-03)

**Done:** PIN packs (admin endpoint), hashed PINs, redeem with brute-force lockout and optional Turnstile, ≤ 2 devices per PIN (race-safe), device release, session endpoint, free-tier and per-PIN marking allowances with refunds, global daily AI cap, delete-my-data. Screens: PIN entry, Settings. Moodboard `docs/design/moodboards/pin-entry.md`.

**How verified:** 13 abuse tests on real local D1 (hashes only, HttpOnly cookie, look-alike input, 2-device cap, 6-way race, 5-fail lockout + other IP unaffected, locked/revoked/expired/malformed, Turnstile on/off, free 3/device + 10/IP + next-day reset, parallel reservations, season cap + refund, admin auth). Redeem → Settings flow driven in Playwright at 390 and 1280; no horizontal scroll.

**Not tested:** real Turnstile widget (no site key); behaviour behind Cloudflare's real `cf-connecting-ip`.

**Decisions:** IP limits use an HMAC of the IP, never the IP. Free tier allowance counts photo markings only; the bank is free to read.

**Open questions for Zaid:**
- A student who loses a phone cannot free that slot without it. Should teachers get a "reset devices" button for their own pack's PINs?
- Are 20 markings/day and 400/season per PIN the right caps for the price?

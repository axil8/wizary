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

## Solo and AI only (Zaid, 2026-12-05)
Standing rule for everything built here, until Zaid says otherwise: it is Zaid, the AI and the tools.
- No hires, teachers, human checkers, partners, field sales, interviews, quote calls or other third parties with people, in how the product is made, checked, sold or run.
- Where a plan needs a person, replace it with an AI pipeline, desk research or self-serve flow plus Zaid's review, and say what is lost.
- No spending on anything that isn't ready: free tiers only; any paid tool needs Zaid's yes in chat.

# Wizary — وزاري · PRD v1
> Know where you lose marks before the ministerial exam does.
> Status: build approved by the founder (2026-12-03). Research behind it: `docs/research-2026-11/wizary.md`.

---

## 1. What it is

An exam-prep web app (later a native app) for Iraqi students facing the **ministerial exam**, starting with **grade 9 (الثالث المتوسط) mathematics**:

1. **A solved bank of past ministerial questions** (وزاريات), organised by chapter and topic, each with a worked solution in ministry style.
2. **Photo marking:** the student solves a question on paper, photographs it, and gets marked **against the ministerial mark scheme** — which steps earned marks, where marks were lost, and the fix.
3. **The exam map («خريطة الوزاري»):** an honest, dated chart of how often each topic has appeared across past years, so the student knows where to spend time.
4. **A tutor that explains** any bank question step by step, in plain Arabic, answering "why?" follow-ups — limited to the curriculum.

The founder's bigger vision — an agent that learns the exams and can solve the whole study material — is the engine underneath. The product surface is narrower on purpose: "solve anything" is now free (ChatGPT, Gauth, Question.AI, ManarWay), so it can't be what people pay for. Marking against the mark scheme and the exam map are what nobody visibly offers.

## 2. Who it is for

- **Student** (14–15 for grade 9; a minor): practises, photographs answers, reads the map.
- **Parent** (pays, directly or through a teacher): wants to see that time is going somewhere.
- **Teacher** (distribution partner): buys PIN packs wholesale and sells/bundles them to their students; gets a simple class view later.

## 3. Hard rules (non-negotiable)

- **Never "مرشحات", never "predicted questions", never "leaks".** Exam leaks are a live political issue in Iraq (arrests 2022; booklets seized at Baghdad airport June 2026). The map shows **past frequency with dates**, labelled as history, not prediction.
- **Minors: collect no personal data.** No accounts, no names, no phone numbers in v1. Access is a **PIN** bound to at most 2 devices.
- **Answer keys are human-verified.** There are no official model answers; every bank solution is written (AI-drafted allowed) and **checked by a subject teacher** before it ships. Unverified items are hidden, not shown with a warning.
- **Qur'an text and quotations** come only from a verified corpus, never generated (relevant when subjects expand).
- **Disclaimer:** unofficial, not affiliated with the Ministry of Education.
- **Textbooks are not reproduced.** Exam papers are arguably official documents (Iraqi copyright law 1971, Art. 6 — get a lawyer's view); textbook text and pages are not used.

## 4. v1 scope — screens

All screens: Arabic RTL, Iraqi-neutral Arabic copy, **English digits only**, math rendered correctly inside RTL text, fast on a cheap Android, real loading/empty/error states.

1. **Welcome** — what it is in one line; *Enter PIN* / *Try 3 free markings*.
2. **PIN entry** — 10-character PIN; binds the device; clear error states (wrong PIN, PIN used on 2 devices, expired).
3. **Home** — progress ring per chapter; "today's 5" (a short mixed set chosen from weak topics); continue where you left off.
4. **Exam map** — chapters/topics as a heat map: appearances per year (with the year list), marks weight, the student's own accuracy on that topic. Tap a topic → its questions.
5. **Bank** — filter by chapter, topic, year, round (الدور الأول/الثاني), difficulty; each card shows year + source.
6. **Question** — the question (text + figures), *Show hint*, *Show solution* (stepwise, marks shown per step), *Mark my answer*.
7. **Mark my answer** — camera / gallery → crop → upload → result: total marks out of the question's marks, per-step ✓/✗ with the reason, the corrected step, and *Ask why*. Photo is deleted after marking (kept only as a hash for caching/abuse control).
8. **Ask why (tutor)** — short chat tied to the current question only; refuses off-topic requests politely.
9. **Mistakes notebook** — every question the student lost marks on, grouped by topic; retry later (spaced repetition).
10. **Mock exam** — a full past paper under a timer, marked at the end.
11. **Settings** — device info, PIN status and days remaining, data deletion, disclaimer, about.

**Teacher side (thin, v1):** a page where a teacher who bought a pack sees its PINs, which are activated, and can copy them to share. No student names.

**Public landing page:** what it does, a live demo of one marking, how to buy (through a teacher or a direct link), FAQ.

## 5. Content pipeline (the real work)

1. **Collect** grade-9 math ministerial papers 2015–2026 (both rounds) from public sources; record source + date per paper.
2. **Ingest** with Claude vision → structured JSON per question: text (Arabic + math in LaTeX), figures (cropped image), marks, chapter, topic.
3. **Solve** each question (AI draft) → solution steps with mark allocation in ministry style.
4. **Verify**: a paid grade-9 math teacher reviews every item in a simple review screen (approve / edit / reject). Only approved items are published.
5. **Map**: topic frequency + marks weight per year computed from the approved bank; **backtest** (train on years ≤ N, test on N+1) and publish the result honestly on the map page.

Target for launch: ≥ 400 verified questions covering every chapter.

## 6. Data model (v1)

- `paper` (subject, grade, year, round, source_url, ingested_at)
- `question` (paper, number, text_md, latex, figures[], marks, chapter, topic, difficulty, status: draft/approved/rejected)
- `solution_step` (question, order, text_md, marks)
- `topic` (subject, chapter, name, order)
- `pin` (code_hash, pack, created_at, activated_at, expires_at, device_count, budget_remaining)
- `pack` (teacher_ref, size, price, paid_at, wayl_link_id)
- `device` (pin, device_token_hash, first_seen)
- `attempt` (pin, question, source: self/photo/mock, score, per_step JSON, created_at)
- `marking_cache` (question, image_hash, result JSON)
- `review` (question, reviewer, decision, notes)
- `free_use` (device fingerprint hash, date, count)

## 7. AI design

- Models: Claude **Haiku** by default; **Sonnet** for photo marking and multi-step math (routed). Exact model IDs and prices are checked against the Claude API reference when implemented.
- Prompts carry the question, the verified solution and the mark scheme; the model marks *against them*, it doesn't solve from scratch — this is what makes the marking reliable.
- Prompt caching for the system prompt + question context.
- Budgets: per-PIN turn budget; free tier 3 markings/day/device with Turnstile; per-IP rate limits; no open-ended chat anywhere.
- Every AI output shown to a student has an *Report a mistake* button → goes to the review queue.

Unit economics (research estimate): ≈ $1 per heavy user per season routed; ≈ $0.15–0.30 per average paying student, against a ~15k IQD PIN.

## 8. Pricing & payment

- **PIN packs sold to teachers** (25 / 50 / 100 PINs) by **wayl.io link**; wholesale ~7–10k IQD per PIN; teacher resells at ~15k. Season pass = until the exam (round 2 included).
- Fallback: a direct seasonal pass by wayl link for parents.
- A wayl webhook marks a pack paid and releases its PINs.

## 9. The gate

- **Backtest (before marketing the map):** top-10 sub-topics cover ≥ 60% of the next year's marks and near-repeats ≥ 15% of marks — otherwise the map is shown as history only and never promoted.
- **Marking accuracy:** on 50 real 2026 items photographed by hand, graded blind by a teacher, ≥ 90% agreement on full marks for computation items before launch.
- **Money:** ≥ 3 teachers prepay a 25-PIN pack by **31 Jan 2027** (selling window Feb–May; grade-9 round 1 is late May).

## 10. Build milestones

| # | Milestone | Done means |
|---|---|---|
| M0 | Repo, DESIGN.md, CI, deploy, empty app live | `main` deploys; tests in CI |
| M1 | Bank data model + seed of 20 real verified questions + question screen with math rendering | Correct RTL math on a cheap Android |
| M2 | PIN access + device binding + free tier limits | Abuse tests pass |
| M3 | Photo marking against mark scheme (Worker → Claude), caching, budgets | Marking demo on real handwriting |
| M4 | Exam map + backtest page | Numbers reproducible from the bank |
| M5 | Ingest + review tooling (internal) | A teacher can approve 50 items/hour |
| M6 | Mistakes notebook, spaced repetition, mock exam | — |
| M7 | Teacher pack page, wayl webhook, landing page | A pack can be bought end-to-end |

## 11. Open decisions for the founder

1. Brand: «وزاري» on the student screen, or a new name (avoid anything implying leaks).
2. A grade-9 math teacher to verify answers (paid per item or per batch).
3. Anthropic API key and a monthly spending cap.
4. Which teachers to pitch first (Telegram channels with grade-9 audiences).

## 12. Not in v1

Grade 12 and other subjects (after the grade-9 gate), accounts, parent dashboard, open chat, voice, offline mode beyond caching, native apps (planned).

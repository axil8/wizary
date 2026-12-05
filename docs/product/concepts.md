# Wizary: three concepts

**Date:** 4 Dec 2026 · Companion to `STRATEGY.md` (§12 holds the recommendation). Updated with `discovery/census.md`: photo marking of handwriting is already claimed by علمني, أستبق and يلا ندرس, so no concept can rest on "AI marks your photo" alone. Prototypes: `/concepts/` (source `apps/web/public/concepts/`). Moodboards: `docs/design/moodboards/concept-{a,b,c}.md`.

> **Update, 5 Dec 2026 (`PLAN-2027.md` §F):** the scope is now grades 6, 9 and 12, launching with grade-12 maths. The work is solo and AI-only, and the product teaches as well as marks.
> - **A (Daily coach)** stays the spine, with a hint ladder in every question.
> - **B (Exam simulator)** matters more for grade 12: a weekly full subject paper from March.
> - **C (Teacher-powered) and C+ (creator partner)** are dropped under the solo rule.
> - Distribution without partners replaces C (`PLAN-2027.md` §G.2).

All three share the same engine (photo marking against a verified, mark-split bank), the same rules (no personal data, no predictions, access through every round) and the same pass. They differ in **what the student opens the app for**, **who drives the rhythm**, and **who we sell to first**.

Cost figures use the routed price from STRATEGY §9: ≈ $0.004 per marking, ceiling 250 markings ≈ $1 per pass. Build effort is measured against what M0–M7 already built. Everything about usage is ASSUMED.

---

## A. Daily coach (المدرّب اليومي)

**Thesis.** Most students don't fail for lack of explanation; they fail because nobody checks their working until May. Small, daily, marked practice planned backwards from exam day turns 23 vague weeks into "today's 5", and every lost step comes back until it sticks.

**Who it suits.** Ali (just pass) first: short sessions, a finite path, one real lost mark a day. The parent: a weekly card that shows effort and marks recovered. Works for Zahraa too, but undersells full papers.

**Journey.**
1. Opens a teacher's link → «أين أنت الآن؟» diagnostic, 7 questions on paper, one photographed and marked free.
2. Gets a plan: 23 weeks, chapters ordered by weakness × marks weight; picks 15 / 25 / 40 minutes a day.
3. Every day: today's 5 (due mistakes first) → solves on paper → photographs → marked step by step → lost step to the notebook.
4. Readiness per chapter moves; "marks recovered this week" grows.
5. Sunday: «أرسل لأهلي» → WhatsApp card.
6. From March: a Friday paper slots into the plan (B's ritual as a phase).
7. Exam fortnight: quiet mode. Results → round-2 plan if needed.

**Key screens (prototype).** Today (countdown + readiness arc + today's 5) · Question · Capture guide · Marking result (tally + per-step ✓/✗ + fix) · Mistakes notebook · Plan to exam day · Parent card.

**Trade-offs.**
- + Closest to the vision ("fix it until it sticks"); the habit is the retention; smooth daily AI load; most of it is built.
- + The weekly parent card is natural, because there is weekly data.
- − Daily habits fatigue; a 15-year-old skips days. Mitigation: no resetting streak; the plan re-flows, it never scolds.
- − Doesn't rehearse the exam itself (time, stamina) until the spring phase.
- − Looks most like rivals' "plan + readiness" (Abwaab Morshed, زبيب); the marking has to carry the difference.

**Cost.** 60–120 markings per paid student per season → $0.24–0.48. Free: 1 a day, Haiku. Load is flat across the week.

**Build effort (on top of M0–M7): ≈ 3–4 weeks of one engineer.** Diagnostic (new), plan + readiness model (new, from attempts), home rework (exists), capture guide + crop (new), parent card + share link (new), quiet mode (small), round-2 replan (small).

**Risks.** Habit fatigue; readiness read as a prediction; looking like Abwaab/زبيب on the surface; marking accuracy (shared by all).

---

## B. Exam simulator (محاكي الوزاري)

**Thesis.** The exam is a 2-hour paper written by hand under pressure, and it's marked per step. The best practice and the most convincing proof is the real thing: a full past paper, timed, on real paper, marked like the ministry marks. You race your past self, paper by paper.

**Who it suits.** Zahraa (top score) and every student in April–May. The parent gets the clearest possible signal: "54 → 61 → 68 out of 100". The teacher can run it as a Friday class ritual.

**Journey.**
1. Opens a link → "your first paper": a short 30-minute half-paper to start, marked.
2. Picks a weekly exam day (default Friday 4pm) and a countdown to the real exam.
3. On exam day: checklist sheet (paper, pen, calculator rules, phone face-down) → full-screen timer → writes on paper.
4. Hands in: photographs each answer, question by question (guided).
5. Marked paper: tally out of 100, a grid of questions, where the marks went by chapter, then the three lost steps worth the most marks.
6. Between papers: a **fix list** of 3 short drills built from the lost steps (the only daily content).
7. History: your papers as bars against the pass line. Exam fortnight: no new papers; review the last paper's lost steps.

**Key screens (prototype).** Countdown home · Pre-exam checklist · Exam hall (timer) · Hand-in (photo each answer) · Marked paper result · Where the marks went · Fix list · Your papers (history vs past self).

**Trade-offs.**
- + Matches the real exam; builds time management and stamina; the score trend is the strongest proof for parent and student.
- + A clear weekly ritual (fewer, bigger sessions) suits students with little free time and shared phones.
- − Not distinct on its own: يلا ندرس already sells full ministerial papers with per-branch AI marking (small: 673 MAU, census §2.4). B's edge would only be the teacher-verified per-step marks.
- − Too heavy for weak students early in the year; a first 38 / 100 can demoralise. Mitigation: half-papers first.
- − Photographing 6–10 answers per paper is friction; one bad photo spoils a paper.
- − Peaky load (Friday evenings, May) and fewer touchpoints in between; needs the bank to hold full papers (6+), not only questions.

**Cost.** 12–20 papers × ≈ 6 photos = 72–120 markings → $0.29–0.48 per student. Peaks: Friday evenings × 4–5 the average day; the global cap must hold.

**Build effort: ≈ 3 weeks.** Mock exists (timer, paper assembly); add multi-photo hand-in with per-question capture, paper-level marking aggregation, history chart, fix-list generation, half-papers. Needs real full papers verified (content-gated).

**Risks.** Demotivation of weak students; photo friction on 6–10 photos; content gate (full papers only, no samples can stand in honestly); exam-time rehearsals blur into the "exam tool" framing (must stay quiet during the real exam).

---

## C. Teacher-powered (مع أستاذك)

**Thesis.** The teacher already owns the student's attention and the parent's trust, and already sells to both. Make Wizary the teacher's marking assistant: the teacher hands out PINs, sets the week's practice, and sees the class's weak chapters; the student and parent loop sits on top. Distribution and accountability come built in.

**Who it suits.** Ustadh Mustafa first (time saved, looks modern, margin), then his class (a set from "my teacher" gets done), then the parent ("the teacher recommended it").

**Journey.**
1. The teacher buys a 25-PIN pack (wayl) → gets a class page and PIN cards to hand out or post.
2. Students redeem the PIN → the home shows «من أستاذك: واجب هذا الأسبوع» (5 questions, due Thursday).
3. Students solve on paper, photograph, get marked; the teacher's class page fills.
4. Teacher sees: who submitted (by PIN number only), the class's lost steps by chapter, and «صحّحنا 112 ورقة بدلاً عنك».
5. Teacher sets next week from the weak chapter with one tap; posts a no-names class summary to their Telegram.
6. Parent card says "set by the teacher, done 5 / 5".

**Key screens (prototype).** Teacher: class pulse · weak steps by chapter · set next week · PIN cards. Student: home with the teacher's set · marking result (as A) · parent card with the teacher's line.

**Trade-offs.**
- + Solves distribution (the fatal risk) and cash payment at once; accountability from a real adult raises completion.
- + Teacher sees aggregate learning data that no rival gives them; the "class pulse" is a reason to resell.
- − Two-sided cold start: no teacher, no students. Teachers who don't set work leave students with an empty home.
- − The teacher becomes a bottleneck and a single point of churn; mid-tier teachers vary in reliability.
- − Most new surface to build; most privacy care (the teacher must never see names, photos or individual parent cards).
- − Risk of being read as "the ministry's/school's tool" or as exam-season tutoring the ministry frowns on.

**Cost.** Student marking as A ($0.24–0.48). Class quizzes marked in batch can use the Batch API at 50% off (overnight is fine). Teacher pages are D1 reads: free tier.

**Build effort: ≈ 5–6 weeks.** Class model (pack → class), assignments with due dates, teacher class page (aggregates), teacher-side set builder, PIN card sheet, student home variant, parent card variant, privacy review of every aggregate (k-anonymity: hide any chapter stat with < 5 students).

**Risks.** Teachers don't adopt (the money gate tests exactly this); privacy slips in aggregates on small classes; dependency on teachers' calendars; regulatory optics of teacher-sold digital products during exam season.

---

### C+, the creator variant (distribution, not a fourth product)

The census shows the real incumbents are free YouTube and Telegram teachers with 0.1M–5M reach, and that no rival sells through them. C+ is C with one big teacher instead of many small ones:
- The partner's channel sells **their own PIN packs** (co-branded: "the weekly set from Ustadh X"), at their price, keeping the margin over wholesale.
- Their students get the partner's weekly set inside A's daily loop, and A's marking on it.
- The partner gets the class pulse at channel scale (aggregates only, k ≥ 5) and a "we marked N papers for your audience this week" post to share.
- Risk: one partner is a single point of failure, and a star teacher may want exclusivity or a revenue share. Mitigation: a season contract, non-exclusive, and the mid-tier channels (90K–700K) as the second wave.

## Side by side

| | A. Daily coach | B. Exam simulator | C. Teacher-powered |
|---|---|---|---|
| Opens the app for | Today's 5 | This week's paper | The teacher's set |
| Rhythm set by | The plan | The exam calendar | The teacher |
| Session length | 15–25 min daily | 60–120 min weekly + 10 min fixes | 20 min, 3–5 times a week |
| First buyer | Parent | Parent | Teacher |
| Proof for the parent | Effort + marks recovered | Score trend out of 100 | Teacher's word + done / set |
| AI per student | $0.24–0.48 | $0.29–0.48 (peaky) | $0.24–0.60 (batchable) |
| Build effort | 3–4 weeks | ≈ 3 weeks + full papers | 5–6 weeks |
| Fatal risk | Habit fades | Weak students quit | Teachers don't adopt |

**Recommendation** (STRATEGY §12): **A as the product; B as its spring phase (Friday paper from March); C's class pulse free with every pack as the sales hook.** Build full C only if ≥ 3 teachers prepay by 31 Jan.

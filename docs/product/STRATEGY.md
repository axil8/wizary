# Wizary (وزاري): product strategy

**The single source of product truth.** Date: 4 Dec 2026 · Owner: Zaid · Scope: grade 9 (الثالث المتوسط), maths first.

Where this document and an older one disagree, this one wins. The older ones (`PRD.md`, `research.md`, `discovery/strategy.md`, `discovery/census.md`) keep their evidence; §13 lists every conflict and how it was resolved. Evidence tags (VERIFIED / REPORTED / ASSUMED) and sources live in `discovery/strategy.md`; numbers below that are ASSUMED are marked so.

Concepts and clickable prototypes: `/concepts/` on the live app (source `apps/web/public/concepts/`). The recommendation is in §12.

> **Update, 5 Dec 2026: `PLAN-2027.md` overrides this file where they differ.** Zaid changed the brief:
> - **Scope:** all three ministerial stages, grades 6, 9 and **12 (the most important)**. **Launch slice: grade-12 scientific maths, ~15 Feb 2027**; grade-9 maths in March; grade 6 from Sep 2027.
> - **Solo and AI only** (now in `AGENTS.md`; approval is Zaid's after the AI checks): no teachers, partners, checkers or interviews. That removes:
>   - teacher packs and the class pulse (concept C);
>   - the verifying teacher, replaced by an AI pipeline with a CAS and Zaid's review;
>   - the teacher-prepay gate;
>   - interviews.
>   Distribution becomes SEO pages per past question, daily short video, share cards, referrals and our own Telegram channel.
> - **It must teach, not only mark.** Principle 1 below is rewritten. The product now has worked solutions, a hint ladder, why a step loses marks, and similar questions, all on our own verified bank.
> - **Grade 12 has only علمي and أدبي since 2023-24**, and 2026 had a **third round** (Nov). The pass now runs through the third round.
> - **Prices:** 25,000 IQD per grade-12 subject, 50,000 for the scientific trio, 20,000 grade 9, 15,000 grade 6. No wholesale.
>
> **What the solo rule costs** (the verifying teacher, the teacher channel and the cash route, the creator partner, the teacher-prepay gate, the 10 interviews) is listed with its replacement in `PLAN-2027.md` §J.
>
> Sections still written for grade 9 and teachers are kept as history where they don't contradict the plan. Lines that do contradict it are marked **[superseded]**.

---

## 1. Vision

> **Every grade-9 student in Iraq walks into the ministerial maths exam having been marked the way the ministry marks, many times, and knowing exactly where they still lose marks. Their parent can see it, and nobody collected a single personal detail to make that possible.**
>
> «كل طالب ثالث متوسط يدخل امتحان الرياضيات الوزاري وقد صُحّح له كما يصحّح المصحّح الوزاري مرات كثيرة، ويعرف بالضبط أين ما زال يخسر الدرجات.»

**In one line:** practise on paper, get marked like the ministry marks, fix it until it sticks.

**Category:** the ministerial-exam marker («مصحّح الوزاري»). Not "an education platform", not "an AI tutor".

## 2. The problem

1. **Nobody checks the student's working.** Explanation is free and everywhere (YouTube, Telegram, school, Abwaab). Past papers are free and everywhere (أستبق's 18k questions, سجاج, Telegram PDFs). What a family pays real money for is a person who checks the child's work: that is what a tutor does, and a grade-9 tutor costs 80k–150k IQD per ad (REPORTED). Most students never get their handwritten working marked step by step until the real exam.
2. **The ministry marks steps, not answers.** A grade-9 maths answer earns marks per step. Students lose marks on method, a dropped sign, a missing "مجموعة الحل", not only on wrong answers. Solvers (Gauth, Photomath, ChatGPT) cannot show that. Three Iraqi apps now photo-mark handwritten answers (علمني, أستبق, يلا ندرس, census §2), but all of them across every subject, "against the model answer": none shows a teacher-verified mark per step for maths.
3. **The year has no shape.** 24 weeks to 20 May (ASSUMED date, as in 2025 and 2026) feels like forever, then like nothing. Nobody turns "24 weeks" into "today's 5".
4. **The parent pays blind.** They hear "I studied" every night and see nothing until the result.
5. **Failure is punished twice.** Rivals' subscriptions expire, so a student who fails in May loses access before round 2 (REPORTED complaints to the Parliamentary Education Committee).

## 3. Audience and personas

The student uses it and the parent pays. **[superseded 5 Dec]** The teacher no longer sells, and there are no interviews: personas stay ASSUMED until in-product data replaces them (`PLAN-2027.md` §J). Full personas with sources: `discovery/strategy.md` §3.4.

| Persona | Who | Job to be done | What wins them | What loses them |
|---|---|---|---|---|
| **Ali, 15: "just pass in round 1"** (the volume) | Public school, shared Android, maths is his weakest subject. | "Show me which chapters lose me marks, and let me fix them in short sessions." | A first marking that finds a real lost mark in under 3 minutes. A finite plan. | Long sessions, anything that looks like homework, data costs. |
| **Zahraa, 14: "a top score"** (the advocates) | Strong; already has a tutor; uses question banks. | "Find my last lost marks: notation, method, presentation, time." | Full papers under time, marked like the ministry. | Easy questions, padding. |
| **Um Hussein, 40s: the parent who pays** (the buyer) | Pays for a tutor and ملازم; can't judge maths. | "Tell me once a week, simply: is he practising, is he improving?" | A weekly card on WhatsApp; a price far below one month of tutoring; no request for her child's name or number. | Anything resembling "leaked questions", hidden charges, monthly renewals. |
| **Ustadh Mustafa: the channel** (not a user) | Mid-tier grade-9 teacher, Telegram channel of 20k–80k, a tutoring group. | "Make me look good, save me marking time, give me margin." | Wholesale PIN packs he can resell or bundle; a view of his class's weak chapters. | Being replaced; tools that make him look out of date. |

## 4. Positioning

| | What they do | Price | Their marking | **Wizary's line** |
|---|---|---|---|---|
| **علمني Alimni** (grades 7–12, all subjects; fastest grower, +20K installs a month) | AI tutor, photo solver, **photo marking of handwritten answers**, 4,000+ repeated questions | Gold $9.99 a month / $27.99 for 3 months; sold off-store via WhatsApp with Zain Cash and Qi | Generic, every subject, against a model answer; it also **solves** | "They solve and mark every subject. **We only mark grade-9 maths, and every step's mark was set by a maths teacher.** One season pass (25k) costs less than two months of Gold, and it never asks for an account." |
| **أستبق** (grades 9–12) | 19k+ ministerial questions "with model answers from the examination centre"; photo-to-quiz; handwritten answers compared with the model answer | Pro $9.99 / $39.99 a year (USD only) | Whole answer vs model answer | "They compare your answer with the model answer. **We mark each step out of its own marks**, and tell you which step the marker would have refused." |
| **يلا ندرس** (grade 6 to 12) | Full ministerial papers, AI marking per branch with the reason a mark was lost, appeal, teacher tools | Ads; no price shown | Per branch, generic | The closest feature set, but tiny (673 MAU). "Grade-9 maths only, verified per step, sold by your own teacher." |
| **Wizari - وزاري** (free, grades 6–12) | Same name as ours; textbook Q&A, bank, timed mock out of 100 | Free | None | Not a positioning problem, a **naming** one (decision 2). |
| **Abwaab** (licensed by MoE; 19.2M installs, 226K MAU) | Video lessons, bank, "Morshed" plan + WhatsApp check-ins | IQ G9 $20.99 ≈ 31k IQD; access ends with the year | Against model answers, closed types | "Keep your lessons. Wizary is where you **practise on paper and get marked**, your pass doesn't expire if you have to sit round 2, and **there is no account to hack**" (Abwaab's reviews are dominated by account hijacks, census §4.2). |
| **زبيب** (grade 12) | Bank, self-marking, readiness level, plan | $4.99–19.99 | The student marks themself | "Readiness from **marked** work, not from taps." |
| **ManarWay** | AI tutor on the Iraqi curriculum; "practice correction" | Unpublished | Unknown (must be tested by hand) | "We don't explain the book. We mark your paper." |
| **مرماز** | Live teacher classes, quizzes | Outside the store | n/a | "Not another class. The marker after the class." |
| **YouTube teachers** (عباس علي الدراجي 1.31M, علي صادق 5.21M; grade-9 reviews at 1.7M–2.8M views) | Free explanation at massive scale | Free | None | **Not a competitor: the channel.** "Your students watch you. Wizary marks what they write after watching." |
| **Gauth / Photomath / ChatGPT** | Photograph the question, get the answer | Free / $11.99 a month | They solve; they don't mark | "**They solve the question. We mark your solution.**" |
| **Telegram وزاريات** | Free PDFs | Free | None | "The same papers, verified, in order, and marked." |
| **Private tutor** | Explains and checks work | 80k–150k IQD | A person, a few times a week | "Your tutor's marking, every day, for less than one session. **Your tutor can give it to you.**" |

**Our moat, in order** (revised after the census): (1) a grade-9 maths bank where **every step's mark is set by a maths teacher** and every past-paper item links to a dated public source; (2) **teacher wholesale**: no rival sells packs that teachers resell or bundle with a ملزمة (census §4.2); (3) no account, minor-safe by design; (4) the season-pass promise. Photo marking itself is **not** a moat any more: three rivals claim it. None of these is permanent alone. Together, this season, they are.

## 5. Principles

1. **We teach and mark on our own verified questions; we never solve a random photo.** (Rewritten 5 Dec; was "we mark; we don't solve".) Every bank question has a worked solution, a hint ladder that reveals one step at a time, notes on why common steps lose marks, and similar practice. All of it is written once in the content pipeline and checked by a second model and a CAS. Help never extends to an arbitrary photographed question. That keeps it from being a homework-cheating tool, and keeps the AI cost per student near zero.
2. **Paper first.** The exam is on paper. Practice is on paper. The phone is the marker, not the notebook.
3. **Every number has a maximum.** `6 / 10`, never `6`. The mark tally is the hero of every result.
4. **Earned, not tapped.** Readiness, the parent card and the plan move only on marked work.
5. **Show the lost mark, then the fix.** A result that says "good job" without one concrete lost step is a failed result.
6. **Motivate with marks recovered, not points.** No streaks that reset, no XP, no confetti, no mascots (DESIGN.md). The motivating numbers are weeks left, marks recovered, readiness and your own last papers.
7. **Never against other students.** No leaderboards between children, in any concept, for anyone. Ranking is only against your past self.
8. **Access never shrinks on failure.** One pass covers round 1, round 2 and the special round.
9. **Collect nothing.** No names, phones, emails, schools or faces. PIN plus device. Photos deleted after marking. This is also a selling point: no account means nothing to hijack, the top complaint in Abwaab's reviews.
10. **History, never prediction.** Never «مرشحات», «توقعات», "predicted questions" or "leaks". The exam map is dated history only.
11. **Quiet during the exam.** The internet is cut during exam hours; our job ends the evening before each paper.
12. **Cheap phone, patchy data.** Fast on a mid-range Android, photos resized on the phone, the next day cached.

## 6. The A-to-Z journey

Two entry points, one spine. This season (Dec 2026–Oct 2027) the entry is **"the last months"**; September mode starts in Sep 2027.

| # | When | Moment | What the student sees | What it proves | Who else |
|---|---|---|---|---|---|
| 0 | Sep–Oct (from 2027) | **Chapter mode.** The teacher recommends Wizary as the class tool. | Chapters in textbook order; marking on each chapter as it is taught. | That marking works on today's homework. | Teacher buys a pack. |
| 1 | Discover (Dec–Feb, the main window opens at mid-year exams) | A teacher's Telegram post «جرّب تصحيح ورقتك», or a friend's shared result card. | A link. No sign-up, no app store. | n/a | Teacher. |
| 2 | Minute 0–10 | **Diagnostic** «أين أنت الآن؟»: 7 short questions, one per chapter, on paper; **one photo marked free**. | "You got 3 / 5. You lost 2 marks on the step where you divide by −2 and forget to flip the sign. Here is the fix." | **First real lost mark in under 3 minutes.** | n/a |
| 3 | Minute 10 | **The plan.** "23 weeks to the exam (20 May, ASSUMED until announced)." Chapters ordered by the diagnostic and by marks weight. | Today's 5 appears; readiness per chapter starts. | A finite path. | n/a |
| 4 | Daily, 15–25 min | **The daily loop.** Today's 5 (due mistakes first) → solve on paper → photograph 1–3 → marked step by step → lost steps go to the notebook → back in 3, 7, 14 days. | Readiness per chapter moves; "marks recovered this week". | Learning, visibly. | n/a |
| 5 | Weekly | **Parent card.** The student taps «أرسل لأهلي»: a WhatsApp link to a card with days practised, marked answers, marks recovered, the chapter improving and the next weak one. No name. | n/a | **The buying moment.** | Parent. |
| 6 | When the free limit bites, or after the card | **Pay.** Season pass from the teacher (cash, PIN) or a wayl link (Qi / FIB / ZainCash). | PIN binds to 2 devices. | n/a | Parent, teacher. |
| 7 | From March, weekly; April–May, twice a week | **Mock papers.** A full past paper on paper under the timer, every answer photographed, marked out of the paper's total. | "Your last papers: 54 → 61 → 68." Where the marks went, by chapter. | Readiness, under time. | Parent card shows the trend. |
| 8 | Exam fortnight (round 1 ≈ 20 May) | **Quiet mode.** No new content. Per paper: "Tomorrow is maths: your 5 most-lost steps." Works offline. | One short list. | Calm. | n/a |
| 9 | Late June | **Results.** An optional, anonymous "how did it go?". Passed: congratulations, nothing to buy. Not passed: **the round-2 track opens by itself**, same pass, plan rebuilt to 26 Aug. | A new countdown. | The promise kept. | Parent. |
| 10 | Aug–Sep, Oct | **Round 2 (26 Aug–12 Sep) and special round (4–14 Oct).** Same loop, weak chapters only. | n/a | n/a | n/a |
| 11 | After the last round | **Exit.** The pass ends. One tap deletes everything. | n/a | Trust. | n/a |

## 7. v1 and later

The team has built M0–M7 (`docs/STATUS.md`). v1 is "the last months" season, ready by **31 Jan 2027**.

| | v1 (by 31 Jan 2027) | Later |
|---|---|---|
| **Keep** (built) | PIN + 2 devices; photo marking against verified solutions; cache by hash; budgets; mistakes notebook + Leitner review; review queue; teacher packs + wayl webhook; landing. | n/a |
| **Change** | **Home = the plan** (weeks left, readiness per chapter from marked work, today's 5). **Mock = photographed and marked**, not self-marked. **Exam map off the home screen**, a history page only until the backtest passes. **Tutor «ليش؟» only on a marked step.** Free tier = 1 marking a day, Haiku. Caps = 10 a day, 250 a season. | n/a |
| **Add** | Diagnostic (no sign-up, 1 free marking). Weekly parent card (shareable link, no data, expires). Capture guide + crop. Round-2 track. Quiet mode. Offline cache of the next day. Teacher "class pulse" (aggregate only, see §12). | n/a |
| **Defer** | n/a | Full teacher class view and assigning sets (Concept C, after the money gate). Other grade-9 subjects (physics, chemistry, English first). Schools. Grade 12. Native Android app. Carrier billing. September chapter mode (Sep 2027). |
| **Never** | n/a | Solving arbitrary photographed questions. Predicted questions. Leaderboards between students. Collecting names or phones. Expiring access on failure. |

**Content bar to sell:** 6 complete past papers (3 years × 2 rounds) verified by a teacher, covering every chapter. 400+ questions is the target, not the floor.

**Gates before any sale** (rewritten 5 Dec, `PLAN-2027.md` §G.3):
- **G1:** the AI pipeline's final answers agree with the CAS on ≥ 98% of items, and Zaid's sample finds no wrong solution.
- **G2:** ≥ 90% of deliberately planted errors are caught at the right step.
- **G4:** ≥ 1,000 weekly active students and ≥ 100 paid passes by 30 Apr 2027.

No teacher gates.

## 8. Business model and pricing (IQD)

**Model:** the student uses it, the parent pays, the teacher sells. One **season pass**, paid once, valid through round 1, round 2 and the special round. No subscriptions: wayl cannot do them, families buy for the exam rather than the month, and a monthly price puts a churn decision in front of the parent twelve times. Prices are ASSUMED until 2 teachers and 5 parents have reacted (decision 4).

| SKU | Buyer | Price | Includes | Why this price |
|---|---|---|---|---|
| **Free** | Everyone | 0 | Bank, plan, notebook, self-marking, diagnostic, **1 photo marking a day** (Haiku), parent card | Proves value; capped cost. |
| **Season pass, grade-9 maths** | Parent (wayl link) | **25,000** | 10 markings a day, 250 a season, mock papers, round 2 and special round | Below Abwaab G9 (≈ 31k), a fraction of one month of tutoring (80k–150k), far below the 66k HEPIQ backlash line. |
| **[superseded: no wholesale]** Season pass via a teacher | Teacher, resold | Wholesale **10,000 / 9,000 / 8,000** per PIN (packs of 25 / 50 / 100 = 250k / 450k / 800k, as built); suggested resale **20,000** | Same as above | The teacher's 10k–12k margin pays for distribution; the parent pays less than direct. |
| **Last 90 days** | Parent, from 20 Feb | **15,000** | Same pass, same end date | For late starters. |
| **Round 2 only** | New buyers, Jun–Oct | **10,000** | Rounds 2 and special | Existing pass holders pay nothing: the kept promise is the marketing. |
| **[superseded]** Class pulse (teacher) | — | — | — | Dropped under the solo rule. |
| **School licence** | Private schools | Later (2028) | n/a | Needs a sales motion. |

**Payment rails:** cash to the teacher (≈ 85% of Iraqi payments are cash, REPORTED), and wayl links for parents (Qi, FIB, ZainCash behind them). No Apple/Google IAP in v1. Amounts are integer IQD; the wayl webhook takes the amount from our database.

**Revenue sense check (ASSUMED):** 10,000 passes × ≈ 10k net = 100M IQD ≈ $67k a season at 1,500 IQD/USD.

## 9. Cost

**AI is the only cost line that matters.** Cloudflare stays on the free tier to about 5,000 active students, then about $5 a month to 10,000 (a paid plan is Zaid's decision; `AGENTS.md` Money).

| Item | Value | Basis |
|---|---|---|
| One marking, Haiku 5.5 | ≈ $0.00065 | Photo resized on the phone to 1,092 × 1,456 (2,028 image tokens), instructions cached, 700 output tokens |
| One marking, Sonnet 5.5 | ≈ $0.0128 | Same |
| **One marking, routed** (Haiku first; Sonnet on low confidence or appeal, ≈ 25%) | **≈ $0.004** | Only if Haiku passes the 50-item gate on its own; otherwise Sonnet-only and the caps tighten |
| A cache hit (same photo) | $0 | Built |
| «ليش؟» on a marked step (Haiku) | ≈ $0.0005 | 30 a day cap (built) |
| Typical paid student (60 markings) | ≈ $0.24 | 2% of wholesale |
| **Ceiling per pass (250 markings)** | **≈ $1.00** | ≈ 15% of 10k wholesale ($6.7); worst case |
| One full mock paper (≈ 6 photos) | ≈ $0.024 | Counts against the daily cap |
| Free device (1 a day, Haiku) | ≈ $0.02 a month | 10,000 free devices ≈ $6.5 a day |
| Global daily ceiling | 3,000 calls a day (built) | Claude Console spend cap set at or below it |

**Target:** AI cost under 10% of net revenue per paid student. Levers in order: mark only bank questions → resize on the phone → Haiku first → cache by hash → per-PIN, per-device and global caps.

**Per concept** (the concepts differ in how many markings they generate, §12):

| | Markings per active paid student per season (ASSUMED) | AI per student | Notes |
|---|---|---|---|
| A, Daily coach | 60–120 | $0.24–0.48 | Spread daily; smooth load |
| B, Exam simulator | 12–20 papers × 6 = 72–120 | $0.29–0.48 | Peaky: Friday evenings and May |
| C, Teacher-powered | 60–120 + class quizzes (teacher-paid) | $0.24–0.60 | Batch marking can use the 50% Batch API (overnight is fine for homework) |

## 10. Metrics

**North star: marked answers per active student per week** (target ≥ 5 in season). It counts the one thing only Wizary does, and it predicts both learning and willingness to pay.

| Stage | Metric | Target (ASSUMED until the first cohort) |
|---|---|---|
| Activation | Visitors who finish the diagnostic marking | ≥ 40% |
| Activation | Median time to first marked result | < 3 min |
| Trust | Planted-error test: errors caught at the right step (50 items, no teacher) **[changed 5 Dec]** | **≥ 90%** (gate G2); the agreement rate between double-markings is published weekly |
| Trust | "Report a mistake" per marking | < 2% |
| Habit | D7 return among students with ≥ 1 marking | ≥ 35% |
| Habit | Days practised per active week | ≥ 4 / 7 |
| Learning | Notebook items later answered with full marks | ≥ 60% of retried items |
| Learning | Mock score trend over 3 papers | Up for most active students |
| Buyer | Parent cards opened per active student per week | ≥ 1 |
| Money | Free → paid among devices that hit the daily limit 3+ times | ≥ 5% |
| Money | **[superseded]** Paid passes by 30 Apr 2027 (gate G4) | ≥ 100, with ≥ 1,000 weekly active |
| Money | PIN sell-through (activated / sold) | ≥ 70% |
| Cost | AI cost / net revenue per paid student | < 10% |
| Promise | Round-2 students active in August | Track |

**Measured without personal data:** counts per PIN and per hashed device, aggregated daily. No third-party analytics.

## 11. Risks

| # | Risk | L / I | Mitigation |
|---|---|---|---|
| 1 | **Marking accuracy on Arabic handwriting and maths notation** (transcription is the main failure in the research) | High / fatal | Capture guide + crop; mark only verified items; show uncertainty («غير متأكد من هذه الخطوة»); appeal to teacher review; **the 50-item gate before any sale**. |
| 2 | **Rivals already mark handwriting** (علمني, أستبق, يلا ندرس; ManarWay claims "practice correction"). علمني grows +20K installs a month with local payment rails. | **Certain** / high | Never pitch "AI marks your photo" alone. Pitch per-step marks set by a teacher, grade-9 maths depth, teacher wholesale. Test علمني, أستبق and يلا ندرس by hand on the same 10 handwritten solutions (decision 7). Re-check monthly. |
| 2b | **Name collision**: "Wizari - وزاري" (free, live since Aug 2026) holds both store listings and wizari.org. | Certain / medium | Decide the name before any public launch (decision 2). |
| 3 | **Organic distribution is too slow** (no teacher channel; rivals started earlier) | High / fatal | SEO pages per past question, daily short video, share cards and referrals; gate G4 decides whether to keep adding subjects (`PLAN-2027.md` §G.2). |
| 4 | **Free gravity** (ChatGPT, Gauth, free PDFs) | High / high | "We mark, we don't solve." The first marking must find a real lost mark. |
| 5 | **Regulation** (MoE licensing; parliament hostile to paid platforms) | Medium / high | Low price; never expire on failure; never "official"; one lawyer conversation (decision 10). |
| 6 | **Leak association** | Low / fatal | No predictions; dated history only; quiet mode during exams; nobody near exam committees. |
| 7 | **AI-verified content is wrong, or our mark split differs from the ministry's** | Medium / high | Two models + a CAS + Zaid's 10% sample; students' reports hide an item after 3; never claim the exact ministry split (`PLAN-2027.md` §D.3). |
| 8 | **AI cost blowout** | Low / medium | Haiku-only free tier; caps built; Console spend cap. |
| 9 | **Payment friction** (cash economy; no teacher cash route) | High / medium | wayl links (Qi, FIB, ZainCash); a family gift code; accept the lower conversion. |
| 10 | **Minors' privacy** (a parent card or a photo leaks identity) | Low / high | No names anywhere; photos deleted after marking; card links unguessable and expiring; teacher sees PIN numbers only. |
| 11 | **Seasonality** | Certain / medium | Accept it; round-2 tail; more subjects and grade 12 later. |
| 12 | **Readiness misread as a prediction** ("you will get 68") | Medium / medium | Readiness describes your own marked work, never the paper; copy says «جاهزيتك من أوراقك المصحّحة». |

## 12. The concepts and the recommendation

Three genuinely different answers to "how does Wizary deliver the vision?" Full write-ups: `docs/product/concepts.md`. Prototypes: `/concepts/a/`, `/concepts/b/`, `/concepts/c/`, compared at `/concepts/`.

| | **A. Daily coach** (المدرّب اليومي) | **B. Exam simulator** (محاكي الوزاري) | **C. Teacher-powered** (مع أستاذك) |
|---|---|---|---|
| Thesis | Small daily marked practice, planned to exam day, beats cramming. | Full papers under exam conditions, marked like the ministry, are the best practice and the best proof. | The teacher already owns the student's attention and the parent's trust; make Wizary the teacher's marking assistant. |
| Unit of value | Today's 5 | This week's paper | This week's class set |
| Best for | Ali; the parent | Zahraa; April–May | Ustadh Mustafa, then his class |
| Build on what exists | Most (home, notebook, review are built) | Medium (mock exists; needs multi-photo marking) | Least (new teacher surface, class model) |
| Biggest risk | Habit fatigue | Too heavy for weak students; peaky cost; يلا ندرس already sells full-paper simulation | Two-sided cold start; teacher becomes the bottleneck |

**Recommendation: build A as the product, with B's paper ritual as its spring phase and a thin slice of C as the sales hook.**

- **A is the spine** because the vision is a loop ("fix it until it sticks"), the loop needs daily contact, and most of A is already built.
- **B becomes a phase, not a product:** from March the plan schedules a Friday paper; in April–May, two a week. A weak student (Ali) never meets a 2-hour paper in week one.
- **[superseded 5 Dec]** C (teacher hook and creator partner) is dropped under the solo rule. Its idea survives only as a public, name-free "where students lose marks this week" post for our own channels. For grade 12, B matters more: one full subject paper a week from March (`PLAN-2027.md` §F).

## 13. Conflicts between the reports, resolved

| # | Conflict | Sources | Resolution | Why |
|---|---|---|---|---|
| 1 | Free tier: 3 markings a day (PRD §7, built) vs 1 a day, Haiku only (discovery §5.2) | PRD, STATUS M2, discovery | **1 a day per device, Haiku, plus the diagnostic marking.** | 10,000 free devices at 3 a day on Sonnet would cost ≈ $380 a day. One a day is also the habit ("today's marking is waiting"). |
| 2 | Marking model: Sonnet (built) vs Haiku first, routed (discovery §8.2) | STATUS M3, discovery | **Routed, conditional:** Haiku first only if Haiku passes the 50-item gate on its own; otherwise Sonnet only with tighter caps. | 3× cheaper with the same trust bar. |
| 3 | Caps: 20 a day, 400 a season (built) vs 10 a day, 250 a season (discovery §8.3, brief) | STATUS M2, discovery | **10 a day, 250 a season.** | At 400 on Sonnet, AI could eat 77–97% of wholesale. 250 routed ≈ $1 ceiling. |
| 4 | Price: ~15k retail (PRD) vs 20–25k (discovery) | PRD §8, discovery §5.2 | **25k direct, 20k suggested via teacher, 10k/9k/8k wholesale (as built).** | 15k leaves the teacher almost no margin over 10k wholesale; 25k is still below Abwaab G9 and a fraction of tutoring. |
| 5 | Exam map: a core pillar (PRD §1) vs history page only (discovery §7) | PRD, discovery | **History page, off the home screen**, until the backtest passes. | The map invites "which questions will come", the one framing that can sink us. |
| 6 | Mock: self-marked (built, to save AI) vs photographed and marked (discovery) | STATUS M6, discovery | **Photographed and marked**, inside the daily cap (one paper ≈ 6 markings). | A self-marked mock proves nothing to the student or the parent. |
| 7 | "A streak of marked work" (discovery journey) vs "no streaks" (DESIGN.md) | discovery §4.4, DESIGN.md | **Days practised this week (n / 7)**, never a counter that resets. | DESIGN.md wins on looks; a resetting streak punishes the student who had a power cut. |
| 8 | Parent dashboard "not in v1" (PRD §12) vs weekly parent card (discovery) | PRD, discovery | **Weekly parent card as a shared link, no account.** | The parent is the buyer; this is the buying moment. A link needs no data. |
| 9 | Tutor for any question (PRD §1) vs only on a marked step (discovery) | PRD, discovery | **Only on a marked step.** | Keeps cost and scope tight; "why did I lose this mark" is the question that matters. |
| 10 | Exchange rate 1,400 (board docs) vs 1,516 (VERIFIED 4 Dec) | research, discovery | **1,500 for planning.** | Close to market; round number. |
| 11 | "Premium and motivating" (founder brief) vs "not gamified" (DESIGN.md) | brief, DESIGN.md | **Motivation from real numbers:** weeks left, marks recovered, readiness, your own last papers. Depth from type, the tally and motion, not stickers. | Respects a 14–15-year-old; nothing to reset or lose. |
| 12 | Unverified items hidden (PRD §3) vs samples shown with a label (STATUS M1) | PRD, STATUS | **Samples labelled «نموذج تجريبي» until the first verified paper, then hidden** (`SHOW_SAMPLES=0`). Prototypes use sample questions with the label. | Both rules, in time order. |
| 13 | "The open gap is handwritten working marked step by step; أستبق marks only closed types" (founder brief, discovery §2.1) vs three apps already photo-marking handwriting (census, 4 Dec, from store pages) | brief, discovery, census | **The census wins; the gap narrows to per-step marks set by a teacher, grade-9 maths only, sold through teachers.** | The census read the stores the same day and is newer; أستبق's store copy now says "photograph it in your handwriting". |
| 14 | Brand: open question (discovery Q12) vs a live app named "Wizari - وزاري" (census) | discovery, census | **Choosing a name moves to decision 2.** | Same Arabic word in search and word of mouth. |

## 14. Decisions for Zaid

**Superseded by `PLAN-2027.md` §H (5 Dec 2026).** Those decisions replace the list that was here. The ones that still stand from it:
- the name (now recommended: خطوة);
- the free tier of 1 marking a day and the caps of 10 a day and 250 a season;
- the parent card;
- a legal check on licensing (desk research only, under the solo rule);
- Workers Paid at about 5,000 active students.

Interviews, the verifying teacher and teacher pricing are gone under the solo rule.

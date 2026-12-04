# Wizary (وزاري): product discovery and strategy

**Date:** 4 Dec 2026 · **Scope:** grade 9 (الثالث المتوسط), maths first · **Status:** discovery, not committed.

**Builds on:** `docs/product/research.md` (a copy of `iraqi-saas-validation/docs/research-2026-11/wizary.md`), `docs/product/PRD.md` and `docs/STATUS.md`. Their findings are reused here, not repeated. The data foundation, the leak politics, the OCR options and the three gates are all in `research.md` §1–§3 and §9.

**Why this document exists.** The founder says the product lacks vision and direction. The diagnosis below is that the build went from "what can we make" (bank + marker + map + tutor) to code before deciding **whose year we are changing, and how**. M0 to M7 are built (STATUS, 4 Dec), but none of the three gates in `research.md` §9 has run. This document fixes the direction first, then says what to keep, change and add.

---

## 0. How to read the evidence

| Tag | Meaning |
|---|---|
| **VERIFIED** | I opened the primary source this session. URL given. |
| **REPORTED** | From a search-result summary of a news site, store listing or secondary source; the page itself could not be opened. URL given. |
| **PRIOR** | Taken from `research.md` (27 Nov 2026), with the tag it carried there. |
| **TEARDOWN** | From the coordinator's teardown of the four apps the founder found (search snippets; store pages were blocked). |
| **ASSUMED** | My inference or estimate. No source. Every number tagged ASSUMED is a placeholder to replace with real data. |

> **Method.** Early in the session only Anthropic's docs could be opened; later the network opened and I fetched the key primary pages with curl and marked them **VERIFIED**:
> - the Iraq App Store pages of أستبق, Abwaab, زبيب and مرماز, the US pages of Abwaab and Gauth;
> - StatCounter;
> - the exam-date news pages (Kalima, Eco Iraq, Al-Ain, Shofnews, aboutmsr);
> - the ملازمنا Telegram preview;
> - the exchange rate.
>
> Some hosts still refused (ina.iq, OpenSooq and AGBI returned 403), so those stay **REPORTED**. Cloudflare prices come from Cloudflare's docs tool (VERIFIED). The web-search budget ran out before wayl fees and carrier billing were checked (§11).
>
> **Exchange rate:** 1 USD = **1,516 IQD** on 4 Dec 2026 (VERIFIED, [open.er-api.com](https://open.er-api.com/v6/latest/USD)); conversions below use **1,500**. Earlier board docs used 1,400.

---

## 1. The exam and the student's year

### 1.1 How the grade-9 ministerial exam works

| Fact | Detail | Tag |
|---|---|---|
| Round 1, 2025–26 | Started **Wednesday 20 May 2026** at 07:00 Baghdad time (GMT+3), inside and outside Iraq, for the Arabic, Kurdish, Turkmen and foreign-studies streams. If an exam day falls on a public holiday, that paper moves to the next day. (Ministry statement of 19 May 2026.) | VERIFIED ([Eco Iraq](https://www.ecoiraq.net/news/37981), [Kalima](https://kalimaiq.com/news/details/61830)) |
| Round 1, 2024–25 | Also started 20 May 2025. Subjects listed: Arabic, maths, English, social studies, physics, chemistry, biology. | REPORTED ([aboutmsr](https://aboutmsr.com/تعديل-جدول-امتحانات-الدراسة-المتوسطة/)); Islamic studies is probably also examined (ASSUMED) |
| Round 2 (الدور الثاني) | **26 Aug to 12 Sep 2026** (grades 9 and 12). A student who passes it moves on to grade 10 (الرابع الإعدادي). | VERIFIED ([Al-Ain, 10 Aug 2026](https://al-ain.com/article/second-round-exams-iraq-schedules)); progression REPORTED ([dostor](https://www.dostor.org/5299741)) |
| Special round (الدور الخاص) | Grades 9 and 12, **4 to 14 Oct 2026**, moved by the permanent exams committee after a cabinet holiday. | VERIFIED ([Shofnews, 29 Sep 2026](https://shofnews.com/139752/)) |
| Third round | The ministry announced in 2022 that the third round would stop. Later rounds still appear under other names (تمهيدي, خاص). | REPORTED ([Al-Fanar 2022](https://al-fanarmedia.org/2022/02/decision-to-end-third-chance-exams-creates-confusion-in-iraqi-schools/)) |
| Cohort | More than 900k students in round 1 of 2025–26; 391,939 in round 2. 2024–25: 665k–674k. | PRIOR (REPORTED) |
| Results | Published by governorate through the ministry and the «نتائجنا» and «نجاح» portals, searched by exam number. 2025 round 1 was expected around 21–23 Jun. | REPORTED ([dostor](https://www.dostor.org/5225011), [al-ain](https://al-ain.com/article/iraq-third-intermediate-results-2026)) |
| What a good score unlocks | Selective schools exist: المتفوقين, المتميزين, ثانويات كلية بغداد. The July 2026 المتفوقين cycle I could open covers **pupils (تلاميذ)**: application 9–31 Jul 2026; minimum average **95%** (665 marks for two Kirkuk school groups); achievement test on 9 Aug 2026 in Arabic, English, maths and science. **That looks like the grade-6 → intermediate route, not grade 9.** You may not apply to المتفوقين, المتميزين and كلية بغداد at the same time. What grade 9 unlocks for the preparatory stage is **not verified**. | VERIFIED ([aboutmsr](https://aboutmsr.com/التقديم-الإلكتروني-لمدارس-الم/)); grade-9 route UNVERIFIED ([Shafaq](https://shafaq.com/ar/مجتـمع/التربية-تعلن-ضوابط-التقديم-الى-مدارس-المتميزين-وثانويات-كلية-بغداد)) |
| Streams | After grade 9, students go into preparatory school (scientific or literary, split in grade 10 or later) or vocational school (مهني). Grade-12 vocational had 87,134 candidates in 2026. | REPORTED ([dostor](https://www.dostor.org/print.aspx?id=4963253)); PRIOR |
| Pass mark, weight of the year's coursework (السعي السنوي), the score that the scientific stream or المتميزين needs | **Not found.** One university lecture mentions a 51%-per-subject rule but says it was cancelled. | UNVERIFIED ([UoBabylon](https://cdnx.uobabylon.edu.iq/lectures/qxMPGVYROEGsr669Jww.pdf)); see the open questions |
| Maths paper format (duration, total marks, question count, choice between questions) | Not verified. The app's mock exam currently guesses 3 minutes per mark (STATUS M6). | **Open question 1** |
| Exam-day context | Internet shutdowns during exam hours (outside Kurdistan) continued through 2025. During exam season the ministry also cracks down on teachers who give private lessons. | PRIOR; REPORTED ([964media](https://en.964media.com/35864/)) |

**What this means for the product.**
1. Grade 9 has **three chances** a year: May, late August and October. A student who fails maths in May has a second three-month season. **The product's season must run until round 2**, which the PIN already does (PRD §8). It is also a clean, honest second sale: «كمّل للدور الثاني».
2. Selective schools and the scientific stream (exact grade-9 thresholds unverified) give an ambitious minority a reason to chase marks, not just a pass. Most students and parents care about passing in round 1 and avoiding a summer of round 2. **The pitch has to work for both.**
3. Because the internet is cut during exam hours, the product cannot be an exam-night tool. Its job ends the evening before each paper.

### 1.2 Pressure and the role of parents

- **Parents pay and push.** Families of grade-12 students are under financial pressure to secure their child's success (REPORTED, [Education International](https://www.ei-ie.org/en/item/27509:iraq-government-must-revise-national-examination-questions)). An Iraqi study links pressure from students and parents to the race for prestigious colleges such as medicine (REPORTED, [IASJ 2025](https://iasj.rdd.edu.iq/journals/uploads/2025/09/28/73ab538c23986d7049cf2ff3c0d6e3c7.pdf)). Shafaq calls it «هوس كليات القمة» (REPORTED, [Shafaq](https://shafaq.com/ar/تقارير-وتحليلات/هوس-كليات-القمة-يضغط-على-الطلبة-العراقيين-وعوا-لهم-والنتا-ج-هي-الفيصل)). That is grade 12, but grade 9 feeds the stream choice and selective schools (thresholds unverified), so the same pressure plausibly starts there. For grade 9 specifically this is ASSUMED.
- **Teachers sell tutoring to their own students.** Parents complain that public-school teachers push students to pay for lessons after school (REPORTED, [Al-Fanar 2014](https://www.al-fanarmedia.org/?p=1476); old). The ministry treats exam-season tutoring as unfair and a burden on families (REPORTED, [964media](https://en.964media.com/35864/)).
- **Parents can't see progress.** They pay for a tutor, a ملزمة and sometimes an app, but have no picture of where the child actually stands until the result. This is ASSUMED, a hypothesis to test in interviews, and it is the job the parent hires us for (§4).
- **Paid platforms are under political scrutiny.** Parliament has said platforms "drain" students (PRIOR). Students complain to the Parliamentary Education Committee that they lose purchased lectures when they fail or repeat a year, because subscriptions last one academic year (REPORTED, [Shafaq](https://shafaq.com/en/society/Students-demand-protections-against-Iraqi-E-Learning-monopolies)). **Design rule: a pass bought for May keeps working through rounds 2 and the special round.** Never take content away from a student who failed.

### 1.3 The parallel world: tutors, ملازم, Telegram and YouTube

| Channel | What it costs or looks like | Tag |
|---|---|---|
| Private tutor, grade 9 | OpenSooq ads: **150k IQD** (grade 9, "100% pass last year, first day free"), **100k IQD** (Arabic and English, grades 9 and 12, in-person in Saidiya), 80k IQD (English, Basra). The period (per month, per course?) is not clear in the snippets. | REPORTED ([OpenSooq](https://iq.opensooq.com/ar/search/283397042)) |
| Tutoring per subject, grade 12 | Households pay **200,000–2,000,000 IQD per subject**. | PRIOR (Qubool `HANDOFF.md` §9; not re-verified) |
| ملازم (study booklets) | Single used booklet ~30k IQD; a full grade-12 scientific set 102k–120k IQD; per-subject parts 3k–6k IQD. These are second-hand resale ads, not shop prices. | REPORTED ([OpenSooq](https://iq.opensooq.com/ar/search/282200604)) |
| Textbooks | The MoE printing budget is about one third of earlier levels; it relies on recycled books. | REPORTED ([Shafaq](https://shafaq.com/ar/مجتـمع/التربية-العراقية-تخصيصات-طباعة-الكتب-تعادل-ثلث-المبالغ-السابقة)) |
| Telegram | ملازمنا **1.09M subscribers** (4 Dec 2026); Muaid92 334k and teacher_mh 275k (Aug 2026, overlapping). Free وزاريات PDFs and teacher announcements. | VERIFIED ([t.me/s/mlazemna](https://t.me/s/mlazemna)); others PRIOR |
| YouTube | Iraqi teachers post full grade-9 maths courses chapter by chapter, e.g. "رياضيات الثالث المتوسط \| حل تمارين تاكد من فهمك" (channel radhwan_alameri). I found no ranking of the most-followed teachers. | REPORTED ([vidIQ](https://vidiq.com/youtube-stats/channel/@radhwan_alameri/videos/)) |
| Free وزاريات apps | سجاج 486k installs (grade 12); ar2dev one app per subject and grade, including grade 9 (21k–240k). | PRIOR |

**Reading.** Explanation is abundant and free (YouTube, Telegram, classes). Past papers are abundant and free (apps, Telegram). **What a family pays real money for is a person who checks the child's work**, and that is what a tutor does in practice. ASSUMED, but it fits the prices: a tutor costs 10 to 100 times more than a ملزمة. Photo marking is the one piece of the tutor's job that software can now do for a fraction of the cost.

### 1.4 A grade-9 student's year, month by month

The exam dates are REPORTED (above). The rest of the calendar is **ASSUMED** from the general Iraqi school year; confirm it with 3 teachers.

| Month | What happens | What the student needs | Wizary's role |
|---|---|---|---|
| Sep–Oct | School starts; books may be missing; tutors sign students up. | Get organised. | Low season. Teachers decide which tools to recommend, so **sell to teachers here**. |
| Nov–Dec | Monthly exams, first term. | Keep up with chapters. | Chapter practice and marking as chapters are taught. |
| Jan–Feb | Mid-year exams, then the mid-year break (ASSUMED late Jan to Feb). | First fright: "I'm behind." | **Main sales window opens.** Diagnostic: "where do I stand?" |
| Mar–Apr | Second term; ملازم and وزاريات practice intensify; tutoring peak. | Past papers, lots of them, and feedback. | **Core season.** Daily marked practice, mistakes notebook. |
| Late Apr–mid May | Classes end; the year's coursework mark is set; full-time revision. | Full papers under time; nerves. | Timed mock papers; last-weeks plan. |
| 20 May ± (round 1, ~2 weeks) | Papers, one subject at a time; internet cut during exam hours. | Calm; the right chapters the night before. | Quiet mode: "tomorrow is maths: revise these 5 mistakes". No new content. |
| Jun–Jul | Results (late Jun); selective-school applications (Jul; grade-9 route unverified). | Relief, or round-2 planning. | Round-2 track for anyone who needs it. |
| Aug–Sep | **Round 2, 26 Aug–12 Sep**. | Second chance. | **Round-2 season**: same pass, focused on their weak chapters. |
| Oct | Special round, 4–14 Oct. | Last chance. | Same. |

**Timing today:** it is 4 Dec 2026. If round 1 of 2027 again starts around 20 May (ASSUMED, as in 2025 and 2026), there are **about 24 weeks** left. This season's entry point is therefore the "last months" journey, not September.

---

## 2. Competitors and benchmarks

### 2.1 Iraqi players

| Player | Promise / what is unique | Core loop | Business model and price | Traction | Students love / hate | Steal / avoid |
|---|---|---|---|---|---|---|
| **أستبق: امتحان وزاري و مراجعات** (NextForLab) | Grades 9–12. **18,000+ real ministerial questions from 1985 to 2025, "with model answers from the examination centre" (مركز الفحص)**. Upload a file or **photograph pages of a book, ملزمة or notebook** (or video or audio) and AI turns them into an interactive exam. **"The app marks your answer instantly and shows your mistakes and lost points."** Question types: multiple choice, true/false, fill in the blank. | Bank or your own material → quiz → instant AI marking. | Free; **Pro $9.99 and $39.99** (Apple IAP, USD). | **4.3★, 144 ratings** (Iraq store, 4 Dec 2026). | Useful; bugs ("السؤال لا يظهر"); recent fixes to subscription and payment. | **Closest rival, and already claims AI marking.** Its marking is on closed question types (MCQ/TF/blank), not on **handwritten working against the mark split**. Someone must test it by hand (open question 6). Steal: photo-to-quiz. Don't compete on bank size. Check the "examination centre" model-answer claim; if true, it is a better key source than teacher solutions. | VERIFIED ([Iraq store](https://apps.apple.com/iq/app/id6757710869)) |
| **Abwaab** (Jordan) | Grades 4–12. Animated video lessons; "the largest question bank in the region" with instant feedback against model answers; timed exams; **"Abwaab Morshed": a weekly schedule, progress reports and WhatsApp contact**. **MoE nationwide e-learning licence since Oct 2025.** | Watch lesson → practise → Morshed check-ins. | **"IQ G9" $20.99** (≈ 31k IQD); IQ G10 Science $20.99; Live sessions $79.99 (US store IAP list). Subscriptions last one academic year, a source of complaints. | **4.3★, 6.1k ratings; #22 in Education, Iraq store** (4 Dec 2026). ~$27.5M raised; 12M downloads and 500K+ subscriptions across markets; bought Apex and Eduact in 2026 (TEARDOWN). | Complaints: losing access after failing or repeating a year. | Steal: Morshed is a paid human-plus-plan layer, which proves the "plan + report" job. Avoid: expiring access, USD IAP. | VERIFIED ([Iraq store](https://apps.apple.com/iq/app/abwaab/id1623367993), [US store](https://apps.apple.com/us/app/abwaab/id1623367993)); REPORTED ([MEA Tech Watch](https://meatechwatch.com/?p=36579), [Shafaq](https://shafaq.com/en/society/Students-demand-protections-against-Iraqi-E-Learning-monopolies)) |
| **زبيب: رفيق السادس الإعدادي** (Sajjad Alhusseini) | Grade 12 only. Bank by subject, chapter and topic. **The student marks their own answer** («زبيب يخليك تقيم إجابتك»), and a **readiness level** updates from it. A study plan the student can edit (Oct 2026 update). | Answer → self-mark → readiness. | Free; Plus **$4.99–19.99** (monthly $4.99; season tiers "26" and "27"). | **4.5★, 341 ratings; #167 in Education, Iraq store**. | Liked; one review asks for films "to take a rest". | **Steal the readiness level and the plan**, but earn readiness from *marked* work, not self-marking. Its self-marking is exactly the gap photo marking fills. | VERIFIED ([Iraq store](https://apps.apple.com/iq/app/id6758787542)) |
| **مرماز اكاديمي** (Mustafa Hameed Ibrahim, since 2022) | "Elite teachers" via live video lectures; mock exams, daily quizzes, a Q&A bank; live classes; competitions; PDF downloads. | Teacher-led live classes. | Free on iOS with no IAP listed (payment presumably outside the store; ASSUMED). | **3.6★, 307 ratings; #58 in Education, Iraq store**; ~198K Android installs, ~5.3K MAU (TEARDOWN, AppGoblin). | Mixed; one review complains of piling backlog. | Shows teacher-led platforms sell outside Apple IAP. Don't compete on live video. | VERIFIED ([Iraq store](https://apps.apple.com/iq/app/id6443971063)); TEARDOWN |
| **ManarWay** | AI tutor on the Iraqi curriculum; 3D labs; **"on-the-spot practice correction"**; runs on a phone. | Ask the AI tutor; practise. | Pricing not published. | 500+ sign-ups and ~6,000 visitors in the first 2 weeks (company-sourced). | Too new to say. | **Biggest unknown.** "Practice correction" may overlap with photo marking. Someone must try it by hand before Wizary launches (open question 6). | REPORTED ([Iraq Business News](https://www.iraq-businessnews.com/2026/10/29/new-ai-tutoring-platform-for-iraqi-students/), [Entrepreneur ME](https://mena.entrepreneur.com/?p=42973)) |
| **منصة أستاذي / Ostathi** | Ostathi is a Microsoft-backed online tutoring marketplace (UniHouse), launched in Jordan; Iraq is only "planned". Tutors set their own fees. The closest Iraqi name found is **منصة استاذنا** (Mosul; live-streamed lessons; free listing). | Book a tutor (Ostathi) / watch live lessons (استاذنا). | Tutor-set fees (Ostathi). | No Iraq traction found. | n/a | Not a direct threat. A marketplace is a different business. | REPORTED ([Jordan Times](https://jordantimes.com/news/biz-club/ostathi-jordan-a-microsoft-backed-revolution-in-online-learning-and-professional-training), [IBBC](https://iraqbritainbusiness.org/?p=14727), [استاذنا](https://apps.apple.com/app/id6737287819)) |
| **Mustawa (مستوى)** | **Not found** under this name. Similar Iraqi lesson platforms surfaced: اثر, نور, قيثارة, المنار, السراج (listed as MoE-approved in one PDF). All are lessons plus tests with IAP, and small rating counts. | Watch → test. | Free with IAP. | Small (1–2 ratings for several). | n/a | The market is crowded with lesson apps. Lessons are not the gap. | REPORTED ([نور](https://apps.apple.com/app/id6446063470), [قيثارة](https://apps.apple.com/us/app/id6757282342), [kf.iq PDF](https://kf.iq/public/ar/image/pdf/3.pdf)) |
| سجاج; ar2dev وزاريات apps | Free past-paper banks; ad-supported. | Browse PDFs. | Free / ads. | 486k (سجاج); 21k–240k each (ar2dev). | Free. | Past papers are a commodity. | PRIOR |
| Telegram teachers; YouTube teachers | Free explanation, free PDFs, then sell tutoring and ملازم. | Follow → buy tutoring. | Tutoring 80k–150k IQD (ads). | 1M+ channel members (overlapping). | Trusted voices. | **They are the channel, not the enemy.** Wizary gives them something to sell (PIN packs) and a marking tool for their class. | PRIOR; REPORTED |
| Ministry platforms | Newton (pandemic-era MoE remote-teaching platform; current status unknown). IQ LEARN is the higher-education LMS, not a school platform. Abwaab is the licensed private provider. | n/a | Free. | Unknown. | n/a | A free ministry tool could appear; licensing could become mandatory. | REPORTED ([UoAnbar study](https://www.juah.uoanbar.edu.iq/article_174787_2002d33ba0e69c01ddd1f0f8a4c8e63b.pdf?lang=ar)); PRIOR |

**The gap (TEARDOWN, updated with the verified store pages):** none of them
1. focuses on **grade 9 alone**;
2. **marks a student's own handwritten, worked solution step by step against the question's marks**;
3. shows **Iraqi payment methods** in public (أستبق, Abwaab and زبيب sell through Apple IAP in USD);
4. gives **parents** a view without an account.

**But the gap is narrower than PRIOR thought.** أستبق already sells "instant AI marking" and photo-to-quiz; Abwaab already sells a plan plus reports (Morshed); زبيب already sells a readiness level and a plan. **What stays open is the handwritten-working marker for constructed maths answers**, the thing the ministry actually marks. Two rivals must be tested by hand before launch: أستبق's marking and ManarWay's "practice correction".

### 2.2 Regional

| Player | Promise | Model and price | What to steal / avoid | Tag |
|---|---|---|---|---|
| **Noon Academy** (Saudi) | Social group classes, AI tools; bought Almakhfi (Qudurat prep, 250k students) in Jul 2026. | Free core with paid tiers; Saudi store shows "Noon Plus Package" SAR 294.99 and "Course Tier 1" SAR 199.99. | Steal: peer energy (study groups, leaderboards). Avoid: price levels built for the Gulf. | REPORTED ([store](https://apps.apple.com/sa/app/id1214874641?l=ar-eg), [Wamda](https://www.wamda.com/2026/07/noon-academy-acquires-almakhfi-strengthen-saudi-edtech-offering)) |
| **Nafham** (Egypt) | Free curriculum-mapped video lessons. | Free (ASSUMED; no data found this session). | Shows free video wins attention but not revenue. | ASSUMED |
| **Alef Education** (UAE) | Adaptive platform sold to governments and schools. | B2G (ASSUMED; no data found this session). | The B2G route (ministry or school contracts) is the long game, not v1. | ASSUMED |
| **Orcas** (Egypt) | Tutor and babysitter matching; raised $500K in 2019. | Marketplace commission. | Marketplaces didn't become the "Classplus of Arabic". | PRIOR ([WeeTracker](https://weetracker.com/2019/06/12/egypts-orcas-raises-usd-500-k-series-a/)) |
| **JoAcademy / Ula** | Jordanian video platform; "Ula" is its Iraq brand; 2.1M students across 4 countries. | Subscription. | Another funded video player in Iraq. | PRIOR |

### 2.3 Global benchmarks

| Product | Promise | Core loop | Price | Loved / hated | Steal / avoid | Tag |
|---|---|---|---|---|---|---|
| **Photomath** (Google) | Point the camera at a maths problem, get step-by-step solutions. | Photo of the **question** → steps. | Plus ≈ $9.99 (unverified); the annual plan works out to a 50% discount over monthly. | Step-by-step is the draw (ASSUMED; no review data found). | Steal: camera-first UX and step reveal. Avoid: solving the question (it does the homework for the student). | REPORTED ([Google support](https://support.google.com/photomath/answer/14330572)) |
| **Gauth** (ByteDance) | AI study companion; camera solver; AI live tutor with voice and whiteboard; notes-to-study converter. | Photo of the question → answer and steps → chat. | Plus **$11.99/month**, $31.99/quarter, $99.99/year; win-back and trial offers (US store, VERIFIED [store](https://apps.apple.com/us/app/id1542571008)). | **4.8★ from 1.6M ratings, #2 in Education (US store, VERIFIED)**; ~2.1 on Trustpilot. Top complaint in an analysis of 1–3★ reviews across 5 homework apps: **"wrong answers delivered with confidence" (27%)**. Errors are triggered by skew, glare and messy handwriting. Billing anger. | **The lesson for Wizary:** confident errors kill trust, so only mark questions whose verified solution we hold, show uncertainty, and add "report a mistake". Never use dark-pattern billing. | REPORTED ([Lilach Bullock](https://www.lilachbullock.com/is-gauth-free/), [unstar](https://unstar.app/blog/gauth-question-ai-answer-ai-studdy-brainly-ai-homework-tutor-apps-ranked-2026), [Trustpilot](https://ch.trustpilot.com/review/www.gauthmath.com)) |
| Question.AI | Camera solver, 140+ languages. | Same as Gauth. | Freemium. | ~27M Android installs (Apr 2026). | Free gravity. | PRIOR |
| **Brainly** | Q&A community plus AI tutor. | Ask → answer. | Plus ≈ $39.99/year or $9.99/month (sources disagree). | Weak in Arabic. | Avoid: community answers without verification. | REPORTED ([fast.io](https://fast.io/resources/brainly-ai-review-2026/)) |
| **Khan Academy / Khanmigo** | Free world-class lessons; an AI tutor that asks rather than tells. | Lesson → practice → mastery. | Khan free; Khanmigo ~$4/month or $44/year for families; free for US teachers. | Trusted, non-profit. | **Steal: mastery levels per skill, and the Socratic tutor that does not hand over answers.** Free-for-teachers as the distribution route. | REPORTED ([Khan blog](https://blog.khanacademy.org/?p=15159), [khanmigo.ai](https://khanmigo.ai/pricing)) |
| **Seneca** (UK) | Free GCSE/A-level revision; spaced-repetition courses. | Bite-size learn → recall. | Premium price not found this session. | n/a | Steal: spaced recall and "exam board specific" content. | ASSUMED (no data found) |
| **Quizlet** | Flashcards plus AI study modes. | Make or find a set → study. | Plus **$7.99/month or $35.99/year**; Unlimited $9.99/month or $44.99/year. | Ubiquitous. | Steal: annual price far below 12× monthly. | REPORTED ([zemith](https://www.zemith.com/en/learn/quizlet-pricing), [brighterly](https://brighterly.com/blog/quizlet-cost)) |
| **Atom Learning** (UK, 11+ entrance exams) | Adaptive practice plus **parent dashboard** for a high-stakes exam at age 10–11. | Adaptive questions → mock exams → parent reports. | **£39.99–69.99/month** (Exam Prep £59.99, Exam Prep Plus £69.99). | Parents pay premium for an exam that decides school entry. | **Closest analogue in shape:** a high-stakes exam taken by a child, paid for by a parent, with mocks and a parent view. Steal: the parent report and mock-exam ritual. | REPORTED ([Atom](https://resources.atomlearning.com/how-much-does-it-cost-to-upgrade), [G2](https://www.g2.com/products/atom-learning/pricing)) |

**Research signal on AI marking of handwriting.** 2025–2026 studies find vision LLMs grade handwritten maths with **high accuracy, and most errors (87% for the best model) come from transcription, not from applying the rubric**. Deployments keep humans in the loop (REPORTED, [arXiv 2605.19043](https://arxiv.org/abs/2605.19043), [arXiv 2603.00895](https://arxiv.org/html/2603.00895v1)). A 2024 study found GPT-4o well below human graders (REPORTED, [arXiv 2411.05231](https://arxiv.org/pdf/2411.05231)). None of these is in Arabic. **Implication:** reliability comes from (a) a clean photo (guide the capture, crop), (b) marking against a verified solution and mark split, not solving, and (c) a teacher-reviewed appeal path. That is already the PRD's design; the 50-item gate is what proves it.

---

## 3. The audience

### 3.1 Student versus parent as the buyer

- **User: the student (14–15, a minor).** Uses the product daily. Cannot pay alone in most cases: no card, no wallet of their own (ASSUMED).
- **Buyer: the parent.** Already pays for tutoring and ملازم (§1.3). Buys reassurance and visible progress (ASSUMED; test it).
- **Channel: the teacher.** Has the student's attention and the parent's trust, and already sells to both. Funded platforms are drifting away from the mid-tier teacher (PRIOR, `ANALOGUES-teacher-commerce.md`).
- **Implication:** the product is used by the student, **bought by the parent, often through the teacher**. That means one more surface the PRD defers: a **parent view**. It must collect no personal data (§5.3).

### 3.2 Devices and data

| Fact | Tag |
|---|---|
| Mobile OS in Iraq, **Nov 2026: Android 87.47%, iOS 12.5%** (Aug 2026 was 80.58 / 19.4). | VERIFIED ([StatCounter](https://gs.statcounter.com/os-market-share/mobile/iraq)) |
| 39.6M internet users (Oct 2025); 50.8M mobile connections (end 2025); 44.2M social-media identities (Oct 2026, 91.6% of population). | REPORTED ([DataReportal 2026](https://datareportal.com/reports/digital-2026-iraq), [2027](https://datareportal.com/reports/digital-2027-iraq)) |
| A 14-year-old's phone is often mid-range Android, sometimes shared with a parent; data comes from prepaid bundles. | ASSUMED (test in interviews) |

**Design consequences:** web-first PWA (no store gatekeeping, no Apple IAP in USD), fast on a cheap Android, images compressed on the device before upload (also cuts AI cost, §8), and the next day's practice cached offline so that a power cut or data cut doesn't stop study.

### 3.3 How they pay

| Rail | Facts | Fit | Tag |
|---|---|---|---|
| Cash | ~85% of payments are still cash. | **Dominant.** Needs a cash path: a teacher or shop sells a PIN. | REPORTED ([AGBI](https://www.agbi.com/banking-finance/2026/06/zaincash-ceo-iraq-is-5-years-behind-in-digital-payments/)) |
| Qi Card | Claims 22M+ users and 25M cards (company; another release says 12M). 6 in 10 Qi payments start from a phone wallet or QR. | Parents' salary cards; good for parents. | REPORTED ([Zawya](https://www.zawya.com/en/press-release/companies-news/how-qi-carried-iraqs-digital-transformation-story-to-the-worlds-largest-fintech-stage-money2020-europe-2026-405692)) |
| FIB | ~1.3M registered customers; QR growth. | Younger urban parents. | REPORTED ([The National](https://www.thenationalnews.com/news/mena/2026/09/20/how-iraqs-first-digital-bank-is-reshaping-cash-driven-economy/)) |
| ZainCash | ~1.2M users (one source); its CEO says Iraq is "5 years behind" on digital payments. | Wallet; top-up at shops. | REPORTED ([AGBI](https://www.agbi.com/banking-finance/2026/06/zaincash-ceo-iraq-is-5-years-behind-in-digital-payments/)) |
| Digital payments overall | 25.4T IQD (~$16.7B) in Jan–Jul 2026. | Growing fast. | REPORTED ([Shafaq](https://shafaq.com/en/Economy/Iraq-s-digital-payments-reach-16-7B-in-2026)) |
| **wayl.io links** | Payment links, webhooks, refunds; IQD only; weekly settlement; **no subscriptions, no split payments**. Per-link fee unknown. | Already integrated (M7). One link per pack or per season pass. | PRIOR (CONFIRMED from wayl docs in board files) |
| Carrier billing (Zain / Asiacell / Korek balance) | **Not researched** (search budget ran out). Would let a student pay from phone credit without a parent's card, which also raises minors-consent questions. | Later, if available. | Open question 9 |
| Apple / Google IAP | USD; 15–30% store fee (ASSUMED, standard); what all four rivals use. | Avoid in v1 (web-first). | TEARDOWN |

**Rule:** sell a **season pass, paid once**, through (1) a teacher pack (cash to the teacher, who paid us by wayl) or (2) a parent paying a wayl link (Qi, FIB, ZainCash behind it). No subscriptions: wayl can't do them, and the season is the natural unit.

### 3.4 Three personas

They are built from the evidence above; anything not sourced is ASSUMED and must be checked in 10 interviews (§11).

**1. Ali, 15: "just pass in round 1" (the majority; the volume).**
- Public school, outside central Baghdad. Shares an Android with his brother.
- Maths is his weakest subject. Watches YouTube explanations but never gets his work checked. His class is too big and the tutor is too expensive for every subject (tutor ads 80k–150k IQD, REPORTED).
- Fear: round 2 in late August. That fear is real: 391,939 sat round 2 in 2025–26 (PRIOR).
- Needs: know which chapters lose him marks, and practise them with feedback. Short sessions.
- Pays: no. His father pays, cash, if Ali's teacher recommends it.

**2. Zahraa, 14: "I want a top score" (the ambitious minority; the advocates).**
- Strong student. Already has a maths tutor; her mother pays. Uses أستبق-style banks.
- Target: a high average for the scientific stream and a selective preparatory school. Which grade-9 scores those need is **unverified**; the verified 95% threshold is for the primary-stage المتفوقين route (open question 2).
- Needs: to find the last lost marks (method steps, notation, presentation) and to be timed on full papers.
- Pays: her mother, by Qi or FIB, directly, if she sees evidence that it works. Zahraa shares good results, so she is the referral engine.

**3. Um Hussein, 40s: the parent who pays (the buyer).**
- Pays for a tutor and ملازم. Can't judge maths herself. Hears "I studied" every night.
- Wants a simple weekly signal: is my son practising, and is he getting better?
- Fears scams, hidden charges and anything that sounds like "leaked questions".
- Pays once, in IQD, if the price is a small fraction of one month of tutoring, it comes recommended by the teacher, and **it doesn't ask for her child's name or phone number**.

Also a channel persona, not a user: **Ustadh Mustafa**, a mid-tier grade-9 maths teacher with a 20k–80k-member Telegram channel and a tutoring group. He needs a tool that makes him look good and saves him marking time, plus margin on what he resells.

---

## 4. Product vision

### 4.1 What is genuinely not available today

| Available everywhere (do not compete) | Not available (compete here) |
|---|---|
| Explanations (YouTube, classes, Abwaab, ManarWay) | **Marking the student's own handwritten working the way the ministry's marker does**, step by step, out of the question's marks |
| Past papers (أستبق 18k questions, سجاج, ar2dev, Telegram) | **A season plan for grade 9 maths** that turns "24 weeks left" into "today's 5" |
| Solving a photographed question (Photomath, Gauth, ChatGPT) | **Honest evidence of progress** for the parent, without collecting the child's data |
| Lessons for every grade (many platforms) | **IQD payment through the teacher or Qi/FIB**, valid until the last round |

### 4.2 Where photo marking sits: the engine of the loop, not the whole product

Three options:
- **(a) Marking as one feature** among bank, map, tutor and mocks. This is today's PRD. Risk: it looks like أستبق with a camera. A rival with 18,000 questions only needs to add marking.
- **(b) Marking as the whole product**: "send a photo, get marked". Risk: a novelty with no reason to return, and a cost centre.
- **(c) Recommended: marking is the engine of a practice loop.** The product is **"practise on paper like the exam, get marked like the exam, fix it until it sticks"**:
  1. Today's 5 from your weak chapters.
  2. Solve on paper.
  3. Photograph.
  4. Marked step by step, out of the real marks.
  5. The lost step goes into your mistakes notebook.
  6. It comes back in 3, 7 and 14 days.
  7. Your readiness per chapter moves.
  8. A parent card each week.

Marking is what makes every other part honest. The readiness score is built from marked work, not taps. The parent card shows marked work. The plan reorders itself from marked work.

**Two principles follow:**
- **We mark; we don't solve.** Marking runs only on questions in our verified bank, where we hold the solution and the mark split. This keeps it accurate (we mark against a key), keeps it cheap and cacheable, avoids becoming a homework-cheating tool, and is the honest answer to "why not just use ChatGPT": ChatGPT gives you the answer, while Wizary tells you **which of your steps the marker would have accepted.**
- **Marking is rationed by design.** A daily allowance (e.g. a few markings a day) is both the cost cap (§8) and the habit: "today's marking is waiting".

### 4.3 Vision statement

> **Every grade-9 student in Iraq walks into the ministerial maths exam having been marked like the ministry marks, many times, and knowing exactly where they still lose marks. Their parents can see it without anyone collecting a single personal detail.**
>
> «كل طالب ثالث متوسط يدخل امتحان الرياضيات الوزاري وقد صُحّح له كما يصحّح المصحّح الوزاري مرات كثيرة، ويعرف بالضبط أين ما زال يخسر الدرجات.»

**One-line positioning:** «حلّ على الورق، صوّر، واعرف وين تخسر الدرجة — قبل الوزاري.» Note: «وين» is dialect. Product copy must be Iraqi-neutral, e.g. «واعرف أين تخسر الدرجة». Final copy is the founder's call.

### 4.4 The A-to-Z journey

There are two entry points with one spine.

**Entry A: "the last months" (this season; Feb–May 2027).**

| Step | Moment | What happens | Proof of value |
|---|---|---|---|
| 1. Discover | Teacher posts in Telegram: «جرّب تصحيح ورقتك»; or a friend shares a marked-result card. | Link opens the web app. No sign-up. | n/a |
| 2. Diagnostic (minute 0–10) | «أين أنت الآن؟» 6–8 short questions, one per chapter, from real past papers. The student answers on paper; **one** is photographed and marked free. | Device token only. | **First marking in under 3 minutes**: "6 of 10; you lost 2 marks on the derivative step; here is the fix." |
| 3. Plan | "About N weeks to 20 May" (date shown as ASSUMED until the ministry announces). Chapters ordered by the diagnostic and by marks weight. | Today's 5 appears. | The student sees a finite path. |
| 4. Daily loop | Today's 5 (reviews first) → 1–3 marked photos → notebook. | Readiness per chapter moves. | A streak of marked work. |
| 5. Parent card (weekly) | The student taps "send to my parent": a WhatsApp link to a card showing days practised, markings done, chapters improving, the next weak chapter. No names. | Parent sees progress. | **This is the buying moment.** |
| 6. Pay | Free limit reached, or the parent card prompts it: buy the season pass from your teacher (PIN) or by a wayl link (Qi/FIB/ZainCash). | PIN binds to 2 devices. | n/a |
| 7. Mocks (Apr–May) | A full past paper on paper, timed; photograph each answer; full marked score out of the paper's total. | "Your last 3 mocks: 61, 68, 74." | The parent card shows the trend. |
| 8. Exam fortnight | **Quiet mode**: no new content; per paper, "tomorrow: your 5 most-lost steps"; works offline (shutdowns). | n/a | Calm. |
| 9. Results | "How did it go?" (optional, anonymous). Passed: congratulations; optional الرابع pointer. Not passed: **round-2 track auto-opens**, same pass, plan rebuilt to 26 Aug. | n/a | The pass keeps its word. |
| 10. Exit | Pass expires after the last round. | Offer: data deletion, nothing kept. | n/a |

**Entry B: "September" (from Sep 2027).** Same spine, with a chapter-paced mode that follows the textbook order through the year. It is sold to teachers in Sep–Oct as their class tool, then turns into Entry A from February.

### 4.5 How we prove value fast

1. **Time to first marking under 3 minutes**, with no sign-up. The diagnostic is the demo.
2. **The first result must find a real lost mark** with a concrete fix, not "good job".
3. **Week-1 parent card**: the parent sees evidence within 7 days.
4. **The teacher sees the same thing**: a teacher who marks 30 photos in Wizary in 5 minutes, and agrees with them, becomes the salesperson. This is also the accuracy gate (§9).

### 4.6 Hard rules (carried over from PRD §3, plus additions)

- Minors: **no personal data**. No names, phones or emails; PIN plus device token; photos deleted after marking (already built).
- **Never** «مرشحات», "predicted questions", "توقعات", "leaks" or "سيأتي في الوزاري". The exam map is dated history only, and promoted only if the backtest passes. The readiness score describes the student's own marked work, never the paper.
- New: **the parent card shows behaviour and marked results only.** No ranking against other students, no shaming copy.
- New: **access never shrinks on failure.** The pass covers round 1, round 2 and the special round.
- AI cost is capped per student, per device and globally (§8). Free AI is Haiku-class only.
- Unofficial; not affiliated with the Ministry of Education.

---

## 5. Monetization

### 5.1 Price anchors (what families already pay)

| Item | Price | Tag |
|---|---|---|
| Private tutor, grade 9 | 80k–150k IQD per ad (period unclear) | REPORTED |
| Tutoring per subject, grade 12 | 200k–2M IQD | PRIOR |
| ملزمة | ~30k IQD a set (used); parts 3k–6k | REPORTED |
| Abwaab grade 9 ("IQ G9") | $20.99 ≈ 31k IQD per year | VERIFIED (US store) |
| Zbeeb Plus | $4.99–19.99 ≈ 7.5k–30k IQD | VERIFIED |
| أستبق Pro | $9.99 / $39.99 ≈ 15k / 60k IQD | VERIFIED |
| HEPIQ "mandatory digital services" | 66k IQD per year; caused backlash | PRIOR |
| Current Wizary packs (STATUS M7) | 250k / 450k / 800k IQD for 25 / 50 / 100 PINs = **10k / 9k / 8k per PIN** wholesale | Built; not validated |

### 5.2 Recommended pricing (to test, not to publish)

| SKU | Who buys | Price (ASSUMED, to test) | Why |
|---|---|---|---|
| **Free** | Everyone | Bank, plan, notebook, self-marking; **1 AI marking per day per device** (Haiku only); diagnostic marking | Proves value; cost-capped (§8). |
| **Season pass, grade 9 maths** | Parent (wayl) or teacher (pack) | **20k–25k IQD retail**, valid until the special round. Bundle of 3 subjects later ~45k. | Below Abwaab's G9 (~31k) and أستبق Pro ($9.99–39.99); a fraction of one month of tutoring; far below the 66k HEPIQ line. |
| **"Last 90 days" pass** | Parent, Mar–May | ~15k IQD | For late starters; same end date. |
| **Round-2 pass** (Jun–Oct) | Parent | ~10k IQD for new buyers; free for existing pass holders | The kept promise is the marketing. |
| **Teacher packs** | Teacher | Wholesale **8k–10k IQD per PIN** (as built); the teacher resells at ~15k–25k or bundles it into tutoring or a ملزمة | The teacher's margin pays for distribution. |
| **Teacher class tool** (later) | Teacher | Free with a pack of 25 or more: class view (anonymous PIN numbers), batch marking of a class quiz | The Khanmigo route: free for teachers drives student sales. |
| **School licence** (later, 2028) | Private schools (أهلية) | Per class per season | Needs a sales motion; not v1. |

**Season pass versus subscription:** season pass. wayl cannot do subscriptions, families buy for the exam rather than the month, and Abwaab's one-year expiry is a known complaint. A per-month price would also put the decision to churn in front of the parent every month.

**B2B:** teachers first (v1); schools later. Tutoring centres (معاهد) are a middle case, worth one conversation this season (open question 10).

---

## 6. Positioning against competitors

| Against | Wizary's line |
|---|---|
| أستبق (18k questions, instant AI marking of quiz answers) | "Their AI marks multiple choice. **We mark your handwritten working, step by step, out of the real marks**, the way the ministry's marker does. Fewer questions, every one verified by a teacher." |
| Abwaab / ManarWay (lessons, AI tutor) | "Keep your lessons. Wizary is where you **practise and get marked** like the ministry, for grade 9 only." |
| Gauth / Photomath / ChatGPT | "They solve the question. **We mark your solution**, step by step, out of the ministry's marks." |
| Tutor | "Your tutor's marking, every day, for less than the price of one session. **Your tutor can give it to you.**" |
| Telegram وزاريات | "The same papers, **verified, in order, and marked**." |

**Category:** "the ministerial-exam marker" (مصحّح الوزاري), not "an education platform" or "an AI tutor".

---

## 7. v1 scope versus later

The team has built M0–M7 (STATUS). This is what to **keep, change or add** for the Feb–May 2027 season.

| | v1 (by end of Jan 2027) | Later |
|---|---|---|
| **Keep** | PIN + 2 devices; photo marking against verified solutions; caching; budgets; mistakes notebook + Leitner review; mock paper; review queue; teacher packs + wayl webhook; landing. | n/a |
| **Change** | **Home = the plan** (weeks left, today's 5, readiness per chapter from marked work). **Mock = photographed and marked** at the end, with a daily cap, not self-marked. **Exam map = history page only**, off the home screen until the backtest passes. **Tutor "ليش؟" = attached to a marked step only.** | n/a |
| **Add** | **Diagnostic** (no sign-up; 1 free marking). **Weekly parent card** (shareable link, no data). **Capture guide + crop** (fixes the top error source, transcription). **Round-2 track.** **Quiet mode** for exam days. **Offline cache** of the next day. | n/a |
| **Defer** | n/a | Other grade-9 subjects (physics, chemistry, English first; Arabic and Islamic need human keys, PRIOR §2). Teacher class view. Schools. Grade 12. Native Android app. Carrier billing. Leaderboards or study groups (Noon-style). Entry B (September mode). |
| **Never** | n/a | Solving arbitrary photographed questions. Predicted questions. Collecting names or phones. Expiring access on failure. |

**Content bar for launch:** 400+ verified questions (PRD §5) is the ceiling, not the floor. **Minimum to sell: 6 complete past papers (3 years × 2 rounds) teacher-verified**, covering every chapter. A smaller bank is acceptable because the value is the marking, not the count.

---

## 8. Cost model

### 8.1 Claude pricing (VERIFIED, [Anthropic pricing](https://platform.claude.com/docs/en/about-claude/pricing), read 4 Dec 2026)

| Model | Input | Cache hit | Output | Batch |
|---|---|---|---|---|
| Haiku 5.5 (prompts ≤ 100k tokens) | $0.10 / MTok | $0.01 | $0.50 | 50% off |
| Sonnet 5.5 | $2 / MTok | $0.10 (0.05×) | $10 | 50% off |

- **Images** (VERIFIED, [Anthropic vision docs](https://platform.claude.com/docs/en/build-with-claude/vision)): an image costs ⌈width/28⌉ × ⌈height/28⌉ visual tokens. Claude 4.7-and-later models (Haiku 5.5, Sonnet 5.5) accept up to 2,576 px on the long edge and **4,784 tokens**; larger images are downscaled.
- Claude 4.7 and later use a tokenizer that makes about 30% more tokens for the same text (VERIFIED, same page). The estimates below already use those models.

### 8.2 Cost per marked photo (ASSUMED token counts; prices VERIFIED)

Assumptions:
- The photo is resized **on the phone** to 1,092 × 1,456 px: 39 × 52 = **2,028 visual tokens**.
- Fixed instructions: 1,500 tokens, cached.
- Question, verified solution and mark split: 800 tokens, uncached.
- Output: 700 tokens of per-step JSON plus Arabic feedback.

| Model | Calculation | **Per marking** |
|---|---|---|
| Haiku 5.5 | (2,828 × $0.10 + 1,500 × $0.01 + 700 × $0.50) / 1M | **≈ $0.00065** |
| Sonnet 5.5 | (2,828 × $2 + 1,500 × $0.10 + 700 × $10) / 1M | **≈ $0.0128** |
| Sonnet 5.5, full-resolution photo (4,784 tokens), no cache | (6,084 × $2 + 700 × $10) / 1M | ≈ $0.019 |
| **Routed:** Haiku first; Sonnet only when Haiku flags low confidence or the student appeals (assume 25%) | 0.75 × 0.00065 + 0.25 × (0.00065 + 0.0128) | **≈ $0.0039** |

STATUS estimated ≈ $0.011 per marking on Sonnet, which matches this. **Routing cuts the cost 3×, and resizing on the phone avoids a 1.5× penalty.** Haiku-first is only allowed if Haiku passes the 50-item accuracy gate on its own. Otherwise marking is Sonnet-only and the cap tightens.

**Cache by image hash** (built): a re-upload costs $0. "Ask why" turns on Haiku cost ≈ $0.0005 each (ASSUMED 3k input mostly cached, 300 output).

### 8.3 Per student per season, and caps (ASSUMED usage)

| Profile | Markings per season | Routed | Sonnet-only |
|---|---|---|---|
| Typical paying student | 60 | $0.23 | $0.77 |
| Heavy student | 200 | $0.78 | $2.56 |
| At the current cap (400 per season, STATUS) | 400 | $1.56 | **$5.12** |

The pass is 20k–25k IQD ≈ $13–17 retail, or 8k–10k ≈ **$5.3–6.7 wholesale** (at 1,500). At the current cap on Sonnet-only, AI could cost **77–97% of wholesale revenue**.

**Recommended caps:**
- Per PIN: **10 markings a day, 250 a season**, with Sonnet used only for escalations.
- Free: 1 a day per device, Haiku only.
- Global: a daily AI spend ceiling (built: 3,000 calls a day, ≈ $33 a day worst case). Set the Claude Console spend cap at or below it.
- Target: **AI cost under 10% of net revenue per paid student**.

**Free-tier exposure:** 10,000 free devices × 1 marking a day costs ≈ $6.5 a day on Haiku and ≈ $128 a day on Sonnet. This is why free is Haiku-only.

### 8.4 Cloudflare running costs

Prices (VERIFIED via Cloudflare's docs search, pages dated 30 Oct 2026):
- **Workers Paid:** $5 a month minimum; includes 10M requests and 30M CPU-ms ([pricing](https://developers.cloudflare.com/workers/platform/pricing/), [usage-based billing](https://developers.cloudflare.com/billing/understand/usage-based-billing/)).
- **D1 Paid:** 25B rows read and 50M rows written a month included, then $0.001 per million reads and $1 per million writes; 5 GB storage, then $0.75 per GB-month ([D1](https://developers.cloudflare.com/d1/platform/pricing/)).
- **R2:** $0.015 per GB-month; Class A $4.50 per million; Class B $0.36 per million; free tier 10 GB, 1M Class A and 10M Class B; egress free ([R2](https://developers.cloudflare.com/r2/pricing/)).
- **KV Paid:** 10M reads and 1M writes included ([KV](https://developers.cloudflare.com/kv/platform/pricing/)).
- Workers overage rates (~$0.30 per million requests, ~$0.02 per million CPU-ms) are **not re-verified**: the docs search returned no chunk for them. REPORTED from prior knowledge.

Usage per active student per peak month (ASSUMED):
- 600 requests (30 sessions × 20);
- 5 ms CPU each;
- 30 photo uploads (1 Class A write and 1 Class B read each; deleted after marking, so storage is about zero);
- 30k D1 rows read and 300 written.

| Active students (peak month) | Requests | D1 | R2 Class A | Cloudflare per month | AI per month (routed, 30 markings each) | AI per month (Sonnet-only) |
|---|---|---|---|---|---|---|
| **1,000** | 0.6M (included) | 30M reads / 0.3M writes (included) | 30k (free) | **$5** | ≈ $117 | ≈ $384 |
| **10,000** | 6M (included) | 300M / 3M (included) | 300k (free) | **$5** | ≈ $1,170 | ≈ $3,840 |
| **100,000** | 60M (50M over ≈ $15); CPU 300M ms (270M over ≈ $5.4) | 3B / 30M (included) | 3M (2M over ≈ $9) | **≈ $35** | ≈ $11,700 | ≈ $38,400 |

**Free tier first (repo rule, `AGENTS.md` → Money: no paid plans without Zaid).** The table above prices Workers Paid for comparison. On the free plan:
- 1,000 active students fit: ~20k requests and ~1M D1 rows read a day, against free limits of 100k requests a day (PRIOR) and 5M rows a day (VERIFIED).
- **At about 5,000 active students, or the first peak day with ~170k requests, the free plan's daily limits break.** Switching to Workers Paid ($5 a month) is a decision for Zaid at that point; it is well under his $5-a-month threshold for asking first, but it is a new paid plan.

**Reading:** Cloudflare is noise; it stays at about $5 a month to 10k students. **AI is the cost line**, and peak months (Mar–May) are three to four times the average. The levers, in order:
1. mark only bank questions;
2. resize on the phone;
3. Haiku first;
4. cache by hash;
5. per-PIN and global caps.

**Revenue sense check (ASSUMED):** 10,000 paid passes × 9k IQD net wholesale = 90M IQD ≈ $60k a season. AI for those students ≈ $2.3k routed for 60 markings each. That is about 4% of revenue.

---

## 9. Success metrics

**North star:** **marked answers per active student per week** (target ≥ 5 in season). It counts the one thing only Wizary does, and it predicts both learning and willingness to pay.

| Stage | Metric | Target (ASSUMED until the first cohort) |
|---|---|---|
| Activation | Visitors who finish a diagnostic marking | ≥ 40% |
| Activation | Median time to first marked result | < 3 minutes |
| Trust | Agreement with a teacher on full marks (blind, 50 items) | **≥ 90%** (launch gate, PRD §9) |
| Trust | "Report a mistake" rate per marking | < 2% |
| Habit | D7 return among students with ≥ 1 marking | ≥ 35% |
| Learning | Notebook items later answered with full marks | ≥ 60% of retried items |
| Learning | Mock score trend over 3 mocks | Positive for most active students |
| Buyer | Parent cards opened per week, per active student | ≥ 1 |
| Money | Free → paid (per device that hit the daily limit 3+ times) | ≥ 5% |
| Money | Teacher packs: prepaid teachers by 31 Jan 2027 (gate) | ≥ 3 |
| Money | PIN sell-through (activated / sold) | ≥ 70% |
| Cost | AI cost / net revenue per paid student | < 10% |
| Promise | Round-2 students still active in August | Track (no target yet) |

---

## 10. Top risks

| # | Risk | Likelihood / impact | Mitigation |
|---|---|---|---|
| 1 | **Marking accuracy on Arabic handwriting and math notation** (س، ص، جا; mixed RTL/LTR). Research says transcription is the main failure. | High / fatal to trust | Capture guide + crop; mark only verified items; show uncertainty; appeal to teacher review; **run the 50-item gate before any sale**. |
| 2 | **Free gravity and a rival that already claims AI marking**: ChatGPT, Gauth, free banks; **أستبق already sells "instant AI marking"** (closed question types today). | High / high | "We mark, we don't solve" positioning; grade-9 focus; teacher channel; parent card. Speed: be the one teachers know this season. |
| 3 | **Distribution**: teachers don't resell. | Medium / fatal | The money gate (≥ 3 prepaid teachers by 31 Jan). Free teacher marking tool as the hook. Direct parent wayl link as a backup. |
| 4 | **ManarWay or Abwaab ship marking** with licence and money behind them. | Medium / high | Check ManarWay now; win on grade-9 maths depth and IQD-through-teacher. |
| 5 | **Regulation**: MoE licensing (Abwaab's licence shows a route exists); parliament hostile to paid platforms; student complaints about lost access. | Medium / high | Never expire access on failure; low price; no "official" framing; ask a lawyer whether a licence is needed (open question 11). |
| 6 | **Leak association** ("the app that had the questions"). | Low / fatal | No predictions; dated history only; quiet mode during exams; nothing from anyone near exam committees (PRIOR §3). |
| 7 | **Content verification bottleneck**: no in-house maths teacher. | High / high | Pay one teacher per verified paper; 6 papers is enough to launch. |
| 8 | **AI cost blowout** from abuse or the free tier. | Low (caps are built) / medium | Haiku-only free tier; per-PIN, IP and global caps; Console spend cap. |
| 9 | **Payment friction**: 85% cash; wayl confirmation delay. | High / medium | Teacher PIN (cash) as the primary route; wayl for parents. |
| 10 | **Seasonality**: revenue in Feb–May plus a round-2 tail. | Certain / medium | Accept it; plan cash for it; grade 12 and more subjects later. |
| 11 | **Minors' privacy**: a parent card leaks identity, or photos contain faces or names. | Low / high | No names anywhere; photos deleted after marking; the card is an unguessable link with an expiry. |

---

## 11. Open questions for the founder

1. **The maths paper itself:** duration, total marks, number of questions, any choice between questions, and the pass mark. Ask a teacher or get last year's paper. This blocks the mock exam and the readiness score.
2. **What does a grade-9 score unlock?** Which average does the scientific stream need, and do المتميزين / كلية بغداد preparatory schools take grade-9 graduates by score? The verified 95% threshold is for the primary-stage المتفوقين route. If there is no clear grade-9 threshold, Zahraa's persona weakens.
3. **Who is the verifying teacher**, at what price per paper, and which 6 papers (years and rounds) do we verify first?
4. **Run the three gates now** (Dec–Jan): backtest, the 50-item marking test (Haiku and Sonnet), 15 teacher pitches. Do you agree that no more product code is written until they report?
5. **Pricing:** are 20k–25k retail and 8k–10k wholesale right? Talk to 2 teachers and 5 parents before publishing anything.
6. **أستبق and ManarWay:** can someone buy أستبق Pro ($9.99) and sign up to ManarWay this week, and test both on a photographed handwritten maths solution? Also check أستبق's claim that its model answers come from the examination centre (مركز الفحص).
7. **Exchange rate and wayl:** the market rate is ~1,516 IQD per USD (4 Dec 2026), not the board's 1,400. Which rate should plans use, and what is wayl's per-link fee?
8. **Parent card:** comfortable with a WhatsApp-shared link that shows no names? Any concern about a parent seeing a weak week?
9. **Carrier billing** (Zain, Asiacell, Korek): worth exploring for v2, given it lets a minor pay without a parent?
10. **Tutoring centres (معاهد)**: should one centre be a pilot B2B buyer this season?
11. **Legal:** does a paid grade-9 practice product need an MoE e-learning licence (like Abwaab's)? One lawyer conversation.
12. **Brand:** keep «وزاري» (it says "ministerial", which could be read as official), or choose a name that says "marker" (مصحّح) and can never be mistaken for the ministry?
13. **Interviews:** can you reach 5 grade-9 students, 5 parents and 3 teachers in Baghdad in December? Every persona detail tagged ASSUMED depends on it.

---

## 12. Sources

**Verified (opened this session):**
- Exam dates: https://www.ecoiraq.net/news/37981 · https://kalimaiq.com/news/details/61830 · https://al-ain.com/article/second-round-exams-iraq-schedules · https://shofnews.com/139752/ · https://aboutmsr.com/التقديم-الإلكتروني-لمدارس-الم/
- App Store pages (4 Dec 2026): https://apps.apple.com/iq/app/id6757710869 · https://apps.apple.com/iq/app/abwaab/id1623367993 · https://apps.apple.com/us/app/abwaab/id1623367993 · https://apps.apple.com/iq/app/id6758787542 · https://apps.apple.com/iq/app/id6443971063 · https://apps.apple.com/us/app/id1542571008
- StatCounter mobile OS, Iraq: https://gs.statcounter.com/os-market-share/mobile/iraq
- Telegram ملازمنا: https://t.me/s/mlazemna
- Exchange rate: https://open.er-api.com/v6/latest/USD
- Anthropic pricing: https://platform.claude.com/docs/en/about-claude/pricing
- Anthropic vision (image tokens): https://platform.claude.com/docs/en/build-with-claude/vision
- Cloudflare Workers / D1 / R2 / KV pricing (via Cloudflare docs search): https://developers.cloudflare.com/workers/platform/pricing/ · https://developers.cloudflare.com/d1/platform/pricing/ · https://developers.cloudflare.com/r2/pricing/ · https://developers.cloudflare.com/kv/platform/pricing/ · https://developers.cloudflare.com/billing/understand/usage-based-billing/

**Reported (search summaries; pages not opened):**
- Exam dates and process: https://ina.iq/ar/local/263670-.html · https://kalimaiq.com/news/details/61830 · https://al-ain.com/article/second-round-exams-iraq-schedules · https://shofnews.com/139752/ · https://aboutmsr.com/تعديل-جدول-امتحانات-الدراسة-المتوسطة/ · https://aboutmsr.com/التقديم-الإلكتروني-لمدارس-الم/ · https://www.dostor.org/5225011 · https://www.dostor.org/5299741 · https://al-fanarmedia.org/2022/02/decision-to-end-third-chance-exams-creates-confusion-in-iraqi-schools/
- Pressure, tutoring, ملازم: https://iq.opensooq.com/ar/search/283397042 · https://iq.opensooq.com/ar/search/282200604 · https://en.964media.com/35864/ · https://www.ei-ie.org/en/item/27509:iraq-government-must-revise-national-examination-questions · https://shafaq.com/en/society/Students-demand-protections-against-Iraqi-E-Learning-monopolies · https://shafaq.com/ar/مجتـمع/التربية-العراقية-تخصيصات-طباعة-الكتب-تعادل-ثلث-المبالغ-السابقة
- Devices and payments: https://gs.statcounter.com/os-market-share/mobile/iraq · https://datareportal.com/reports/digital-2026-iraq · https://datareportal.com/reports/digital-2027-iraq · https://www.agbi.com/banking-finance/2026/06/zaincash-ceo-iraq-is-5-years-behind-in-digital-payments/ · https://shafaq.com/en/Economy/Iraq-s-digital-payments-reach-16-7B-in-2026 · https://www.thenationalnews.com/news/mena/2026/09/20/how-iraqs-first-digital-bank-is-reshaping-cash-driven-economy/ · https://www.zawya.com/en/press-release/companies-news/how-qi-carried-iraqs-digital-transformation-story-to-the-worlds-largest-fintech-stage-money2020-europe-2026-405692
- Competitors: https://apps.apple.com/us/app/id6757710869 · https://apps.apple.com/app/id6758787542 · https://apps.apple.com/us/app/-/id6443971063 · https://meatechwatch.com/?p=36579 · https://www.iraq-businessnews.com/2026/10/29/new-ai-tutoring-platform-for-iraqi-students/ · https://mena.entrepreneur.com/?p=42973 · https://jordantimes.com/news/biz-club/ostathi-jordan-a-microsoft-backed-revolution-in-online-learning-and-professional-training · https://apps.apple.com/sa/app/id1214874641?l=ar-eg · https://www.wamda.com/2026/07/noon-academy-acquires-almakhfi-strengthen-saudi-edtech-offering · https://www.lilachbullock.com/is-gauth-free/ · https://unstar.app/blog/gauth-question-ai-answer-ai-studdy-brainly-ai-homework-tutor-apps-ranked-2026 · https://support.google.com/photomath/answer/14330572 · https://khanmigo.ai/pricing · https://www.zemith.com/en/learn/quizlet-pricing · https://resources.atomlearning.com/how-much-does-it-cost-to-upgrade · https://fast.io/resources/brainly-ai-review-2026/
- AI marking research: https://arxiv.org/abs/2605.19043 · https://arxiv.org/html/2603.00895v1 · https://arxiv.org/pdf/2411.05231

**Not found or not researched this session:** Mustawa; Nafham, Alef and Seneca prices; the grade-9 pass mark and coursework weight; the maths paper format; the IQD/USD rate; wayl fees; carrier billing. The web-search budget ran out before the last three.

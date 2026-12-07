# Status

## For Zaid: everything waiting on you (one list, in order)

Updated 2026-12-07. This is the only "For Zaid" list. Each line says what to do and, in brackets, **the answer we assumed** so the work could go on. Nothing in this list is live or paid until you say so. New work adds or edits a line here instead of writing its own "For Zaid" part.

### A. Open the doors (5 minutes, unblocks almost everything below)

1. **Set the admin code on the live site.** Without it `/switches` (turn parts on and off), `/review` (approve questions) and `/dates` (exam dates) don't open: checked 2026-12-07, the live site has only `PIN_PEPPER` and `URL_SIGNING_KEY`. Cloudflare dashboard → Workers → wizary → Settings → Variables and secrets → Add → type Secret, name `ADMIN_TOKEN`, value a long random password you keep in your password manager. An agent may not create it for you (house rule). *(Assumed: not set; every switch stays at its default.)*
2. **Say yes to loading the written questions on the live site.** 866 practice items are written and checked, but only on our local copy; the live review queue is empty until they are loaded (one command per subject, you can say "all" or name subjects). *(Assumed: not loaded.)*

### B. Decisions (the 2027 plan and the choices made while building)

3. **Launch slice:** grade-12 scientific maths about 15 Feb 2027, then physics, chemistry and grade-9 maths with real papers (March), literary maths (April), grade 6 in 2027-28. *(Assumed: yes, all building follows it.)*
4. **The name:** «Wizari - وزاري» already holds both app stores and wizari.org. *(Assumed: keep وزاري for now; the plan recommends **خطوة**. The name is one setting, so a change is cheap now and expensive after launch.)*
5. **Prices:** 25,000 IQD a grade-12 subject, 50,000 the whole branch, 20,000 grade 9, 15,000 grade 6; non-exam grades free. *(Assumed: as built. Nobody can pay yet: see 26.)*
6. **Teacher packs:** the plan drops them under the solo rule (and the cash route with them), but the «حزم المدرّسين» switch is still on. *(Assumed: leave it on; nothing can be paid without wayl. Say "drop" and I switch it off.)*
7. **Content spending:** $0, all writing and checking inside Claude Code; the paid API route ($50–100 a subject) stays unused. *(Assumed: $0.)*
8. **Mark-split wording** «توزيع تقريبي على نمط الوزاري». *(Assumed: yes, in use.)*
9. **Samples on the live site:** our own practice items show labelled «نموذج تجريبي», and the welcome line says «أسئلة تدريب بأسلوب الامتحان الوزاري». *(Assumed: keep both until the first real past paper is approved, then switch back.)*
10. **Invite rewards** paid in free photo markings, not cash; no bookshop PIN cards. *(Assumed: yes, built that way, switched off.)*
11. **Photo reading rules:** one free try a day per phone; subscribers 20 a day, 400 a season; at most 800 photos a day so it stays free. *(Assumed: as written.)*
12. **Free AI allowance when photo reading and the tutor are both on:** the free daily amount does not cover both caps. *(Assumed: lower photo reading to about 400 a day. The other choice is Workers Paid, $5 a month plus use.)*
13. **New: the locked PIN copy.** Every PIN is kept as a one-way fingerprint (safe), plus one locked copy so the buyer's page can show the code again. Should the locked copy be deleted once a student starts using the code? Deleting it is stricter privacy, but a buyer who loses the code can no longer see it on their page (the student's phone stays signed in). *(Assumed: keep it, as today. My recommendation: delete it once both phone slots are used or the season ends, a small change.)*
14. **Exam dates** (all guesses from the 2026 pattern, shown as «موعد تقديري»): grade 6 12 May, grade 9 20 May, grade 12 2 June 2027; quiet exam-week home screen starts 7 days before; under 50 in a subject goes to round 2; internet cut about 06:00–08:00. *(Assumed: as written; fix on `/dates` when the ministry announces.)*
15. **Paper times** for the weekly paper: 3 hours grade 12, 2.5 grade 9, 2 grade 6. *(Assumed.)*
16. **Daily videos** (about 30 minutes a day of your time) and **later spending** (Play Store $25, Workers Paid). *(Assumed: neither yet.)*

### C. Read and approve content

17. **The review queue, per subject.** "Items" is what is written; "one by one" is what a computer could not prove (text subjects) or a random 10% spot check, and comes to you on `/review` one at a time; the rest of each subject is approved with one "approve the rest" button after that. Every item is our own practice question («نموذج تجريبي»), none is a real past paper yet.

| Grade | Subject | Items | One by one |
|---|---|---|---|
| 12 scientific | maths | 20 | 1 |
| 12 scientific | physics | 41 | 4 |
| 12 scientific | chemistry | 42 | 12 |
| 12 scientific | biology | 40 | 40 |
| 12 scientific | Arabic | 35 | 35 |
| 12 scientific | English | 40 | 40 |
| 12 scientific | Islamic education | 35 | 35 |
| 12 literary | maths | 30 | 6 |
| 12 literary | history | 32 | 32 |
| 12 literary | geography | 33 | 33 |
| 12 literary | economics | 32 | 32 |
| 9 | maths | 74 | 12 |
| 9 | physics | 34 | 4 |
| 9 | chemistry | 30 | 6 |
| 9 | biology | 32 | 32 |
| 9 | Arabic | 33 | 33 |
| 9 | English | 32 | 32 |
| 9 | Islamic education | 31 | 31 |
| 9 | social studies | 32 | 32 |
| 6 | maths | 33 | 1 |
| 6 | science | 30 | 30 |
| 6 | Arabic | 31 | 31 |
| 6 | English | 32 | 32 |
| 6 | Islamic education | 29 | 29 |
| 6 | social studies | 33 | 33 |
| **Total** | 25 subjects | **866** | **608** |

   Still empty: grade-12 literary Arabic, English and Islamic education, and every subject of grades 1–5, 7, 8, 10 and 11 (73 subjects; the content factory fills them in its fixed order, which you can change). Suggested start: grade-12 scientific maths (1 item, then "approve the rest"), the launch slice. Look first at: 6 geography «علّل» items with several valid reasons; 2 writer answers that leave out a part (`g9isl-c1-quran-2`, `g6ar-c10-imla-4`); 9 grade-12 Arabic «إعراب» answers where the solvers differ. Phone pages: grades 9 and 6 https://claude.ai/artifact/9hDgnnc8r5njFqGnKHEYbB, grade-12 humanities https://claude.ai/artifact/1KjaGXmmYyCE3gAmt6Ca22. *(Assumed: nothing approved.)*
18. **Lessons «تعلّم أولاً», all drafts:** grade-9 maths 13, grade-12 scientific maths 20, physics 21, chemistry 21 (75 in all). Phone page: https://claude.ai/artifact/Ns8mJSqvTDt75nwuxxNgUe. Approving = say which, and I change them in a PR. *(Assumed: drafts, shown only as samples.)*
19. **Guiding questions «سؤال يقرّبك»:** 18 samples on 8 grade-9 questions. *(Assumed: drafts.)*
20. **قبول numbers:** 85 programmes from the ministry's 2024-25 and 2020-21 files, 2025-26 from a site quoting the ministry («لم يُدقَّق بعد»). *(Assumed: unchecked, switched off.)*
21. **Lists that are our reading, not checked against the printed 2025-26 books:** chapter lists of every subject, the new grade-12 topic list per chapter (lessons), the textbook method notes in the lessons, the subject lists of the new grades, the simple-word list for young pupils (geography assumes the "Arab homeland" book; economics may lack national income and development). *(Assumed: our reading. Book PDFs (item 25) would let me check them page by page.)*
22. **The new look «living paper»:** open the site on your phone and say what is too much or too little. *(Assumed: you like it.)*

### D. Switch on (on `/switches`, after item 1)

23. **Off today, each waiting for your look:** «تعلّم أولاً» and «بطاقات اليوم» (after 18), «سؤال يقرّبك» (after 19), «مستواك بكل موضوع», «رفيق السنة الوزارية», «موسم الامتحانات» (after 14), «قبول» (after 20), «بطاقة الأهل», «بطاقة المشاركة», «سجل الأدوار» (empty until real papers). Subjects: only grade-9 maths and grade-12 scientific maths are on; each other subject's questions stay hidden until you switch it on. *(Assumed: all stay off.)*
24. **Paid AI parts, off twice over** (switch and server setting): «قراءة الحل بالصورة» needs a test on real handwriting first (write 15–20 answers and upload phone photos); «المعلّم السقراطي» needs its quality test (0 answers given away, 95% of replies end in a question) and you reading 10 conversations; «رمز الدعوة» opens only after photo reading. *(Assumed: off.)*

### E. Things only you can give

25. **Real material:** photos of the 2025 ministerial papers (grade 12 maths first, then grades 9 and 6), and PDFs of the 2025-26 books. The ministry and paper sites block our cloud. *(Assumed: none; everything stays a labelled sample.)*
26. **wayl keys** (`WAYL_API_KEY`, `WAYL_WEBHOOK_SECRET`) to open paid passes, when you want to sell. *(Assumed: passes stay closed.)*

---

## What was built (newest first)

**More grade-12 lessons (2026-12-07, drafts, «تعلّم أولاً» still off):** 42 new lessons, so each chapter now has 2-5 lessons instead of one: maths 20 (new chapter 6, solid geometry), physics 21, chemistry 21. Each was checked by two AI solvers working blind; both agreed with every answer and worked example. The right answer in the 3 easy tries is no longer always the first option. **Open points (now in the list at the top):** the new topic list per chapter is our reading of the books (item 21); the new topics have lessons but no practice questions yet, and reach the live site with the grade-12 banks (item 18).

**Content check (2026-12-07):** every lesson, method note and question was checked against the content rules. All clean: no banned words, no Arabic-Indic digits, every question a labelled sample with no year, no textbook pages copied. The disclaimer now shows under every screen (about 20 screens had none), and every build now fails on a rule breach (`scripts/check-content.mjs`). The welcome line and the search description now say «أسئلة تدريب بأسلوب الامتحان الوزاري» instead of «أسئلة الامتحانات الوزارية», because everything live is a sample; it can go back once real past papers are loaded. **Open points (now in the list at the top):** copied textbook text was checked only by warning signs, since the printed books are out of our reach; book PDFs would allow a side-by-side check.

**Learn first «تعلّم أولاً» + daily cards (Z29, 2026-12-06, both switched off):** Zaid asked that a student should not open the app to random questions. With «تعلّم أولاً» on, the welcome flow ends on the subject's lessons, and «تعلّم» becomes the first tab. A student picks the subject, then the chapter, then a topic; each topic is a 4-5 minute lesson, one phone screen at a time: why it matters (a small puzzle), the idea in plain words, the rule boxed, a worked example revealed step by step (think first, then tap), «وين الغلط؟» (spot a classmate's mistake), a summary; then 3 easy one-tap tries with a gentle why, then the bank's easiest questions on the topic and the next lesson. Random questions became «اختبر نفسك». «بطاقات اليوم»: 10 flip cards a day from the lessons, missed ones come back tomorrow, known ones later; a streak that forgives one missed day. All stored text, no AI, $0 a use; progress stays on the phone. **Content so far (all drafts, «نموذج تجريبي»):** grade-9 maths all 13 topics; grade-12 scientific maths 5, physics 8, chemistry 7 (one lesson per topic of their practice banks; they appear once those banks are loaded on the live site). **The textbook knowledge base:** every lesson carries the topic's method as the ministry book teaches it (its steps in order, its words such as «إنطاق المقام» and «الدستور», how a full-marks answer is written, the mistakes it warns about). The content pipeline's two AI solvers now get these notes, so every stored solution follows the book's way, and the Socratic tutor leads students along the same steps. **Open points (now in the list at the top):** (1) read a few lessons and switch both on `/switches`; approving a lesson = changing its status to approved in a PR (I can do it when you say which); (2) the method notes are our reading of the book, not yet checked page by page against the printed 2025-26 edition, because the ministry's book sites block our servers. If you can send the PDF of a book (or let me download it from your computer), I will check the notes against it and add page numbers; (3) next subjects: grade-12 maths, physics, chemistry, then the rest by the content factory's order. Details: `docs/TECH.md` "Learn first".

**New look «living paper» (2026-12-06):** the app no longer looks pale. A soft colour wash (indigo, peach, mint) sits behind every screen, cards float on soft shadows, the top bar and the bottom tabs are frosted glass (the tabs float as a pill), the main buttons glow in indigo to violet, Home opens with a bright card for today's questions, and screens slide in gently. Same calm exam-paper idea, no games or mascots. **Open points (now in the list at the top):** open the site on your phone and say what is too much or too little. Details: `DESIGN.md`, mood board `docs/design/moodboards/alive.md`.

**Earned levels «مستواك بكل موضوع» (Z28, 2026-12-06, switched off):** each topic shows a level from 0 to 5 that the student earns, not one they get by finishing questions. Level 4 needs full marks without hints on two questions on different days; level 5 adds a hard question and getting it right again a week later. A surprise review question appears now and then, from a topic the student has not seen for a while. Free, no AI. **Open points (now in the list at the top):** switch it on `/switches` when you like the levels screen. Details: `docs/TECH.md` §7d.

**Guiding questions «سؤال يقرّبك» (Z28, 2026-12-06, switched off):** the free self-check now teaches instead of only showing the answer. When a student gets a step wrong, the app first asks one short question about the idea behind it ("if you multiply 2 < 3 by −1, which is still true?"); a wrong pick gets a smaller question, the right pick explains why and sends them back to try the step again. «أرني الخطوة الصحيحة» is always one tap away. It is stored text checked by the phone: free for everyone, no AI. 18 sample questions on 8 grade-9 practice questions so far. **Open points (now in the list at the top):** switch «سؤال يقرّبك» on `/switches` after reading a few; the content factory will write them for the approved banks next. Details: `docs/TECH.md` §7c.

**Socratic tutor (Z28, 2026-12-06, switched off):** the old switched-off "explain why" chat is rebuilt as a Socratic tutor, following Jane Street's tutoring rules: it answers every message with one question that leads the student to the next step, and never hands over the answer before the student has tried. That rule is enforced by the server, not only asked of the AI: the server knows which hints the student opened and whether they attempted the question, and it checks every reply for the locked steps before showing it; a reply that gives a step away is replaced. It runs on the same cheap model as photo reading, about $0.0002 a message, with its own daily cap of 250 messages so photo reading keeps room in the free allowance. **Open points (now in the list at the top):** (1) it stays off until a test on real questions passes (0 answers given away, 95% of replies end in a question) and you read 10 conversations; (2) with photo reading and the tutor both on, the free daily AI allowance is not enough for both caps: lower photo reading to about 400 a day, or Workers Paid ($5 a month plus use), your call. Analysis: https://claude.ai/artifact/TCrHoSZZmr8NkcGGkRZLGe. Details: `docs/TECH.md` §7b.

**Exam season mode (Z27, 2026-12-06, switched off):** in exam weeks the home screen goes quiet: from a week before the first paper it shows only the next paper (or "today is maths, good luck"), three old mistakes from that subject to review tonight, the student's timetable, and a note that the internet is cut on exam mornings; the subjects still to sit are saved on the phone by themselves, and the screen opens with no internet (tested). After the round it says when results are due; on results day the student types their marks, sees the average, and subjects under 50 are ticked for the second round; the second-round track then opens by itself with a countdown and a daily plan for those subjects only. Marks stay on the phone. **Open points (now in the list at the top):** (1) switch «موسم الامتحانات» on `/switches` when you want it; (2) every date is a guess from the 2026 pattern and says «موعد تقديري»: change them on the new `/dates` page (linked from `/switches`) when the ministry announces, with the source link, and add each paper's day when the timetable is out; (3) assumed: quiet mode starts 7 days before, a subject under 50 goes to round 2 in every grade, the internet is cut about 06:00 to 08:00. Details: `docs/TECH.md` "Exam season mode".

**Content factory lane (Z24, 2026-12-06):** a standing lane now fills the empty subjects one run at a time, from "nothing written" to Zaid's review queue, at no cost (all writing and checking runs inside Claude Code). A tool lists every subject of every grade with how many questions it has, how many a computer proved and how many wait for Zaid, picks the next empty subjects in a fixed order and writes a short report per run. **First run:** the four empty grade-12 literary subjects, 127 practice items of our own («نموذج تجريبي»): maths 30 (27 proven by the computer), history 32, geography 33, economics 32. Two AI solvers answered each set without seeing each other or the writer's answer; history and economics agree on every item, maths on every final answer; in geography 6 «علّل» items have several valid reasons and each version lists different ones, so they need Zaid's eye most. Loaded on the local database only; loading on the live site needs his yes, and all four subjects stay switched off. **Open points (now in the list at the top):** (1) the chapter lists are our best reading of the current books and were not checked against the printed editions (geography assumes the book is "the Arab homeland"; economics may be missing chapters on national income or development); (2) the lane's order: grade-12 literary Arabic, English, Islamic next, then grades 11, 10, 8, 7, 5, 4, 3, 2, 1, maths and science first inside each grade, which you can change. Also fixed on the way: a checker bug that flagged a correct grade-9 chemistry step as wrong. Run report: `content/factory/runs/2026-12-06-g12-lit-math.md`. Details: `docs/TECH.md` "Content factory lane".

**All grades 1 to 12 (Z23, 2026-12-06):** وزاري can now hold every school year, not only the three exam years. Each grade and each subject is its own switch on `/switches`, and a new grade or subject is added as data, with no code change (a test proves it). Grades 1–5, 7, 8, 10 and 11 are in, with their subjects, all switched off and empty until content is made and approved. Younger students get bigger text and keys and plainer words: grades 1–3 the plainest, 4–6 a step up, checked against a list of simple words; a grade-6 walk on a phone passes. Nothing is sold for the non-exam grades; they are free practice. **Open points (now in the list at the top):** (1) the subject lists for the new grades are our reading of the Iraqi study plans and need your check before a grade goes on; (2) whether to charge for non-exam grades, and how much, is your call (today: free); (3) the simple-word list is our own judgement. Details: `docs/TECH.md` "All grades 1 to 12".


**Share card and invite code (Z26, 2026-12-06, both switched off):** a student can turn their week into a picture to send to friends: the marks they won back on questions they had got wrong, how many questions they solved and on how many days, in their main subject. It has no name, no grade out of 100 and no rank, and it is made on the phone. A student can also make a 6-letter invite code: a friend who enters it gets 3 extra photo markings, and the student gets 3 more once the friend has solved a question, for up to 5 friends. **Open points (now in the list at the top):** two switches, «بطاقة المشاركة» and «رمز الدعوة». The invite code only opens once photo marking is on, because the gift is photo markings. Paying the gift in markings and not cash is the plan's recommendation (decision 11), taken until you decide. Details: `docs/TECH.md` "Share and referral".

**قبول admission guide (Z22, 2026-12-06):** a free page for grade-12 students at `/qabool`: they type their seven marks and see their average, then the colleges whose published minimum in past years was below, near or above it, filtered by governorate, with each college's minimums by year and a link to the source; they can keep an ordered list of colleges to copy into the ministry's form, and read the steps to apply. Marks and the list stay on their phone. The numbers come from the ministry's own files for 2024-2025 and 2020-2021 (85 programmes: University of Baghdad in full, plus medicine, dentistry, pharmacy, civil and computer engineering, nursing and law at the big universities) and, for 2025-2026, from a site that quotes the ministry, marked «لم يُدقَّق بعد». **Open points (now in the list at the top):** it is switched off until you check the numbers and turn on «قبول: دليل القبول الجامعي» on `/switches`. Missing: the 2025-2026 ministry file itself (the cloud could not open it), the years 2021-2024, and most departments outside Baghdad. Details: `docs/TECH.md` "قبول admission guide".

**Family card (Z21, 2026-12-06, switched off):** a student can make a link in Settings and send it to a parent. The parent opens it with no account and sees this week's effort: the days studied, how many questions were solved and marked, mistakes fixed after review, the subjects opened and any left alone, and one «سؤال الليلة» to ask the child to explain. For grades 6 and 9 there is «نراجع معاً»: five questions a day the parent reads aloud, with the answer shown only to the parent; the ones the child did not know go into the mistakes notebook. No grade, no rank, no names. The student can stop the link any time. Switch: «بطاقة الأهل» on the switches page (off until Zaid turns it on). Details: `docs/TECH.md` "Family card".

**Exam-year companion (Z20, 2026-12-06):** the home screen can now become the student's companion for the exam year: days left to the first round, a short plan for today (mistakes that are due, then new questions from the subjects they have not touched or are weakest in, inside 15 to 60 minutes a day they choose), every subject of their year with how much they have solved and their readiness, and a target-average page where they set the mark they expect in each subject and see their average and how far it is from their goal. Their target and estimates stay on their phone. Missing a day costs nothing. **Open points (now in the list at the top):** it is switched off until you turn on «رفيق السنة الوزارية» on `/switches`. The exam dates are guesses from the 2026 pattern (grade 6: 12 May, grade 9: 20 May, grade 12: 2 June 2027) and the screen says «موعد تقديري»; they change in one place when the ministry announces. Details: `docs/TECH.md` "Exam-year companion".

**Weekly paper and offline mode (Z13, 2026-12-06):** a new «ورقة الأسبوع» on the home screen: a full paper from every chapter, up to 100 marks, with the exam's time, the same for every student that week and new each Sunday. The student types each step's result while the clock runs, ticks the explained steps after, and gets marks question by question, all with no AI. Each subject can be saved on the phone (Settings, «بدون نت»): then the bank, the worked solutions, the self-check and the weekly paper all work in airplane mode, and the marks are sent when the phone is back online. Switch: «ورقة الأسبوع وبدون نت» on the switches page (on). Assumed: paper times of 3 hours (grade 12), 2.5 (grade 9), 2 (grade 6). Details: `docs/TECH.md` "Weekly paper and offline mode".

**Landing and welcome (Z12, 2026-12-05):** the front page now covers all three years (السادس الإعدادي، الثالث المتوسط، السادس الابتدائي), shows which subjects have reviewed questions (none yet, so each year says so and lists what is being prepared), promises the free self-check and links to the solved past papers. A new student is asked their year, branch and subjects, one question per screen; the answer stays on their phone. The product name is one setting (still وزاري). Details: `docs/TECH.md` "Landing, welcome flow and product name".

**Public question pages (Z6, 2026-12-05):** every approved past-paper question gets its own public page at `/solution/<id>` with the question, three hints, the worked solution with marks, and a button to the free self-check; `/papers` lists them by subject and paper, and `sitemap.xml` tells search engines. Samples and anything not approved never appear. Nothing shows yet, because no real paper is approved yet. Details: `docs/TECH.md` "Public question pages".

**Free self-check (Z5, 2026-12-05):** every question can now be marked for free with no AI: the student types each step's result on a maths keypad (or ticks prose steps), code checks it and stops at the first wrong step; short answers are a key-point checklist and multiple choice is instant. Photo marking with Claude is switched off and unlinked. All 22 grade-9 samples have step results. Details: `docs/TECH.md` "Free self-check".

## The 2027 plan: three stages, solo, AI only (2026-12-05)

**Read first:** `docs/product/PLAN-2027.md`. It replaces the grade-9-only scope and the teacher channel; `STRATEGY.md` and `concepts.md` are updated to match. Evidence: `docs/product/discovery/exams-2026.md` (the three exams) and `discovery/census-grade12-grade6.md` (the grade-12 and grade-6 market).

**Recommendation:**
- **Launch with grade-12 scientific maths about 15 Feb 2027.** Then physics and chemistry plus grade-9 maths with real papers (March), literary maths (April), and grade 6 plus biology genetics problems in the 2027-28 season. No AI marking of Arabic, English or Islamic essays in 2027.
- **The product teaches on our own verified questions:** worked solutions, a stored hint ladder, why a step loses marks, similar questions, then step marking. It never solves a random photo.
- **Content is made by an AI pipeline:** two models plus a symbolic maths check (CAS), with you reviewing the flagged items and a 10% sample. Our mark split is labelled «توزيع تقريبي على نمط الوزاري».
- **Distribution without partners:** a public page per past-paper question, a daily short video, name-free share cards, referrals, our own Telegram channel. Expect a slow start.
- **Prices:** 25,000 IQD per grade-12 subject, or 50,000 for every subject we mark in the branch (about 2× one subject, per the international benchmarks); 20,000 grade 9; 15,000 grade 6. AI cost ≈ $0.55 per subject pass typical, ≈ $1.60 ceiling.
- **International evidence** (`discovery/international.md`, applied in PLAN §I):
  - Grade 12 is the durable market; grade-9-type exams get dropped abroad.
  - Brazil's Letrus trial found AI-only feedback as good as AI plus humans.
  - Marking design copied: transcribe-then-confirm, double-marking a sample, publishing the agreement rate.
  - What the solo rule costs is listed in PLAN §J.

**Key facts found:**
- Grade 12 has had only علمي and أدبي since 2023-24.
- 749,454 grade-12 candidates in 2026; medicine needed 99.67.
- A third round ran in Nov 2026.
- Grade-12 courses sell for 75,000–350,000 IQD per subject.
- Four apps already photo-mark grade-12 answers, but none shows marks per step.

**Decisions it asked for (PLAN §H; open ones are now in the list at the top):**
1. The launch slice.
2. The name: **خطوة** recommended, because "Wizari - وزاري" owns our current name.
3. ~~The AGENTS.md approval rule~~: done by Zaid (approval is his, after the AI checks).
4. Content spending: about $50–100 a subject on the API, or $0 using Claude Code.
5. The "approximate mark split" wording.
6. Prices.
7. Drop teacher packs and accept losing the cash route.
8. About 30 minutes a day for videos.
9. Literary maths.
10. Later spending (Play Store $25, Workers Paid).
11. A self-serve affiliate code paid in free markings, not cash; and no bookshop PIN cards under the solo rule.

**Not done:** 2027 exam dates are assumed from the 2026 pattern. No app code was changed.

## Z25 — photo reading on a cheap model (2026-12-06)

**Done:** a student photographs a worked answer; Gemma 4 on Cloudflare Workers AI reads each step and compares it with the stored solution; the app shows marks per step, what it read, and the correct step. About $0.00012 a photo, ~900 a day free. Module `photo_marking` stays **off** (switch default off and `PHOTO_MARKING` unset). Screens: project files `wizary/photo-reading/`.

**Assumptions:** one free try a day per device; subscribers 20 a day / 400 a season (unchanged); 800 photos a day cap to stay on the free plan.

**Open points (now in the list at the top):** a test on real handwriting (write 15-20 answers, upload phone photos); yes to the free-try rule; Workers Paid ($5/month) only if more than ~800 photos a day.

## Z11 — grade-9 and grade-6 practice for every ministerial subject (2026-12-06)

- 440 practice items of our own, labelled «نموذج تجريبي», no years: **grade 9** (252): maths 28, physics 34, chemistry 30, biology 32, Arabic 33, English 32, Islamic education 31, social studies 32. **Grade 6** (188): maths 33, science 30, Arabic 31, English 32, Islamic education 29, social studies 33. Every chapter of each book is covered; grade-6 wording is written for a 12-year-old.
- Each item has a model answer split into steps or key points with marks, three hints and "why this loses marks" notes.
- Two AI solvers answered every set without seeing each other or the writer's answer. Maths, physics and chemistry (125 items): both agree on every final answer, and the computer check confirms all 124 it can compute. Multiple choice (181): all three agree on every item. Short answers (134): 97 match by code; a third model, acting as a marker with labels hidden, found 35 of the other 37 the same; 2 have a writer's answer that leaves out a part (`g9isl-c1-quran-2`, `g6ar-c10-imla-4`).
- **Waiting for Zaid in the review queue:** grade 9: 174 of 252; grade 6: 156 of 188. Maths and science items the computer proved wait only for "approve the rest". Loaded on the local database only; loading on the live site needs his yes. All 14 subjects stay switched off except grade-9 maths (already on), whose new items still stay hidden until approved.
- Real past papers (the plan's first wish for Z11) are not in: the 2025 grade-9 and grade-6 papers are only published as photos on sites this cloud cannot open, same as grade 12. When Zaid uploads photos, the same pipeline turns them into past-paper items with a year and source.
- To confirm: chapter lists are our reading of the current books (mostly unconfirmed online; the grade-9 social studies book's opening pages were checked). Pipeline: `social` and grade-6 `science` join the key-point subjects; 8 solver lines were reworded after solving because they restated verse words (the Quran check caught them), logged as `post_edits`.

## Z10 — grade-12 biology, Arabic, English and Islamic education self-check items (2026-12-06)

- 150 practice items of our own, labelled «نموذج تجريبي»: biology 40 (5 chapters), Arabic grammar 35 (the 7 scientific-branch topics), English 40 (by skill: tenses, passive, conditionals, reported speech, relative clauses, modals, word building, functions and linking words), Islamic education 35 (Quran and its meaning, belief, the Prophet's life, worship and dealings, character). 87 multiple choice, 63 short answers. No essays.
- Each item has a model answer split into key points with marks (the student ticks the points they wrote), three hints and "why this loses marks" notes.
- Two AI solvers answered each set without seeing each other or the writer's answer. Multiple choice: all three agree on 87 of 87. Short answers: a third model, acting as a marker, found all three the same on 54 of 63; the 9 others are mostly Arabic «إعراب» answers where one version leaves out a detail (the sign of the case, «مضاف»).
- No computer can prove these subjects, so all 150 are in Zaid's review queue (loaded on the local database only; loading on the live site needs his yes). The four subjects stay switched off.
- Quran: verse text is never typed by us or the AI. It is copied word for word from the Tanzil Project text (free licence, credited with a link to tanzil.net on every verse), checked against a second independent copy (0 differences). The pipeline refuses any verse words that don't come from that file.
- To confirm: the chapter and lesson lists are our reading of the books (biology from an Iraqi course site; Arabic from the ministry's 2022-23 statement; English and Islamic education by area, because the current lesson lists could not be found online).

## ZF — module switches (2026-12-06)

- **What Zaid can do now:** open `/switches` on his phone (same code as `/review`) and switch any of 13 parts of the app on or off: question bank, free self-check, similar questions, home and progress, mistakes notebook, mock exam, question history map, report a mistake, public solution pages, teacher packs, student passes, and the two paid AI parts (photo marking, AI tutor). Also each stage (6, 9, 12) and each of the 28 subjects. A part switched off disappears from the app (its links and tab go, its screen says «غير متاح حالياً») and its API answers "not found". Every change is logged.
- Everything already built is on, as before. The two paid AI parts stay locked unless their server setting is on as well.
- **Changed behaviour:** a subject's questions now show only while that subject is on (before, `live` only decided what passes were sold). Today only grade-9 maths and grade-12 scientific maths are on, so physics and chemistry practice (Z8) stays hidden until Zaid switches those subjects on.
- **Open points (now in the list at the top):** the page needs the admin code (`ADMIN_TOKEN`), which is not set on the live site yet, same as `/review`.
- Tests: `apps/api/test/modules.test.ts`, one per module (on → works, off → 404 on every path, back on → works), plus stages, subjects, the paid lock, the token and the append-only log.

## Z8 — grade-12 physics and chemistry practice sets (2026-12-06)

- 41 physics questions (8 chapters) and 42 chemistry questions (7 chapters), our own, labelled «نموذج تجريبي». Each has worked steps with a mark split, a checkable result per step, three hints and "why" notes.
- Two AI solvers answered each set without seeing each other: their final answers agree on 41 of 41 (physics) and 42 of 42 (chemistry), and the computer check agrees with 40 of 40 computable answers in each.
- New computer checks: units and dimensions (physics), balanced equations with charges, molar mass, amounts through the equation and the limiting reagent (chemistry). Rounded answers are accepted within 2% in the student's self-check.
- Loaded into the local review queue only, nothing published: physics 4 spot checks, chemistry 5 flagged (a step with no checkable result) + 7 spot checks. The rest wait for "approve the rest". Loading on the live site needs Zaid's yes.
- Limits: the questions and the computer's formulas are both ours, so the check proves arithmetic and units, not that the physics was set up right; the two solvers agreeing is the independent part. The chapter lists follow our reading of the books and should be checked against the current edition.

## Z7 — similar questions and the mistakes notebook (2026-12-05)

- When a student loses marks, they can say which step went wrong, and the app offers a similar question straight away: first the same question with other numbers, then another from the same topic.
- «أخطائي» now shows each lost step with its stored "why it loses marks" note, and brings the question back after 3 days, then 7, then 14. Solved in full the last time, it leaves the notebook.
- Chapter readiness on the home screen counts only marked work, never opening a question or reading hints.
- New practice questions, all written by code (no AI) and every step proven by the maths check: 24 grade-9 "same method, other numbers" questions and 20 grade-12 scientific maths questions for chapters 1 to 5 (complex numbers, conics, uses of derivatives, integration, differential equations). Both go into your review queue like any other content; students see them only after you approve. All labelled «نموذج تجريبي», never with a year. Chapter 6 (space geometry) is proofs, which the check can't prove, so none were made.
- To confirm: the grade-12 chapter names follow the current ministry book as best known.
- $0 per use. Details: `docs/TECH.md` "Practice" and §8c.

## Z4 — question loader and Zaid's review page (2026-12-05)

- One command loads a finished pipeline folder into the question bank, with steps, marks, the self-check result per step, the three hints and the "why" notes. Loading it twice changes nothing.
- Nothing loaded reaches students until Zaid approves it. The questions the checks could not prove and a random 10% come to him one by one on `/review` (phone-sized): why it is there, the two AI solutions side by side, what the maths checker proved. Once those are done, one button approves the rest of the paper.
- Past papers need a year, a round and a public source link, or the loader refuses them. Samples stay labelled «نموذج تجريبي».
- Tried on the 22 grade-9 samples: 5 spot checks in the queue, 17 wait for "approve the rest". Not loaded into the live site yet: that needs Zaid's yes.

## Z3 — hints, worked solutions and "why" notes (2026-12-05)

- Every question now teaches: three hints opened one at a time (where to start, the next step's goal, the next step written out), then the worked solution, which stays locked until the student has tried or used all three hints.
- Under each solution step, "ليش تضيع الدرجة هنا؟" shows the common mistakes on that step and why they lose the mark.
- All of it is stored text: no AI call, $0 per use. The live AI tutor chat is off and gone from the app.
- The 22 grade-9 samples have their hints and 43 mistake notes. They are still samples (labelled «نموذج تجريبي») until real papers replace them.
- Details: `docs/TECH.md` "Learning loop".

## Earlier: product direction and concepts (2026-12-04)

**You asked for a product vision and direction first, then 2–3 real concepts. Both are done and live:**

- **Compare the concepts and read the recommendation:** https://wizary.zaid-hasan.workers.dev/concepts/
- Prototypes (phone-sized, RTL, clickable; the screen list is on the side on desktop): [A, Daily coach](https://wizary.zaid-hasan.workers.dev/concepts/a/) · [B, Exam simulator](https://wizary.zaid-hasan.workers.dev/concepts/b/) · [C, Teacher-powered](https://wizary.zaid-hasan.workers.dev/concepts/c/)
- **Product truth:** `docs/product/STRATEGY.md` (vision, problem, personas, positioning, principles, A-to-Z journey, v1 vs later, pricing in IQD, cost, metrics, risks, the conflicts between the reports and how each was resolved). Concept write-ups: `docs/product/concepts.md`. Moodboards: `docs/design/moodboards/concept-{a,b,c}.md`.

**Recommendation:** build **A, the Daily coach**, as the product (a plan to exam day, today's 5 on paper, photo marking step by step, the mistakes notebook, readiness from marked work, a weekly parent card). Make **B's full paper** its spring phase (a Friday paper from March, two a week in April and May). Give teachers **C's "class pulse"** free with every pack (aggregate numbers only), and launch through **one YouTube/Telegram maths teacher** who sells their own packs to their audience. Build full C only if ≥ 3 teachers prepay by 2027-01-31.

**What the competitor census changed (`docs/product/discovery/census.md`, pulled today):**
- Photo marking of handwriting is **not unique** any more: علمني, أستبق and يلا ندرس all claim it, across all subjects. Our edge is now: grade-9 maths only, **each step's mark set by a maths teacher**, teacher wholesale (nobody else does it), no accounts.
- A free app called **"Wizari - وزاري"** holds both store listings and wizari.org. The name is now an urgent decision.
- The real incumbents and channel are free YouTube teachers (عباس علي الدراجي 1.31M subscribers). That is why C's hook is part of the recommendation.

**Your decisions, in order** (detail in STRATEGY §14):
1. Direction: A + B's spring paper + C's class pulse (recommended), or another concept.
2. The name, given "Wizari - وزاري". Proposed: **خطوة** («مصحّح رياضيات الثالث المتوسط»); alternatives سُلَّم, مصحّحي, الدرجة الكاملة, ورقتي (availability not checked).
3. Stop new product code until the three gates report (marking accuracy ≥ 90% on 50 items, ≥ 3 prepaid teachers, the backtest), except the diagnostic and the parent card?
4. The verifying teacher, the first 6 papers, and the real paper format (duration, total, questions).
5. Prices: 25,000 IQD direct, 20,000 via teacher, wholesale 10,000 / 9,000 / 8,000 (as built), 15,000 "last 90 days", round 2 free for holders.
6. Free tier 1 marking a day (Haiku) instead of 3; caps 10 a day / 250 a season instead of 20 / 400. AI ≈ $0.004 per marking routed, ≤ $1 per pass.
7. Test علمني, أستبق, يلا ندرس and ManarWay by hand on the same 10 handwritten solutions this week.

**How verified:** every concept screen screenshotted at 390 × 844 with Playwright, checked and fixed (no horizontal scroll, no page errors, every mark tally reads `awarded / max`); `/concepts/` page at 390 and 1280; `wrangler dev` served `/concepts/`, `/concepts/a|b|c/`, assets and shots (200), while `/bank` (SPA fallback) and `/api/health` still answer as before. `npm run typecheck && npm test && npm run build` green (70 tests, digits check OK).

**Not done / caveats:** the spine design skill named in DESIGN.md is not installed in this environment (no `.claude/skills`), so the prototypes follow DESIGN.md directly; the prototypes are light mode only; all questions are labelled samples; every usage number is ASSUMED until interviews.

## Morning summary (2026-12-04)

Built tonight, all on `main`, each milestone green on `npm run typecheck && npm test && npm run build` (70 tests: 62 API on a real local D1/R2, 5 shared, 3 web):

- **M0** skeleton · **M1** 22 SAMPLE questions + bank + question screen (KaTeX in RTL) · **M2** PINs, 2-device cap, free tier, rate limits · **M3** photo marking pipeline (mock AI tonight; Claude wired, off without a key) · **M4** exam map as dated history + backtest · **M5** ingest + teacher review queue · **M6** mistakes notebook, spaced review, home, mock exam · **M7** teacher packs, wayl webhook, landing page.
- Try it: `npm install`, `cp apps/api/.dev.vars.example apps/api/.dev.vars`, `npm run build -w apps/web`, `npm run db:migrate:local && npm run db:seed:local -w apps/api`, `npm run dev`, open http://localhost:5173. Make a dev PIN pack with `POST /api/admin/packs` (README).

**To go live (history: all done by 2026-12-05 except the admin code, now item 1 at the top):**
1. **Enable R2** on the Wizary Cloudflare account (it may ask for billing details; the free tier covers this app) and create the bucket: `npx wrangler r2 bucket create wizary-uploads`.
2. **D1**: `npx wrangler d1 create wizary-db --location eeur`, then paste the printed `database_id` into `apps/api/wrangler.jsonc` (replacing `00000000-…`). CI then applies migrations and deploys on the next push to `main`. (Alternatively allow CI to find-or-create the database the way axil8/sarh does; this session was not permitted to add that.) Expected URL: https://wizary.zaid-hasan.workers.dev
3. **Secrets** (run in `apps/api`; the Worker answers 503 on PIN/marking routes until 1 and 2 of these exist):
   - `PIN_PEPPER`: generate with `openssl rand -base64 32`, then `npx wrangler secret put PIN_PEPPER`. Never change it after PINs are sold (old PINs would stop working).
   - `URL_SIGNING_KEY`: `openssl rand -base64 32`, then `npx wrangler secret put URL_SIGNING_KEY`.
   - `ADMIN_TOKEN` (packs and `/review`): `openssl rand -base64 24`, then `npx wrangler secret put ADMIN_TOKEN`.
4. **Anthropic**: create an API key with a monthly spending cap in the Claude Console, then `npx wrangler secret put ANTHROPIC_API_KEY`. The app's own ceiling is 3,000 AI calls/day (≈ $33/day worst case, `packages/shared/src/limits.ts`); set the Console cap at or below what you are willing to spend.
5. Later: `WAYL_WEBHOOK_SECRET` (from wayl), `TURNSTILE_SECRET` + build-time `VITE_TURNSTILE_SITE_KEY` (Cloudflare Turnstile widget), and `PUBLIC_ORIGIN` (the live URL, so Claude fetches photos by signed URL instead of inline).

**Other decisions waiting for you:**
- axil8/sarh could not be attached (permission refused), so the skeleton follows `docs/stack.md`; please compare.
- A teacher to check the 22 sample solutions and the chapter names; verified past papers with public sources to replace them.
- Prices, AI cost per student, the wayl client: see the open questions under each milestone below.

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

## M3 — photo marking (2026-12-04)

**Done:** upload → private R2 → cache by image hash → per-PIN / free / global budgets with refunds → `AiClient` (deterministic mock now; real Claude client wired: Sonnet 5.5 for marking, Haiku 5.5 for the tutor, only active with `ANTHROPIC_API_KEY`) → server-side clamping → attempt + mistakes notebook → photo deleted. Tutor ("ليش؟") for PIN holders, "report a mistake". Mark screen (tips, camera/gallery, staged waiting copy, tally result with per-step ✓/✗ + words + corrected step), tutor sheet. Moodboard `docs/design/moodboards/marking.md`.

**How verified:** 11 marking tests (score = clamped sum, photo deleted + hash kept, cache = 1 AI call and no quota, free limit before upload, refunds on AI failure and global cap, clamp against over-awarding, wrong type/oversize/forged/expired tokens/other people's photos refused, notebook entry, tutor PIN-only + off-topic + daily cap, report). 4 contract tests for the Claude client against a fake fetch (model ids, json_schema output, cache_control, base64 vs URL image, cost maths, malformed output rejected, only picked with a key). Full camera flow driven in Playwright with a generated JPEG at 390 and 1280.

**Not tested:** real Claude marking on real handwriting (no key tonight, as instructed) — the PRD's 90%-agreement gate is untouched; a real phone camera; HEIC photos from iPhones (browser decodes them on iOS Safari, unverified elsewhere); cropping (not built).

**Decisions:** see TECH §10 (Worker upload path, structured outputs, delete photos immediately).

**Open questions for Zaid:**
- Cost estimate is ≈ $0.011 per marking, ≈ $0.70 per typical student per season — above the PRD's $0.15–0.30. Keep Sonnet for marking, or test Haiku 5.5 first once a key exists?
- Is a 3,000-calls/day global cap (≈ $33/day worst case) the right ceiling?
- Should the result screen add a crop step before upload (PRD lists crop)?

## M4 — exam map + backtest (2026-12-04)

**Done:** `/api/map` and `/api/map/backtest`; Map screen («تاريخ الأسئلة») with per-topic year strip, share of marks, bank count and own score; Backtest screen; banned-wording build check. Moodboard `docs/design/moodboards/exam-map.md`.

**How verified:** 5 tests (empty history with samples only; only approved past-paper questions count, drafts ignored; same bank → same map; backtest ranks on earlier years only, exact coverage maths). Screens checked at 390/1280 in the empty state and with temporary local fixture papers (removed afterwards, never committed).

**Not tested:** real past papers (none in the bank: nothing has a verifiable public source tonight); near-repeat measurement (not built).

**Open questions for Zaid:**
- The backtest needs ≥ 3 years of verified papers to say anything. Which years can the teacher verify first?

## M6 — mistakes notebook, spaced review, mock exam, home (2026-12-04)

**Done:** self-check on every question (score picker after the solution), Leitner spaced review (1/3/7/14/30 days), Mistakes screen (due now / all), Home (today's 5 with reviews first, chapter progress, mock card), Mock exam (intro → timer → self-marking with solutions → total, mistakes saved). Moodboard `docs/design/moodboards/home-mistakes-mock.md`.

**How verified:** 6 tests (self-check bounds, full Leitner walk out of the notebook, relapse to box 1, per-device isolation, today's 5 ordering + chapter totals, mock paper one-per-chapter with clamped submit). Self-check → Home → Mistakes → Mock driven in Playwright at 390 and 1280, no page errors, no horizontal scroll.

**Not tested:** a mock left open past its timer in a backgrounded tab (timer uses wall-clock end time, so it should catch up); mock with photo marking per question (not built: the mock is self-marked to save AI budget).

**Decisions:** mock exams are self-marked (no AI cost); mock minutes = 3 × marks, a guess until we know the real paper's time per mark.

**Open questions for Zaid:**
- What is the real duration and mark total of the grade-9 maths ministerial paper, so the mock can mirror it?

## M7 — teacher packs, wayl webhook, landing page (2026-12-04)

**Done:** teacher checkout (pending pack, locked PINs, private link), teacher pack page (PINs revealed after payment, copy one/all, activated count, no student names), wayl webhook with signature verification + idempotency + our-price check, landing page with a labelled example result, `/teachers` buy page. Migration `0002_pack_checkout.sql`. Moodboard `docs/design/moodboards/landing-teacher.md`.

**How verified:** 8 tests with a fake webhook secret (pending pack hidden PINs + pay link at our price; works with wayl unconfigured; wrong/missing/other-secret signatures refused with nothing stored; signed Complete pays, activates, reveals, and a student can redeem; replay idempotent; amount mismatch, unknown reference and non-final status ignored; 503 without secret; checkout rate limit). Landing, teachers and teacher-pack pages screenshotted at 390 and 1280.

**Not tested:** a real wayl payment; real wayl payload field names; the buy → pay → return round trip in a browser (no pay link without a key).

**Open questions for Zaid:**
- Please confirm pack prices (now 250k / 450k / 800k IQD for 25 / 50 / 100).
- Can you share newstep's `src/lib/wayl.ts` (or wayl's API docs) so link creation can be ported, and confirm the webhook payload fields?
- One webhook secret for all links tonight; switch to a secret per link as the stack study suggests?

## M5 — ingest + review tooling (2026-12-04)

**Done:** admin endpoints to add a paper (https source required) and ingest past-paper questions as drafts; review queue (drafts + student reports); approve / edit / reject with text and step edits, history, cache invalidation; internal `/review` page. Moodboard `docs/design/moodboards/review-queue.md`.

**How verified:** 4 tests (token required; ingest → hidden → edit marks → approve → visible with year/round/source and on the map; samples cannot be approved; reports enter and leave the queue). `/review` driven in Playwright at 390 and 1280 with a temporary local fixture (deleted).

**Not tested:** the "50 items/hour" target with a real teacher; the vision ingest step (no key, no papers).

**Open questions for Zaid:**
- Who is the reviewing teacher, and should each reviewer get their own token instead of the shared ADMIN_TOKEN?

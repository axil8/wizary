<!-- Extends census.md to grade 12 and grade 6, 2026-12-05. Feeds docs/product/PLAN-2027.md. -->
# Market census extension: grade 12 (السادس الإعدادي) and grade 6 (السادس الابتدائي), Iraq

Captured 2026-12-05. This extends `docs/product/discovery/census.md` (2026-12-04, grade-9 focus).

**Tags:**
- **VERIFIED:** I fetched the page myself; the URL is in the row.
- **REPORTED:** the number comes from a search snippet or a third-party summary; the URL is given.
- **ASSUMED:** my inference.

**Sources and their limits:**
- Play numbers come from `play.google.com/store/apps/details?id=<pkg>&gl=iq&hl=en`, read for the exact install count, rating count and score, and last-update date.
- MAU and install trends come from `appgoblin.info/apps/<pkg>`.
- iOS rating counts come from the iTunes Search API, `itunes.apple.com/search?country=iq&entity=software`. iOS product pages could not be read with curl (empty response). One page (Sippar) was read with a fetch tool.
- YouTube subscriber and view counts come from YouTube search result pages (`gl=IQ`, channel and video filters) and channel "about" pages. Telegram member counts come from the `t.me/<channel>` and `t.me/s/<channel>` public previews.
- **Short URLs.** `P(pkg)` = `https://play.google.com/store/apps/details?id=pkg&gl=iq&hl=en`. `G(pkg)` = `https://appgoblin.info/apps/pkg`. `A(id)` = `https://apps.apple.com/iq/app/id<id>`.

## Headline

1. **Grade 12 is the most crowded segment, and marking of handwritten answers is now standard there.**
   - Four live apps mark a handwritten or photographed answer for grade 12: **Sippar (سيبار)**, **Istabaq**, **Alimni** and **Yalla Nadrus**.
   - The new one is Sippar, the largest of the AI-native grade-12 apps: 149,864 installs and 10K MAU. Its store copy says «صوّر حلّك المكتوب بخطّ يدك، فيصحّحه ويبيّن لك أين أخطأت ولماذا». The iOS release notes say «الأجوبة المكتوبة صارت تُقدَّر تلقائياً». VERIFIED: P(com.sippar.app), A(6759987813).
   - **None of them shows marks per step (درجة لكل خطوة) against the ministerial scheme**, in maths or any other subject. Sippar says "where you went wrong and why". Yalla Nadrus gives a "reason for lost marks per branch". Istabaq "compares with the model answer". VERIFIED from store copy; that none shows marks per step is my reading of all the copy, so ASSUMED.
2. **The real grade-12 market is star teachers selling courses at 75,000–350,000 IQD per subject, and some of them already run human marking.**
   - Courses are sold through bookshops, agents and Telegram.
   - Teachers already run their own marking at scale. Hussein Mohammed (physics) has a «فريق التصحيح لطلبة اليوتيوب» to whom YouTube students send their exam answers. Haider Abdulaimma (maths) runs numbered tests through a Telegram bot, publishes the model answer, and ranks the first correct solvers. VERIFIED: t.me/s/teacher_mh, t.me/s/hayderabdamaa11.
   - **A step-marked marker sold as a tool for teachers fits a workflow they already run by hand.** ASSUMED.
3. **Grade-12 YouTube reach is very large in every subject.** Each subject has 1–4M-subscriber teachers, and their single review videos get 2–5M views. Maths (حيدر عبدالائمة, حيدر وليد) and chemistry (حسين الهاشمي) are the biggest.
4. **Grade 6 has no AI-native product, and the free PDF layer is saturated.**
   - The segment is almost entirely ad-funded PDF and book apps:
     - تركي عبدالله: 704,704 installs, 19K MAU.
     - ar2dev: 15 grade-6 apps, 2,238,690 cumulative installs.
     - MCQ MOBILE, Alrawy abd and Ahmed KHWERT.
   - The only grade-6 apps with interactive tests are:
     - Al-Joud Studio's «السادس الابتدائي»: 2.5K MAU, +7K installs a month, launched September 2026.
     - Generalists that list grade 6: Yalla Nadrus, Wizari and مراجعتي.
   - No grade-6 app marks handwriting except Yalla Nadrus, which covers grade 6 primary to grade 12.
5. **Rivals' content framing.**
   - Sadis Plus (سادس بلس) markets «توقعات مبنية على تحليل تكرار الأسئلة».
   - ar2dev ships «مرشحات الفيزياء السادس احيائي» (`com.phym6bio`).
   - An Islamic-studies YouTube channel uses the handle @مرشحاتاسلامية.
   - **Sippar's 30,000 questions are authored by its own team**: «كلّها من إعداد فريق سيبار… على نمط أسئلة الامتحانات النهائية». They are not past papers. The census row («33,000+ ministerial Qs 2014–2025») should be corrected. VERIFIED: Play description, hl=ar.

---

## 1. Apps: grade 12

Columns follow census.md. ✍ = marks a handwritten or photographed answer. "Step marks" = shows a mark per step against the scheme.

| # | App | Developer | Platforms | Grades · subjects | Format | ✍ / Step marks | Price and payment | iOS ratings · score | Android installs · ratings · score | MAU (trend) | First release → last update | Main complaints | Tag · Sources |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | سيبار Sippar | SIPO / Aaya Abdulqader | Android, iOS | Grades 10–12, all branches, incl. المتميزين | 30,000+ **self-authored** Qs in ministerial style; timed «اختبر نفسك» answered by handwriting or voice; AI tutor (photo); whiteboard | **✍ yes** / no step marks | «Sippar Pro» tier (price not shown on iOS); Play IAP; web app shows IQD prices, amounts not read | 100 · 4.2 | 149,864 · 1,455 · 4.6 | 10K (+15K/mo) | 2026-03-03 → 2026-12-02 | Wants more free features; one review says a redesign confused users | VERIFIED: P(com.sippar.app), G(com.sippar.app), [A](https://apps.apple.com/iq/app/id6759987813), app.soulanet.cloud |
| 2 | المتفوق Almutafoq | Mustafa Rahimoglu | Android, iOS | Grade 12 | SRS flashcards built on ministerial questions; daily exams | no / no | $19.99/mo, $69.99/yr iOS (census) | 22 · 3.5 | 125,447 · 196 · 3.6 | **13K (+36K/mo, fastest-growing grade-12 app)** | 2026-04-04 → 2026-10-04 | Low score (3.6); visible reviews praise daily repetition "for YouTube students" | VERIFIED: P, G(com.almutafoq.iq.app) |
| 3 | دحرجة Dahraja | Rollingx | Android, iOS | Grades 9 and 12 | Bank by chapter, AI tutor, SRS, curated YouTube, study café | no / no | $5.99/mo, $24.99/season iOS (census) | 122 · 4.6 | 100,545 · 1,413 · 4.6 | 6.5K (+10K/mo) | 2026-06-04 → 2026-11-30 | Paywall creep (census) | VERIFIED: P, G(com.dahraja.app) |
| 4 | زبيب Zabeeb | Sajjad Alhusseini | Android, iOS | Grade 12 science (literary branch requested) | Ministerial bank by subject, chapter and topic; **student self-assesses** each answer; readiness stats | self-assessed / no | Plus $4.99–$19.99 iOS (census); Play now "contains ads" | 341 · 4.5 | 82,510 · 2,495 · 4.6 | 3.5K (+4K/mo) | 2026-02-27 → 2026-09-30 | «اسئلة اجوبتها غير صحيحه»; asks for the literary branch and offline use | VERIFIED: P, G(com.sajjadalhusseini.zabeeb) |
| 5 | أستبق Istabaq | NextForLab | Android, iOS | Grade 12 (and 9 on web) | 18,000+ ministerial Qs since 1985; quiz-from-upload | **✍ yes** (vs model answer) / no | Pro $9.99, $39.99/yr; no local rails (census) | 144 · 4.3 | 80,302 · 2,727 · 4.5 | 2.1K (+884/mo) | 2026-02-10 → 2026-11-14 | Display bug (census) | VERIFIED: P, G(com.istabaq.app) |
| 6 | سجاج Sajaj | سجاج / Ali Ammar | Android, iOS | Grade 12 (biology, applied, literary branches) | Quizzes, 400+ ملازم, curated YouTube teachers, notes on deletions (حذوفات) and mark distribution | no / no | Free, ads | 251 · 4.4 | 498,053 · 9,139 · 4.4 | 3.6K (+3K/mo) | 2020-05-19 → 2026-10-31 | «الملازم قديمة لا يوجد منهج 2026»; registration and timer bugs | VERIFIED: P, G(com.sjaj.iq) |
| 7 | علمني Alimni | GenAI Iraq | Android, iOS | Grades 7–12 | AI tutor, photo answer marking, 4,000+ repeated ministerial Qs | **✍ yes** / no | Gold $9.99/mo iOS; WhatsApp + Zain Cash / Qi / Visa (census) | 27 · 4.4 | 36,323 · 373 · 4.9 | 8.5K (+20K/mo) | 2025-12-25 → 2026-12-05 | Paywall price (census) | VERIFIED: P, G(app.alimni) |
| 8 | يلا ندرس Yalla Nadrus | ByteWizards | Android, iOS | **Grade 6 primary–grade 12** | Ministerial-format papers; AI marking per branch with reason and appeal | **✍ yes** / per branch, not per step | Not listed; ads | 7 · 4.0 | 42,986 · 163 · 4.1 | 649 | 2024-10-22 → Play 2025-02-21, iOS 2026-12-04 | — | VERIFIED: P, G(com.yallandrs.quiz); yallandrs.net mentions السادس الابتدائي 15 times |
| 9 | Wizari - وزاري | 4dn6064 | Android, iOS | Grade 6 primary–grade 12 | Ministerial bank with year and round; timed mock /100 | no / no | Free | 23 · 4.8 | 4,712 · 100 · 4.8 | — | 2026-08-18 → 2026-11-30 | — | VERIFIED: P(org.wizari.wizari_mobile) |
| 10 | منصة اديسون **(new)** | المطور حميد | Android | Grade 12 | Summaries, exams | no / no | Not listed | — | 20,273 · 142 · 4.2 | 2K (+4K/mo) | → 2026-11-15 | — | VERIFIED: P, G(com.hmed.app) |
| 11 | منصة سادس | Muslim Aqeel | Android, iOS | Grade 12 | Ministerial Qs 2013–2026, tests | no / no | Not listed | 0 | 8,368 · 8 · 4.0 | 525 | 2026-04-03 → 2026-11-10 | — | VERIFIED: P, G(com.sixacademy.app) |
| 12 | طباشير Tabasheer **(new)** | Falco Code LLC | Android | Grade 12 science + literary, 10 subjects | Past ministerial Qs by chapter, «اختبر نفسك» mastery %, AI tutor with photo and step-by-step **explanation**, curated YouTube, rooms, challenges | no / no | IAP (prices not listed) | — | 1,328 · 13 · 4.4 | 387 (+1.3K/mo) | 2026-11-09 → 2026-11-29 | Too new | VERIFIED: P, G(sades.com) |
| 13 | مراجعتي (store title) / «زائرتي» (description) **(new)** | Hussein Mousa Attwan | Android | Grade 12, grade 9, **grade 6 primary** | ملازم turned into a bank by question type (تعليل، تعريف، قضايا حسابية); past ministerial Qs by year; mock with real timing; answer on paper, then **self-mark against the model answer**, result by question type | self-marked / no | Ads | — | 1,210 | — | → 2026-11-17 | — | VERIFIED: P(com.mymurajaa.app) |
| 14 | سند Sanad **(new)** | PureCompany | Android | Grade 12 science + literary | Ministerial Qs, extras (poems, essays, biology drawings), AI, pomodoro, leaderboard | no / no | Ads + IAP | — | 634 | — | → 2026-10-23 | — | VERIFIED: P(com.purecompany.sanad) |
| 15 | سادس بلس Sadis Plus **(new)** | YahyaDevApps | Android | Grade 12 science + literary | Offline past papers by year and round, interactive tests; **markets «توقعات»** | no / no | Not listed | — | 810 · 13 · 4.6 | — | → 2026-09-07 | — | VERIFIED: P(com.yahyadapps.sadisplus) |
| 16 | واحد Wahid | Mohammed Abdulshaheed | iOS | Grade 12 | AI tutor | ? | Not listed | 12 · 4.2 | — | — | 2026-05-17 → 2026-10-04 | — | census |
| 17 | ar2dev grade-12 family (27 apps found) | ar2dev | Android | Grade 12, one app per subject × type (ملزمة / كتاب / وزاريات / مراجعة / results); incl. **«مرشحات الفيزياء السادس احيائي»** | PDF | no | Free, ads | — | **609,123 cumulative**; largest arb6sec 56,451, biob6bio 52,243, is6sec 37,278; the وزاريات apps were last updated in 2023 | — | mostly 2026-10 updates | Quality (census, grade 9) | VERIFIED: P per package |
| 18 | كتب سادس اعدادي العراق بدون نت | تركي عبدالله | Android | Grade 12 | Offline books and solutions | no | Ads + IAP | — | 87,661 · 150 · 4.6 | 3.5K (+5.1K/mo) | 2022-01-11 → 2026-11-13 | — | VERIFIED: P, G(com.cccexamstudy.Iraqclass15pdf) |
| 19 | Other PDF and ministerial apps | تعلم وانجح «وزاريات السادس الاعدادي»; MCQ MOBILE «ملازم السادس علمي»; Jaf9292 «وزاريات السادس علمي»; حيدر عباس سالم «الصف السادس اعدادي»; قريني (Mr.hayder) | Android | Grade 12 | PDF, past papers | no | Ads | — | 59,582 (stale 2024-09); 57,248 (1.1K MAU); 50,828; 54,031 · 1,066 · 4.6 (791 MAU); 38,840 (dormant 2023) | — | — | — | VERIFIED: P(ap1935252.yas), P(com.mlazm6al), P(com.asellawesareaitaq2000), P(com.futureprojectarts.sixthgrade), P(com.arconn.myapp) |
| 20 | أبواب Abwaab | Abwaab | Android, iOS | Grades 4–12; grade 12 is the Iraq core | Star-teacher video, live, bank, in-person exams | no | **Grade 12: 350,000 IQD per subject list price; 150,000 IQD «الجمعة الزرقاء» promo, sold through «الوكيل الحصري» and bookshops** (cards/codes) | 6,099 · 4.3 | 19,213,404 · 79,257 · 3.4 | **210K** (+215K/mo, global) | 2021 → 2026-11-25 | Account hijacks, data use (census) | VERIFIED: G(me.abwaab.abwaabv2_app); price VERIFIED in [t.me/s/ALSudaneAli](https://t.me/s/ALSudaneAli) and [t.me/s/hish84](https://t.me/s/hish84) |
| 21 | مرماز أكاديمي Mirmaz | Mustafa Hameed | Android, iOS | Grade 12 mainly (site: "primary to university") | Teacher marketplace, electronic or in-person exams | no | Per teacher course: **75,000–250,000 IQD** (see §3); "network of agents and points of sale across Iraq" | 307 · 3.6 | 316,201 · 1,941 · 3.9 | 12K (+6.5K/mo) | 2022-10-20 → 2026-10-07 | Device lock, needs strong internet (census) | VERIFIED: G; [t.me/s/mirmazacademy](https://t.me/s/mirmazacademy) (24.9K members); [mirmaz-academy.com](https://mirmaz-academy.com) |
| 22 | منصة نور | Nooor | Android, iOS | Grade 12 | Recorded courses | no | $34.99–$150 iOS (census) | 46 · 3.7 | 224,602 · 315 · 3.9 | 7.6K | 2023-03-09 → 2026-10-15 | — | VERIFIED: G(app.nooor.edu) |
| 23 | Corrsy / علا | Corrsy Oy | Android, iOS | Grades 9 and 12 | Video | no | Dinar Packs | 19 · 4.5 | 1,014,209 (stale) / 270,115 | — / 10K | — | Sales calls (census) | VERIFIED: G(com.ulameedu.app) |
| 24 | Ta3leem - تعليم | CreativeAT | Android | Grade 12 | Video | no | IAP | — | 67,059 · 203 · 3.1 | — | → 2026-09-29 | — | VERIFIED: P |

Not counted as Iraq grade-12 products:
- «Iraqi National Test» (`hosy.nationalTest`, 17,081 installs): purpose unclear from its listing.
- Ethiopian, South African and Myanmar "grade 12" apps: they surfaced in the English search only.

## 2. Apps: grade 6 (السادس الابتدائي)

| # | App | Developer | Platforms | Format | ✍ | Price | Android installs · ratings · score | MAU (trend) | Updated | Notes | Tag · Sources |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | كتب 6 ابتدائي للعراق بدون نت | تركي عبدالله | Android (iOS sibling «كتب و ملازم المنهج العراقي», 0 ratings) | Offline books, ملازم, ministerial Qs with solutions | no | Ads + IAP | **704,704** · 2,275 · 4.7 | **19K (+24K/mo)** | 2026-10-22 | Largest grade-6 app. Reviews: "ملازم وكتب لكل المواد… حلول الاسئله وزاريه" | VERIFIED: P, G(com.cccexamstudy.Iraqclass6pdf) |
| 2 | ar2dev grade-6 family (15 apps) | ar2dev | Android | One app per subject × type (ملزمة, كتاب, اسئلة) | no | Ads | **2,238,690 cumulative**; ig6pri 276,408 (11K MAU), en6pri 255,486 (9.8K), sci6pri 245,088 (9.8K), math6pri 207,166 (4.9K), m6pri 158,131 (6.8K, +12K/mo) | summed ~42K (overlapping users) | 2026-10 | No «مرشحات» grade-6 app found | VERIFIED: P and G per package |
| 3 | Sixth grade primary mulazim | Alrawy abd | Android | ملازم PDF | no | Ads | 240,796 · 1,076 · 3.8 | 9K | 2025-10-22 (stale) | — | VERIFIED: P, G(com.alrawyabd.maths) |
| 4 | ملازم السادس ابتدائي | MCQ MOBILE | Android | ملازم PDF | no | Ads | 151,773 · 2,515 · 4.5 | 2.2K | 2026-10-29 | — | VERIFIED: P, G(com.mlazm6) |
| 5 | ملازم ووزاريات السادس ابتدائي | Ahmed KHWERT | Android | ملازم + past papers | no | Ads | 101,275 · 203 · 4.2 | 2.9K | 2026-12-02 | — | VERIFIED: P, G(com.sadesibte.malaz) |
| 6 | ملازم وزارية السادس ابتدائي | Jaf9292 | Android | ملازم PDF | no | Ads | 44,123 · 62 · 4.2 | — | 2026-02-05 | — | VERIFIED: P |
| 7 | السادس الابتدائي **(new)** | Al-Joud Studio | Android | **Interactive tests** (MCQ, true/false, fill-in, matching); ministerial Qs by subject, unit and round; auto-correction showing the error; SRS; mastery % | no (typed only) | Free | 13,770 · 64 · 4.8 | 2.5K (+7K/mo) | 2026-09-21 → 2026-11-25 | Reviews: works offline, "useful for those without books"; one student credits it for a 97 average | VERIFIED: P, G(com.sixprimary.sixth_primary_app) |
| 8 | مناهج طلاب العراق | Apps Developer O.M | Android | All grades, books | no | Free | 170,179 · 1,035 · 4.6 | 8.6K | 2026-09-19 | — | VERIFIED: P, G |
| 9 | Generalists listing grade 6 | Yalla Nadrus (✍), Wizari, مراجعتي, علي صادق app (maths), Derasaty | — | — | Yalla Nadrus only | — | see §1 and census | — | — | — | VERIFIED as above |
| 10 | Small or dormant | 3alim «الصف السادس ابتدائي» 878; PerfectWork «رياضيات السادس الابتدائي» 5,790 (2022); iOS «السادس الابتدائي» (Hasan Kareem, 0 ratings, 2026-10-02) | — | — | no | — | — | — | — | — | VERIFIED: P / iTunes API |

Excluded: «E-mtyaz رياضيات السادس ابتدائي» (327,187 installs). The developer, Hicham Layati, and the "E-mtyaz" brand point to Morocco's curriculum, not Iraq's. ASSUMED.

---

## 3. YouTube and Telegram teachers by subject

Subscriber counts are from YouTube search and channel pages; Telegram counts are from t.me previews, read 2026-12-05 (VERIFIED). Views are as shown on the search page. Members overlap: do not sum.

### 3.1 Grade 12

| Subject | Teacher (YouTube) | YT subs | Example video, views | Telegram (members) |
|---|---|---|---|---|
| Maths | [حيدر وليد](https://www.youtube.com/@Haider_waleed) | 4.04M | «المراجعة المركزة 2026 / الفصل الاول / الجزء الاول» 4,697,310 ([video](https://www.youtube.com/watch?v=3eiLdKMwKCk)) | [haiderwaleed](https://t.me/haiderwaleed) 413,375; sells via Mirmaz |
| Maths | [حيدر عبدالائمة](https://www.youtube.com/@hayder_89) | 1.34M | «مراجعة الفصل الاول ‖ الرياضيات» 5,012,816 ([video](https://www.youtube.com/watch?v=_F_lQH1JvUY)) | [hayderabdamaa11](https://t.me/hayderabdamaa11) 276,694; bot tests with model answers |
| Maths | [Ali Sadiq](https://www.youtube.com/@AliSadiq) | 5.22M (all grades) | see census | [MATHALI2019](https://t.me/MATHALI2019) 338,912 (census) |
| Maths | [محمد قاسم](https://www.youtube.com/@mohammed.meso1) 359K; [رعد ابراهيم](https://www.youtube.com/@Raad_Ibrahim1) 179K; [حسن فالح الساعدي](https://www.youtube.com/@hassanfalih95) 133K | — | — | — |
| Physics | [علي السوداني](https://www.youtube.com/@ALSudaneAli) | 1.7M | lecture series (Abwaab teacher) | [ALSudaneAli](https://t.me/ALSudaneAli) 219,741 |
| Physics | [مؤيد سليم الزيدي](https://www.youtube.com/@Mouid92) | 1.2M | «فيزياء سادس علمي ‖ اقوى مراجعة مركزة 2025» 2,413,907 ([video](https://www.youtube.com/watch?v=zUgvLGP6bFQ)) | [Muaid92](https://t.me/Muaid92) 331,865; posts chapter mark weights of the ministerial paper |
| Physics | [حسين محمد](https://www.youtube.com/@Ph-hm) | 834K | «جميع مسائل الفصل الثاني ‖ المراجعة المركزة» 3,267,315 ([video](https://www.youtube.com/watch?v=zsqzdwZJZE8)) | [teacher_mh](https://t.me/teacher_mh) 233,494; **marking team for YouTube students** |
| Physics | [حسن عبد الكاظم الربيعي](https://www.youtube.com/@HassanKhadim) 676K; [محمد زياد](https://www.youtube.com/@mo_ziyad) 236K | — | — | — |
| Chemistry | [حسين الهاشمي](https://www.youtube.com/@الاستاذحسينالهاشمي) | 1.37M | «المراجعة المركزة كيمياء السادس العلمي الفصل الاول كامل 2025» 4,960,447 ([video](https://www.youtube.com/watch?v=SvgH1W8Tq4Q)) | [hu10000](https://t.me/hu10000) 184,791 |
| Chemistry | [هاشم الغرباوي](https://www.youtube.com/@hash_1988) | 855K | — | [teacher6](https://t.me/teacher6) 82,379 |
| Chemistry | [نور الدين الدليمي](https://www.youtube.com/@noor_100ch) 617K; [أحمد النداوي](https://www.youtube.com/@chemistry_x) 367K (Mustafa Hameed app); [قصي المالكي](https://www.youtube.com/@qusaialmaliki) 308K; [احمد تركي](https://www.youtube.com/@ahme.dturki) 287K | — | — | — |
| Biology | [سالم ال منصور](https://www.youtube.com/@Salim_almansour) | 602K | «مسائل الوراثة بمحاضرة واحدة» 1,788,835 ([video](https://www.youtube.com/watch?v=cN1tb3cPCLE)) | [Newton1998](https://t.me/Newton1998) «شبكة نيوتن التعليمية» 365,568 |
| Biology | [حسن فلاح](https://www.youtube.com/@HF_bio) | 511K | «جميع مسائل الوراثة بحلقة» 1,933,034 ([video](https://www.youtube.com/watch?v=BNCrGrAxH-E)) | [hfbioo](https://t.me/hfbioo) 146,105 |
| Biology | [ماهر نايف](https://www.youtube.com/@Maher_naef) 358K; [جعفر الحسني](https://www.youtube.com/@jaafarnasif) 348K; [مصطفى الحافظ](https://www.youtube.com/@mbioee) 229K | — | — | — |
| Arabic | [عمار السلامي](https://www.youtube.com/@ammarsalami) 1.65M; [الست رفل الزبيدي](https://www.youtube.com/@RafalAlzubaide) 1.15M; [مازن الهلالي](https://www.youtube.com/@mazenalhelaly) 1.07M | — | Rafal Al-Zubaidi «مراجعة الاستفهام بمحاضرة واحدة» 2,729,112 ([video](https://www.youtube.com/watch?v=iOMSGbbkOkU)) | — |
| Arabic | [هشام المعموري](https://www.youtube.com/@hisham_almamouri) | 850K | «المراجعة المعمورية الشاملة لقواعد اللغة العربية» 1,980,817 (search result) | [hish84](https://t.me/hish84) 214,519 |
| Arabic | [حمزة الجابري](https://www.youtube.com/@Hamzah-aljaberi) 666K; [حسين عبيدة](https://www.youtube.com/@obaida2025) 611K; [حسين الغريب](https://www.youtube.com/@حسينالغريباللغةالعربية) 415K (تلاوة video 4,124,879); [خضر الظاهر](https://www.youtube.com/@Khudher_Arabic) 375K (sells on Mirmaz) | — | — | — |
| English | [علاء السعداوي](https://www.youtube.com/@alaaigabbar) | 1.12M | «انكليزي سادس اعدادي المنهج الجديد ‖ يونت 1» 4,065,810 (search result) | [alaaigabbar](https://t.me/alaaigabbar) 60,743 |
| English | [ست زينب احمد](https://www.youtube.com/@zainabAhmad1234) | 1.01M | — | [ZainabAhmad123](https://t.me/ZainabAhmad123) 15,297 |
| English | [محمد احمد العبيدي](https://www.youtube.com/@MuhammadAlObaidi1) | 944K | «الوزاري المصغر ‖ unit1» 2,404,302 (search result) | [dr_English1](https://t.me/dr_English1) 286,754 |
| English | [Ahmed Fawzi](https://www.youtube.com/@ahmedfawzi1) 2.78M (census); [سجاد العبيدي](https://www.youtube.com/@sajjadobaidy) 468K | — | Fawzi «كل قواعد الانكليزي بحلقة واحدة - السادس الاعدادي» 1,379,614 | — |
| Islamic | [محمد الجنائي](https://www.youtube.com/@its.hamood) 231K; [كرار محمود](https://www.youtube.com/@karrar_mahmood) 201K; [عمار فاضل](https://www.youtube.com/@Ammar_Fadhil) 130K (sells on Mirmaz) | — | «احكام التلاوة السادس الاعدادي» 2,038,268 (معتز البياتي, search result); Ammar Fadhil «شرح احكام التلاوة» 708,413 | [dr_karrar_mahmood1](https://t.me/dr_karrar_mahmood1) 18,313 |
| News / ملازم hub | — | — | — | [mlazemna](https://t.me/mlazemna) 1,091,218 |

### 3.2 Grade 6 (brief)

| Teacher / channel | Subject | YT subs | Example views | Telegram |
|---|---|---|---|---|
| [ابسط الطرق للتعلم (ست مريم)](https://www.youtube.com/@Maryam777) | All primary subjects | 4.77M | Grade-6 maths chapter test 2,304,156; grade-6 Arabic ministerial Qs 1,517,146 (search results, 3–5 years old) | [Maryum777](https://t.me/Maryum777) 15,064 |
| [معلم الرياضيات الأستاذ حيدر](https://www.youtube.com/@Math-teacher) | Primary maths | 2.44M | «مراجعة الفصل الاول (رياضيات السادس الابتدائي)» 1,858,716 ([video](https://www.youtube.com/watch?v=USXrjhyxLpY)) | [HaederTecher](https://t.me/HaederTecher) 9,715 |
| [طه حسين](https://www.youtube.com/@-taha1994) | English | 807K | — | — |
| [العراق Kids التربوية](https://www.youtube.com/@iraqedukids) | Primary | 495K | — | — |
| [الأستاذ علي محمد](https://www.youtube.com/@الاستاذعلي-محمد) 164K; [مصطفى ظافر الكعبي](https://www.youtube.com/@الأستاذمصطفىالكعبي) 99.3K; [قحطان الطائي](https://www.youtube.com/@kahtan_altayy) 73.9K | Maths / science | — | — | — |
| ملازم الشمس الخصوصي | English | — | «انكليزي سادس ابتدائي… مع الوزاريات» 1,584,409 (search result) | — |

Excluded: «الخطة التعليمية - السادس الإبتدائي» (231K subscribers). It surfaced in the search, but its description says Egypt.

**Reading:**
- Grade-6 YouTube is dominated by two generalist primary channels with 2.4–4.8M subscribers. Their videos are older, and their Telegram communities are small (10–15K).
- Grade-6 teachers are far less organised into paid course businesses than grade-12 teachers. ASSUMED, based on the Telegram sizes and the absence of course-price posts.

---

## 4. Prices (grade 12, IQD)

All prices below are VERIFIED in public Telegram previews on 2026-12-05.

| Seller | Product | Price (IQD) | Channel | Source |
|---|---|---|---|---|
| Abwaab (via «الوكيل الحصري» and bookshops) | One grade-12 subject | 350,000 list → **150,000** «الجمعة الزرقاء» promo | Bookshops, cards | [t.me/s/ALSudaneAli](https://t.me/s/ALSudaneAli), [t.me/s/hish84](https://t.me/s/hish84), [t.me/s/teacher_mh](https://t.me/s/teacher_mh) |
| Mirmaz: حيدر وليد (maths) | Second course; first course free | **160,000** | Mirmaz + bookshops | [t.me/s/haiderwaleed](https://t.me/s/haiderwaleed) |
| Mirmaz: عقيل الزبيدي (Arabic) | Second course | 150,000 electronic exams / 250,000 in-person | Mirmaz | [t.me/s/mirmazacademy](https://t.me/s/mirmazacademy) |
| Mirmaz: خضر الظاهر (Arabic) | Second course | 100,000 / 150,000 | Mirmaz | same |
| Mirmaz: عمار فاضل (Islamic) | Second course | **75,000** electronic | Mirmaz | same |
| Mirmaz: French (two teachers) | Full year | 100,000 electronic / 150,000 in-person | Mirmaz | same |
| حسين الهاشمي (chemistry) | Chapter 3 to the end; chapters 1–2 free | 210,000 electronic (all provinces) / 260,000 in-person (Baghdad) | Own booking via Telegram | [t.me/s/hu10000](https://t.me/s/hu10000) |
| مؤيد سليم الزيدي (physics) | Winter course with final review | 350,000 → **100,000** promo | Own | [t.me/s/Muaid92](https://t.me/s/Muaid92) |
| محمد العبيدي (English) | Full subscription | 150,000 (posted as «ب 150»; thousands ASSUMED) | Own | [t.me/s/dr_English1](https://t.me/s/dr_English1) |
| Printed ملازم (هشام المعموري, Arabic grammar) | One part | 13,000–16,000, plus delivery 1,500–2,500 | Bookshops | [t.me/s/hish84](https://t.me/s/hish84) |

**Other prices:**
- **App subscriptions** (from the census, iOS): Alimni $9.99/mo; Istabaq $39.99/yr; Dahraja $5.99/mo; Almutafoq $19.99/mo; Zabeeb Plus $4.99–$19.99. Noor courses $49.99–$79.99 per subject.
- **Course pricing pattern:** a full subject course costs about 150,000–350,000 IQD a year. A mid-year "second course" costs 75,000–210,000.
- **Pricing mechanics:** in-person exams carry a premium of 50,000–100,000. «الجمعة الزرقاء» and other promos cut prices by about 55–70%. The usual hook is "first course free".
- **Private tutors (REPORTED, weak):**
  - OpenSooq Iraq ads range from roughly 25,000 to 100,000 IQD per session or month. A 6th-preparatory Arabic and English tutor asks 100,000 IQD ([OpenSooq](https://iq.opensooq.com/en/search/282237216)).
  - Chemistry ads ask «1,000,000 IQD for the curriculum per group of three students» ([OpenSooq 280832090](https://iq.opensooq.com/ar/search/280832090), [OpenSooq 280938838](https://iq.opensooq.com/ar/search/280938838)).
  - The listing pages returned 403 to my fetch, so these figures come from search summaries.
  - No survey figure was found. A Kirkuk University paper notes that tutoring is a heavy burden on families at the 6th-preparatory stage ([PDF](https://ukjaes.uokirkuk.edu.iq/article_123532_facb8af02d66638c0590db2065231a08.pdf)).
- **Payment rails:**
  - Teacher courses are sold through **bookshops (مكتبات) and agents** using cards or codes, with Telegram or WhatsApp for booking.
  - Mirmaz advertises «شبكة وكلاء ونقاط بيع في كل أنحاء العراق».
  - Alimni uses WhatsApp with Zain Cash, Qi or cards.
  - Most AI apps charge USD through store IAP.

---

## 5. Who is strong where, and where the gaps are

### 5.1 Grade 12

| Subject group | Strong | Weak or absent |
|---|---|---|
| **Maths / physics / chemistry** | Teachers: 1–4M YouTube and 180–410K Telegram, with 3–5M-view reviews, paid courses at 100,000–260,000 IQD, and their own tests (bots, marking teams). Apps: Sippar, Istabaq and Alimni mark photographed answers generically. | **No product marks per step against the ministerial mark scheme.** Teacher marking teams are manual, and Haider Abdulaimma's bot only collects answers. No app shows which step earned which mark in calculus (التفاضل/التكامل) or a physics derivation. Banks don't show a public source per item: Sippar's are self-authored, and Sadis Plus and ar2dev use «توقعات» or «مرشحات» framing. |
| **Biology** | Teachers: Salim Al-Mansour's «شبكة نيوتن» (365K Telegram), Hassan Falah. Many PDF and bank apps (biology is the largest ar2dev grade-12 subject). | Genetics problems (مسائل الوراثة) are the high-view topic (1.8–1.9M views each) and are step-markable. Long written answers (تعليل, drawings) are where current AI marking is weakest. ASSUMED. |
| **Arabic / English / Islamic** | Very large YouTube reach (Arabic 1–1.65M channels; English 1M+). Content is memorisation: poems, تلاوة and verse lists, units. Bank apps (Sajaj, Sanad) carry poems, essays and verses. Courses are cheaper (Islamic 75,000). | No app marks Arabic إعراب or English writing against the scheme. Islamic is cheap and self-studied, so it has low willingness to pay. ASSUMED. |
| **Across subjects** | Distribution runs through teachers and bookshops, not stores. | **No rival sells to or through teachers.** Teachers are visibly hungry for scalable marking: they set up marking teams and bots. This is the strongest Wizary wedge. ASSUMED. |

### 5.2 Grade 6

| Subject group | Strong | Weak or absent |
|---|---|---|
| **Maths / science** | Free PDF apps (تركي عبدالله 705K; ar2dev maths 207K + 207K + 113K); YouTube (الأستاذ حيدر 2.44M, ست مريم 4.77M). | No grade-6 maths app with marking. Only Al-Joud's app offers interactive tests, and Yalla Nadrus is the only marker. Arithmetic working (كسور، قسمة) is easy to step-mark. ASSUMED. |
| **Arabic / English / Islamic / social** | ar2dev social 276K, English 255K, grammar 174K; ست مريم's videos. | Parents pay for tutors, but no paid grade-6 product is visible and teacher course businesses are absent. Buyers are parents of 11–12-year-olds, which needs strict minor-safe, no-account design (Wizary's PIN model fits). ASSUMED. |

### 5.3 Implications for Wizary (ASSUMED)

1. **Grade 12 maths and physics is the larger pool**, by teacher revenue and by Telegram teachers already marking by hand. It is also the most crowded app segment. Enter only with the differentiator: **teacher-verified marks per step, every past-paper item dated and sourced, sold as teacher-issued PIN packs** (e.g. bundled with a Mirmaz or Abwaab-style course or a bookshop ملزمة).
2. **Grade 6 is uncontested for marking**, but its willingness to pay is unproven and it has no teacher channel of grade-12 scale. Treat it as a later or parent-facing extension.
3. **Watch:**
   - Sippar: largest AI-native app, handwriting marking, grades 10–12.
   - Almutafoq: +36K installs a month.
   - Al-Joud «السادس الابتدائي»: grade 6, +7K a month.
   - Abwaab: licensed, AI tools promised.

## 6. Method and limits

**Searches and fetches:**
- **Play search:** 22 Arabic and English keywords at `gl=iq&hl=ar`, 243 packages. Each was fetched at `gl=iq&hl=en` for exact installs, ratings and update date.
- **AppGoblin:** 37 packages.
- **iTunes Search API:** 7 keywords on `country=iq`. Three queries returned errors (rate limiting).
- **YouTube:** 15 channel or video searches and 18 about pages.
- **Telegram:** previews of 24 channels.
- **Web:** 2 web searches and 3 page fetches.

**Limits:**
- Play "first release" dates were not parsed for new apps. I used AppGoblin's "First Released" where available.
- Review samples are the 3 "most relevant" reviews per app from the Play page HTML, not the 40 newest. A review-scraper install was blocked.
- The Play search shows only the top results per keyword, so there may be more small apps.
- YouTube view counts are as rendered on search pages, and some are from videos several years old.
- Telegram prices are from posts (some by bookshop agents) and can change weekly with promos.

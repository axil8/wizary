# Census: exam-prep and school-study apps used by Iraqi students

Prepared for وزاري (Wizary). Data captured **2026-12-04** from the stores' Iraq storefronts (`gl=iq`, `country=iq`). Every number below comes from a page cited in the same row or paragraph; where no source gave a number, the cell says `—`. Raw data: `/tmp/claude-0/-home-user/3b21b8de-28d3-5c50-a64e-bb01ee79742a/scratchpad/census-wizary/raw/` (scratch, not durable).

## Headline

1. **The core pitch is no longer unique.** Three live apps already mark a photographed handwritten answer against a model answer: علمني Alimni ([site](https://alimni.app)), أستبق Istabaq ([App Store](https://apps.apple.com/iq/app/id6757710869)) and يلا ندرس Yalla Nadrus ([App Store](https://apps.apple.com/iq/app/id6738716813)). All three cover grade 9. The research note's "gap that survives" (`docs/product/research.md` §4) needs rewording.
2. **Name collision.** An app called **"Wizari - وزاري"** has been live since 2026-08-18 on both stores (`org.wizari.wizari_mobile`, iOS id 6793975581, wizari.org). It covers grade 6 primary to grade 12, is free, and has 4,656 Android installs ([Play](https://play.google.com/store/apps/details?id=org.wizari.wizari_mobile&gl=iq&hl=en), [App Store](https://apps.apple.com/iq/app/id6793975581)).
3. **The grade-9 free PDF layer is saturated.** It is ad-funded and dominated by ar2dev (26 grade-9 apps, 2,721,485 cumulative installs), MCQ MOBILE, تعلم وانجح and تركي عبدالله.
4. **Grade-9 maths is taught free on YouTube at massive scale.** عباس علي الدراجي has 1.31M subscribers, and his grade-9 reviews reach 1.7M–2.8M views each. Ali Sadiq has 5.21M subscribers and 338,912 on Telegram. These teachers, not the apps, are the real competitors and the real channel.
5. **What nobody visibly does:** grade-9 **maths only, with teacher-verified marks per step**, every item tied to a dated public source. Nobody sells it as **packs through teachers** either: every rival sells direct-to-student via the App Store, WhatsApp or cards. See the [Gap](#the-gap-wizary-can-own) section at the end.

Legend: **[G9]** = covers grade 9 (الثالث المتوسط). **[DR]** = direct rival to Wizary's pitch (grade-9 ministerial prep with a bank, mock exams or marking). iOS figures are the Iraq storefront's rating count and score. Android installs are Google Play's exact install count; ratings and score are as shown to `gl=iq`. MAU = AppGoblin's estimate of monthly active users, Android only. Status: *alive* means updated in the last 12 months, *stale* 12–24 months, *dormant* more than 24 months. "First release" is Play's release date where available, otherwise iOS; iOS dates of 2020-04 are when the Iraq storefront opened, not true launch dates. Global apps' installs are worldwide, not Iraq.

## 1. Full census table (53 rows; 2 rows are families)

| # | App | Developer | Platforms | Focus | Grades · subjects | Format | Price model and prices | iOS ratings · score | Android installs · ratings · score | MAU | First release → last update (status) | Sources |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | علمني Alimni **[G9]** **[DR]** | GenAI Iraq (Play) / Adheem Qasim (iOS) | Android, iOS | Iraq | Grades 7–12; all subjects incl. grade-9 maths | AI tutor, photo solver, photo/voice answer marking, ministerial bank (4,000+ repeated Qs) | Freemium. Gold $9.99/mo, $27.99/3 mo, $49.99/6 mo on iOS; off-store via WhatsApp: Zain Cash, Qi Card, Visa/Mastercard | 27 · 4.4 | 34,100 · 359 · 4.9 | 8.5K | 2025-12-25 → 2026-11-21 (alive) | [P](https://play.google.com/store/apps/details?id=app.alimni&gl=iq&hl=en) [A](https://apps.apple.com/iq/app/id6754508691) [G](https://appgoblin.info/apps/app.alimni) [W](https://alimni.app) |
| 2 | أستبق Istabaq **[G9]** **[DR]** | NextForLab | Android, iOS | Iraq | Grade 12 (store copy); web exam picker also lists grade 9; all subjects | Ministerial bank (18,000+ Qs since 1985), AI quiz generation, handwritten-photo answer marking vs model answer | Free (10 exams); Pro $9.99 or $39.99/yr (iOS); web: $0.77/week, $39.99/yr | 144 · 4.3 | 80,267 · 2,724 · 4.5 | 2.1K | 2026-02-10 → 2026-11-16 (alive) | [P](https://play.google.com/store/apps/details?id=com.istabaq.app&gl=iq&hl=en) [A](https://apps.apple.com/iq/app/id6757710869) [G](https://appgoblin.info/apps/com.istabaq.app) [W](https://tryistq.app/pricing) |
| 3 | يلا ندرس Yalla Nadrus **[G9]** **[DR]** | ByteWizards (Play) / Hussain Ali (iOS) | Android, iOS | Iraq | Grade 6 primary–grade 12 | Past papers in ministerial format, AI marking per branch with reason for lost marks + appeal, photo answers, live class, teacher tools | No price on store pages; Play: contains ads | 7 · 4.0 | 42,961 · 163 · 4.1 | 673 | 2024-10-22 → 2026-12-04 (alive) | [P](https://play.google.com/store/apps/details?id=com.yallandrs.quiz&gl=iq&hl=en) [A](https://apps.apple.com/iq/app/id6738716813) [G](https://appgoblin.info/apps/com.yallandrs.quiz) [W](https://yallandrs.net) |
| 4 | Wizari - وزاري **[G9]** **[DR]** | 4dn6064 (Play) / Yusif Buckheet (iOS) | Android, iOS | Iraq | Grade 6 primary–grade 12 (Play copy pitches grade 12) | Textbook Q&A, ministerial bank with year/round, timed mock, score /100, most-repeated Qs | Free (store copy); no IAP listed | 23 · 4.8 | 4,656 · 97 · 4.8 | — | 2026-08-18 → 2026-12-01 (alive) | [P](https://play.google.com/store/apps/details?id=org.wizari.wizari_mobile&gl=iq&hl=en) [A](https://apps.apple.com/iq/app/id6793975581) [W](https://www.wizari.org) |
| 5 | دحرجة Dahraja **[G9]** **[DR]** | Rollingx (Play) / Abbas Ali Mohan Al-Akdah (iOS) | Android, iOS | Iraq | Grades 9 and 12 | Ministerial bank, AI tutor, flashcards (SRS), video library, study-room competition | Pro $5.99/mo or $24.99/season (iOS) | 122 · 4.6 | 99,010 · 1,410 · 4.6 | 5.8K | 2026-06-04 → 2026-12-01 (alive) | [P](https://play.google.com/store/apps/details?id=com.dahraja.app&gl=iq&hl=en) [A](https://apps.apple.com/iq/app/id6787367999) [G](https://appgoblin.info/apps/com.dahraja.app) |
| 6 | سيبار Sippar | SIPO (Play) / Aaya Abdulqader (iOS) | Android, iOS | Iraq | Grade 12 (science + literary) | 33,000+ ministerial Qs 2014–2025, AI tools, voice exams, study planner | Play: in-app purchases; prices not listed | 99 · 4.3 | 149,409 · 1,450 · 4.6 | 10K | 2026-03-03 → 2026-12-03 (alive) | [P](https://play.google.com/store/apps/details?id=com.sippar.app&gl=iq&hl=en) [A](https://apps.apple.com/iq/app/id6759987813) [G](https://appgoblin.info/apps/com.sippar.app) |
| 7 | زبيب Zabeeb | Sajjad Alhusseini | Android, iOS | Iraq | Grade 12 | Ministerial bank by subject/chapter, stats, AI explanations | Plus $4.99–$19.99 (iOS IAP list) | 341 · 4.5 | 82,340 · 2,494 · 4.6 | 3.3K | 2026-02-27 → 2026-10-08 (alive) | [P](https://play.google.com/store/apps/details?id=com.sajjadalhusseini.zabeeb&gl=iq&hl=en) [A](https://apps.apple.com/iq/app/id6758787542) [G](https://appgoblin.info/apps/com.sajjadalhusseini.zabeeb) [W](https://zabeeb.app) |
| 8 | سجاج Sajaj | سجاج (Play) / Ali Ammar (iOS) | Android, iOS | Iraq | Grade 12 | Past papers (وزاريات) and ملازم, 400+ notes, performance tracking | Free with ads | 251 · 4.4 | 497,930 · 9,139 · 4.4 | 3.6K | 2020-05-19 → 2026-11-01 (alive) | [P](https://play.google.com/store/apps/details?id=com.sjaj.iq&gl=iq&hl=en) [A](https://apps.apple.com/iq/app/id1548142293) [G](https://appgoblin.info/apps/com.sjaj.iq) |
| 9 | المتفوق Almutafoq | Mustafa Rahimoglu | Android, iOS | Iraq | Grade 12 | Adaptive flashcards (SRS) | $19.99/mo, $69.99/yr (iOS) | 22 · 3.5 | 125,289 · 196 · 3.6 | 14K | 2026-04-04 → 2026-10-04 (alive) | [P](https://play.google.com/store/apps/details?id=com.almutafoq.iq.app&gl=iq&hl=en) [A](https://apps.apple.com/iq/app/id6754516019) [G](https://appgoblin.info/apps/com.almutafoq.iq.app) |
| 10 | منصة سادس | Muslim Aqeel | Android, iOS | Iraq | Grade 12 | Ministerial Qs 2013–2026, interactive tests | Not listed | 0 | 8,334 · 8 · 4.0 | — | 2026-04-03 → 2026-11-11 (alive) | [P](https://play.google.com/store/apps/details?id=com.sixacademy.app&gl=iq&hl=en) [A](https://apps.apple.com/iq/app/id6761044564) |
| 11 | واحد Wahid | Mohammed Abdulshaheed | iOS | Iraq | Grade 12 | AI tutor | Not listed | 12 · 4.2 | — | — | 2026-05-17 → 2026-10-04 (alive) | [A](https://apps.apple.com/iq/app/id6762037595) |
| 12 | الثالث المتوسط - التميز **[G9]** **[DR]** | Ahmed Farhan | iOS | Iraq | Grade 9, all 8 subjects | Interactive tests | Free, no IAP listed | 0 | — | — | 2026-10-31 → 2026-10-31 (alive) | [A](https://apps.apple.com/iq/app/id6827261775) |
| 13 | الثالث المتوسط (Al-Joud Studio) **[G9]** **[DR]** | Al-Joud Studio | Android | Iraq | Grade 9 | Study app (store copy thin) | Free | — | 402 · — · — | 88 | 2026-09-30 → 2026-10-23 (alive) | [P](https://play.google.com/store/apps/details?id=com.threedclass.app&gl=iq&hl=en) [G](https://appgoblin.info/apps/com.threedclass.app) |
| 14 | صف ثالث متوسط (3alim) **[G9]** | 3alim | Android | Iraq | Grade 9 | PDF documents | Free with ads | — | 1,609 · — · — | — | 2026-07-22 → 2026-10-28 (alive) | [P](https://play.google.com/store/apps/details?id=com.tm.ir.docs&gl=iq&hl=en) |
| 15 | الثالث متوسط (قريني) **[G9]** | Mr.hayder | Android | Iraq | Grade 9 | Tests and ministerial Qs | Ads + in-app purchases | — | 86,292 · 331 · 4.4 | 1.9K | 2022-07-30 → 2026-07-13 (alive) | [P](https://play.google.com/store/apps/details?id=com.arconn.thaleth_motoaset&gl=iq&hl=en) [G](https://appgoblin.info/apps/com.arconn.thaleth_motoaset) |
| 16 | الصف الثالث المتوسط (تعلم وانجح) **[G9]** | تعلم وانجح | Android | Iraq | Grade 9 | ملازم, books, summaries, ministerial Qs + solutions (PDF) | Free with ads | — | 300,909 · 3,203 · 4.7 | 10K | 2022-02-19 → 2026-09-29 (alive) | [P](https://play.google.com/store/apps/details?id=apli1913679.qqb&gl=iq&hl=en) [G](https://appgoblin.info/apps/apli1913679.qqb) |
| 17 | ملازم الصف الثالث متوسط **[G9]** | MCQ MOBILE | Android | Iraq | Grade 9 | PDF ملازم offline, ministerial prep | Free with ads | — | 296,525 · 2,534 · 4.4 | 12K | 2022-03-22 → 2026-10-30 (alive) | [P](https://play.google.com/store/apps/details?id=com.mlazm3&gl=iq&hl=en) [G](https://appgoblin.info/apps/com.mlazm3) |
| 18 | طلاب العراق **[G9]** | MCQ MOBILE | Android | Iraq | All grades | Books, ملازم, lessons (PDF) | Free with ads | — | 935,843 · 15,260 · 4.3 | 14K | 2022-01-23 → 2026-10-11 (alive) | [P](https://play.google.com/store/apps/details?id=com.iraq.students&gl=iq&hl=en) [G](https://appgoblin.info/apps/com.iraq.students) |
| 19 | ar2dev grade-9 family (26 apps, e.g. ملزمة رياضيات الثالث متوسط) **[G9]** | ar2dev | Android | Iraq | Grade 9, one app per subject × type (ملزمة / كتاب / وزاريات / اسئلة) | PDF notes, textbook + solutions, past papers | Free with ads | — | 26 apps, 2,721,485 cumulative installs (overlapping users); largest: ig3sec 269,174, bio3sec 228,793, phy3sec 210,382; math3sec 151,418 · 636 · 3.8 | 3.8K | 2022-03-30 → 2026-10-21 (alive) | [P](https://play.google.com/store/apps/details?id=com.math3sec&gl=iq&hl=en) [G](https://appgoblin.info/apps/com.math3sec) |
| 20 | ملازم وزارية الثالث متوسط 2027 **[G9]** | Jaf9292 | Android | Iraq | Grade 9 | PDF ملازم + ministerial Qs | Free with ads | — | 80,223 · 105 · 3.9 | 2.5K | 2023-02-08 → 2026-10-21 (alive) | [P](https://play.google.com/store/apps/details?id=com.malathjm3thalthmt3ust&gl=iq&hl=en) [G](https://appgoblin.info/apps/com.malathjm3thalthmt3ust) |
| 21 | ملازم الصف الثالث **[G9]** | I. N. DEV | Android | Iraq | Grade 9 | PDF ملازم | Free with ads | — | 22,391 · 73 · 4.0 | 960 | 2024-01-26 → 2026-10-28 (alive) | [P](https://play.google.com/store/apps/details?id=com.malazem3.app&gl=iq&hl=en) [G](https://appgoblin.info/apps/com.malazem3.app) |
| 22 | الصف الثالث متوسط **[G9]** | حيدر عباس سالم | Android | Iraq | Grade 9 | PDF library | Free with ads | — | 41,065 · 602 · 4.5 | 786 | 2020-12-29 → 2024-10-08 (dormant) | [P](https://play.google.com/store/apps/details?id=com.futureprojectarts.thirdgrade&gl=iq&hl=en) [G](https://appgoblin.info/apps/com.futureprojectarts.thirdgrade) |
| 23 | اللغة الأنكليزية للثالث المتوسط **[G9]** | Husam Zuhair | Android | Iraq | Grade 9 English | Exercises | Free with ads | — | 17,527 · 72 · 4.5 | 261 | 2022-01-07 → 2026-12-01 (alive) | [P](https://play.google.com/store/apps/details?id=com.husamZuhair.English_Third_Intermediate&gl=iq&hl=en) [G](https://appgoblin.info/apps/com.husamZuhair.English_Third_Intermediate) |
| 24 | كتب 3 متوسط للعراق بدون نت **[G9]** | تركي عبدالله | Android | Iraq | Grade 9 (sibling apps cover grades 2–12) | Offline textbooks + step-by-step solutions | Ads + in-app purchases | — | 460,505 · 1,415 · 4.6 | 14K | 2021-11-18 → 2026-12-02 (alive) | [P](https://play.google.com/store/apps/details?id=com.cccexamstudy.Iraqclass9pdf&gl=iq&hl=en) [G](https://appgoblin.info/apps/com.cccexamstudy.Iraqclass9pdf) |
| 25 | دراستي Derasaty **[G9]** | Derasaty | Android | Iraq | Grades 2–12 (separate grade-9 app net.derasaty.app.ninth) | Textbook solutions, chat, video, tests | Free with ads | — | 1,203,166 · 42,845 · 4.5 | 25K | 2022-12-12 → 2025-03-19 (stale) | [P](https://play.google.com/store/apps/details?id=net.derasaty.app&gl=iq&hl=en) [G](https://appgoblin.info/apps/net.derasaty.app) [W](https://derasaty.net) |
| 26 | أبواب Abwaab **[G9]** **[DR]** | Abwaab Technologies Inc. | Android, iOS | Iraq + JO/EG/SA | Grades 4–12; Iraq incl. الثالث المتوسط | Star-teacher video, live classes, question bank, mentor (مرشد) via WhatsApp, in-person exams | Paid per course/subject; activation-key cards; iOS IAP $4.99–$40.00 (top 10 shown are Egypt SKUs); a reviewer reports 400,000 IQD for one physics course | 6,090 · 4.3 | 19,210,321 · 79,252 · 3.4 | 226K | 2021-10-12 → 2026-11-25 (alive) | [P](https://play.google.com/store/apps/details?id=me.abwaab.abwaabv2_app&gl=iq&hl=en) [A](https://apps.apple.com/iq/app/id1623367993) [G](https://appgoblin.info/apps/me.abwaab.abwaabv2_app) |
| 27 | Abwaab Private Tutoring | Abwaab | Android | Iraq + region | Not stated | Tutor marketplace | Not listed | — | 19,161 · — · — | 1.7K | 2026-07-28 → 2026-11-24 (alive) | [P](https://play.google.com/store/apps/details?id=com.abwaabpt.pt&gl=iq&hl=en) [G](https://appgoblin.info/apps/com.abwaabpt.pt) |
| 28 | مرماز أكاديمي Mirmaz | Mustafa Hameed (Ibrahim) | Android, iOS | Iraq | Mostly grade 12 teachers (reviews) | Teacher marketplace: recorded + live video, exams, Q bank | Per-course code (reviews); price not on store | 307 · 3.6 | 316,201 · 1,942 · 3.9 | 12K | 2022-10-20 → 2026-10-09 (alive) | [P](https://play.google.com/store/apps/details?id=com.mustafahameed.mirmazacademy&gl=iq&hl=en) [A](https://apps.apple.com/iq/app/id6443971063) [G](https://appgoblin.info/apps/com.mustafahameed.mirmazacademy) [W](https://mirmaz-academy.com/) |
| 29 | علي صادق (app) **[G9]** | Mustafa Hameed | Android | Iraq | Maths, grade 6 primary–grade 12 | Teacher video courses, ملازم | Paid credit (رصيد) per course (reviews) | — | 198,364 · 2,498 · 4.4 | 1.9K | 2022-03-27 → 2024-12-05 (stale) | [P](https://play.google.com/store/apps/details?id=com.mustafahameed.alisadiqapp&gl=iq&hl=en) [G](https://appgoblin.info/apps/com.mustafahameed.alisadiqapp) |
| 30 | أحمد النداوي | Mustafa Hameed Ibrahim | iOS | Iraq | Chemistry | Teacher video, quizzes, ministerial solutions | Not listed | 70 · 4.3 | — | — | 2023-05-17 → 2026-10-12 (alive) | [A](https://apps.apple.com/iq/app/id1669273698) [W](https://mirmaz.net/) |
| 31 | كورسي Corrsy **[G9]** **[DR]** | Corrsy Oy | Android, iOS | Iraq | Grades 9 and 12 | 10-minute video lessons, summaries, smart quizzes, gamification; Play copy: 500,000+ students | Dinar Packs $1.59–$190.99 (iOS) | 19 · 4.5 | 1,014,206 · 1,620 · 3.8 | 6.2K | 2021-06-30 → 2025-09-01 (stale) | [P](https://play.google.com/store/apps/details?id=com.corrsy&gl=iq&hl=en) [A](https://apps.apple.com/iq/app/id1587328977) [G](https://appgoblin.info/apps/com.corrsy) [W](https://corrsy.com) |
| 32 | علا - العراق | Corrsy Oy | Android, iOS | Iraq | Iraqi curriculum | Lessons, tests, ملازم | Paid (reviews: 'كله بفلوس') | 9 · 4.0 | 270,029 · 218 · 3.4 | 12K | 2026-04-26 → 2026-11-10 (alive) | [P](https://play.google.com/store/apps/details?id=com.ulameedu.app&gl=iq&hl=en) [A](https://apps.apple.com/iq/app/id6763945830) [G](https://appgoblin.info/apps/com.ulameedu.app) |
| 33 | Corrsy white-label teacher platforms (المنار، اثر، زمم، نابو، لارسا، البارودي، أساتذة العراق …) | Corrsy Oy | Android, iOS | Iraq | Per teacher | Teacher-branded video + tests | Dinar Packs (e.g. المنار) | 1 · 5 | family; e.g. 4,928 · — · — | — | 2024-03-27 → 2025-09-01 (stale) | [P](https://play.google.com/store/apps/details?id=com.almanaredu.app&gl=iq&hl=en) [A](https://apps.apple.com/iq/app/id6479611063) |
| 34 | Mohammed Hasan white-label platforms (اشور، قيثارة، ماكس، سوبر سادس، اشرحلي …) | Mohammed Hasan Ridha | Android, iOS | Iraq | Per teacher (اشور: intermediate + grade 12) | Teacher-branded video + tests | Not listed | 2 · 5 | family; e.g. 2,776 · 14 · 4.0 | — | 2025-06-22 → 2026-07-12 (alive) | [P](https://play.google.com/store/apps/details?id=com.nextgen.ashur&gl=iq&hl=en) [A](https://apps.apple.com/iq/app/id6747675009) |
| 35 | منصة نور التعليمية | Nooor / Sameer Al-Saedi | Android, iOS | Iraq | Grade 12 courses | Recorded video courses | Packs $34.99–$150; subject courses $49.99–$79.99 (iOS) | 46 · 3.7 | 224,584 · 315 · 3.9 | 7.7K | 2023-03-09 → 2026-10-18 (alive) | [P](https://play.google.com/store/apps/details?id=app.nooor.edu&gl=iq&hl=en) [A](https://apps.apple.com/iq/app/id6446063470) [G](https://appgoblin.info/apps/app.nooor.edu) |
| 36 | منصة أساس Asas **[G9]** | منصة أساس (Jordan) | Android | Jordan + Iraq channel | Jordan curriculum app; Iraq content on YouTube incl. grade 9 | Video, cards, files, Q bank | Cards (site: طرق الشراء) | — | 136,122 · 447 · 2.2 | 4.6K | 2025-05-13 → 2026-11-19 (alive) | [P](https://play.google.com/store/apps/details?id=com.asas4edu.app&gl=iq&hl=en) [G](https://appgoblin.info/apps/com.asas4edu.app) [W](https://asas4edu.com) |
| 37 | Ta3leem - تعليم | CreativeAT | Android | Iraq | Grade 12 focus | Video courses | In-app purchases | — | 67,047 · 203 · 3.1 | 513 | 2022-04-28 → 2026-09-29 (alive) | [P](https://play.google.com/store/apps/details?id=com.creative.ta3leemapp&gl=iq&hl=en) [G](https://appgoblin.info/apps/com.creative.ta3leemapp) [W](https://ta3leem.iq) |
| 38 | العراق أكاديمي | Iraq Academy | Android | Iraq | All | Paid educational social network | Paid | — | 356,246 · 3,564 · 2.8 | 2.3K | 2020-04-27 → 2025-04-24 (stale) | [P](https://play.google.com/store/apps/details?id=com.iacademy.iacademy&gl=iq&hl=en) [G](https://appgoblin.info/apps/com.iacademy.iacademy) |
| 39 | منصة التاج للتعليم | Mustafa Hameed | Android | Iraq | Not stated | Teacher video | Not listed | — | 12,099 · 70 · 3.5 | 280 | 2024-04-09 → 2026-11-14 (alive) | [P](https://play.google.com/store/apps/details?id=com.mustafahameed.altajelearning&gl=iq&hl=en) [G](https://appgoblin.info/apps/com.mustafahameed.altajelearning) |
| 40 | المدرسة الإلكترونية / مدير المدرسة | CreativeAT | Android | Iraq | School enrolment + distance learning | School management (adjacent) | Free | — | 621,696 · 3,043 · 1.5 | — | 2023-06-26 → 2026-11-27 (alive) | [P](https://play.google.com/store/apps/details?id=com.creative.eschool&gl=iq&hl=en) |
| 41 | منصة السراج التعليمية | Alkafeel IT Center | Android, iOS | Iraq | School–parent system (school.iq) | School management (adjacent) | Free | 91 · 3.5 | 797,163 · 2,090 · 4.0 | 53K | 2019-09-23 → 2026-11-17 (alive) | [P](https://play.google.com/store/apps/details?id=iq.alkafeel.alseraj.app&gl=iq&hl=en) [A](https://apps.apple.com/iq/app/id1435703818) [G](https://appgoblin.info/apps/iq.alkafeel.alseraj.app) |
| 42 | س1 | Hussein Ali Taha | Android, iOS | Iraq | Teachers | Exam-paper / ملزمة maker (adjacent, teacher tool) | Free | 81 · 4.4 | 47,444 · 416 · 4.8 | — | 2026-10-08 → 2026-10-31 (alive) | [P](https://play.google.com/store/apps/details?id=iq.s1.app&gl=iq&hl=en) [A](https://apps.apple.com/iq/app/id6818141731) |
| 43 | النتائج الوزارية | Haidar Salim | Android, iOS | Iraq | Grades 9 and 12 | Results lookup (adjacent) | Free with ads | 2 · 4.5 | 95,458 · 72 · 3.6 | — | 2022-05-31 → 2026-10-07 (alive) | [P](https://play.google.com/store/apps/details?id=com.natayij.iraq&gl=iq&hl=en) [A](https://apps.apple.com/iq/app/id1476810336) |
| 44 | Noon Academy | Noon Academy (Saudi) | Android, iOS | Saudi | Saudi curriculum, Qudurat/Tahsili | Live classes, video | IAP $34.99–$599.99 (iOS) | 24 · 4.1 | 22,282,153 · 107,259 · 4.2 | 473K | 2017-03-12 → 2026-12-01 (alive) | [P](https://play.google.com/store/apps/details?id=com.noonEdu.k12App&gl=iq&hl=en) [A](https://apps.apple.com/iq/app/id1214874641) [G](https://appgoblin.info/apps/com.noonEdu.k12App) |
| 45 | منصة سهل Sahl | SAHL PORTAL | Android | Region (claims Saudi, Egyptian, Iraqi curricula) | K-12 | Textbook-indexed teacher video | Not listed | — | 2,017,897 · 42,709 · 4.4 | 69K | 2018-12-17 → 2025-11-08 (stale) | [P](https://play.google.com/store/apps/details?id=sahlsa.net.sahel&gl=iq&hl=en) [G](https://appgoblin.info/apps/sahlsa.net.sahel) |
| 46 | Orcas: Private Tutoring | Orcas | Android, iOS | Egypt/Gulf | All | Tutor marketplace | Per session | 0 | 483,643 · — · — | 5.6K | 2017-09-10 → 2026-11-03 (alive) | [P](https://play.google.com/store/apps/details?id=com.orcas.orcasusers&gl=iq&hl=en) [A](https://apps.apple.com/iq/app/id1280468626) [G](https://appgoblin.info/apps/com.orcas.orcasusers) |
| 47 | أشطر Ashtar | Advanced EdTech Solutions LLC | Android | Egypt | Egyptian secondary | Video, Q bank | Paid | — | 1,756,717 · 8,049 · 4.8 | 60K | 2020-03-14 → 2026-11-18 (alive) | [P](https://play.google.com/store/apps/details?id=uk.devwork.pathfinder&gl=iq&hl=en) [G](https://appgoblin.info/apps/uk.devwork.pathfinder) |
| 48 | Question.AI | D3 Dimension Technology | Android, iOS | Global (Arabic UI) | All | AI photo solver | $9.99/mo; $99.99/yr (iOS) | 38 · 4.8 | 27,560,895 · 230,729 · 4.5 | 244K | 2023-07-12 → 2026-10-22 (alive) | [P](https://play.google.com/store/apps/details?id=com.qianfan.aihomework&gl=iq&hl=en) [A](https://apps.apple.com/iq/app/id6449486871) [G](https://appgoblin.info/apps/com.qianfan.aihomework) |
| 49 | Gauth | GauthTech (ByteDance) | Android, iOS | Global | All | AI photo solver + human experts | Plus $1.99/mo–$69.99/yr (iOS) | 219 · 4.7 | 137,488,322 · 2,299,571 · 4.5 | 5.3M | 2020-12-10 → 2026-11-26 (alive) | [P](https://play.google.com/store/apps/details?id=com.education.android.h.intelligence&gl=iq&hl=en) [A](https://apps.apple.com/iq/app/id1542571008) [G](https://appgoblin.info/apps/com.education.android.h.intelligence) |
| 50 | Photomath | Google | Android, iOS | Global | Maths | Photo maths solver | Plus $9.99 (iOS) | 766 · 4.7 | 282,994,136 · 3,097,241 · 4.7 | 6.6M | 2015-02-26 → 2026-08-31 (alive) | [P](https://play.google.com/store/apps/details?id=com.microblink.photomath&gl=iq&hl=en) [A](https://apps.apple.com/iq/app/id919087726) [G](https://appgoblin.info/apps/com.microblink.photomath) |
| 51 | Brainly | Brainly | Android, iOS | Global | All | Q&A + AI | Ads + subscription | 36 · 4.9 | 298,055,259 · 4,468,899 · 4.6 | 808K | 2015-10-26 → 2026-11-30 (alive) | [P](https://play.google.com/store/apps/details?id=co.brainly&gl=iq&hl=en) [A](https://apps.apple.com/iq/app/id745089947) [G](https://appgoblin.info/apps/co.brainly) |
| 52 | UpStudy | Crazysloth | Android, iOS | Global | Maths | Photo maths solver | Ads + IAP | 0 | 8,176,618 · 74,610 · 4.2 | 42K | 2021-06-10 → 2026-10-22 (alive) | [P](https://play.google.com/store/apps/details?id=com.crazylab.cameramath&gl=iq&hl=en) [A](https://apps.apple.com/iq/app/id1532857459) [G](https://appgoblin.info/apps/com.crazylab.cameramath) |
| 53 | واجبي Wajby | Logic-Solutions | Android | Arabic (region) | All | AI photo homework solver | Ads + IAP | — | 153,599 · 651 · 4.0 | 7.1K | 2025-06-22 → 2026-12-02 (alive) | [P](https://play.google.com/store/apps/details?id=com.wajby.app&gl=iq&hl=en) [G](https://appgoblin.info/apps/com.wajby.app) |
**Searched for and not found in the Iraq stores as Iraq-curriculum products:**
- Nafham: no Iraq listing surfaced.
- Ostathi / أستاذي: only unrelated apps from Mauritania and Algeria, e.g. `com.genitech.oustadhi` ([Play](https://play.google.com/store/apps/details?id=com.genitech.oustadhi&gl=iq&hl=en)).
- Mustawa: not found.
- Alef Education: no consumer app found.
- ManarWay: web only, with no store app found. It launched in October 2026 and claims 500+ sign-ups in its first two weeks; that figure is company-reported ([Entrepreneur ME](https://mena.entrepreneur.com/?p=42973), [Iraq Business News](https://www.iraq-businessnews.com/2026/10/29/new-ai-tutoring-platform-for-iraqi-students/)).
- Eduba: a school system with an academy app of 3,769 installs ([Play](https://play.google.com/store/apps/details?id=com.app.vclassesapp.physics&gl=iq&hl=en)). It was acquired in November 2024 ([Wamda](https://www.wamda.com/2024/11/iraqi-edtech-eduba-acquired-seven-figure)).

Excluded as not Iraq-curriculum: Halool and Wajibati (Saudi), Ashtar (Egypt; kept in the table for reference), the Tawjihi apps (Jordan), and Kurdish-language apps.

---

## 2. Top-10 profiles

Chosen by closeness to Wizary's pitch first, then by traction. Review counts: 40 newest Google Play reviews per app (the Play review endpoint, `hl=ar`, `gl=iq`) plus the iTunes RSS feed `https://itunes.apple.com/iq/rss/customerreviews/id=<id>/json` where it returned entries.

**Revenue estimates:**
- Abwaab: AppGoblin's figure only.
- Alimni, Istabaq and Dahraja: the method is `Android MAU (AppGoblin) × assumed paying share 2–5% × monthly price`. The 2–5% is an **assumption**, not a sourced figure.
- iOS revenue and off-store payments are not counted, so these are floors for Android only.

### 2.1 Abwaab (أبواب): the funded incumbent [G9] [DR]
- **Angle:**
  - Star-teacher video with a mentor (مرشد) on WhatsApp, a question bank, live classes and in-person exams ([App Store copy](https://apps.apple.com/iq/app/id1623367993)).
  - Licensed by the Ministry of Education and the Directorate of Educational Television on 2025-10-21.
  - Says it works with "98 top instructors" in Iraq ([EIN Presswire release](https://www.einpresswire.com/article/860078098/iraq-s-ministry-of-education-grants-official-license-to-abwaab-as-a-nationwide-e-learning-platform)).
  - Teacher Hisham Al-Mamouri (849K YouTube subscribers) links an Abwaab Iraq Telegram channel from his channel page ([YouTube](https://www.youtube.com/@hisham_almamouri/about)).
- **Traction:**
  - 19,210,321 Android installs and 226K MAU.
  - Install trend: +50K a week, +230K a month.
  - All figures are for the global app ([Play](https://play.google.com/store/apps/details?id=me.abwaab.abwaabv2_app&gl=iq&hl=en), [AppGoblin](https://appgoblin.info/apps/me.abwaab.abwaabv2_app)).
- **Money:**
  - Paid courses per subject or teacher.
  - iOS users report activation-key cards («ادخال المفتاح… الكود الذي في البطاقه»), a 400,000 IQD physics course, and a 50,000 IQD fee to switch format (iOS reviews, [RSS](https://itunes.apple.com/iq/rss/customerreviews/id=1623367993/json)).
  - The Iraq App Store page lists IAP up to $40.00, but the top 10 shown are Egypt SKUs ([App Store](https://apps.apple.com/iq/app/id1623367993)).
- **Funding and size:** $20M Series A in November 2021 led by BECO Capital ([TechCrunch](https://techcrunch.com/2021/11/15/abwaab-raises-20m-series-a-led-by-beco-capital-to-expand-across-mena-and-pakistan)). Headcount estimates conflict, so none is given.
- **Revenue:** AppGoblin estimates "$10K+" a month from Play IAP, which is 100% of its tracked revenue ([AppGoblin](https://appgoblin.info/apps/me.abwaab.abwaabv2_app)). This excludes card and off-store sales, which reviews suggest are the main Iraq path. No defensible Iraq range.
- **Reviews** (40 newest on Play, 2026-11-27 to 2026-12-03: twenty 1★, fifteen 5★, average 2.73):
  - The dominant theme is repeated account hijacks and obscene messages ("كل ساعه يتهكر").
  - Also: heavy data use and slow loading, too many ads, transfer fees, no reply from support.
  - Teachers are praised.
  - iOS echoes this: video stops, logouts, card-key entry fails on iPad.

### 2.2 علمني Alimni: the closest rival [G9] [DR]
- **Angle:**
  - "Your private tutor in your pocket", built on the Iraqi textbook.
  - Photograph a question or a whole monthly exam paper and get it solved.
  - Answers are marked "even if you photographed it from your notebook".
  - 4,000+ repeated ministerial questions, sorted by frequency, each with its years.
  - Grades 7–12, including all grade-9 subjects (maths, physics, chemistry, biology, Arabic, English, social studies) ([alimni.app](https://alimni.app), [App Store](https://apps.apple.com/iq/app/id6754508691)).
- **Traction:**
  - 34,100 Android installs, 8.5K MAU and +20K installs in the last month: the fastest grower here relative to its size ([Play](https://play.google.com/store/apps/details?id=app.alimni&gl=iq&hl=en), [AppGoblin](https://appgoblin.info/apps/app.alimni)).
  - Launched December 2025.
- **Money:**
  - Gold costs "the price of one private lesson a month": $9.99 a month, $27.99 for 3 months, $49.99 for 6 months on iOS ([App Store](https://apps.apple.com/iq/app/id6754508691)).
  - On Android it is sold via WhatsApp with **Zain Cash, Qi Card or Visa/Mastercard**, and no phone credit is accepted ([alimni.app](https://alimni.app)).
  - The free tier has daily caps; Gold has a weekly fair-use cap.
- **Funding and size:** none found. The Play developer name is "GenAI Iraq".
- **Revenue estimate:** 8.5K × 2–5% × $9.99 = **$1.7K–$4.2K a month** (Android; method above).
- **Reviews** (40 newest on Play, 2026-11-14 to 2026-12-03: thirty-three 5★, average 4.62):
  - Mostly praise ("فادني جداً", "برنامج رائع لتسريع الدروس الخصوصية").
  - Complaints are about the paywall ("سعر مبالغ", "ليش الاجوبة بفلوس") and a refer-three-friends gate.

### 2.3 أستبق Istabaq: AI marking against the model answer [G9] [DR]
- **Angle:**
  - 18,000+ real ministerial questions from 1985 to 2025, with model answers "from the examination centre".
  - Upload any file, photo or audio and it becomes a quiz.
  - "Write your answer or photograph it in your handwriting", and the AI compares it with the model answer ([App Store](https://apps.apple.com/iq/app/id6757710869)).
  - The website claims "120,000+ students" and 19,334 questions. Its exam picker includes **الثالث المتوسط** ([tryistq.app](https://tryistq.app)).
- **Traction:** 80,267 Android installs, 2,724 ratings, 2.1K MAU ([Play](https://play.google.com/store/apps/details?id=com.istabaq.app&gl=iq&hl=en), [AppGoblin](https://appgoblin.info/apps/com.istabaq.app)).
- **Money:**
  - Free tier of 10 exams. Pro costs $0.77 a week, billed as $39.99 a year on the web ([pricing](https://tryistq.app/pricing)).
  - iOS: $9.99 or $39.99 ([App Store](https://apps.apple.com/iq/app/id6757710869)).
  - No local payment methods are shown.
- **Funding and size:** NextForLab; nothing found.
- **Revenue estimate:** 2.1K × 2–5% × $9.99 = **$420–$1,050 a month** (Android).
- **Reviews** (40 newest on Play, 2026-06-24 to 2026-11-29: thirty-five 5★, average 4.65):
  - "My first choice for ministerial questions".
  - "Better than Telegram channels that scatter the student".
  - One iOS bug report: questions not displaying.

### 2.4 يلا ندرس Yalla Nadrus: the full ministerial-paper simulator [G9] [DR]
- **Angle** (relaunched on iOS as "a completely new app"):
  - Past papers in the exact ministerial format, time and marks.
  - Answer on the device or photograph paper; **AI marking per branch with the reason a mark was lost**, plus an appeal.
  - A per-subject chapter map with each chapter's weight in the ministerial exam.
  - Study rooms, live classes, and teacher tools (paper generator, gradebook) ([App Store](https://apps.apple.com/iq/app/id6738716813), [yallandrs.net](https://yallandrs.net)).
  - Grade 6 primary to grade 12.
- **Traction:**
  - Small: 42,961 Android installs, 673 MAU, and the Play build was last updated February 2025 ([Play](https://play.google.com/store/apps/details?id=com.yallandrs.quiz&gl=iq&hl=en), [AppGoblin](https://appgoblin.info/apps/com.yallandrs.quiz)).
  - The iOS build was updated 2026-12-04.
- **Money:** no price on either store; Play lists ads.
- **Funding and size:** none found.
- **Revenue:** not estimated (no price).
- **Reviews:** 7 iOS ratings. Visible reviews ask for Arabic literature content and report errors in social-studies tests ([App Store](https://apps.apple.com/iq/app/id6738716813)).
- **Why it matters:** this is the feature set closest to Wizary's "mark scheme + exam map", built by a tiny team.

### 2.5 Wizari - وزاري: same name, free [G9] [DR]
- **Angle:**
  - Free. Textbook questions "in their literal form" and summaries.
  - Ministerial questions with year and round, a timed ministerial simulation scored out of 100.
  - "Most repeated questions ranked by importance".
  - Guest start without an account ([App Store](https://apps.apple.com/iq/app/id6793975581)).
- **Traction:** 4,656 Android installs and 97 ratings at 4.8 ([Play](https://play.google.com/store/apps/details?id=org.wizari.wizari_mobile&gl=iq&hl=en)). No AppGoblin profile yet.
- **Money:** free; no IAP listed. **Funding:** none found.
- **Reviews** (25 on Play, average 4.8): they ask for video lessons and report missing chapters and answers not in the textbook.
- **Risk to Wizary:**
  - Search and word-of-mouth confusion between وزاري (wizary) and وزاري (wizari).
  - The other team owns wizari.org and both store listings.

### 2.6 دحرجة Dahraja: social study companion [G9] [DR]
- **Angle:**
  - "From student to student", for grade 12 and grade 9.
  - A ministerial bank by chapter.
  - An AI assistant "trained only on Iraqi ملازم and textbooks".
  - SRS flashcards, a curated YouTube library, and study-café timers with competition ([Play](https://play.google.com/store/apps/details?id=com.dahraja.app&gl=iq&hl=en)).
- **Traction:** 99,010 Android installs, 5.8K MAU, +9.6K installs a month. Launched June 2026 ([AppGoblin](https://appgoblin.info/apps/com.dahraja.app)).
- **Money:** Pro costs $5.99 a month or $24.99 a season (iOS) ([App Store](https://apps.apple.com/iq/app/id6787367999)).
- **Revenue estimate:** 5.8K × 2–5% × $5.99 = **$695–$1,737 a month** (Android).
- **Reviews** (40 on Play, average 4.45):
  - Competition and study-café features are loved.
  - Requests: offline video, a Windows version.
  - Anger at features moving behind the paywall ("هي وزاريات نحتاج فلوس يلا نشوفها؟").

### 2.7 ar2dev family: the free grade-9 PDF bank [G9]
- **Angle:**
  - One app per subject and type for grade 9: ملزمة, كتاب with solutions, وزاريات, اسئلة, and even «مرشحات».
  - 26 grade-9 apps, 58 apps in all ([developer page](https://play.google.com/store/apps/developer?id=ar2dev&gl=iq&hl=en)).
- **Traction:**
  - 2,721,485 cumulative installs across the 26 grade-9 apps (Play pages, e.g. [math3sec](https://play.google.com/store/apps/details?id=com.math3sec&gl=iq&hl=en)).
  - Summed AppGoblin MAU for the 21 grade-9 apps with a profile is about 75K (overlapping users; e.g. [ig3sec](https://appgoblin.info/apps/com.ig3sec) 11K).
- **Money:** ads (AppGoblin: Ad 100%). **Funding:** none found.
- **Revenue:** not estimated; no sourced Iraq ad yield.
- **Reviews** ([math3sec](https://play.google.com/store/apps/details?id=com.math3sec&gl=iq&hl=en), 40 on Play, average 3.62):
  - Split. "Useful, has ministerial questions" against "solutions are wrong", "old edition" and "disorganised".
  - Ten 1★ out of 40: quality, not price, is the complaint.

### 2.8 كورسي Corrsy: funded, now stalling [G9] [DR]
- **Angle:**
  - 10-minute video lessons for grades 9 and 12, summaries and quizzes, gamified.
  - Teachers are trained in "Finnish methods" ([App Store](https://apps.apple.com/iq/app/id1587328977)).
  - Also white-labels teacher platforms: علا, المنار, اثر, زمم, نابو, لارسا, البارودي, أساتذة العراق and others (see the census).
- **Traction:**
  - 1,014,206 Android installs, but only 6.2K MAU and +139 installs a month ([Play](https://play.google.com/store/apps/details?id=com.corrsy&gl=iq&hl=en), [AppGoblin](https://appgoblin.info/apps/com.corrsy)).
  - The main app was last updated 2025-09-01.
  - علا has 270,029 installs and 12K MAU and is still updated ([AppGoblin](https://appgoblin.info/apps/com.ulameedu.app)).
- **Money:** "Dinar Packs" from $1.59 to $190.99 (iOS) ([App Store](https://apps.apple.com/iq/app/id1587328977)). One reviewer says it "pulls your phone credit".
- **Funding:** $500K pre-seed in July 2024 led by EQ.IQ ([Wamda](https://www.wamda.com/index.php/en/2024/07/iraq-eqiq-leads-corrsy-500000-pre-seed-round)).
- **Revenue:** not estimated.
- **Reviews** (40 newest on Play, 2025-01-07 to 2026-04-03, average 3.98):
  - Aggressive sales calls ("كل شويه يتصلون عليك").
  - "Teachers good for the first month, then everything moves to Telegram".
  - No reviews after April 2026.

### 2.9 Mustafa Hameed teacher platforms (مرماز أكاديمي, علي صادق, أحمد النداوي, التاج)
- **Angle:**
  - A white-label developer publishing star-teacher video platforms: Mirmaz is the marketplace, the others are single teachers.
  - Courses are unlocked by a code or "رصيد" (credit) ([Mirmaz App Store](https://apps.apple.com/iq/app/id6443971063), [mirmaz-academy.com](https://mirmaz-academy.com/)).
  - The علي صادق app covers maths from grade 6 primary to grade 12 ([Play](https://play.google.com/store/apps/details?id=com.mustafahameed.alisadiqapp&gl=iq&hl=en)).
- **Traction:**
  - Mirmaz: 316,201 installs, 12K MAU ([AppGoblin](https://appgoblin.info/apps/com.mustafahameed.mirmazacademy)).
  - علي صادق: 198,364 installs, 1.9K MAU, last updated 2024-12-05 ([AppGoblin](https://appgoblin.info/apps/com.mustafahameed.alisadiqapp)).
- **Money:** per course; prices not on the stores. **Funding:** none found.
- **Reviews:**
  - Mirmaz (40 on Play, average 3.4): "teachers excellent, platform bad"; accounts locked to one device; needs strong internet; no laptop support; rude support; the course code closes after each course.
  - علي صادق app: "everything costs credit" while the teacher is loved on YouTube.

### 2.10 Global AI solvers (Question.AI, Gauth, Photomath)
- **Angle:** free photo-to-solution for any grade, with Arabic UI.
- **Traction** (worldwide):
  - Question.AI: 27,560,895 installs, 244K MAU ([Play](https://play.google.com/store/apps/details?id=com.qianfan.aihomework&gl=iq&hl=en), [AppGoblin](https://appgoblin.info/apps/com.qianfan.aihomework)).
  - Gauth: 137,488,322 installs, 5.3M MAU, AppGoblin "$500K+" a month ([AppGoblin](https://appgoblin.info/apps/com.education.android.h.intelligence)).
  - Photomath: 282,994,136 installs, 6.6M MAU ([AppGoblin](https://appgoblin.info/apps/com.microblink.photomath)).
  - No Iraq split is available.
- **Money:** Gauth Plus from $1.99 a month to $69.99 a year ([App Store](https://apps.apple.com/iq/app/id1542571008)); Question.AI $9.99 a month or $99.99 a year ([App Store](https://apps.apple.com/iq/app/id6449486871)).
- **Reviews:** not read for this census.
- **Why it matters:** they set the "free" anchor for solving. They do not mark against the Iraqi mark scheme or map ministerial history.

---

## 3. Telegram and YouTube: the real competitors

Subscriber counts are from YouTube search results and channel pages, and from Telegram public previews, on 2026-12-04.

### 3.1 YouTube channels with grade-9 exam reach

| Channel | Subject | Subscribers | Grade-9 evidence |
|---|---|---|---|
| [Ali Sadiq](https://www.youtube.com/@AliSadiq) | Maths, all grades | 5.21M | "اقوى مراجعة مركزة للصف الثالث متوسط" 2,823,763 views ([video](https://www.youtube.com/watch?v=vYj3M01J5uc)); grade-9 chapter-1 review 776,054 views ([video](https://www.youtube.com/watch?v=GcZBJmhfBDs)) |
| [الاستاذ عباس علي الدراجي](https://www.youtube.com/@Abasali.92) | **Grade-9 maths** | 1.31M | Chapter-1 review 2,832,351 views ([video](https://www.youtube.com/watch?v=jU2Y7bELu-4)); exam-night review 2,143,787 ([video](https://www.youtube.com/watch?v=rohYtWTmjHA)); lecture 0 for 2026, 1,988,552 ([video](https://www.youtube.com/watch?v=6egvBAbi4j0)); ministerial-question solving 215,678 ([video](https://www.youtube.com/watch?v=Tjhc0FPJf94)) |
| [الاستاذ رضوان العامري](https://www.youtube.com/@radhwan_alameri) | Maths | 696K | Surfaced for "رياضيات الثالث المتوسط العراق" |
| [المنصة الغالبية التعليمية](https://www.youtube.com/@algalby11) | Multi-subject | 238K | Grade-9 ministerial samples 163,288 views |
| [منصة أساس - العراق](https://www.youtube.com/@Asas4edu_Iraq) | Multi-subject | 178K (search result) | Grade-9 English exam technique 337,237 views ([video](https://www.youtube.com/watch?v=UcCJZ_6offs)) |
| [الاستاذ حسين المخلص](https://www.youtube.com/@Hussein_Mukhles) | Maths | 123K | "رياضيات الثالث متوسط بمحاضرة واحدة فقط 2026" 291,915 views ([video](https://www.youtube.com/watch?v=9H-cX9DV3l4)) |
| [عادل ماث](https://www.youtube.com/@Adelmaths) | Maths | 95.5K | Grade-9 maths playlists |
| [الست ندى جاسم](https://www.youtube.com/@nada_jasem_math) | Maths (Asas) | 89.3K | Grade-9 ministerial review |
| Ayman Raad (ايمن رعد) | Exam walkthroughs | not captured | "Third Intermediate Grade Mathematics Exam in Detail" 213,602 views ([video](https://www.youtube.com/watch?v=twkCk3t9pVQ)) |

Other grade-9 subjects for scale:
- [Ahmed Fawzi](https://www.youtube.com/@ahmedfawzi1) (English): 2.78M.
- [Ashter Ahmed](https://www.youtube.com/@ashterahmed_4270) (English): 997K.
- [Hisham Al-Mamouri](https://www.youtube.com/@hisham_almamouri): 849K.
- [نسرين البياتي](https://www.youtube.com/@nisrine_albayati_Chemistry) (chemistry): 233K.

### 3.2 Telegram

| Channel | Members | Note |
|---|---|---|
| [ملازمنا](https://t.me/mlazemna) | 1,090,966 | News, results, ملازم; recent posts 120K–150K views ([preview](https://t.me/s/mlazemna)) |
| [الاستاذ علي صادق](https://t.me/MATHALI2019) | 338,912 | Maths, all grades; posts 6K–28K views |
| [Muaid92](https://t.me/Muaid92) | 332,239 | Teacher; booking cards via bot |
| [teacher_mh](https://t.me/teacher_mh) (Hussein Mohammed, physics) | 233,659 | Also an Abwaab teacher (iOS review names him) |
| [asas4edu_Iraq](https://t.me/asas4edu_Iraq) | 34,167 | Asas Iraq |
| [haiderabas9](https://t.me/haiderabas9) | 29,870 | Chemistry, ministerial questions |
| [MohannedALSudane](https://t.me/MohannedALSudane) | 29,673 | Chemistry |
| [H_Sadas](https://t.me/H_Sadas) | 7,058 | Grade 12 |

- Abbas Ali Al-Daraji's Telegram link (`t.me/abassali92`, from [his YouTube about page](https://www.youtube.com/@Abasali.92/about)) is not a public channel, so there is no count.
- Members overlap between channels: do not sum.

**Reading:**
- The top grade-9 maths teacher (Al-Daraji) reaches about 2M views per review video for free.
- A Wizary bank and marker is a *complement* he could hand out or resell. It does not beat him.
- Reviewers say the same: Istabaq is praised as "better than Telegram channels that scatter the student", and Corrsy is criticised because "everything moves to Telegram".

---

## 4. Market map

### 4.1 Who owns which segment

| Segment | Owner(s) | Grade-9 coverage | Crowding |
|---|---|---|---|
| Free PDF ملازم, books, past papers (ad-funded) | ar2dev (26 apps), MCQ MOBILE, تعلم وانجح, تركي عبدالله, Jaf9292, Derasaty | Full | **Saturated** |
| Free video teaching | YouTube teachers (Al-Daraji, Ali Sadiq, Asas, المخلص) | Full for maths | **Saturated; the real incumbent** |
| Paid star-teacher video platforms | Abwaab (licensed, funded); Mustafa Hameed, Corrsy and Mohammed Hasan white-label teacher apps; Noor | Partial; mostly grade 12 | Crowded, poor reviews on platform quality |
| AI study companion + ministerial bank | **Grade 12:** Zabeeb, Sippar, Almutafoq, منصة سادس, Wahid, Sajaj. **Grades 9 + 12:** Alimni, Dahraja, Istabaq, Wizari, Yalla Nadrus | Present since late 2025 | **Crowding fast**; nearly all launched Dec 2025–Oct 2026 |
| AI marking of handwritten answers | Alimni, Istabaq, Yalla Nadrus | Yes (generic, all subjects) | Three entrants, all small (673–8.5K MAU) |
| Generic AI solvers | Question.AI, Gauth, Photomath, Brainly, Wajby, ChatGPT | Any grade | Free anchor |
| Tutor marketplaces | Abwaab Private Tutoring, Orcas (not Iraq-focused) | Weak | Thin in Iraq |
| School–parent systems | السراج (Alkafeel), المدرسة الإلكترونية, Eduba | n/a | Adjacent |

### 4.2 Crowded versus empty

**Crowded:**
- Grade-12 everything.
- Free grade-9 PDFs.
- Free grade-9 maths video.
- "Ministerial bank + AI explanation" apps; at least 10 launched in 12 months, per the release dates above.

**Empty or weak, from what the stores and sites show:**
1. **Grade-9 maths depth.** Every AI rival covers all subjects. None shows per-step mark allocation (درجة لكل خطوة) for maths. The marking claims are generic: "compare with the model answer" (Istabaq) or "reason for lost marks" (Yalla Nadrus).
2. **Verified provenance.** Banks claim 4,000 / 18,000 / 33,000 questions. None shows a public source link per item. Several mix in «مرشحات» (ar2dev `com.phym3sec`, `com.enm3sec`).
3. **Teacher-wholesale distribution.** Every app sells direct to students: App Store, WhatsApp plus Zain Cash or Qi, cards, codes. No one sells PIN packs that teachers resell or bundle with a ملزمة. Teachers are the channel with 1–5M reach.
4. **No-account, minor-safe design.** Abwaab's reviews are dominated by account hijacks. Mirmaz locks accounts to devices. Alimni needs an account number for payment.
5. **Low-bandwidth reliability.** "Needs strong internet" recurs for Abwaab and Mirmaz.

## 5. The gap Wizary can own

**The grade-9 ministerial-maths marker that teachers hand out.**

1. **Narrow and deep:** maths only, grade 9 only. Every past-paper item carries year, round and a public source link. Marks are allocated per step and verified by a maths teacher. This is the one thing the generalist AI apps (Alimni, Istabaq, Yalla Nadrus) cannot claim without subject-by-subject human work.
2. **Sold through the teachers who already own the audience:**
   - Al-Daraji (1.31M), Ali Sadiq (5.21M / 338,912 Telegram), and the ملازم sellers.
   - Sold as PIN packs or bundled with a ملزمة, so Wizary competes for a teacher's partnership, not for student downloads.
   - No rival does this.
3. **Positioned against free AI:** solving is free everywhere, so sell *marking against the Iraqi scheme* and *honest dated history*, not answers.
4. **Fix the name before launch:** "Wizari - وزاري" holds both store listings and wizari.org. Decide on a distinct store name or subtitle, and check the trademark exposure.
5. **Watch list, re-check monthly:**
   - Alimni (+20K installs a month, local payment rails already working).
   - Istabaq (grade 9 already in its web picker).
   - Yalla Nadrus (closest feature set).
   - Abwaab ("AI-powered tools" promised under its licence).

---

## 6. Method

**App Store:**
- iTunes Search API with `limit=200` on `country=iq`: 7 keyword sweeps completed. Further calls were rate-limited (HTTP 403).
- App Store web search (`apps.apple.com/<cc>/iphone/search`, top 12 each): 190 keyword × storefront queries. That is 130 keywords on `iq` and 15 each on `sa`, `ae`, `jo` and `eg`.
- Keywords were Arabic and English: every term in the brief, the named players, and terms found during the search (e.g. سجاج, دحرجة, علمني, سيبار, كورسي).
- iTunes Lookup on all 1,067 iOS ids found.
- App Store pages for IAP prices, ratings and reviews.

**Google Play:** search for 109 keywords at `gl=iq&hl=ar` returned 1,370 unique packages. Each package page was fetched at `gl=iq&hl=en` for exact installs, ratings, ads/IAP, release and update dates. Developer-page probing found the ar2dev grade-9 packages.

**Filtering:** kept Education-genre apps whose name or description mentions Iraq or the Iraqi curriculum, grades, ministerial exams or ملازم, plus regional and global players students use. Removed Saudi, Egyptian, Jordanian, Moroccan, Sudanese and Kurdish-only curricula, except where noted for scale.

**Other data:**
- AppGoblin pages for MAU, revenue estimates and install trends (about 90 packages).
- Reviews: 40 newest Play reviews for 18 apps; iTunes RSS for 12 apps.
- YouTube search and channel pages, and Telegram public previews, for audience sizes.
- Company sites and press for prices, payment methods and funding.

**Limits:**
- Play shows ratings by country; some apps show none at `gl=iq`.
- AppGoblin MAU is a model estimate, Android only.
- Global apps have no Iraq split.
- iOS rating counts are Iraq-storefront only and small because Android dominates.
- abwaab.com returned HTTP 403, so its Iraq price list could not be read.

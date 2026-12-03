# Wizary (وزاري): a first look, 27 Nov 2026

**Question:** should a solo designer in Baghdad build an AI agent that learns Iraqi ministerial exams (grade 12 السادس الإعدادي, grade 9 الثالث المتوسط, maybe grade 6 السادس الابتدائي), predicts likely questions (مرشحات), solves and explains the whole curriculum, and sells it?

**Verdict: RESHAPE. Do not build the concept as described.** The council's ruling ("dead standalone, alive only through teachers") mostly holds. Two of its premises have moved, one in each direction:

- **LLM cost is no longer a constraint.** It is under 2% of price on a cheap model.
- **"The AI angle is unserved" is no longer true.** An Iraqi-curriculum AI tutor (ManarWay) launched in Oct 2026. General AI solvers are free on every phone.

The two features in the pitch are its two weakest parts. "Solve everything" is a commodity. "Predict questions" carries the most liability. What survives is narrower: a **ministerial-format marker plus a topic-frequency map**, built on a clean, chapter-tagged bank of past papers. It would be sold as PIN packs through teachers, and tested first on grade 9.

Evidence tags: **CONFIRMED** means read from a primary or official source, or measured here. **REPORTED** means from a secondary or news source, or a search summary of one. **UNVERIFIED** means inference or a single weak source.

> **Method caveat (read first).** This session's network blocked `play.google.com` (403 at the proxy) and every news host I tried to open directly (shafaq.com, aawsat.com, iraq-businessnews.com, ar.wikisource.org). So:
> - **Play Store:** I could not re-scrape installs. The figures below are the board's Aug 2026 scrape, marked as such.
> - **News:** facts come from search-result summaries of Iraqi agencies (INA, Baghdad Today, Alsumaria, Shafaq, 964media). They are tagged REPORTED, not CONFIRMED.
> - **GitHub:** the search API worked. Stars and licences are CONFIRMED as of 27 Nov 2026.
>
> To upgrade the REPORTED rows, allow those hosts or open the pages by hand.

---

## 0. What changed since the council (16 Aug 2026)

| Change | Effect on the council's ruling | Tag |
|---|---|---|
| The grade-12 cohort is ~750k, not ~500k. The MoE said 749,454 candidates on 12 Jun 2026: 662,320 academic and 87,134 vocational. | Market is ~50% bigger than the board assumed. | REPORTED ([Baghdad Today](https://baghdadtoday.news/301288-749.html)) |
| The grade-9 cohort is larger again: "more than 900k" in round 1 of 2025–26, 391,939 in round 2. 2024–25 was 665k–674k. | A second, bigger cohort, with fewer funded players targeting it. | REPORTED ([channel8](https://channel8.com/arabic/news/73412), [alfallujah](https://alfallujah.tv/), [INA 2025](https://ina.iq/ar/local/234631--665-.html), [Alsumaria](https://www.alsumaria.tv/news/localnews/457694/)) |
| Grade 6 primary: "more than a million pupils" sat the 2025 exam. | Largest cohort, but the payer is a parent of an 11–12 year-old and the stakes are low. | REPORTED ([Shafaq](https://www.shafaq.com/ar/مقـالات/توجه-اكثر-من-مليون-تلميذ-ل-دا-امتحانات-السادس-الابتدا-ي)) |
| **ManarWay** launched in Oct 2026: an AI tutor grounded in the Iraqi national curriculum, which Iraqi teachers rewrote chapter by chapter, with 3D labs and practice correction. 500+ sign-ups and ~6,000 visitors in two weeks. | **Kills "the مرشحات/AI angle is unserved."** A funded, London-linked founder team is now doing the AI-tutor part. Pricing unknown. | REPORTED, company-sourced ([Iraq Business News 29 Oct 2026](https://www.iraq-businessnews.com/2026/10/29/new-ai-tutoring-platform-for-iraqi-students/), [Entrepreneur ME](https://mena.entrepreneur.com/?p=42973)) |
| Abwaab holds a nationwide MoE e-learning licence (21 Oct 2025). Its Iraq GM talked about "AI-powered assessment tools". I found no shipped Abwaab AI tutor. | The incumbent is licensed and signalling AI. It also shows that a licensing regime for e-learning providers exists. | REPORTED ([MEA Tech Watch](https://meatechwatch.com/?p=36579)) |
| Global AI solvers: Question.AI reportedly passed 27M Android installs by Apr 2026 (AppBrain via a review site). Gauth (ByteDance) ranked #1 among US education apps in Q3 2025 and has an Arabic App Store listing. Both are free with a paywalled tier. | "Photograph the question, get the answer" is free and good enough for most students. Iraqi installs are unverified (Play was blocked). | REPORTED ([plisio](https://plisio.net/id/ai/question-ai), [UC Strategies](https://ucstrategies.com/news/gauth-ai-review-can-this-tool-really-help-you-study-like-a-real-teacher/), [App Store](https://apps.apple.com/app/id1542571008)) |
| **Correction to the board:** IQ LEARN appears to be the **Ministry of Higher Education's university LMS**, not a free school platform. Universities post IQ LEARN log-in notices, and MoHE "launched IQ LEARN across the university system". | The "free government platform for grade 12" threat is weaker than the board said. Newton's status is still unknown. Re-verify before citing it again. | REPORTED ([BUOG](https://buog.edu.iq/iq-leran-platform?lang=en), [UoBasrah](https://en.uobasrah.edu.iq/news/13786)) |
| LLM prices fell. Claude Haiku 5.5 costs $0.10 per million input tokens and $0.50 per million output (prompts up to 100K). Sonnet 5.5 costs $2 / $10. Batch is 50% off and cache reads ~0.1x. | Unit economics are no longer a risk (§5). | CONFIRMED (Anthropic model table, cached 2026-11-03) |
| Exam-integrity politics are still hot. In Jun 2026, Baghdad airport intercepted a traveller bound for Sweden carrying 61 exam booklets, 7 of them reportedly filled with answers. The minister ordered an urgent investigation and the Integrity Commission formed a team. Internet shutdowns during exams continued through 2025; the Communications Minister criticised them in Nov 2025 but said she carries out cabinet orders. | Anything branded "predicting the questions" sits next to a live scandal (§3). | REPORTED ([964media](https://en.964media.com/48296/), [Asharq Al-Awsat](https://aawsat.com/node/5283965), [Shafaq](https://shafaq.com/ar/مجتـمع/وزير-الاتصالات-العراقية-تنتقد-قطع-الانترنت-خلال-الامتحانات-النها-ية-وتدعو-ل-لغا-ه)) |
| Parliament on paid platforms (Aug 2026): "educational platforms drain students… not free of corruption"; MoE "is following up". | Regulatory risk for any paid student-facing platform. | REPORTED, headline only ([Shafaq](https://www.shafaq.com/ar/تقارير-وتحليلات/التربية-تتابع-والبرلمان-ي-كد-لا-تخلو-من-فساد-المنصات-التعليمية-تستنزف-الطلبة)) |
| The council's 90-day no-sentence (from 16 Aug) expired around 14 Nov 2026. The Malzamti gate result is not recorded in the docs I read. | The founder can revisit, but the precondition, a teacher network that sells, is still unproven. | CONFIRMED (docs), UNVERIFIED (gate status) |

**Does the ruling still hold?** Yes on distribution: free and funded gravity is stronger now (ManarWay, Abwaab, free AI apps). It weakens on economics: cost is not the issue, so a cheap PIN product is viable if someone sells it. The new fact is **grade 9**. It is a bigger cohort that is less contested at the funded layer, and it is the best place to test.

---

## 1. Data: past exams, answer keys, textbooks, legal position

### Past ministerial papers (وزاريات)
- **They exist in volume, but scattered and informal.** They circulate as scanned PDFs or photos through:
  - teacher Telegram channels (ملازمنا 1.04M; channels such as `eng_sixth` and `H_Sadas`);
  - single-subject "وزاريات" apps: ar2dev publishes one per subject and grade, e.g. `com.biow3sec` (grade-9 biology, 62.7k installs) and `com.enw3sec` (grade-9 English, 43.4k); also سجاج at 486k (board scrape, Aug 2026, CONFIRMED then);
  - archive.org items (e.g. the `maskeli_2017*` collection of وزارية biology and math PDFs) and Google Docs exports. REPORTED, seen in search results.
- **Format:** mostly **scanned images or PDFs of printed papers**, often photographed. Math and physics use Arabic notation: variables س، ص; functions جا، جتا، ظا، لو; the constant هـ. This is the hard OCR case (see §2).
- **Coverage:**
  - Rounds per year: دور أول, دور ثاني, sometimes دور ثالث (Nov 2026), and تمهيدي. With both main rounds that is ~2 to 3 papers per subject per year.
  - Tracks: علمي احيائي, علمي تطبيقي, ادبي, and a large مهني track (87k in 2026), which teachers ignore.
  - Years: teacher collections commonly reach back 10–15+ years. UNVERIFIED; I could not open a full archive.
- **Iraqi hobby devs already do this.** GitHub shows `aliash27/iraqi-exam-platform` (Jun 2026, "displays ministerial questions for all 6th-prep branches with electronic correction"), `mohammedmdah8collab/thirdiyon-bot` (Nov 2026, a grade-9 Telegram bot with ministerial PDFs), and `hayder-cyber-hesbleach-fan/iraqi-third-intermediate-telegram-bot` (Sep 2026). All have 0–1 stars. CONFIRMED. **The raw bank is not a moat. Clean, tagged, verified data is.**

### Answer keys (الأجوبة النموذجية / سلم التصحيح)
- I found **no official MoE publication of model answers.** The solutions in circulation are teacher-made, e.g. "حل الأسئلة الوزارية فيزياء السادس" PDFs. REPORTED (search only). Official marking keys are used inside marking committees. UNVERIFIED that they ever leave officially.
- **So you would have to author the answer key**, and it has to be verified by a subject teacher. The founder is not a subject teacher. This is the real bottleneck, and it points back to teachers.

### Textbooks
- The MoE General Directorate of Curricula prints them and has historically posted PDFs online (the epedu.gov.iq / manahj portals). **I could not verify current availability**: the search returned nothing from epedu and the host could not be fetched. UNVERIFIED.
- Textbook supply is in crisis. MoE says its printing budget is about one third of earlier levels and it relies on recycled books; books have leaked onto the black market (REPORTED, [Shafaq](https://shafaq.com/ar/مجتـمع/التربية-العراقية-تخصيصات-طباعة-الكتب-تعادل-ثلث-المبالغ-السابقة)). PDF demand is therefore real, which is why the "كتب سادس بدون نت" apps exist (66.8k installs).

### Legal position (not legal advice; get an Iraqi IP lawyer)
- Copyright Law No. 3 of 1971, amended by CPA Order 83 of 2004. **Art. 6 excludes "collections of official documents"** (laws, judgments, "various official documents") from protection. REPORTED (WIPO Lex and Wikimedia Commons summaries; I could not read the text).
- **Ministerial exam papers** are issued by a state body as official instruments, so there is a plausible argument they are unprotected official documents. That is UNVERIFIED, and no Iraqi case law was found. Practice backs it weakly: dozens of paid and ad-supported وزاريات apps operate openly.
- **Textbooks** are authored works with ministry and author rights. **Do not reproduce them in a paid product.** Using them as private retrieval grounding and quoting short passages in explanations is lower risk, but still not zero.
- **Separate regulatory risk.** Abwaab's licence shows an MoE licensing track for digital education providers. A paid, student-facing exam product might be asked for one. UNVERIFIED that it is mandatory. HEPIQ is the cautionary case: 66k IQD per year for "mandatory digital services", with public backlash (board doc).
- **Grade 9 means minors of 14–15.** Collect no PII. Use a PIN plus a device token, not accounts.

---

## 2. Feasibility: can a frontier LLM do Iraqi ministerial answers?

### Literature (none Iraq-specific)
- No study tests any LLM on Iraqi ministerial papers. REPORTED (searched in English and Arabic).
- Proxies:
  - **ArabicMMLU** includes Jordanian and Palestinian school exams; GPT-4-class models scored about 70–80%.
  - **3LM / AraSTEM** are Arabic STEM multiple-choice sets.
  - **GATmath** (Saudi): best model only ~67% on math.
  - **EXAMS_ar**: 562 high-school physics, chemistry and biology items.
  - Sources: [3LM](https://arxiv.org/pdf/2507.15850v2), [GATmath](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12404542/), [survey](https://arxiv.org/html/2510.13430v1).
- These are older models, mostly multiple choice. Current models will do better on computation. **Ministerial papers are not multiple choice.** They are worked solutions, definitions (عرّف), causal explanations (علل), إعراب, and memorised Qur'an, all marked against a fixed scheme.

### Desk experiment: representative item types, my own solving (no paid API)
Fetching real papers was blocked, so these are **representative items written in the ministerial style for each subject**, not verbatim exam items (UNVERIFIED as exact items). The purpose is to locate failure modes, not to measure a score.

| # | Subject / item | My answer | Will an LLM get it right? | Ministerial-format risk |
|---|---|---|---|---|
| 1 | Math (sci): جد الجذرين التربيعيين للعدد 8+6i | ±(3+i); check (3+i)² = 9+6i−1 = 8+6i | Yes, ~always | Low. Must show the system a²−b²=8, 2ab=6 as the mark scheme expects, not just the answer. |
| 2 | Math: ∫ from 0 to π/4 of قا²س دس | [ظا س] from 0 to π/4 = 1 | Yes, if it parses قا/ظا. Mixed-script OCR is the real risk. | Medium: notation. Output must use جا/جتا/ظا, not sin/cos. |
| 3 | Math: maximum area of a rectangle with perimeter 40 | 10×10, area 100 (via derivative) | Yes | Must follow the textbook method (derivative test), not AM-GM. |
| 4 | Physics: energy stored in a 2 µF capacitor at 100 V | ½CV² = 0.01 J | Yes | Units and the final "∴" step are expected. |
| 5 | Physics: عرّف المحاثة الذاتية / علل ... | Textbook-phrased definition | Content right; **wording differs from the book**. Markers reward the textbook phrasing. | **High without retrieval over the textbook.** |
| 6 | Chemistry: pH of 0.01 M HCl | 2 | Yes | Low |
| 7 | Chemistry: name a coordination compound per the Iraqi book's IUPAC convention | Depends on the book's convention | Mostly; conventions vary | Medium: must match the book. |
| 8 | Arabic grammar: أعرب «لَعبرةً» in «إنّ في ذلك لَعبرةً» | اللام المزحلقة؛ عبرةً اسم إنّ مؤخر منصوب | **Often wrong or loose.** Frontier models improved, but إعراب with lesser-known particles is still error-prone. | **High.** |
| 9 | Islamic: اكتب من قوله تعالى … إلى قوله … | Exact verses | **Hallucination risk on Qur'anic text is unacceptable.** Must quote from a verified Qur'an corpus (Tanzil), never generate. | **Critical: reputational and religious.** |
| 10 | English (English for Iraq, grade 12): transform or correct a sentence; write a guided paragraph | n/a | Yes, strong | Low; must use the book's vocabulary list. |

**Reading:**
- Computation in math, physics and chemistry: near-ceiling with Sonnet-class models. UNVERIFIED until tested on real papers.
- Recall-and-phrasing subjects (biology علل, physics definitions, chemistry conventions): need **retrieval over the exact textbook**.
- Arabic grammar and Islamic studies: the danger zones. Qur'an must be retrieved, never generated. Arabic grammar needs a teacher-verified answer bank, not live generation.
- "Solve and explain the entire study material" is achievable for perhaps 4 of 7 subjects at a quality a teacher would sign. The rest need human-authored keys.

**What I would test (one weekend, under $5):**
1. Take 50 items from the real 2026 round-1 grade-9 and grade-12 math, physics, chemistry, biology and Arabic papers, plus the teacher solutions.
2. Have Claude Sonnet 5.5 and Haiku 5.5 answer them from the scanned image, end to end. OCR is part of the test.
3. Have one subject teacher grade each answer against the mark scheme, blind.
4. **Pass bar:** at least 90% full marks on math, physics and chemistry, and at least 80% on biology and Arabic with textbook retrieval. Anything below that means human-keyed answers only.

### Arabic OCR for scanned papers

Stars and licences CONFIRMED via the GitHub API on 27 Nov 2026.

| Option | Stars | Licence | Arabic notes |
|---|---|---|---|
| Claude vision (Sonnet 5.5 / Haiku 5.5) | n/a | API | Strongest practical option for mixed Arabic text, math notation and diagrams; can emit LaTeX directly. Cost for the whole archive is ~$2 to $40 (§5). **Recommended for the ingest.** |
| PaddleOCR | 93,377 | Apache-2.0 | Has an Arabic model, but KITAB-Bench puts PaddleOCR, Surya and EasyOCR on average **~60% worse CER** than vision-language models ([KITAB-Bench, ACL Findings 2025](https://arxiv.org/abs/2502.14949)). REPORTED |
| Tesseract (+ tessdata_best `ara`) | 77,688 / 1,610 | Apache-2.0 | KITAB aggregate CER ~40.2 and WER ~77.3 in a later re-evaluation ([arXiv 2608.22366](https://arxiv.org/pdf/2608.22366)). Unusable for math. REPORTED |
| Surya (datalab-to/surya) | 21,629 | Apache-2.0 code; model weights carry a revenue-gated commercial licence (UNVERIFIED, check the README) | Multilingual including Arabic; behind VLMs on KITAB. |
| marker / MinerU / docling / olmocr | 41,093 / 84,424 / 71,138 / 19,861 | Apache-2.0 / custom (NOASSERTION) / MIT / Apache-2.0 | PDF-to-Markdown pipelines. Math to LaTeX is good in English; Arabic plus math is weak. Best KITAB PDF-to-Markdown result was only ~65%. |
| docTR | 6,443 | Apache-2.0 | Latin-first; Arabic is weak. Skip. |
| Qari-OCR (NAMAA-Space, Qwen2-VL-2B finetune) | Hugging Face model | Model card says Apache-2.0 but "follows Qwen2-VL terms" | v0.2: CER 0.061, WER 0.160, against Tesseract's CER 0.436. Strong on **plain Arabic prose**; not trained for math. 4-bit quantisation degrades it badly. REPORTED ([arXiv 2506.02295](https://arxiv.org/abs/2506.02295)) |
| KITAB-Bench | 80 | MIT | Use its harness to score your own OCR choice on 20 pages. |
| LaTeX-OCR / nougat | 16,637 / 10,103 | MIT | Equation crops only; Latin math. Useful as a fallback on cropped equations. |

**Recommendation:**
1. Run Claude vision once over the archive, outputting structured JSON with fields for question, sub-parts, marks, chapter tag and LaTeX.
2. Have a human spot-check every paper.
3. Store the result as text.

Never OCR live at query time except for student photo uploads.

---

## 3. Is "predicting questions" real? Method, honest limits, liability

### What is real
Iraqi ministerial papers are built against a chapter blueprint. Each chapter reliably carries marks, and question types (عرّف / علل / قارن / مسألة) recur. Teachers' مرشحات are frequency-weighted compilations of past items. Websites market them with lines like "لن يخرج منها الامتحان" ("the exam won't go beyond these"). REPORTED ([aboutmsr](https://aboutmsr.com/مرشحات-مادة-الرياضيات-الصف-السادس-الإ/)). **I found no published hit-rate for any teacher's مرشحات.** The claim of accuracy is marketing.

### A defensible method
1. **Bank:** every ministerial item from the last 10–15 years, all rounds, including تمهيدي, normalised to text. Tag each with textbook chapter, section, item type, marks, year and round.
2. **Frequency model:**
   - For each topic: appearance rate, recency-weighted (e.g. a 0.85-per-year decay), with round-1 items weighted above round 2/3.
   - Model the "rotation" effect: a topic examined in year Y may be less likely in Y+1.
   - Detect a blueprint shift whenever the curriculum edition changes. Iraqi books were revised in the late 2010s and early 2020s; old editions must be down-weighted or dropped (UNVERIFIED which years per subject).
3. **Output:** a ranked list of **topics and item types**, never specific questions. For example: "المحاثة: 11 of 14 years, last seen 2026 دور أول."
4. **Backtest (the falsifiable part):**
   - For each year Y from 2019 to 2026, train on years before Y and predict the top-k topics for Y.
   - Report recall@k against the actual paper.
   - Report the **exact or near-duplicate repeat rate**: the share of Y's marks that were near-copies of earlier items (cosine similarity over text embeddings, then confirmed by a human).

### Honest accuracy limits
- **Topic recall will look excellent and mean little.** Ministerial papers cover nearly every chapter, so "study chapters 1–8" scores close to 100%. Value exists only at sub-topic and item level.
- **Item-level repeats.** In definition- and recall-heavy subjects (Islamic, Arabic literature, biology), recycled or near-verbatim items may be a meaningful share. In computation subjects, numbers change every year. Expect a range of roughly 10–40% of marks by subject. **UNVERIFIED; the backtest gives the real number.**
- Some years are deliberately unpredictable, e.g. after leak scandals or a new exam committee.

### Liability and politics
- Leaks are a national scandal genre:
  - 2022: the grade-9 math paper leaked via Telegram; 5 senior officials were arrested; the minister boycotted a cabinet session after being rebuked. REPORTED ([Al-Ain](https://al-ain.com/article/iraq-education-minister-boycott-leaking-questions), [Sky News Arabia](https://www.skynewsarabia.com/varieties/1528146)).
  - 2026: the airport booklet case, with Integrity Commission and judiciary referral.
  - Internet shutdowns during exam hours continue on cabinet orders (outside Kurdistan).
- **Risk:** a product that markets "predicted questions" and then lands close becomes, in Telegram rumour, "the app that had the leak." National Security investigated leakers in 2022. For a solo founder, one viral accusation can end the business.
- **Mitigations:**
  - Never use the word مرشحات or "سيأتي" in product copy. Call it «خريطة الوزاري: أكثر المواضيع تكراراً».
  - Publish the method and the backtest.
  - **Freeze and publicly timestamp each year's frequency map** (a git commit on Cloudflare Pages, dated in February).
  - Take no input from anyone close to the exam committees.
  - Go silent in the exam window. Shutdowns make that partly automatic.
- Wrong-prediction liability is low if framed as statistics. It is high if sold as a promise. Parents of grade-12 students over-index on the "promise" version, and that is exactly why it sells and exactly why it is dangerous.

---

## 4. Competitors that matter now

Play Store was blocked this session, so Iraq installs are the board's Aug 2026 scrape (CONFIRMED then) unless noted.

| Player | What | Iraq relevance | Threat to Wizary |
|---|---|---|---|
| ChatGPT / Gemini / Claude apps (free tiers) | General solvers with camera input | Universal on Iraqi Androids (UNVERIFIED share) | **Highest.** Free "solve and explain". |
| Question.AI (Zuoyebang) | Camera solver, 140+ languages | ~27M Android installs globally, Apr 2026 (REPORTED, AppBrain) | High for math and science |
| Gauth (ByteDance) | Camera solver, AI tutor, human experts | Arabic App Store listing; ByteDance's TikTok reach | High |
| Photomath (Google) | Math only | Known | Medium |
| Brainly | Q&A community plus AI | Weak in Arabic | Low |
| **ManarWay** | Iraqi-curriculum AI tutor, 3D labs, practice correction, launched Oct 2026 | 500 sign-ups in 2 weeks (company-sourced) | **New direct threat** for the "AI tutor on the Iraqi curriculum" pitch |
| Abwaab | VC-funded star-teacher video; MoE licence Oct 2025; "AI assessment" planned | Grades 5–12 | High at grade 12; AI not yet shipped (REPORTED) |
| Noon Academy | Saudi; "AI-powered tools"; acquired Almakhfi (Saudi Qudurat prep, 250k students) Jul 2026 | Not Iraq-focused | Low |
| Ta3leem.iq | Ministry-endorsed courses, ~100k IQD | Grade 12 | Medium (content, not AI) |
| سجاج (`com.sjaj.iq`) | وزاريات and ملازم | 486,341 installs | Owns the **free past-paper bank** |
| ar2dev family | One وزاريات app per subject and grade, including grade 9 | 21k–240k each | Free bank for grade 9 |
| دحرجة, زبيب, منصة سادس | Grade-12 companion apps | 61k / 68k / 4k | Low to medium |
| Telegram bots built by Iraqi hobbyists (GitHub, 2026) | Ministerial PDFs, summaries | Many, small | Signals near-zero barrier for "PDF bot" products |

**Gap that survives:** none of these, as far as I can find, offers **marking a photo of the student's handwritten answer against the ministerial mark scheme**, e.g. «حصلت على 6 من 10 — فاتتك خطوة اشتقاق». They also do not offer an **honest, backtested topic map** per subject and track. Both need the clean, tagged bank, which nobody visibly has. UNVERIFIED: ManarWay's "practice correction" may overlap with the first. **Check their app before building.**

---

## 5. Unit economics

**Price anchor:** 10–25k IQD per season, about $7–18 at 1,400 IQD/USD.

**Heavy user per season (Jan–Jun):**
- Volume: 40 study sessions × 10 turns = 400 turns, plus 60 photo uploads.
- Per turn: ~3k input tokens (system prompt, retrieved chapter text, the item; ~80% cache-read) and ~700 output tokens.
- Each photo adds ~1.5k input tokens.

| Model | Input | Output | Total per heavy user | Share of a 15k IQD (~$10.7) PIN |
|---|---|---|---|---|
| Haiku 5.5 ($0.10 / $0.50) | 1.29M tokens = $0.13 (less with caching) | 0.28M tokens = $0.14 | **≈ $0.27** | ~2.5% |
| Sonnet 5.5 ($2 / $10; cache reads $0.10) | ~1.29M tokens, ~80% cached ≈ $0.6 | 0.28M tokens = $2.80 | **≈ $3.4** | ~32% |
| Routed: Haiku by default, Sonnet for math/physics steps and grading (~25% of turns) | n/a | n/a | **≈ $1.0** | ~9% |

- Median users run 10–20% of the heavy profile, so blended LLM cost is about $0.15–0.30 per paying student.
- One-off ingest: ~3,000 archive pages × (~1.6k in + ~1k out). Batch Sonnet ≈ $20; Haiku ≈ $1.5. Trivial.
- **Infra on the free tier:** Cloudflare Workers (100k requests/day), D1/KV for PIN state, Pages for the frontend. LLM calls run from the Worker.
- **Payment friction:** wayl.io links only. No subscriptions, no split, IQD, weekly settlement (board docs, CONFIRMED). Per-link fee unknown.
- **The model that fits wayl:**
  - **SKU B wholesale PIN packs (Myschool.ng pattern):** a teacher or kiosk buys 25/50/100 PINs on one wayl link, then resells for cash or bundles them into a ملزمة. Price is wholesale ~7–10k IQD per PIN; the teacher sells at ~15k.
  - A direct seasonal pass via a one-off wayl link is a fallback. It creates the student-pays-Zaid path the stack docs avoid, and it exposes a minor's payment data.
- **Abuse control (no accounts, minors):**
  - A PIN binds to up to 2 device tokens.
  - Per-PIN token budget, e.g. 600 turns, then a soft stop.
  - Free tier: 3 marked answers per day per device fingerprint, Cloudflare Turnstile, and per-IP rate limits in KV.
  - Answers are cached by item ID, so the 50th student asking about item 2019-د1-س3 costs $0. Most traffic is bank items, so the cache hit rate should be high.
  - Never let the free tier run open-ended chat. That is where Telegram-bot resellers would arbitrage you.

**Conclusion:** LLM cost is not the risk; it is under 10% even routed. The risks are **willingness to pay against free AI** and **cost of distribution**.

**Revenue sense check:**
- Grade 9 has ~900k candidates.
- 0.5% paid via teachers ≈ 4,500 PINs × ~8k IQD wholesale ≈ **36M IQD (~$26k) per season**.
- That requires ~45–90 active reselling teachers. That number of teachers, not tokens, is the business.

---

## 6. Distribution and the grade-9 wedge

- **Teachers' Telegram is the only cheap channel.** Measured audiences:

  | Channel | Members (Aug 2026) |
  |---|---|
  | ملازمنا | 1.04M |
  | Muaid92 | 334k |
  | teacher_mh | 275k |
  | exams2020_dr | 130k |

  Overlapping; do not sum. Direct-to-student means fighting Abwaab's and ManarWay's budgets plus free AI. That is the council's point, and it still holds.
- **Grade 9 (الثالث المتوسط) is the better wedge:**
  - Bigger cohort: 900k+ in 2025–26 round 1 against 750k for grade 12.
  - Fewer subjects and a single track; no علمي/ادبي split until grade 10.
  - Funded players (Abwaab, Ta3leem, star teachers) concentrate on grade 12, where the college-admission stakes, and the فلوس, are.
  - The exam is earlier: round 1 ran ~20 May to 3 Jun in 2025, against mid-June for grade 12. That is a cleaner selling window, Feb to May.
  - **Against it:** lower willingness to pay (pass/fail and track choice rather than medicine-or-not); minors aged 14–15, so the payer is fully the parent; and the free ar2dev and سجاج banks already cover grade 9.
  - **Net:** grade 9 is the right place to *test* because the gate is cheaper and less contested. Grade 12 is where the money is, if the test passes.
- **Grade 6 primary:** largest cohort (>1M), lowest stakes, parent-driven. Skip for now.
- **Qubool tie-in:** Qubool's audience is grade-12 post-exam (Jul–Sep). It does not help a Jan–May grade-9 launch, except as a credibility asset for pitching teachers.

---

## 7. Open source to reuse

All CONFIRMED via the GitHub API on 27 Nov 2026.

- **Ingest and OCR:** Claude vision (primary); PaddleOCR (93k★, Apache-2.0) or Qari-OCR as an offline fallback for prose; KITAB-Bench (MIT) to evaluate; marker (41k★, Apache-2.0) or docling (71k★, MIT) for clean digital PDFs such as textbooks.
- **Math rendering in RTL:**
  - KaTeX (20.5k★, MIT; fast, good for cheap Androids) and MathJax (11k★, Apache-2.0).
  - Pattern: render math in an LTR-isolated span (`<span dir="ltr">` or `unicode-bidi: isolate`) inside RTL text.
  - Arabic function names (جا، جتا) render as `\text{جا}` in KaTeX. Arabic glyphs inside KaTeX need a fallback font; test on Android WebView.
  - Iraqi books write left-to-right Latin-style equations with Arabic letters; confirm against a scanned page.
  - Digits: English 0–9 everywhere, per the project rule.
  - No mature open RTL-math component exists. The repos found (`kelk`, `Claude-UniMath` RTL patch) are tiny.
- **Telegram bot frameworks:**
  - **grammY** (3.8k★, MIT): runs natively on Cloudflare Workers, the best fit for the $0 stack.
  - Telegraf (9.2k★, MIT).
  - python-telegram-bot (29.6k★, **GPL-3.0**: watch the licence if bundled).
- **Arabic RAG and tutors:** nothing production-grade. `Masar-X` (18★, AGPL-3.0, avoid the licence), `nour-abdessatar/PROF_IA` (an Arabic math tutor with hybrid retrieval and a reranker, 0★, no licence: read it, don't copy it), `a7medgehad/nurpath` (MIT; an evidence-first Islamic RAG, a useful pattern for Qur'an quoting). Build retrieval yourself: textbook chunks per chapter in D1 plus keyword search, which suits Arabic better than embeddings on the free tier.
- **Evaluation:** `mbzuai-nlp/ArabicMMLU` (no licence file) for a sanity check; your own 50-item Iraqi set matters more.
- **Qur'an text:** use a verified corpus such as Tanzil (check its licence; it is permissive with attribution, UNVERIFIED current terms) for every Islamic quote. Never generate verses.

---

## 8. Top risks

1. **Free gravity, now including AI.** Students photograph a question into free ChatGPT or Gauth; ManarWay and Abwaab are moving into Iraqi-curriculum AI. "AI solves everything" has no price. *Mitigation:* sell what those can't do — Iraqi mark-scheme grading, the verified bank, the honest topic map — and sell through teachers.
2. **"Predicted questions" becomes "leaked questions".** This is a live political issue: the 2022 arrests, the 2026 airport booklets, Integrity Commission referrals, and a parliament hostile to paid platforms. *Mitigation:* frequency framing only, a public timestamped method, no مرشحات branding, and silence during exams.
3. **Answer-key quality with no subject expertise in-house.** Wrong إعراب, a misquoted verse, or a non-textbook definition costs marks, and in Iraq a bad reputation travels. A licensing demand from MoE is the second-order version of this risk. *Mitigation:* every answer in the bank is teacher-verified before it ships; generation covers only math, physics and chemistry working, and only after passing the 50-item test. Teacher-partners are the reviewers, which again means you need teachers.

Also noted:
- **Season wall:** revenue Feb–Jun only.
- **Exam-time internet shutdowns:** they do not affect prep, but they rule out an "exam night" feature.
- **Data rights:** textbook reproduction.

---

## 9. Cheapest falsifiable gate before building (≈ 3 weeks, ≈ $10, zero app code)

Run all three in December 2026 to January 2027, before the grade-9 selling window opens.

1. **Backtest gate (a spreadsheet, 1 subject):**
   - Harvest grade-9 math papers from 2015 to 2026, round 1, from Telegram channels and archive.org.
   - Tag each item to a textbook chapter and section.
   - Predict 2024, 2025 and 2026 from earlier years.
   - **Pass:** the top-10 sub-topics cover at least 60% of the next year's marks, *and* near-repeat items are at least 15% of marks.
   - **Fail:** drop the "prediction" feature entirely; it is only "study everything".
2. **AI accuracy gate (≤ $5 API spend):**
   - 50 real 2026 items (grade-9 math, science and Arabic, plus grade-12 physics and chemistry), answered from the scans by Sonnet 5.5 and Haiku 5.5.
   - One teacher grades them blind against the mark scheme.
   - **Pass:** at least 90% full marks on computation subjects.
   - **Fail:** the product is a human-keyed bank, not an "agent".
3. **Money gate (the only one that matters):**
   - Make one designed, finished artefact: a 12-page «خريطة الوزاري — رياضيات الثالث المتوسط» PDF, plus a demo of marking a photographed answer, shown as a screen recording.
   - Offer it to 15 mid-tier teachers as wholesale PIN packs (25 PINs on one wayl link).
   - **Pass:** at least 3 teachers prepay by 31 Jan 2027.
   - **Fail:** Wizary stays dead. The council was right for the right reason: nobody pays when free AI exists.

Only if all three pass: build the PIN-gated web app on Cloudflare (marker, bank, topic map) for grade 9 in Feb 2027, then extend to grade 12 for the 2028 season.

---

### Facts from memory and docs
- **Read from the repo:** the council ruling, measured Telegram and Play figures, wayl.io constraints and the SKU B design come from `docs/wizary-prd.md`, `docs/EDUCATION-CHAT-PROMPT.md`, `docs/ANALOGUES-teacher-commerce.md`, `/home/user/qubool/EDUCATION-STACK.md` and `/home/user/qubool/MONETIZATION.md`.
- **Memory:** the user-memory store had no notes.
- **Live Claude pricing:** from the claude-api skill's model table (cached 2026-11-03).

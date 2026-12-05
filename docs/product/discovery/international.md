# International analogues: how other countries prepare students for high-stakes exams, and what transfers to Wizary

**Date:** 5 Dec 2026 · **Scope:** India, Latin America (Brazil, Mexico, Colombia), MENA (Egypt, Jordan, Saudi Arabia, Kuwait, UAE, Lebanon), Scandinavia (Finland, Norway, Sweden, Denmark) · **Status:** discovery, not committed.

**Builds on:** `../STRATEGY.md` (the product truth), `strategy.md`, `census.md`, and `iraqi-saas-validation/docs/INTERNATIONAL-ANALOGUES.md` and `ANALOGUES-teacher-commerce.md`. Facts taken from those files are tagged **PRIOR** and not re-checked.

**The question:** "How did India, South America, the Gulf, Jordan and the Middle East, and the Scandinavian countries tackle this? What products do they have? Learn from what's there."

---

## 0. How to read the evidence

| Tag | Meaning |
|---|---|
| **VERIFIED** | I opened the page this session and read the claim on it. |
| **REPORTED** | From a search-result summary of the page; I did not open it, or it would not open. Treat numbers as directional. |
| **PRIOR** | From the Wizary discovery files or the board's analogue files, with the tag they carried there. |
| **ASSUMED** | My calculation or inference. No source. |
| **UNVERIFIED** | I looked and found nothing usable. Stated so it is not silently assumed. |

**Money conversions** are mine (ASSUMED), using the income figures cited in §6. Iraqi prices use 1,500 IQD per USD, as in `STRATEGY.md`.

**Solo and AI only (`AGENTS.md`, 5 Dec 2026).** The standing rule says no teachers, human checkers, partners, field sales or interviews in how Wizary is made, checked, sold or run. The analogues below are mostly built on people (teachers, correctors, sales forces). The research reports them as they are. **Every recommendation for Wizary is given in its solo-and-AI form, and §11a says what each substitution loses.** Where the founder's brief (distribution through teachers who sell PIN packs) conflicts with the rule, this file flags the conflict for Zaid instead of choosing.

**Words.** Following `AGENTS.md`, this file never uses the forbidden words for anything. Incidents where exam papers circulated before the exam are called **paper-security breaches**. They appear only as history and as a trap (§10), never as a product idea.

---

## 1. Executive summary

1. **The money and the staying power sit at the university-entrance exam.** Every large business in this file is built on the exam that decides university entry: JEE/NEET in India, ENEM in Brazil, Tawjihi in Jordan, Thanaweya Amma in Egypt, Qudurat/Tahsili in Saudi Arabia. The grade-9-style exams are the ones governments drop or soften. Mexico replaced its COMIPEMS placement exam in 2025, Lebanon cancelled the brevet four years running, and Norway examines only a random sample of pupils. **For Wizary, grade 12 (السادس الإعدادي) is the durable market and grade 9 is the wedge.** The current plan defers grade 12 to "later". See §9, conflict 1.
2. **The closest proof that AI marking of exam writing works at scale and helps learning comes from Brazil.** Letrus, an AI essay-feedback platform, ran a randomised trial in 178 public schools with about 12,000 students. It raised ENEM essay scores by 0.09 SD (17 points out of 1,000) and closed about 9% of the public-private gap. **Adding human graders on top of the AI did not improve outcomes.** The state then scaled the AI-only version to more than 100,000 students (VERIFIED, [J-PAL case study](https://www.povertyactionlab.org/case-study/artificial-intelligence-strengthen-high-school-students-writing-skills)).
3. **Brazil also shows the human-in-the-loop design worth copying.** The ENEM itself double-marks every essay blind and calls a third marker when the two disagree by more than a set threshold (VERIFIED, [CNN Brasil](https://www.cnnbrasil.com.br/educacao/redacao-do-enem-perguntas-e-respostas-sobre-a-correcao/)). The ministry's own free app makes the student **confirm the AI's transcription of the handwriting before it marks** (VERIFIED, [Olhar Digital](https://olhardigital.com.br/2025/11/23/dicas-e-tutoriais/como-corrigir-a-redacao-do-enem-pelo-app-do-mec/)). Imaginie sells AI marking and human marking as **two separate products at two prices** (VERIFIED, [imaginie.com.br](https://www.imaginie.com.br/)).
4. **The teacher-creator channel works, but whoever owns the teacher owns the risk.** PhysicsWallah grew from a free YouTube channel into ₹2,887 crore of revenue by putting 5,096 faculty on salary (VERIFIED, [Entrackr](https://entrackr.com/fintrackr/physicswallah-spent-rs-1426-cr-on-salaries-in-fy25-offline-arpu-stood-at-rs-40405-10059672)). Rivals then poached its star teachers (REPORTED). Unacademy, an educator marketplace, sold for about 94% below its peak (REPORTED). **The lesson is that a product which depends on star teachers inherits their risk.** Under the solo-and-AI rule, Wizary cannot recruit teachers at all. The self-serve version of the channel is an **open, automated affiliate code** that any teacher or ملزمة seller can pick up without talking to us, Hotmart-style (§8.2). The founder's teacher-PIN-pack plan conflicts with the rule; see §9, conflict 7.
5. **On price, Wizary's 25,000 IQD season pass sits in PhysicsWallah's band.** It equals about 1% of a year of Iraqi per-capita income; PW's flagship batches cost about 1–2% in India (ASSUMED from REPORTED inputs, §6). That leaves room for a grade-12 all-subject bundle at roughly 2× the maths price, not 5×.
6. **The biggest traps** are BYJU'S-style fear selling to parents with loans, Doubtnut-style free audiences with no paid moment, any proximity to paper-security breaches, and dependence on one channel (Telegram was blocked across India for a week before the NEET re-exam in June 2026; VERIFIED, [PW news](https://www.pw.live/news/is-telegram-banned-in-india)).

---

## 2. India: the world's largest high-stakes exam-prep market

### 2.1 Context

| Fact | Detail | Tag |
|---|---|---|
| Income | Per-capita net national income 2024–25: ₹2,05,324 at current prices (≈ ₹17,110 a month); ₹1,14,710 at constant prices. | REPORTED ([MoSPI release](https://www.mospi.gov.in/sites/default/files/press_release/NAD_PR_30may2025.pdf), [Taxscan](https://www.taxscan.in/top-stories/indias-per-capita-income-rises-to-114710-in-2024-25-state-wise-growth-varies-significantly-mos-finance-at-lok-sabha-1428544)) |
| Exams | JEE (engineering), NEET-UG (medicine), board exams (grade 10 and 12). NEET-UG 2026 was **cancelled after a paper-security breach probe** and re-held on 21 Jun 2026 in pen-and-paper mode; over 22 lakh (2.2M) students affected. | REPORTED ([Business Today](https://www.businesstoday.in/education/exams/story/neet-ug-2026-re-exam-to-take-place-on-june-21-over-22-lakh-students-affected-531620-2026-05-15), [Careers360](https://news.careers360.com/neet-ug-2026-cancelled-live-news-nta-re-exam-date-paper-leak-medical-colleges-admission-cutoff-updates)) |
| Exam-week shutdown | India blocked Telegram nationally **16–22 Jun 2026** under Section 69A of the IT Act, on the exam agency's recommendation, because scammers were editing old posts to insert fake papers. A separate order disabled editing of posted messages until 30 Jun. | VERIFIED ([PW news](https://www.pw.live/news/is-telegram-banned-in-india)) |

### 2.2 PhysicsWallah (PW): teacher-led YouTube to a listed unicorn

| | Detail | Tag |
|---|---|---|
| **Origin** | Alakh Pandey started a free JEE/NEET physics YouTube channel in 2016 with a phone, tripod and whiteboard, for about ₹30,000. The app launched in May 2020 and **charged ₹1,000 for live classes**; it crashed on launch day under registrations. | REPORTED ([YourStory](https://yourstory.com/2022/03/bootstrapped-edtech-startup-physicswallah-unicorn-youtube-channel), [Business Today](https://www.businesstoday.in/magazine/deep-dive/story/how-alakh-pandey-defied-start-up-cliches-to-build-a-successful-edtech-company-469793-2025-04-02)) |
| **Scale, FY25** | Operating revenue ₹2,887 crore (+49%). Salaries ₹1,426 crore (44% of spend). Marketing ₹448 crore (≈ 14% of spend, my calculation). **5,096 faculty, 4,207 of them permanent.** Offline ARPU ₹40,405. | VERIFIED ([Entrackr](https://entrackr.com/fintrackr/physicswallah-spent-rs-1426-cr-on-salaries-in-fy25-offline-arpu-stood-at-rs-40405-10059672)) |
| **Online vs offline** | Online ₹1,404 crore, offline ₹1,352 crore. 198 offline centres at 31 Mar 2025 (126 a year earlier). 4.46M paid users (DRHP); about 4.13M online and 0.33M offline. | REPORTED ([Business Standard](https://www.business-standard.com/companies/news/physicswallah-fy25-revenue-rises-50-percent-ahead-of-ipo-125082600375_1.html), [JPMorgan basis-of-price PDF](https://indiaipo.jpmorgan.com/content/dam/jpmorgan/documents/india-private-limited/physicswallah-basis-for-offer-price.pdf), [Storyboard18](https://storyboard18.com/brand-marketing/physicswallah-reports-4-13-million-paying-users-in-fy25-diversifies-across-13-education-segments-82106.htm)) |
| **Pricing** | Flagship year-long batches: Lakshya NEET 2.0 2025 at ₹2,000; Lakshya JEE 3.0 2026 at ₹4,500 (Aug 2025–Jun 2026); regional-language crash courses at ₹599–1,099, "a one-time yearly fee". Seasonal sales cut ₹400–500. | REPORTED ([pw.live listings](https://www.pw.live/iit-jee/class-12/batches/lakshya-jee-3-0-2026-498849), [PW sale page](https://www.pw.live/news/pw-vishwas-diwas-2026-unbeatable-discounts-lakshya-arjuna-yakeen-prayas)) |
| **Implied online ARPU** | ₹1,404 crore / 4.13M online payers ≈ ₹3,400 a year. | ASSUMED (calculation) |
| **Teacher model** | Teachers are **employees on salary**, not revenue-share creators. In March 2023 several star teachers resigned and started their own YouTube channel; PW alleged a rival offered 4–5× salary, and press reports put the alleged poaching spend at ₹100 crore. The teachers denied it. | REPORTED ([Inc42](https://inc42.com/buzz/why-physicswallah-star-teachers-falling-out-orbit), [YourStory](https://yourstory.com/2023/03/physicswallah-vs-adda247-pw-teachers-jee-neet-test-series-youtube), [Business Today](https://www.businesstoday.in/entrepreneurship/story/we-do-not-want-distractions-physicswallah-on-former-teachers-outburst-374979-2023-03-27)) |

**What transfers to Wizary**
- **Teacher-creator channel.** PW is the proof that one teacher's free YouTube audience can carry a paid product. The first paid price was deliberately low (₹1,000) against a free audience that already trusted the teacher. Iraq is at PW's 2019 stage: teachers with 1–5M YouTube subscribers (PRIOR, `census.md` §3.1) who monetise offline. **Wizary can be the "app launch" moment for one Iraqi teacher, without hiring him.**
- **Pricing for poor families.** A one-time yearly fee, sized for the mass market, plus seasonal discounts and regional-language variants. That matches the season pass.
- **Offline.** Almost half of PW's revenue is offline centres at about 12× the online ARPU. Iraq's offline equivalent is the tutoring centre (معهد) and the teacher's in-person group. **Sell packs to them, the way PW sells physical seats.**
- **What failed:** star dependence. When a star leaves, the audience can follow. Wizary's moat cannot be a single teacher (§8).

### 2.3 Unacademy: the educator marketplace

| | Detail | Tag |
|---|---|---|
| Model | Learner payments recognised **net of the educator's revenue share**; each educator's share is set by an individual contract. Secondary sources claim 50–70% to educators; unconfirmed. | REPORTED ([Inc42](https://inc42.com/features/what-the-financials-driven-by-subscription-model-unacademy-revenue-grows-faster-than-expenses)); share UNVERIFIED |
| Educator payouts | ₹814 crore in FY22 → ₹564 crore in FY23 (−31%). | REPORTED (secondary profile, not checked against filings) |
| Pricing | Plus subscription shown at ₹1,000 a month on an undated Unacademy page; third-party estimates of ₹2,083 a month (Plus) and ₹3,194 (Iconic); a ₹299 Plus promotion in Apr 2022. | REPORTED ([Free Press Journal](https://www.freepressjournal.in/education/unacademy-announces-plus-subscription-for-jee-neet-ug-among-others), [Telegraph Edugraph](https://obeta.ttef.in/edugraph/news/unacademy-offers-plus-subscription-to-learners-for-rs-299-till-april-30/cid/1862239)) |
| Outcome | Repeated layoffs after schools reopened; exited offline centres by converting them to franchises. Sold to upGrad for about **$206M, about 94% below its 2021 peak**. | REPORTED ([TechCrunch](https://techcrunch.com/2026/09/01/indias-unacademy-sells-to-rival-upgrad-for-206m-about-94-less-than-its-peak-valuation/), [Inc42](https://inc42.com/buzz/upgrad-moves-closer-to-unacademy-acquisition-at-90-valuation-cut/)) |

**What transfers:** monthly subscriptions in a seasonal exam market, plus a marketplace that has to keep paying stars, produced high churn and high payouts. Wizary's season pass and wholesale PIN are the right shape. **What failed:** a marketplace whose product is "the educator" has no moat when educators can leave or go direct.

### 2.4 BYJU'S: the collapse, and why

| | Detail | Tag |
|---|---|---|
| Sales model | A high-pressure sales force selling multi-year courses of ₹50,000–150,000 to parents, often by repeated calls. **25–30% of business came from loans** arranged through BYJU'S-guaranteed lenders; many parents said they did not know they had signed a loan. Missed targets brought salary cuts or dismissal. | REPORTED ([The Ken](https://the-ken.com/story/the-loan-crisis-at-byjus/), [Deccan Herald](https://deccanherald.com/opinion/how-the-worlds-most-valuable-learning-app-became-a-trap-2844102)) |
| Debt | A $1.2B term loan B (2022), audit delays, lenders stopping customer loans, then insolvency proceedings from 2024. | REPORTED ([Inc42](https://inc42.com/features/byjus-vs-bankruptcy-will-the-edtech-giant-survive-the-existential-insolvency-crisis/), [Business Today](https://www.businesstoday.in/technology/news/story/from-22-billion-peak-to-debt-traps-and-lawsuits-how-byjus-empire-collapsed-533611-2026-05-28)) |
| Toppr | BYJU'S paid about $150M for Toppr in 2021; Toppr staff were mostly let go or absorbed in 2022. | REPORTED ([Inc42](https://inc42.com/buzz/byjus-acquires-toppr-and-great-learning-in-a-600mn-deal), [Inc42](https://inc42.com/buzz/after-whitehat-jr-byjus-owned-toppr-lays-off-350-employees)) |

**What transfers:** the parent is the buyer, and **fear plus financing is the fastest way to destroy that trust**. Wizary's rules already point the other way: one low price, no renewals, nothing expires on failure. Keep it that way under revenue pressure: no instalments, no "your child will fail" messaging, no sales calls.

### 2.5 Doubtnut (photo to solution) and Embibe (AI and "learning outcomes")

| | Detail | Tag |
|---|---|---|
| Doubtnut model | The student photographs a question; the system matches it to a **pre-recorded video library** made by engineering grads and interns, and returns a video "within minutes". **The service was free, as bait.** | VERIFIED ([Finshots](https://finshots.in/archive/what-killed-doubtnut/)) |
| Doubtnut outcome | Reach cited at 32M students a month. Valued near $150M at peak (a BYJU'S offer was refused); sold to Allen in Dec 2023 for about **$10M (≈ ₹83 crore)**. Finshots blames free solving with no revenue path, ChatGPT, and a free government WhatsApp chatbot. | VERIFIED ([Finshots](https://finshots.in/archive/what-killed-doubtnut/)); price REPORTED ([Business Standard](https://www.business-standard.com/companies/news/allen-career-institute-acquires-ai-enabled-edtech-platform-doubtnut-123120400620_1.html), [Inc42](https://inc42.com/buzz/allen-acquires-peak-xv-backed-doubt-solving-edtech-platform-doubtnut)) |
| Embibe | Reliance bought about 73% for up to $180M (2018), added ₹500 crore (2020), and folded it into Jio Platforms in 2025 with about 300 layoffs. "Learning outcomes" is the company's pitch; I found **no independent evaluation** of it. | REPORTED ([YourStory](https://yourstory.com/2025/04/jio-platforms-fully-fold-majority-owned-edtech-embibe-ril), [Analytics India](https://analyticsindiamag.com/ai-news-updates/reliance-invests-embibe-180-million)); outcomes UNVERIFIED |

**What transfers to the marking engine**
- Doubtnut's real engine was **matching to a verified library, not solving**. That is the same principle as Wizary's "mark only bank questions". It is cheaper, more accurate and cacheable. **It works.**
- **What failed:** the value was the answer, and the answer became free (ChatGPT, a government chatbot). Wizary's value is the **mark per step against the ministry's split**, which a general AI cannot certify. That holds only while the per-step split is teacher-verified and visible.
- Embibe: "AI and learning outcomes" without independent proof did not create a business. **Wizary's 50-item teacher-agreement gate is the right instinct. Publish the number.**

### 2.6 Adda247 and how mock tests are sold

| Product | Price | Tag |
|---|---|---|
| Adda247 Test Prime (government jobs): 12 months, 800+ exams, 1–1.5 lakh mocks, previous-year papers | **₹299 a year** (recurring "sale" price); advertises a "5× refund on selection" | REPORTED ([Adda247](https://www.adda247.com/product-testseries/79075/test-prime)) |
| Aakash AIATS for NEET 2026, class 12, online | ₹12,999 (₹2,999 registration) | REPORTED ([Aakash DLP](https://dlp.aakash.ac.in/medical/online-one-year-all-india-aakash-test-series-aiats-neet-2026-class-xii)) |
| Aakash AIATS, **offline pen-and-paper** | ₹13,624–15,499, **more than online** | REPORTED ([Aakash DLP](https://dlp.aakash.ac.in/index.php/medical/offline-one-year-all-india-aakash-test-series-aiats-neet-2026-class-xii)) |
| Allen TALLENTEX (scholarship test, a lead magnet) | ₹300 registration | REPORTED ([allen.in](https://allen.in/tallentex/registration)) |

**What transfers to the mock-exam economy**
1. **Two price tiers exist.** Question volume is nearly free (₹299 a year for 100,000 mocks). A **marked, ranked, paper-based** series costs 40× more. Wizary sells the second kind: marked papers.
2. **Pen-and-paper mocks are priced above online.** Families pay more for exam conditions. That supports Wizary's paper-first design and a printed mock pack (§11, lesson 6).
3. A cheap **diagnostic test is the lead magnet** (Allen's ₹300 TALLENTEX). Wizary's free diagnostic is the same move.
4. **Avoid the refund-on-result guarantee** (Adda247's 5×, Imaginie's 900+ in §3.3). In Iraq it reads as "we guarantee a pass", a regulatory and trust risk (§10).

### 2.7 Telegram coaching and Kota

| Fact | Detail | Tag |
|---|---|---|
| Telegram as India's test-prep platform | Large groups and file limits made Telegram "the go-to test-prep platform", with a piracy problem. One teacher sued when groups resold her course material; the Delhi High Court ordered Telegram to disclose channel admins (2022). | REPORTED ([FactorDaily](https://archive.factordaily.com/telegram-turns-go-to-platform-for-test-prep-in-india-but-has-a-piracy-problem/), [TechCrunch](https://techcrunch.com/2022/11/29/telegram-shares-data-of-users-accused-of-copyright-violation-following-court-order)) |
| Kota | At least 26–29 student suicides in Kota in 2023. Rajasthan's 2023 guidelines: **keep routine test results confidential, no glorifying toppers**, counselling. The 2024 central guidelines put coaching centres under a legal framework. | REPORTED ([Careers360](https://news.careers360.com/no-glorification-of-toppers-results-of-routine-tests-be-kept-confidential-raj-govt-guidelines-for-coaching-centres), [Business Standard](https://business-standard.com/education/news/fine-over-high-fee-16-years-age-limit-new-coaching-centre-norms-explained-124011900218_1.html)) |

**What transfers**
- **Content gets pirated on Telegram, but a service does not.** PDFs and videos spread into free groups; a marking of *your* photo cannot be resold. That is the structural reason to sell marking rather than content. PIN sharing is the only piracy vector, and the 2-device binding covers it.
- **Kota's rules match Wizary's principles:** no leaderboards between children, and no ranking of routine results. The regulator arrived at Wizary's design after the harm. **Keep "never against other students" non-negotiable**, even when teachers ask for a class ranking.

---

## 3. Latin America: Brazil's ENEM, and Mexico and Colombia

### 3.1 Context

| Fact | Detail | Tag |
|---|---|---|
| ENEM essay marking | Every essay is marked by **two independent, anonymous markers**. Each scores five competencies at 0–200 in steps of 40. The final mark is the mean. **If the totals differ by more than 100 points, or any competency by more than 80, a third marker is called automatically**; the final is the mean of the two closest. Persistent disagreement goes to a panel (banca). | VERIFIED ([CNN Brasil](https://www.cnnbrasil.com.br/educacao/redacao-do-enem-perguntas-e-respostas-sobre-a-correcao/)); panel step REPORTED ([Migalhas](https://www.migalhas.com.br/depeso/354091/os-criterios-de-correcao-da-redacao-do-enem)) |
| Marker throughput | Markers hold a Letras degree, pass a selection, and are trained online before and in person after the exam. **Each marks about 50–100 essays a day for about two months**, up to 150 for strong markers. | VERIFIED ([CNN Brasil](https://www.cnnbrasil.com.br/educacao/redacao-do-enem-perguntas-e-respostas-sobre-a-correcao/)) |
| Contested marks | INEP's 2025 essay "espelho" (the marked script shown to candidates) was taken offline after students reported inconsistencies. | REPORTED ([Acessa](https://www.acessa.com/noticias/2026/03/315594-espelho-da-redacao-do-enem-2025-e-retirado-do-ar-apos-estudantes-apontarem-erros-nas-notas.html)) |
| Income | Minimum wage 2025: **R$1,518 a month**. | REPORTED ([O Povo / Agência Brasil](https://www.opovo.com.br/noticias/economia/2025/01/01/salario-minimo-passa-para-rs-1-518-a-partir-desta-quarta.html)) |

### 3.2 Video platforms: Descomplica, Me Salva!, Stoodi

| Player | Detail | Tag |
|---|---|---|
| Descomplica | Raised R$450M (2021, Invus and SoftBank). Then claimed 5M students a month across its channels and 3.8M YouTube subscribers; expanded into a digital university. Current ENEM Intensivo: **6 × R$89.90 (≈ R$539)**; essay plans include 30 corrections a month; site counter showed 640,456 essays corrected. | REPORTED ([Forbes Brasil](https://forbes.com.br/negocios/2021/02/startup-de-educacao-descomplica-recebe-aporte-de-r450-milhoes/), [descomplica.com.br](https://descomplica.com.br/)) |
| Me Salva! | Acquired by Arco in Mar 2021. Current price not found. | REPORTED ([CB Insights](https://www.cbinsights.com/company/me-salva/alternatives-competitors)) |
| Stoodi | Bought by Somos Educação; Plano Foco at R$29.90 a month "until the ENEM date" (older page). | REPORTED ([Auditório Ibirapuera](https://www.auditorioibirapuera.com.br/qual-o-valor-da-assinatura-do-stoodi/)) |

**What transfers:** the free-YouTube-to-paid-plan funnel is the same as PW's. The distinctive Brazilian lesson is that **the paid add-on that sells is essay correction**, not more video. Explanation is free everywhere; marking is what people pay for. That is Wizary's thesis, validated in another country.

### 3.3 Essay-marking startups: the closest analogue to Wizary's engine

| Player | How it marks | Scale | Price | Tag |
|---|---|---|---|---|
| **Imaginie** | **Two products.** "Plano 900+": **100% human**, Letras teachers, "no AI at any stage", back within 24 business hours, unlimited essays for 12 months. "IA Ilimitada": **AI only**, instant, trained on 10+ years of Imaginie's human corrections. "Rascunho Enem": one essay, human mark only. **The student photographs the handwritten sheet** or types it. | **8.7M essays corrected, 1.9M students**, 10+ years | 900+: R$697, on promotion R$348.50 (12 × R$29.04). IA: R$497, on promotion R$248.50. **Single essay: R$19.90.** A money-back guarantee if the student does not reach 900 (with conditions). | VERIFIED ([imaginie.com.br](https://www.imaginie.com.br/), read 5 Dec 2026) |
| **Letrus** | AI feedback in real time; in the trial an "enhanced" arm added **human graders, whose feedback arrived 3 days later**. | Trial: 178 schools (110 treated, 68 control), ≈ 12,000 students. Since 2020: 100,000+ seniors, 28,000+ in 2024. Bought by states: Espírito Santo (statewide from 2022), Mato Grosso do Sul, Alagoas, Paraíba, Pará, Mato Grosso, Goiás; USAID-funded study in Ceará 2024–2026. | B2G (sold to state governments); per-student cost not published | VERIFIED ([J-PAL case study](https://www.povertyactionlab.org/case-study/artificial-intelligence-strengthen-high-school-students-writing-skills), [J-PAL evidence](https://www.povertyactionlab.org/evidence-effect/ai-assistant-for-teachers)) |
| | **Result:** +0.09 SD on ENEM essay score (**17 points out of 1,000**); about 9% of the public-private gap closed; students wrote more practice essays. **AI-only and AI-plus-human produced similar gains.** Usage at scale: 50% of students submitted essays in 2022, 60% in 2023. Espírito Santo rose from 11th to 1st nationally in writing (a before-after comparison, not the trial). | | | VERIFIED (same) |
| Letrus in SESI schools | 120,000+ students in 22 states; 297,500 essays corrected (the network's own numbers). | | | REPORTED ([Portal da Indústria](https://noticias.portaldaindustria.com.br/noticias/educacao/inteligencia-artificial-auxilia-correcao-de-mais-de-297-mil-redacoes-na-rede-sesi/)) |
| **MEC Enem app** (the ministry's own, launched Oct 2025) | Write by hand, photograph, **AI transcribes, the student reviews and fixes the transcription**, then AI scores the five ENEM competencies with comments **in up to 60 seconds**. Free, gov.br login. | n/a | **Free** | VERIFIED ([Olhar Digital](https://olhardigital.com.br/2025/11/23/dicas-e-tutoriais/como-corrigir-a-redacao-do-enem-pelo-app-do-mec/)) |
| Redação Online | Human correctors; photo or typed; feedback within about 3 days (2015 description). Claims "8 in 10 students raise their mark by 400 points" (internal, no method). | | | REPORTED ([O Imparcial 2015](https://oimparcial.com.br/brasil/2015/09/aplicativos-para-correcao-de-redacao-sao-opcoes-para-candidatos-ao-enem/), [redacaonline blog](https://redacaonline.com.br/blog/melhores-plataformas-para-estudar-redacao)) |
| Corrige Aí | Searched; nothing found. | | | UNVERIFIED |

**Accuracy evidence for AI marking in Portuguese**

| Study | Finding | Tag |
|---|---|---|
| Cross-prompt, trait-level scoring of ENEM essays (385 essays, 38 prompts) | QWK 0.60–0.73 for the best models; strongest on argumentation, weakest on writing style. | REPORTED ([ACL Anthology, PROPOR 2026](https://aclanthology.org/2026.propor-2.11/)) |
| ChatGPT and Gemini on 338 UOL essays (competencies I and III) | "Did not reach satisfactory performance" against humans. | REPORTED ([SBC](https://sol.sbc.org.br/index.php/ctrle/article/view/40468)) |
| Brazilian AES systems (coRedação, CRIA, Glau) vs teachers | Significant divergence from teachers. | REPORTED ([UFCG](https://revistas.editora.ufcg.edu.br/index.php/leia/article/download/6493/5132/15387)) |
| Vision LLMs on handwritten maths | High accuracy; most errors (87% for the best model) come from **transcription**, not from applying the rubric. | PRIOR (`strategy.md` §2.3, [arXiv 2605.19043](https://arxiv.org/abs/2605.19043)) |

**What transfers to Wizary's marking engine.** These are the most concrete lessons in this file; §7 turns them into a design.
1. **Transcription confirmation** (MEC app). Show the student "this is what we read" per step *before* marking. It attacks the main failure mode.
2. **Double marking with a discrepancy rule** (ENEM). Mark twice independently; escalate automatically when the marks diverge.
3. **Separate AI and human SKUs** (Imaginie). Instant and cheap AI marking for daily practice; slow and dear human marking, sold per paper, for when trust matters.
4. **Train the AI on the human corrections** (Imaginie). Every teacher-reviewed appeal becomes a calibration example.
5. **Do not buy learning with human review** (Letrus). Human review added 3 days and no learning gain. Its value is **trust and calibration**, so spend it there: the launch gate, appeals, and audits.
6. **Free government tools arrive.** Brazil's ministry shipped free AI essay marking in 2025. Iraq's ministry could do the same. Wizary has to survive a free official marker on depth (teacher-verified per-step marks for maths), distribution (teachers) and minor-safety (no account).

### 3.4 Mexico and Colombia

| Fact | Detail | Tag |
|---|---|---|
| Mexico replaced its grade-9-to-upper-secondary placement exam | Since 2025, **"Mi Derecho, Mi Lugar" replaced the COMIPEMS exam** in the Mexico City metro area: direct entry by choice, with UNAM/IPN keeping an optional exam. 272,793 applicants; **68.4% got their first choice vs 26.2% under COMIPEMS in 2024**. | VERIFIED ([UnoTV](https://www.unotv.com/nacional/sep-presume-resultados-de-mi-derecho-mi-lugar-frente-al-comipems/)) |
| Spread | 307,241 applicants in 2026; 18 states have dropped the placement exam. | REPORTED ([Crónica](https://www.cronica.com.mx/nacional/2026/04/20/mi-derecho-mi-lugar-18-estados-han-eliminado-el-examen-de-asignacion-de-preparatorias)) |
| Private prep | One family paid 6,000+ pesos for an IPN course, without success; UNAM and UAM say they have no link to private courses and do not back "guaranteed admission". UNAM offers a free self-assessment web app (Pruéb@te). | REPORTED ([N+](https://www.nmas.com.mx/ciudad-de-mexico/sociedad/educacion/aspirantes-a-unam-e-ipn-pagan-miles-de-pesos-por-curso-para-examen-de-admision-sin-exito/), [UNAM Global](https://unamglobal.unam.mx/global_revista/pruebte-te-prepara-para-entrar-a-la-unam/)) |
| Colombia, Saber 11 | ICFES publishes the same preparation materials it uses to design the exam; free pre-ICFES platforms (Puntaje Nacional) offered mocks and study plans; an in-person university course costs 900,000 COP. | REPORTED ([El Tiempo](https://www.eltiempo.com/vida/educacion/preicfes-gratis-y-online-asi-puede-aprovecharlo-612809), [La Salle brochure](https://cmspreprod.lasalle.edu.co/sites/default/files/2025-08/ULS_Brochure_CUR_Saber_11_0.pdf)) |

**What transfers:** (1) **policy risk on the grade-9-type exam is real.** Mexico removed its equivalent in one year. (2) Universities attack "guaranteed admission" marketing, so never promise a mark. (3) Official free materials and mocks exist in both countries; paid value sits in the human or marking layer.

---

## 4. MENA: Egypt, Jordan, Saudi Arabia, the Gulf and Lebanon

### 4.1 Egypt: Thanaweya Amma, the tutor economy and the tablet experiment

| | Detail | Tag |
|---|---|---|
| Tutor economy | A CAPMAS report: Egyptians spend **more than $2.77bn a year on private lessons**. A former minister put it at EGP 47bn ($960M). 42–60% of secondary students take part. Sessions cost about EGP 200–300 each. | REPORTED ([Majalla](https://en.majalla.com/node/322334), [Egyptian Streets](https://egyptianstreets.com/2026/04/09/why-private-tutoring-rules-egypts-education/)) |
| Licensing attempt | In 2022 the ministry said tutoring centres would need licences, then backed down a month later. | REPORTED ([The National](https://www.thenationalnews.com/mena/egypt/2022/11/03/egypt-backtracks-on-licensing-private-tutorial-centres)) |
| External books (الكتب الخارجية) | El-Moasser (المعاصر) maths for grade 12 science: **EGP 380**. A core set of external books: about EGP 2,800 per student. Prices up 300% in 6 years. | REPORTED ([Masrawy](https://www.masrawy.com/news/news_economy/details/2026/8/9/3030371/)) |
| Tablet experiment | Tablets and online exams were introduced partly to stop paper-security breaches. **March 2019:** about 600,000 grade-10 students could not sit tests because 2M users hit a server built for 600,000. **May 2019:** about 600,000 sat Arabic on paper after tablet faults, followed by street protests. **2021:** the minister closed the electronic exam platform and returned to paper answer sheets. | REPORTED ([Egyptian Streets](https://egyptianstreets.com/2019/03/26/secondary-school-students-fail-to-test-after-new-educational-tablets-malfunction-during-examination/), [Middle East Eye](https://www.middleeasteye.net/news/egypt-school-students-protest-failed-education-system-tablets-stopped-working-during-final), [AACRAO](https://aacrao.org/edge/emergent-news/egypt-restores-paper-based-exams-for-high-school-students-cancels-online-modules)) |
| Paper-security breaches | From 2016 a Facebook page ("Shawming") published Thanaweya Amma papers during exams. The minister asked for internet suspensions around exam times, a request reported as refused; police blocked 15 pages in 2018. | REPORTED ([Al-Monitor](https://www.al-monitor.com/pulse/originals/2016/06/egypt-cheating-chao-ming-scandal-leaked-exams-high-school.html), [Daily News Egypt](https://www.dailynewsegypt.com/?p=463907), [Egypt Today](https://www.egypttoday.com/Article/1/51626/Internet-Police-blocks-15-pages-for-leaking-Thanaweya-Amma-exams)) |
| Egyptian Baccalaureate | An optional parallel track. **First attempt free, later attempts EGP 500 each**, several attempts allowed with the best counting. Critics say the fees exclude poor families. | REPORTED ([Egyptian Streets](https://egyptianstreets.com/2025/01/09/egypt-introduces-baccalaureate-certificate-system-as-alternative-to-thanaweya-amma/), [AACRAO](https://www.aacrao.org/edge/emergent-news/egypt-introduces-baccalaureate-certificate-system-as-alternative-to-thanaweya-amma)) |
| Nafham | Free, crowdsourced 5–20 minute curriculum videos; **6M users**; never became a business; absorbed by Tyro (live tutoring) through a share swap in Nov 2021. | REPORTED ([Wamda](https://www.wamda.com/2021/11/egypts-edtech-tryo-acquires-nafham), [Disrupt Africa](https://disrupt-africa.com/2021/11/17/egyptian-startup-tyro-acquires-fellow-ed-tech-platform-nafham/)) |
| Orcas | Tutor and babysitter matching; raised $500K (2019). A marketplace that did not become "the Classplus of Arabic". | PRIOR (`strategy.md` §2.2) |

**What transfers**
- **The book economy is a distribution rail.** Egyptian families buy an external book per subject every year, sold through bookshops (Faggala). Iraq's equivalent is the ملزمة. **A PIN card inside or bundled with a teacher's ملزمة** sells marking through a channel families already pay for, in cash.
- **Do not digitise the exam; mark the paper.** Egypt spent years and a crisis trying to move the exam onto tablets, then went back to paper. Iraq's exam will stay on paper for the foreseeable future. Wizary's "paper first, phone as marker" is the robust choice, and its load risk (May peaks, §8 of `STRATEGY.md`) is a smaller version of Egypt's server failure. **Load-test the week before round 1.**
- **Paid retakes are politically toxic.** Egypt's EGP 500 retake fee drew "excludes the poor" criticism. Wizary's "round 2 costs existing pass holders nothing" is the right side of that line.
- **Free, crowdsourced video without a paid moment** (Nafham) ends in absorption, the same pattern as Doubtnut.
- **Anti-cheating:** in Egypt the state, not the vendors, was blamed, but every paper-security breach raised the temperature on anything exam-adjacent. Wizary stays far away (§10).

### 4.2 Jordan: Tawjihi, Abwaab, JoAcademy, Darsak

| | Detail | Tag |
|---|---|---|
| Abwaab origin | Founded by Hamdi Tabbaa and Hussein Al-Sarabi (ex-Mawdoo3, which built the ministry's Darsak platform). **Started with Tawjihi only.** $2.4M pre-seed, $5.1M seed (Mar 2021), **$20M Series A (Nov 2021)** led by BECO. | REPORTED ([BECO](https://www.becocapital.com/portfolio/abwaab/), [TechCrunch](https://techcrunch.com/2021/11/15/abwaab-raises-20m-series-a-led-by-beco-capital-to-expand-across-mena-and-pakistan), [MENAbytes](https://www.menabytes.com/abwaab-mawdoo3-darsak/)) |
| Abwaab in Iraq | 19.2M installs, 226K MAU; G9 at $20.99 (≈ 31k IQD); access ends with the year; reviews dominated by account hijacks. | PRIOR (`census.md` §2.1) |
| JoAcademy | Claims 2.2M students (older page: 1.4M). In-app course at $29.99 ("20 JD"). **Bundled by Orange Jordan: two years of access for up to two students per household, on a 24-month telco commitment.** | REPORTED ([Zawya](https://www.zawya.com/en/press-release/companies-news/jo-academy-honors-its-students-and-teachers-following-record-breaking-achievement-mi0mrdr9), [App Store](https://apps.apple.com/us/app/jo-academy/id1667155848), [Orange Jordan terms](https://eshop.orange.jo/en/jo-academy-terms)) |
| Darsak (ministry, from Mar 2020) | Free lessons for grades 1–12; Mawdoo3 built and donated the platform; JoAcademy and Edraak supplied content. **About 1 in 6 students never logged in** during the first semester; reach is cited at 1–2M. | REPORTED ([Jordan Times](https://jordantimes.com/news/local/105567-students-do-not-attend-lessons-darsak-platform-—-nueimi), [AWS](https://aws.amazon.com/blogs/media/jordan-develops-e-learning-platform-for-2-million-students-with-aws), [CS Monitor](https://csmonitor.com/World/Middle-East/2021/0106/Pandemic-education-How-Jordan-s-tech-platform-bridges-divisions)) |

**What transfers**
- **One exam, one country first** (Abwaab started on Tawjihi alone). It supports Wizary's narrow wedge, but note the wedge was the *grade-12* exam.
- **The telco bundle is the phone-credit payment route.** JoAcademy's Orange deal is the Jordanian answer to "pay with phone credit". An Iraqi equivalent (Zain, Asiacell or Korek adding a Wizary season pass to a data bundle, or carrier billing) is worth one conversation once the product proves itself. Note the minors-consent question (`strategy.md` §3.3).
- **Free ministry platforms do not reach everyone.** Darsak lost one in six students on access alone. That supports Wizary's light PWA and next-day offline cache.

### 4.3 Saudi Arabia: Qudurat and Tahsili, Noon Academy

| | Detail | Tag |
|---|---|---|
| Noon Academy model | A P2P social learning app founded in 2013: **students study in groups with friends under well-known teachers**. Wamda: "a select group of 50 teachers on Noon have educated six million students". Freemium. $41M Series B (2023, Wa'ed and Raed). The CEO says revenue tripled since 2021; reaches 14M students in six countries, Iraq included. | REPORTED ([Wamda](https://www.wamda.com/en/2023/11/edtech-noon-closes-41-million-series-b), [Entrepreneur ME](https://mena.entrepreneur.com/starting-a-business/saudi-unicorns-noon-education/478150)) |
| Qudurat/Tahsili prep | In Jul 2026 Noon bought **Almakhfi**, a Qudurat/Tahsili prep platform with 250,000+ students. The app store holds many small prep apps (full mocks: Qudurat 96 questions in 4 sections, Tahsili 110 in 5). | REPORTED ([Wamda](https://www.wamda.com/2026/07/noon-academy-acquires-almakhfi-strengthen-saudi-edtech-offering), [App Store](https://apps.apple.com/pg/app/id6756188408)) |
| Prices | Noon Plus package SAR 294.99; course tier SAR 199.99. | PRIOR (`strategy.md` §2.2) |
| Ostazy (أستاذي) | Searched; nothing found. | UNVERIFIED |

**What transfers:** **peer energy without ranking.** Noon's study groups are a social loop. A version that respects "never against other students" is a **class or friends group that sees aggregate effort** ("our group marked 41 answers this week"), never individual marks. Fifty teachers serving six million students also shows how far a few teachers can reach once a platform carries the marking load; that is exactly what Wizary offers an Iraqi teacher.

### 4.4 Kuwait, the UAE and Lebanon (briefly)

| Country | Fact | Tag |
|---|---|---|
| Kuwait | **55% of grade-8 students take private lessons**, the highest rate in the Gulf (Saudi 50%, Bahrain 49%). A researcher warns low-income Gulf households can spend up to half their income on extra lessons. | REPORTED ([Arab Times](https://www.arabtimesonline.com/news/did-you-know-kuwait-has-the-highest-rate-of-private-tutoring-in-the-gulf)) |
| UAE | Alef Education sells adaptive platforms to governments (B2G). | PRIOR (`strategy.md` §2.2, ASSUMED there) |
| Lebanon | **The brevet (the grade-9 national exam) was cancelled in 2023, 2024, 2025 and 2026**, replaced by school assessment; reports conflict on whether the 2025–26 baccalaureate was cancelled or split into three sessions. | REPORTED ([Annahar](https://en.annahar.com/en/310193/cancellation-of-the-brevet-exams-in-lebanon-2026-and-adoption-of-three-sessions-for-the-baccalaureate), [L'Orient-Le Jour](https://today.lorientlejour.com/article/1506575/brevet-and-baccalaureate-exams-canceled-in-lebanon-and-other-countries-in-the-near-and-middle-east.html)) |

**What transfers:** tutoring dependence is a regional norm, so "a tutor's marking for less than one session" is a pitch every Gulf and Levant parent understands. Lebanon is the second grade-9-style exam in this file to disappear. **Wizary's pass terms need a written rule for "the exam was cancelled or changed"** (for example: the pass carries over to the next season or the next grade).

### 4.5 Iraqi teachers' Telegram and YouTube models compared

| | Iraq (PRIOR, `census.md` §3) | India (PW, 2016–2020) | Egypt | Brazil |
|---|---|---|---|---|
| Free reach | Ali Sadiq 5.21M YouTube subscribers; Al-Daraji 1.31M with 2M+ views per grade-9 review; ملازمنا 1.09M on Telegram | One teacher's channel, millions of subscribers | Teachers' Facebook pages and YouTube | Descomplica 3.8M YouTube subscribers |
| How teachers monetise | Offline groups, ملازم, some teacher platforms (مرماز) | Paid app batches at ₹1,000 and up, then offline centres | In-person sessions (EGP 200–300), external books | Subscriptions and essay correction |
| What is missing | **Checking the student's work at scale** | Solved by test series and doubt solving | Same gap | Filled by essay-marking startups |
| Exam-week risk | Internet cut during exam hours (PRIOR) | Telegram blocked nationally for a week (VERIFIED, §2.1) | Internet suspension requested | n/a |

**Reading:** Iraq's teachers have PW-scale free reach and no software layer that monetises it beyond lessons and booklets. Brazil and India both show that **marking and mock tests are the paid layer** that sits on top of free explanation. That layer is what Wizary is.

---

## 5. Scandinavia: less high-stakes, better feedback

| Country | How the exam works | What exists around it | Tag |
|---|---|---|---|
| **Finland** | The matriculation exam: at least 5 tests. **Each school's subject teacher marks first, then the Matriculation Examination Board's censors make the final assessment.** After passing, candidates may **retake any test as often as they wish**, with no time limit. | Fully digital since 2019, when mathematics went digital last, on the open-source Abitti system. | VERIFIED ([Eurydice](https://eurydice.eacea.ec.europa.eu/eurypedia/finland/assessment-general-upper-secondary-education)); digital facts REPORTED ([Wikipedia](https://en.wikipedia.com/wiki/Ylioppilastutkinto), [EU OSOR](https://interoperable-europe.ec.europa.eu/collection/open-source-observatory-osor/news/finland-digitalises-exams-open-source)) |
| | What going digital taught about marking: censors say they **no longer struggle with hard-to-read handwriting** and that grading answer by answer is easier and faster. In the first digital maths exam (2019), about 70% of surveyed students felt it took longer than paper. | | REPORTED ([Yle Abitreenit](https://yle.fi/a/20-10008303)) |
| **Norway** | Most of the grade comes from the teacher's continuous assessment. Counties choose **at random** which pupils sit which written exam (about 20% per subject in upper secondary); pupils learn the subject the day before. Research using this randomisation found written exams lower grades vs oral exams, especially for low performers. | matematikk.org: the national maths website for teachers, pupils and parents. | REPORTED ([Eurydice](https://eurydice.eacea.ec.europa.eu/national-education-systems/norway/assessment-upper-secondary-education), [The Courier](https://thecourier.co.uk/fp/education/schools/2498573/how-are-school-exams-conducted-around-the-world), [SSB DP 894](https://www.ssb.no/en/forskning/discussion-papers/high-school-dropout-for-marginal-students-evidence-from-randomized-exam-form)) |
| **Sweden** | The högskoleprov is an optional second route into university (550 SEK fee); the school grade is the main route. | **Official practice tests are free.** Prep apps are tiny and cheap: $3.99–6.49 one-off, some free. | REPORTED ([Göteborgs universitet](https://www.gu.se/studera/anmalan-och-antagning/hogskoleprovet), [Stockholms universitet](https://www.su.se/utbildning/anmalan-och-antagning/hogskoleprovet), [App Store](https://apps.apple.com/us/app/-/id6753227410)) |
| **Denmark** | Studienet (homework and assignment help): searched, nothing usable found. | | UNVERIFIED |
| **Kahoot (Norway) and Quizlet** | Kahoot: 1.1M average monthly active recipients in the EU (to Jan 2025); 50M MAU claimed in 2017. Quizlet Plus $7.99 a month or $35.99 a year. | Quiz practice is a habit and classroom tool, not an exam-prep business. | REPORTED ([Kahoot DSA page](https://trust.kahoot.com/digital-services-act/), [Kahoot blog](https://kahoot.com/blog/2017/06/08/kahoot-reached-50-million-monthly-active-users/)); Quizlet PRIOR |

**Formative assessment and feedback quality.** A meta-analysis of 435 studies (N > 61,000) found a medium effect of feedback on learning (d = 0.48) with large heterogeneity. **The effect depends mostly on the information content of the feedback**, and it is larger on cognitive outcomes than on motivation (REPORTED, [Wisniewski, Zierer and Hattie 2020, Frontiers in Psychology](https://www.frontiersin.org/articles/10.3389/fpsyg.2019.03087/full)).

**What transfers to Wizary**
1. **Teacher pre-marks, the centre confirms** (Finland). The same two-stage structure suits Wizary's human loop: the AI pre-marks, and a teacher confirms on appeal or audit. The reverse also works for the teacher channel: a teacher's class set is AI-marked and the teacher confirms.
2. **Unlimited retakes after passing** (Finland) means a high-stakes system can still treat a test as something to improve on. It supports Wizary's "access never shrinks on failure" and the round-2 track.
3. **Handwriting is the marking bottleneck everywhere.** Finland removed it by digitising the exam; Iraq will not, so Wizary must handle it with capture guidance, transcription confirmation and visible uncertainty (§7).
4. **Feedback quality beats feedback quantity** (the meta-analysis). "6 / 10" alone is weak feedback; "you lost 2 marks at step 3 because you did not flip the sign, here is the fix" is information-rich. That is Wizary's principle 5, now backed by evidence.
5. **What does not transfer:** Scandinavian low-stakes culture and free state tools. Prep apps there are cheap or free because the stakes are low and the state supplies practice. Iraq's stakes are Egypt- and India-like.

---

## 6. Pricing benchmarks against household income

**Iraq baseline:** the 2024 census reports an average **individual income of 201,300 IQD a month and a family income of 1,188,000 IQD a month**; spending exceeds income for both (VERIFIED, [Gulan Media on the 2024 census](https://gulanmedia.com/en/story/336929/apple-touch-icon.png); a news report, not the CSO table itself). Annual per-capita income ≈ 2,415,600 IQD (ASSUMED, ×12).

| Product | Country | Price | Unit | Share of one month's per-capita income | Share of a year's per-capita income | Tag |
|---|---|---|---|---|---|---|
| PW Lakshya NEET 2.0 | India | ₹2,000 | year, all subjects | 12% | 1.0% | price REPORTED; % ASSUMED |
| PW Lakshya JEE 3.0 | India | ₹4,500 | year, all subjects | 26% | 2.2% | same |
| PW offline, average | India | ₹40,405 | year | 236% | 20% | ARPU VERIFIED; % ASSUMED |
| Aakash AIATS online | India | ₹12,999 | year of mocks | 76% | 6.3% | same |
| Adda247 Test Prime | India | ₹299 | year of mocks | 1.7% | 0.15% | same |
| Imaginie IA Ilimitada (promo) | Brazil | R$248.50 | year, AI marking | 16% of a **minimum wage** | n/a | price VERIFIED; % ASSUMED |
| Imaginie 900+ (promo / list) | Brazil | R$348.50 / R$697 | year, human marking | 23% / 46% of a minimum wage | n/a | same |
| Imaginie single human-marked essay | Brazil | R$19.90 | one essay | 1.3% of a minimum wage | n/a | same |
| Descomplica ENEM Intensivo | Brazil | 6 × R$89.90 = R$539 | course | 36% of a minimum wage | n/a | REPORTED |
| El-Moasser maths book | Egypt | EGP 380 | book, one subject | n/a | n/a | REPORTED |
| Egyptian Baccalaureate retake | Egypt | EGP 500 | per attempt | n/a | n/a | REPORTED |
| **Wizary season pass, direct** | Iraq | **25,000 IQD** | season, maths | **12.4%** | **1.0%** | ASSUMED |
| **Wizary via a teacher** | Iraq | **20,000 IQD** | season, maths | 9.9% | 0.8% | ASSUMED |
| Abwaab G9 | Iraq | ≈ 31,000 IQD | year | 15.4% | 1.3% | PRIOR price; % ASSUMED |
| Grade-9 tutor (Iraq) | Iraq | 80,000–150,000 IQD | period unclear | 40–75% | n/a | PRIOR price; % ASSUMED |

**Reading**
1. **Wizary's 25k is at PW's low end** (about 1% of a year's per-capita income) and below Abwaab. It is not too cheap for a mass market. PW proves a 1–2% price point can carry a listed company, if volume follows.
2. **Per-subject pricing is the trap.** PW's ₹2,000–4,500 buys *all* subjects for a year; Wizary's 25k buys *maths*. A grade-12 student with six or seven ministerial subjects at 25k each would pay 150k+, about 6% of a year's income, which sits in Aakash's "serious family" band. **For grade 12, price an all-subject season bundle at about 2× the single-subject price** (for example 45–50k IQD), not a sum of subjects. ASSUMED; test it.
3. **A single-paper micro-price works** (Imaginie's R$19.90 single essay, Allen's ₹300 diagnostic). A **"one full paper marked by a teacher"** item at about 5,000 IQD (ASSUMED) is a low-commitment first purchase that also pays teachers (§7, §8).
4. **Human marking costs 1.4× AI marking** at Imaginie (R$348.50 vs R$248.50, same promotion). That is a market-tested premium for "a person checked it".

---

## 7. Handwritten marking at scale: the model to copy

### 7.1 What the analogues do

| System | Step | Human role | Escalation | Speed | Tag |
|---|---|---|---|---|---|
| ENEM (Brazil) | Two blind markers, 5 competencies | All marking | Total gap > 100 or any competency > 80 → third marker → panel | 50–100 essays per marker a day | VERIFIED |
| MEC Enem app | Photo → AI transcription → **student fixes the transcription** → AI marks | None | None | ≤ 60 s | VERIFIED |
| Imaginie | Two products: AI only, or human only | Human SKU | Separate products | AI instant; human ≤ 24 business hours | VERIFIED |
| Letrus | AI feedback; trial arm with human review | Optional reviewer | n/a | Human 3 days later; no extra learning gain | VERIFIED |
| Doubtnut | Photo → match to a verified video library | Pre-recorded solutions | n/a | Minutes | VERIFIED |
| Finland | Teacher preliminary → Board censor final | Both stages | Censor is final | Digital since 2019 | VERIFIED |

### 7.2 The model for Wizary (maths, per step)

Each step below is ASSUMED design, derived from the rows above.

1. **Capture.** A capture guide and crop (built). Reject blurred photos before spending AI.
2. **Transcribe, then confirm** (from the MEC app). Show the student the steps as read, line by line, beside the crop of the photo. The student may only flag a line as **"misread"**; they cannot type a new answer. A flagged line is re-read by the stronger model. The flag guards against a misreading; it is not a way to change the work. **This targets the 87% of errors that come from transcription** (PRIOR).
3. **Mark against the teacher's split** (from Doubtnut and the current design). Only bank items with a verified solution and mark split. Never solve.
4. **Double-mark on a discrepancy rule** (from ENEM). For a sample (all appeals, plus a random 10% of markings, ASSUMED), run a second independent marking: a different model, or the same model with a different prompt. **If the two differ by ≥ 1 mark on any step, or by ≥ 20% of the question's total, escalate to a third marker: Sonnet with the full reference solution.** If all three disagree, show the step as uncertain and send it to Zaid's review queue. This is ENEM's "third marker then panel", with models as the markers and Zaid as the panel. The cost is small (a second Haiku pass ≈ $0.00065).
5. **Show uncertainty.** «غير متأكد من هذه الخطوة» when the two markings or the transcription disagree, never a confident wrong mark (Gauth's top complaint, PRIOR).
6. **Audit and publish** (from Finland's two-stage marking). Finland uses a teacher, then a censor. The solo form is the marker model, then a stronger model as censor on a weekly 2% sample, then Zaid on the disagreements. **Publish the agreement rate** on the landing page; this is the trust number Embibe never published. What is lost: the `STRATEGY.md` gate ("≥ 90% agreement with a teacher on 50 items") becomes agreement with the ministry's **published model answers and mark splits** (السلالم), checked by Zaid. That is weaker evidence than a blind teacher.
7. **Calibrate on confirmed corrections** (from Imaginie, which trains its AI on 10 years of human corrections). Every appeal Zaid confirms becomes a labelled example in the prompt library and the regression set.
8. **Human-marked SKU: do not build under the current rule.** Imaginie sells human marking at 1.4× AI marking. Wizary's nearest solo equivalent is a **"deep marking" tier**: Sonnet for every step, plus a full written commentary, at a small premium. It captures part of the willingness to pay for "checked carefully", but not the trust of "a person checked it".
9. **Do not put a human on every daily marking** (from Letrus). Humans add delay without adding learning. This finding is the strongest evidence *for* the solo-and-AI rule.

**Accuracy bar.** Brazilian AES research reaches QWK 0.60–0.73 on essays (REPORTED). Maths with a verified split is a much easier target than open essays. Keep the **≥ 90% full-mark agreement on 50 items** launch gate, and measure step-level agreement too, because a correct total can hide wrong step marks.

---

## 8. The teacher-creator channel playbook: how revenue sharing works

### 8.1 The models side by side

| Model | Who | Teacher's take | How the platform earns | What went wrong | Tag |
|---|---|---|---|---|---|
| **Salaried faculty** | PhysicsWallah | Salary (₹1,426 crore across 5,096 faculty); no revenue share | Owns the brand and the student | Stars poached at a reported 4–5× salary; stars left to start their own channel | VERIFIED / REPORTED (§2.2) |
| **Marketplace, contract share** | Unacademy | Individual contracts; claimed 50–70% (unconfirmed) | Net revenue after the educator's share | Payouts fell 31% in a year; sold about 94% below peak | REPORTED (§2.3) |
| **SaaS + commission** | Classplus | Teacher keeps about 85% after a 15% commission, plus an annual fee of ₹13k–50k | Floor fee plus commission | Tutors went back to free WhatsApp and YouTube once offline classes reopened | PRIOR (`ANALOGUES-teacher-commerce.md`) |
| **Take rate + affiliates** | Hotmart (Brazil) | Creator keeps about 90% (9.9% + R$1 fee); **affiliates sell others' products for a cut** | Per-sale fee only | The category's biggest winner | PRIOR (same) |
| **Paid correctors** | Imaginie, Redação Online | Paid per correction; Letras graduates | Margin on human marking | n/a | REPORTED ([Imaginie corrector manual](https://www.imaginie.com.br/wp-content/uploads/2021/10/Manual-do-Corretor-ATUALIZADO.pdf)) |
| **Wizary (current plan)** | Iraqi teacher | Wholesale 10k / 9k / 8k per PIN, suggested resale 20k → **10k–12k margin, 50–60% of retail** | Wholesale price, prepaid by wayl | Untested | `STRATEGY.md` §8 |

### 8.2 The playbook for Wizary

All of this is ASSUMED design built from the table. There are two versions: what the analogues say works, and what the solo-and-AI rule allows. Zaid decides between them (§9, conflict 7).

**What the analogues say works (needs people; not allowed under the current rule):**
- A launch creator partner, at least 3 teachers before the peak, never exclusive (PW's poaching war, Unacademy's fall).
- Teachers as resellers (wholesale packs, 50–60% margin, as built) and as paid markers of "a paper marked by a teacher" (Imaginie), the strongest answer to "Wizary replaces me".
- The teacher's brand on the front ("the weekly set from Ustadh X"), ours on the engine.

**The solo-and-AI version (allowed):**
1. **An open affiliate programme, self-serve** (from Hotmart, the category winner). A sign-up page where anyone (a teacher, a ملزمة seller, a bookshop, a student's older sibling) generates a code without talking to us. The parent pays through a wayl link carrying the code; the code holder earns a fixed amount per activation (for example 5k of a 20k pass, ASSUMED). wayl has no split payments (PRIOR), so payouts are a weekly batch that Zaid approves. There is no relationship to manage and nobody to poach, and teachers who find it can still join; nobody is recruited.
2. **Self-serve wholesale packs** (as built) stay on, bought from a page with no sales call. A teacher who finds Wizary can still prepay 25 PINs; we just do not go and pitch him.
3. **A printable "ورقة + PIN" pack** (from Egypt's external-book economy): a PDF of a past paper with a PIN slot, which any print shop or ملزمة seller can sell through the affiliate programme. Families already buy booklets through that rail every year.
4. **Teacher-facing content, not teacher relationships.** Short, shareable result cards and an embeddable "try marking your paper" link that YouTube and Telegram teachers can post if they choose (PW grew on teachers' free reach; the product can invite that reach without a deal).
5. **Expect churn back to free tools** (Classplus). An affiliate stays only while the payout beats his effort, so publish the payout per activation plainly and pay on time.

**What is lost by going solo:** the census and `STRATEGY.md` §12 argue that one creator with 1M+ reach beats any amount of self-serve marketing, and PW's history agrees. A self-serve programme is slower to start and has no guaranteed first cohort. The money gate "3 teachers prepay by 31 Jan 2027" also cannot be pursued actively; it becomes "N affiliate sign-ups or self-serve packs bought".

---

## 9. Conflicts with the current plan

| # | Finding here | Current plan (`STRATEGY.md`) | Suggested resolution |
|---|---|---|---|
| 1 | Every durable exam-prep business in this file is built on the **university-entrance exam**. Grade-9-type exams were removed or softened (Mexico 2025, Lebanon 2023–2026, Norway's random selection). | Grade 9 maths first; grade 12 is "Later". | Keep grade 9 maths as the **wedge** for this season (smaller content bar, less political, the engine gets proven). **Put grade 12 maths on the roadmap for the 2027–28 season**, priced as an all-subject bundle (§6), and test grade-12 demand self-serve, since the solo rule allows no interviews (a waitlist link and grade-12 result-card shares). Founder decision. |
| 2 | Letrus: human review added no learning gain. | The appeal goes to teacher review; the gate is 90% agreement. | Consistent. Make clear human review is for **trust and calibration**, not a per-marking feature. |
| 3 | The MEC app's transcription-confirmation step. | Capture guide + crop; uncertainty shown. | **Add the "flag a misread line" step** (§7.2, step 2). |
| 4 | Imaginie sells human marking as a separate, dearer SKU. | No human-marking SKU. | **Add "a full paper marked by a teacher"** as a paid item and a teacher income line (§8.2, point 3). |
| 5 | Hotmart's affiliates sell without prepaying. | Prepaid wholesale packs only (gate: 3 teachers prepay 25 PINs). | **Add an affiliate code** alongside packs, so mid-tier teachers can start with no cash risk. Keep the prepay gate as the strong demand signal. |
| 6 | Exams get cancelled or changed (Lebanon, Mexico, Egypt). | Pass covers rounds 1, 2 and the special round. | **Add a written rule** for a cancelled or changed exam (the pass carries over). |
| 7 | The analogues' channel is people: PW's teachers, Unacademy's educators, Imaginie's correctors. The founder's brief also names "teachers who sell PIN packs". | `AGENTS.md` (5 Dec 2026): solo and AI only, no teachers, human checkers, partners, field sales or interviews. `STRATEGY.md` §7, §10 and §12 still have a verifying teacher, 3 prepaying teachers and 10 interviews. | **Zaid decides.** Under the rule: an open self-serve affiliate programme, self-serve packs, AI double marking with Zaid as the panel, and gates rewritten against the ministry's published mark splits (§7.2, §8.2). What is lost: the fastest proven channel (one creator with 1M+ reach) and the strongest trust evidence (blind teacher agreement). `STRATEGY.md` needs the same reconciliation. |

---

## 10. Traps (what failed and why)

| # | Trap | Who fell in | Why it failed | Wizary's guard |
|---|---|---|---|---|
| 1 | **Fear selling to parents, with loans** | BYJU'S | 25–30% of sales on loans parents did not understand; trust collapsed, then the lenders stopped | One low price, no instalments, no sales calls, no "your child will fail" copy. |
| 2 | **Free audience with no paid moment** | Doubtnut (32M a month → $10M sale), Nafham (6M users → absorbed), Teachmint (PRIOR) | Free answers became free everywhere (ChatGPT, government bots) | The paid moment is designed now: the daily limit bites, the parent card, a teacher's pack. Don't scale the free tier ahead of it. |
| 3 | **Star dependence** | PW (poaching), Unacademy (marketplace) | The audience follows the teacher | Many teachers, none exclusive; the value sits in the marking engine. |
| 4 | **Monthly subscriptions in a seasonal market** | Unacademy | Churn at every renewal | Season pass (as planned). |
| 5 | **Digitising the exam itself under peak load** | Egypt's tablets (2M users vs a 600k-capacity server) | Infrastructure failed on exam day; the country went back to paper | Mark the paper; never run the exam. Load-test before round 1; caps are built. |
| 6 | **Anything near paper-security breaches** | Egypt (Facebook pages, 2016–2018); India (NEET-UG 2026 cancelled; scammers editing Telegram posts to insert fake papers) | Exam-adjacent products get blamed and blocked, and scammers impersonate them | No question "forecasts" of any kind; dated history only; quiet mode in exam weeks; a public statement that Wizary never sells exam questions; report impersonators. |
| 7 | **One channel the state can switch off** | India's Telegram block (16–22 Jun 2026); Iraq's exam-hour internet cuts (PRIOR) | Telegram and the internet go dark exactly in exam weeks | Don't rely on Telegram in May; the PWA's offline cache of the next day; parent cards via WhatsApp **and** a plain link. |
| 8 | **Result guarantees and refunds-on-score** | Adda247 (5× refund on selection), Imaginie (money back below 900); UNAM warns against "guaranteed admission" | Reads as a promise of a mark; invites regulators and disputes | Never promise a mark or a pass. Readiness describes your own marked work (as planned). |
| 9 | **Ranking children** | Kota's coaching culture (26–29 suicides in 2023) | Rajasthan now requires routine results to stay confidential and bans glorifying toppers | No leaderboards between students, for anyone, including teachers' class views. |
| 10 | **Paid retakes and expiry on failure** | Egypt's EGP 500 Baccalaureate retake; Iraq's own platforms (PRIOR) | "Excludes the poor"; parliamentary complaints | Round 2 free for pass holders (as planned). |
| 11 | **A free official marker arrives** | Brazil's MEC app (free AI essay marking, 2025); Jordan's Darsak; Colombia's ICFES materials | A free state tool removes the "basic" layer | Compete on teacher-verified per-step depth, the teacher channel and minor-safety, not on "AI marks your photo". |
| 12 | **"Learning outcomes" without proof** | Embibe | A pitch with no published evidence | Publish the teacher-agreement number and, after a season, a before-after on mock scores. |
| 13 | **The exam disappears** | Mexico's COMIPEMS, Lebanon's brevet | Policy changed in a single year | Grade 12 on the roadmap; a carry-over rule in the pass terms. |

---

## 11. The 10 most transferable lessons, concrete

1. **Add a transcription-confirmation step before marking** (Brazil's MEC app). The student sees each read line beside the photo crop and can only flag "misread". It targets the main error source. *Build in v1; small.*
2. **Double-mark a sample with an ENEM-style discrepancy rule, models as markers and Zaid as the panel.** Two independent markings on all appeals plus a random 10%; a gap of ≥ 1 mark on any step calls a third marker (Sonnet with the full reference); a three-way disagreement goes to Zaid's queue. *Cost ≈ $0.00065 per extra Haiku pass.*
3. **Sell "deep marking" as its own item** (Imaginie charges 1.4× more for its careful tier). Under the solo rule, the careful tier is Sonnet on every step with a full commentary, for one full paper at about 5,000 IQD (ASSUMED). It is a low first purchase, and part of the premium for care.
4. **AI-only marking is enough for learning** (Letrus RCT: AI-only matched AI-plus-human; human review took 3 days). This is the best evidence for the solo-and-AI rule. Keep the trust evidence instead: audit with a stronger model, have Zaid review the disagreements, and publish the agreement rate against the ministry's published mark splits.
5. **Use a self-serve affiliate programme, not recruited teachers or exclusive stars** (Hotmart is the category winner; PW's poaching war and Unacademy's 94% fall show the cost of depending on stars). Anyone can generate a code; payouts are a weekly batch Zaid approves. Self-serve wholesale packs stay on. The founder's teacher-PIN plan conflicts with the rule (§9, conflict 7).
6. **Sell a printable "ورقة + PIN" pack through the booklet rail** (Egypt's external-book economy; Aakash's pricier pen-and-paper mocks). A PDF past paper with a PIN slot that print shops and ملزمة sellers can sell for cash through the affiliate programme, marked by photo. Families already buy from that rail every year.
7. **Price grade 12 as an all-subject season bundle at about 2× one subject**, not a sum of subjects (PW sells all subjects for a year at 1–2% of per-capita income; Wizary's maths pass is already 1%). Put grade 12 on the 2027–28 roadmap: it is where the durable money is (§9, conflict 1).
8. **Make the first purchase tiny and the first proof free** (Allen's ₹300 diagnostic test, Imaginie's R$19.90 single essay). The free diagnostic marking (as planned) plus an optional one-paper purchase lowers the step to the 25k pass.
9. **Design for the exam-week blackout** (India's 7-day Telegram block, Iraq's exam-hour cuts, Egypt's crashed servers). Cache the next day offline, never depend on Telegram in May, load-test before round 1, and publish "we never sell exam questions" before the season.
10. **Never rank children and never promise a mark** (Kota's rules; UNAM's warning; Adda247's and Imaginie's guarantees). The parent card shows effort and marks recovered; readiness describes the student's own marked work. Write the "exam cancelled or changed" rule into the pass terms (Lebanon, Mexico).

---

## 11a. What the solo-and-AI rule costs, lesson by lesson

| Analogue practice | Solo-and-AI substitute | What is lost |
|---|---|---|
| ENEM's human third marker and panel | A third model, then Zaid | Domain judgement on genuinely ambiguous working; Zaid becomes the bottleneck in May |
| Finland's teacher → censor; `STRATEGY.md`'s "≥ 90% agreement with a teacher on 50 items" gate | Agreement with the ministry's published model answers and mark splits, checked by Zaid | Blind, independent evidence; a sales line ("checked by teachers") |
| Imaginie's human-marked tier | Sonnet "deep marking" tier | The trust premium of "a person checked it" |
| PW's and Brazil's teacher-creator launch | A self-serve affiliate programme and shareable result cards | Speed: no guaranteed first cohort from a creator with 1M+ reach |
| Classplus's and PW's feet-on-street sales to centres | Self-serve wholesale packs | Centres that would only buy after a visit |
| JoAcademy's telco bundle | Not pursuable (needs a partner) | The phone-credit payment route |
| Interviews before pricing | Self-serve price tests (two prices on two landing links; waitlist sign-ups) | The "why" behind a no |

## 12. What did not transfer

- **Heavy video production and live classes** (PW, Unacademy, Descomplica, Noon). Iraq's teachers already supply free explanation at 1–5M reach. Competing with them is the Abwaab path; complementing them is Wizary's.
- **B2G sales** (Letrus to states, Alef to governments). It is the long game, and the Iraqi ministry is not a near-term buyer. Revisit after a season of public evidence.
- **Scandinavian low-stakes, free-state-tool economics.** Prep apps there are a few dollars because the stakes are low; Iraq is not that market.
- **Essay-scale human marking operations** (ENEM's thousands of markers). Wizary marks short maths steps against a fixed split, so model double-marking, audits and Zaid's review of disagreements are enough.

---

## 13. Open questions this file raises for Zaid

1. **Teachers vs solo-and-AI.** The brief names teacher PIN packs; `AGENTS.md` (5 Dec) rules out teachers and partners. Which wins for Wizary's channel? (§9, conflict 7; §11a)
2. **Grade 12 timing.** Keep grade 9 maths as this season's wedge and commit to grade 12 maths for 2027–28? (§9, conflict 1)
3. **"Deep marking" paper SKU** (Sonnet, full commentary): yes or no, and is about 5,000 IQD a paper right?
4. **Self-serve affiliate code** beside self-serve packs: acceptable, with Zaid approving a weekly payout batch?
5. **Transcription confirmation** in v1: agreed?
6. **Launch gate wording** under the solo rule: agreement with the ministry's published mark splits, checked by Zaid, instead of a teacher?
7. **Exam cancelled or changed:** the carry-over rule wording.

---

## 14. Sources not reachable this session

- PhysicsWallah's batch pages would not render prices when fetched; prices are from search snippets (REPORTED).
- The Finnish Matriculation Examination Board's own assessment page returned 404, and the Finnish ministry page returned 403; the Eurydice page was used instead (VERIFIED).
- Descomplica's essay-plan page returned 404.
- Corrige Aí, Ostazy (أستاذي), Studienet and current Me Salva! prices: nothing found (UNVERIFIED).
- No reliable 2025 figures for Embibe's finances or Unacademy's educator share.

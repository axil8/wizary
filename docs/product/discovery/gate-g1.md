# Gate G1: does the no-people pipeline get final answers right?

**Gate (PLAN-2027 §K, Phase 0):** at least 98% of final answers agree with the CAS, and Zaid's 10% sample finds no wrong solution.

**Status, 2026-12-05: the pipeline is built and passes a dry run. The two 2025 grade-12 papers are not measured yet**, because the papers are published only as photos and the cloud environment that runs this work is blocked from opening those photos (details below). Running them is one command once the photos are transcribed.

## What was measured

| Run | Questions | G1 | Solver A = CAS | Solver A = solver B | Steps machine-checked | Verdict |
|---|---|---|---|---|---|---|
| Dry run: our 22 grade-9 SAMPLE questions | 22 | **100%** (21 of 21; one is a proof) | 9 of 9 | 21 of 21 | 82 of 90 (91%), 0 failed | 22 verified, 5 sampled for Zaid |
| 2025 grade-12 scientific maths, round 1 | not run | | | | | waiting for the paper |
| 2025 grade-12 scientific maths, round 2 | not run | | | | | waiting for the paper |

Report: `content/pipeline/samples-g9/report.md`. Solver A was Claude Opus 5.5 and solver B Claude Sonnet 5.5, each in a separate Claude Code subagent ($0) that saw only the question text; B never saw A's file.

**What the dry run does and doesn't show.** It shows the pipeline works end to end: two blind solvers, a CAS that proves 91% of the steps, a report, and a rubric the app can mark with. It doesn't show the 98% holds on grade-12 maths. Grade-9 sample questions are easy, so 100% is expected. Grade 12 (integration, differential equations, conics, complex numbers, 3D geometry) is where disagreements will appear. Only the two real papers can settle G1.

**What was checked about the checker.** Unit tests (`scripts/pipeline/tests`) confirm that it catches a wrong step in a chain, a wrong solution set, a wrong antiderivative, an ODE solution that doesn't satisfy the equation, a disagreement between solvers, a wrong unit, and an unbalanced chemical equation.

**Two notes from the solvers**, worth knowing before grade 12:
- `s-017` (inscribed angle): the question doesn't say which arc C lies on. Both solvers assumed the major arc (55°); the minor arc gives 125°. Ambiguous wording is something two agreeing models can't catch, which is why the 10% sample matters.
- Marked steps that are only words (stating a formula or a theorem) get a stand-in key; the self-check falls back to the `accept` sentence there. 8 of 90 steps were prose.

## The two 2025 papers: where they are

| Paper | Exam date | Public copies found (photos only) |
|---|---|---|
| Round 1 | 25 June 2025 | [iraqedu.net](https://iraqedu.net/%D8%B1%D9%8A%D8%A7%D8%B6%D9%8A%D8%A7%D8%AA-%D8%A7%D9%84%D8%AF%D9%88%D8%B1-%D8%A7%D9%84%D8%A7%D9%88%D9%84-%D8%A7%D9%84%D8%B3%D8%A7%D8%AF%D8%B3-%D8%A7%D9%84%D8%B9%D9%84%D9%85%D9%8A-25/) (published 2025-06-25), [ahmed-aldaoody.com](https://www.ahmed-aldaoody.com/2025/06/2025_68.html), [karraraliraqii.blogspot.com](https://karraraliraqii.blogspot.com/2025/06/2025_25.html) (2025-06-25), [mlazemna.com](https://mlazemna.com/t25mt/) |
| Round 2 | September 2025 | [talebplus.com](https://www.talebplus.com/2025/09/math-6th.html) (updated 2025-09-06), [burj-almaerifa.com](https://www.burj-almaerifa.com/2025/09/2025_49.html), [karraraliraqii.blogspot.com](https://karraraliraqii.blogspot.com/2025/09/2025_6.html), [ahmed-aldaoody.com](https://www.ahmed-aldaoody.com/2025/09/2025_6.html) |

Every copy is a photo of the printed paper; none has the questions as text. The cloud environment's network policy refuses these sites and the image hosts (HTTP 403), and the web reader can't read images. The ministry doesn't publish the papers itself; these sites repost them on exam day.

**Next step:** with the two photos (Zaid saves them from the pages above), `prompts/extract.md` turns each into `content/pipeline/g12-math/2025-r1/questions.json` and `2025-r2/questions.json`, solvers A and B run as in the dry run, and `python3 scripts/pipeline/run.py content/pipeline/g12-math` fills the table above.

## What is lost without a teacher (unchanged from PLAN §D.3)

- The mark split is ours, labelled «توزيع درجات تقريبي على نمط الوزاري», never the ministry's.
- Two models can agree on a wrong reading of an ambiguous question (see `s-017`); the CAS can't catch that. Zaid's 10% sample and students' reports are the only guard.
- Proofs and geometry have fewer machine-checkable steps, so they lean more on solver agreement.

# Content pipeline (no people)

Turns a public past paper into questions with verified worked solutions, a mark split, a three-rung hint ladder, common errors and a per-step marking rubric. Plan: `docs/product/PLAN-2027.md` §D.3. Gate G1 write-up: `docs/product/discovery/gate-g1.md`.

```
public past paper (photo, dated public URL)
  └─ extract   → content/pipeline/<subject>/<paper>/questions.json        (prompts/extract.md)
  └─ solver A  → solutions/A.json   worked steps, marks, key + accept per step, hints, common errors
  └─ solver B  → solutions/B.json   independent: never sees A, runs on a different model
  └─ run.py    → CAS check of every step and final answer (SymPy; units and balanced equations for science)
               → report.json + report.md   verdicts, G1 numbers, the review list for Zaid
               → rubric.json               what the app stores: steps, keys as numbers, hints, errors
```

## One command

```
pip install -r scripts/pipeline/requirements.txt
python3 scripts/pipeline/run.py content/pipeline            # every paper, plus summary.md
python3 scripts/pipeline/run.py content/pipeline/g12-math/2025-r1
python3 -m unittest discover -s scripts/pipeline/tests      # the CAS layer's own tests
```

Exit code 1 only on a schema error. A low G1 never fails the run; it shows in the report.

## Writing a new bank

`prompts/writer.md` is the brief for the model that writes a subject's questions (samples only, every chapter, the writer's hidden key). Solvers then get only `run.py prompt` output, never the folder.

## The factory lane (Z24)

`factory.py` runs the pipeline as a standing lane, one empty subject after another, in `content/factory/queue.json`
order:

```
python3 scripts/pipeline/factory.py status            # every subject: items, proven by code, waiting for Zaid
python3 scripts/pipeline/factory.py next --n 4        # the next empty subjects, each with its writer brief
python3 scripts/pipeline/factory.py judge-prompt content/pipeline/<id>          # short answers code could not match
python3 scripts/pipeline/factory.py judge-wrap content/pipeline/<id> out.json --model <m>   # → solutions/judge.json
python3 scripts/pipeline/factory.py report content/pipeline/<id> ...            # → content/factory/runs/
```

One run: a writer session per subject (`prompts/writer.md` + the brief), then `run.py prompt` for solver A (Opus)
and solver B (Sonnet) in separate sessions that see only the prompt, `run.py wrap`, `run.py`, the judge for
short answers (Haiku), `report`, and `load.mjs` into the local database. All $0 (Claude Code sessions). Loading on the
live site (`--remote`) and approving items stay Zaid's.

## Getting solutions at $0 (default)

Solutions are drafted in Claude Code, not through the paid API:

```
python3 scripts/pipeline/run.py prompt content/pipeline/<paper> --solver A   # paste into a Claude Code session
python3 scripts/pipeline/run.py prompt content/pipeline/<paper> --solver B   # a separate session or subagent, other model
```

Save each answer as `solutions/A.json` / `solutions/B.json` (envelope in `wz_pipeline/schema.py`). Solver B must never open A's file or the report.

`run.py solve … --yes-spend` calls the Anthropic API instead. It costs money: use it only after Zaid says yes in chat, with a key that has a spending cap.

## What decides a verdict

`verified` needs all of: A's final answer equals B's; equals the CAS's own answer where the question has a `cas_task`; every machine-checkable step of A holds; A's marks add up to the question; every marked step has a `key`. Anything else is `needs-review` with the reasons. A fixed 10% (hash of the question id) also goes to Zaid as a spot check. Nothing is served until Zaid approves it in the review queue (the loader is task Z4).

**G1** = share of questions with a final answer whose solver-A answer is confirmed (by the CAS where it can compute the answer, otherwise by solver B with no failing step). Target ≥ 98%.

## Cheap marking: rubric.json

Every marked step carries a `key` (its result) and an `accept` sentence. `rubric.json` stores each key as plain numbers: the value at fixed sample points (`points_rule`), so the app's free self-check compares a student's line with arithmetic, no CAS and no AI call. Equations match up to a constant factor; inequalities are stored as intervals; sets and tuples item by item. Steps that are only words (`kind: none`) are marked from `accept`. The mark split is ours, always labelled «توزيع درجات تقريبي على نمط الوزاري».

## Subjects

The format is the same for every subject. What the computer can prove differs:

| Subject | Automatic check |
|---|---|
| Maths | every algebraic step and the final answer (SymPy) |
| Physics | the maths, plus units and dimensions (`units`, `dimensions` checks; `quantity` answers in a stated unit) |
| Chemistry | the maths, plus balanced equations with charges, molar mass, stoichiometry and limiting reagent (`balanced`, `molar_mass`, `stoich`, `approx`; `chem_equation` answers) |
| Biology, Arabic, English, Islamic education, social studies, grade-6 science | none: `choice` and `text` answers only; both solvers and the writer's hidden key (`choice.correct`, `expected`) must agree, short answers compared after normalising spelling or by a third model's `solutions/judge.json`; every item goes to Zaid (`humanities.py`, `prompts/format_text.md`) |

Science answers are rounded in the books, so number comparisons allow 0.5% in the pipeline and 2% in the student's self-check. Long sets can be split: `run.py prompt <paper> --solver A --chapters 1,2,3`, then `run.py wrap <paper> --solver A --model <model> part1.json part2.json`.


## Files

- `run.py`: the command line.
- `wz_pipeline/cas.py`: parsing and equivalence (symbolic first, numeric sampling as a labelled fallback).
- `wz_pipeline/checks.py`: step checks, the CAS's own answer (`cas_task`), final-answer comparison.
- `wz_pipeline/science.py`: units, dimensions, balancing, molar mass, stoichiometry, rounded numbers.
- `wz_pipeline/report.py`, `rubric.py`, `schema.py`, `providers.py`, `text.py` (digits and banned words).
- `wz_pipeline/prompts/`: extraction, solver A, solver B, the shared output format.

Quranic text only through `{{quran:surah:verse}}` references, expanded verbatim from `content/quran` (Tanzil, CC BY 3.0); anything else that matches a verse is a schema error (`quran.py`).

Rules carried from AGENTS.md: English digits only; never the banned framing words; a past paper needs year, round and a public https `source_url`; samples never carry a year; we store transcribed questions and our own solutions, never the PDFs or photos.

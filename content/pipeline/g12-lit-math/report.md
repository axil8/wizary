# Pipeline report: Our own grade-12 literary maths practice items, by chapter

- Paper: `practice-g12-lit-math` (sample), source: none (sample content)
- Solver A: claude-opus-5-5; solver B: claude-sonnet-5-5
- Generated 2026-12-06 by `python3 scripts/pipeline/run.py`

## Numbers

- **G1 (target ≥ 98%): 100.0%**, 30 of 30 final answers confirmed (passes).
- Solver A vs the CAS's own answer: 30 of 30 (100.0%).
- Solver A vs solver B: 27 of 30 (90.0%).
- Solver A's steps: 97 of 104 machine-checked (93.3%), 0 failed.
- Cheap-marking rubric: 104 of 104 marked steps have a CAS key (100.0%).
- Verdicts: 27 verified, 3 need review; 4 sampled at random (10%). Zaid's queue: **6**.

## For Zaid: items to review

### ف1 س4 (`g12litm-c1-seq-4`, 3 marks): verified

- Why: random 10% spot check
- A: `486` · B: `486` · CAS: `486`

### ف1 س5 (`g12litm-c1-seq-5`, 5 marks): needs-review

- Why: B's final answer does not match the CAS (2 values vs 1); A and B disagree on the final answer (1 values vs 2)
- A: `{['5', '3']}` · B: `{5, 3}` · CAS: `{['5', '3']}`

### ف5 س3 (`g12litm-c5-diffapp-3`, 4 marks): verified

- Why: random 10% spot check
- A: `Union(Interval.open(-oo, -2), Interval.open(2, oo))` · B: `Union(Interval.open(-oo, -2), Interval.open(2, oo))` · CAS: `Union(Interval.open(-oo, -2), Interval.open(2, oo))`

### ف5 س4 (`g12litm-c5-diffapp-4`, 3 marks): needs-review

- Why: B's final answer does not match the CAS (different units or dimensions: (9)*(m/s) vs 9); A and B disagree on the final answer (different units or dimensions: 9 vs (9)*(m/s))
- A: `9` · B: `9` · CAS: `9`

### ف5 س5 (`g12litm-c5-diffapp-5`, 5 marks): needs-review

- Why: B's final answer does not match the CAS (different units or dimensions: (100)*(cm^2) vs 100); A and B disagree on the final answer (different units or dimensions: 100 vs (100)*(cm^2))
- A: `100` · B: `100` · CAS: `100`

### ف6 س2 (`g12litm-c6-integral-2`, 3 marks): verified

- Why: random 10% spot check
- A: `10` · B: `10` · CAS: `10`

## All items

| Question | Marks | Verdict | A | B | CAS | A steps checked |
|---|---|---|---|---|---|---|
| ف1 س1 | 2 | verified | `39` | `39` | `39` | 1/2 |
| ف1 س2 | 4 | verified | `670` | `670` | `670` | 3/4 |
| ف1 س3 | 3 | verified | `{20}` | `{20}` | `{20}` | 3/3 |
| ف1 س4 | 3 | verified · sampled | `486` | `486` | `486` | 3/3 |
| ف1 س5 | 5 | needs-review · sampled | `{['5', '3']}` | `{5, 3}` | `{['5', '3']}` | 3/5 |
| ف2 س1 | 2 | verified | `23` | `23` | `23` | 2/2 |
| ف2 س2 | 4 | verified | `5` | `5` | `5` | 3/4 |
| ف2 س3 | 3 | verified | `{4, -4}` | `{4, -4}` | `{-4, 4}` | 3/3 |
| ف2 س4 | 4 | verified | `{['2', '1']}` | `{['2', '1']}` | `{['2', '1']}` | 4/4 |
| ف2 س5 | 6 | verified | `{['1', '2', '3']}` | `{['1', '2', '3']}` | `{['1', '2', '3']}` | 5/5 |
| ف3 س1 | 2 | verified | `9` | `9` | `9` | 2/2 |
| ف3 س2 | 3 | verified | `6` | `6` | `6` | 3/3 |
| ف3 س3 | 4 | verified | `3/4` | `3/4` | `3/4` | 4/4 |
| ف3 س4 | 3 | verified | `3/2` | `3/2` | `3/2` | 3/3 |
| ف3 س5 | 5 | verified | `{1}` | `{1}` | `{1}` | 4/5 |
| ف4 س1 | 2 | verified | `12*x**2 - 10*x + 7` | `12*x**2 - 10*x + 7` | `12*x**2 - 10*x + 7` | 2/2 |
| ف4 س2 | 3 | verified | `6*x**2 + 2*x - 6` | `6*x**2 + 2*x - 6` | `2*x**2 + 2*x*(2*x + 1) - 6` | 3/3 |
| ف4 س3 | 4 | verified | `(x**2 - 4*x - 1)/(x - 2)**2` | `(x**2 - 4*x - 1)/(x - 2)**2` | `2*x/(x - 2) - (x**2 + 1)/(x - 2)**2` | 3/3 |
| ف4 س4 | 4 | verified | `24*x*(3*x**2 - 1)**3` | `24*x*(3*x**2 - 1)**3` | `24*x*(3*x**2 - 1)**3` | 3/4 |
| ف4 س5 | 3 | verified | `4` | `4` | `4` | 3/3 |
| ف5 س1 | 3 | verified | `{['3', '-5']}` | `{['3', '-5']}` | `{['3', '-5']}` | 3/3 |
| ف5 س2 | 6 | verified | `{['-1', '10'], ['3', '-22']}` | `{['-1', '10'], ['3', '-22']}` | `{['-1', '10'], ['3', '-22']}` | 6/6 |
| ف5 س3 | 4 | verified · sampled | `Union(Interval.open(-oo, -2), Interval.open(2, oo))` | `Union(Interval.open(-oo, -2), Interval.open(2, oo))` | `Union(Interval.open(-oo, -2), Interval.open(2, oo))` | 4/4 |
| ف5 س4 | 3 | needs-review | `9` | `9` | `9` | 3/3 |
| ف5 س5 | 5 | needs-review | `100` | `100` | `100` | 5/5 |
| ف6 س1 | 3 | verified | `2*x**3 - 2*x**2 + 3*x + C` | `2*x**3 - 2*x**2 + 3*x + C` | `2*x**3 - 2*x**2 + 3*x` | 2/2 |
| ف6 س2 | 3 | verified · sampled | `10` | `10` | `10` | 3/3 |
| ف6 س3 | 4 | verified | `4` | `4` | `4` | 3/3 |
| ف6 س4 | 4 | verified | `14/3` | `14/3` | `14/3` | 3/3 |
| ف6 س5 | 5 | verified | `32/3` | `32/3` | `32/3` | 5/5 |

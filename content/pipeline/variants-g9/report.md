# Pipeline report: Similar questions: CAS-proven variants of the grade-9 samples

- Paper: `variants-g9` (sample), source: none (sample content)
- Solver A: none: code templates (variants.py), no AI; solver B: None
- Generated 2026-12-05 by `python3 scripts/pipeline/run.py`

## Numbers

- **G1 (target ≥ 98%): 100.0%**, 24 of 24 final answers confirmed (passes).
- Solver A vs the CAS's own answer: 20 of 20 (100.0%).
- Solver A vs solver B: 0 of 0 (None%).
- Solver A's steps: 76 of 76 machine-checked (100.0%), 0 failed.
- Cheap-marking rubric: 76 of 76 marked steps have a CAS key (100.0%).
- Verdicts: 24 verified, 0 need review; 4 sampled at random (10%). Zaid's queue: **4**.

## For Zaid: items to review

### linear-ineq 1 (`g9v-linear-ineq-1`, 4 marks): verified

- Why: random 10% spot check
- A: `Interval.open(-4, oo)` · B: `none` · CAS: `Interval.open(-4, oo)`

### quadratic-formula 2 (`g9v-quadratic-formula-2`, 6 marks): verified

- Why: random 10% spot check
- A: `{-2/3 + sqrt(19)/3, -sqrt(19)/3 - 2/3}` · B: `none` · CAS: `{-2/3 + sqrt(19)/3, -sqrt(19)/3 - 2/3}`

### simultaneous 1 (`g9v-simultaneous-1`, 6 marks): verified

- Why: random 10% spot check
- A: `{['3', '1']}` · B: `none` · CAS: `{['3', '1']}`

### cylinder 2 (`g9v-cylinder-2`, 5 marks): verified

- Why: random 10% spot check
- A: `32*pi` · B: `none` · CAS: `32*pi`

## All items

| Question | Marks | Verdict | A | B | CAS | A steps checked |
|---|---|---|---|---|---|---|
| roots 1 | 4 | verified | `14*sqrt(5)` | `none` | `14*sqrt(5)` | 4/4 |
| roots 2 | 4 | verified | `8*sqrt(3)` | `none` | `8*sqrt(3)` | 4/4 |
| linear-ineq 1 | 4 | verified · sampled | `Interval.open(-4, oo)` | `none` | `Interval.open(-4, oo)` | 4/4 |
| linear-ineq 2 | 4 | verified | `Interval.open(-5, oo)` | `none` | `Interval.open(-5, oo)` | 4/4 |
| factor-squares 1 | 4 | verified | `5*(x - 5)*(x + 5)` | `none` | `5*(x - 5)*(x + 5)` | 2/2 |
| factor-squares 2 | 4 | verified | `2*(x - 5)*(x + 5)` | `none` | `2*(x - 5)*(x + 5)` | 2/2 |
| factor-trinomial 1 | 4 | verified | `(x - 1)*(x - 4)` | `none` | `(x - 4)*(x - 1)` | 2/2 |
| factor-trinomial 2 | 4 | verified | `(x - 2)*(x - 5)` | `none` | `(x - 5)*(x - 2)` | 2/2 |
| quadratic-factor 1 | 5 | verified | `{1, 3}` | `none` | `{1, 3}` | 4/4 |
| quadratic-factor 2 | 5 | verified | `{2, 4}` | `none` | `{2, 4}` | 4/4 |
| quadratic-formula 1 | 6 | verified | `{-1 + sqrt(3), -sqrt(3) - 1}` | `none` | `{-1 + sqrt(3), -sqrt(3) - 1}` | 3/3 |
| quadratic-formula 2 | 6 | verified · sampled | `{-2/3 + sqrt(19)/3, -sqrt(19)/3 - 2/3}` | `none` | `{-2/3 + sqrt(19)/3, -sqrt(19)/3 - 2/3}` | 3/3 |
| simultaneous 1 | 6 | verified · sampled | `{['3', '1']}` | `none` | `{['3', '1']}` | 4/4 |
| simultaneous 2 | 6 | verified | `{['6', '3']}` | `none` | `{['6', '3']}` | 4/4 |
| distance 1 | 4 | verified | `5` | `none` | `5` | 3/3 |
| distance 2 | 4 | verified | `10` | `none` | `10` | 3/3 |
| line 1 | 5 | verified | `y = 3*x + (-4)` | `none` | `none` | 3/3 |
| line 2 | 5 | verified | `y = 2*x + (-4)` | `none` | `none` | 3/3 |
| cylinder 1 | 5 | verified | `200*pi` | `none` | `200*pi` | 3/3 |
| cylinder 2 | 5 | verified · sampled | `32*pi` | `none` | `32*pi` | 3/3 |
| trig-values 1 | 4 | verified | `15/4` | `none` | `15/4` | 4/4 |
| trig-values 2 | 4 | verified | `7/4` | `none` | `7/4` | 4/4 |
| mean-median 1 | 4 | verified | `(8, 7)` | `none` | `none` | 2/2 |
| mean-median 2 | 4 | verified | `(6, 5)` | `none` | `none` | 2/2 |

# Pipeline report: Our own grade-9 maths practice questions, by chapter

- Paper: `practice-g9-math` (sample), source: none (sample content)
- Solver A: claude-opus-5-5; solver B: claude-sonnet-5-5
- Generated 2026-12-06 by `python3 scripts/pipeline/run.py`

## Numbers

- **G1 (target ≥ 98%): 100.0%**, 28 of 28 final answers confirmed (passes).
- Solver A vs the CAS's own answer: 27 of 27 (100.0%).
- Solver A vs solver B: 28 of 28 (100.0%).
- Solver A's steps: 108 of 123 machine-checked (87.8%), 0 failed.
- Cheap-marking rubric: 121 of 121 marked steps have a CAS key (100.0%).
- Verdicts: 27 verified, 1 need review; 2 sampled at random (10%). Zaid's queue: **3**.

## For Zaid: items to review

### ف4 س1 (`g9math-c4-distance-1`, 4 marks): verified

- Why: random 10% spot check
- A: `24` · B: `24` · CAS: `24`

### ف4 س2 (`g9math-c4-distance-2`, 5 marks): needs-review

- Why: 1 of B's steps fail the CAS check
- A: `{4, -2}` · B: `{4, -2}` · CAS: `{-2, 4}`
- B step 1: (k-1)**2+16 ≠ 25

### ف7 س2 (`g9math-c7-stats-2`, 4 marks): verified

- Why: random 10% spot check
- A: `8` · B: `8` · CAS: `{8}`

## All items

| Question | Marks | Verdict | A | B | CAS | A steps checked |
|---|---|---|---|---|---|---|
| ف1 س1 | 4 | verified | `2*sqrt(3)` | `2*sqrt(3)` | `2*sqrt(3)` | 4/4 |
| ف1 س2 | 4 | verified | `4*2**(1/3)` | `4*2**(1/3)` | `4*2**(1/3)` | 4/4 |
| ف1 س3 | 4 | verified | `Interval(-oo, -9)` | `Interval(-oo, -9)` | `Interval(-oo, -9)` | 3/4 |
| ف1 س4 | 5 | verified | `Interval(-1, 4)` | `Interval(-1, 4)` | `Interval(-1, 4)` | 3/4 |
| ف2 س1 | 4 | verified | `(2*x+3)*(4*x**2-6*x+9)` | `(2*x+3)*(4*x**2-6*x+9)` | `(2*x + 3)*(4*x**2 - 6*x + 9)` | 2/3 |
| ف2 س2 | 5 | verified | `(x-2)*(x-3)*(x+3)` | `(x-2)*(x-3)*(x+3)` | `(x - 3)*(x - 2)*(x + 3)` | 5/5 |
| ف2 س3 | 4 | verified | `(x+2)/(x+3)` | `(x+2)/(x+3)` | `(x + 2)/(x + 3)` | 3/3 |
| ف2 س4 | 5 | verified | `3/(x+2)` | `3/(x+2)` | `3/(x + 2)` | 5/5 |
| ف3 س1 | 4 | verified | `{1, -7}` | `{1, -7}` | `{-7, 1}` | 4/4 |
| ف3 س2 | 6 | verified | `{1/2, 2}` | `{1/2, 2}` | `{1/2, 2}` | 5/6 |
| ف3 س3 | 5 | verified | `{['2', '3']}` | `{['2', '3']}` | `{['2', '3']}` | 5/5 |
| ف3 س4 | 6 | verified | `{['3', '4'], ['-4', '-3']}` | `{['3', '4'], ['-4', '-3']}` | `{['-4', '-3'], ['3', '4']}` | 6/6 |
| ف4 س1 | 4 | verified · sampled | `24` | `24` | `24` | 4/4 |
| ف4 س2 | 5 | needs-review | `{4, -2}` | `{4, -2}` | `{-2, 4}` | 4/5 |
| ف4 س3 | 5 | verified | `1` | `1` | `{1}` | 4/5 |
| ف4 س4 | 5 | verified | `y = -2*x + 3` | `y = -2*x + 3` | `none` | 5/5 |
| ف5 س1 | 4 | verified | `12` | `12` | `12` | 3/4 |
| ف5 س2 | 4 | verified | `6` | `6` | `6` | 4/4 |
| ف5 س3 | 5 | verified | `60*pi` | `60*pi` | `60*pi` | 3/5 |
| ف5 س4 | 4 | verified | `36*pi` | `36*pi` | `36*pi` | 3/4 |
| ف6 س1 | 4 | verified | `-1` | `-1` | `-1` | 4/4 |
| ف6 س2 | 5 | verified | `31/20` | `31/20` | `31/20` | 4/5 |
| ف6 س3 | 4 | verified | `5*sqrt(3)` | `5*sqrt(3)` | `5*sqrt(3)` | 3/4 |
| ف6 س4 | 5 | verified | `30` | `30` | `30` | 4/5 |
| ف7 س1 | 5 | verified | `53/10` | `53/10` | `53/10` | 4/5 |
| ف7 س2 | 4 | verified · sampled | `8` | `8` | `{8}` | 4/4 |
| ف7 س3 | 3 | verified | `3/4` | `3/4` | `3/4` | 3/3 |
| ف7 س4 | 4 | verified | `1/6` | `1/6` | `1/6` | 3/4 |

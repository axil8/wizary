# Pipeline report: Dry run: the 22 grade-9 sample questions

- Paper: `samples-g9` (sample), source: none (sample content)
- Solver A: claude-opus-5-5 (Claude Code subagent); solver B: claude-sonnet-5-5 (Claude Code subagent)
- Generated 2026-12-05 by `python3 scripts/pipeline/run.py`

## Numbers

- **G1 (target ≥ 98%): 100.0%**, 21 of 21 final answers confirmed (passes).
- Solver A vs the CAS's own answer: 9 of 9 (100.0%).
- Solver A vs solver B: 21 of 21 (100.0%).
- Solver A's steps: 82 of 90 machine-checked (91.1%), 0 failed.
- Cheap-marking rubric: 90 of 90 marked steps have a CAS key (100.0%).
- Verdicts: 22 verified, 0 need review; 5 sampled at random (10%). Zaid's queue: **5**.

## For Zaid: items to review

### s-008 (`g9s-008`, 6 marks): verified

- Why: random 10% spot check
- A: `1` · B: `1` · CAS: `none`

### s-009 (`g9s-009`, 5 marks): verified

- Why: random 10% spot check
- A: `{2, 3}` · B: `{2, 3}` · CAS: `{2, 3}`

### s-011 (`g9s-011`, 5 marks): verified

- Why: random 10% spot check
- A: `6` · B: `6` · CAS: `none`

### s-015 (`g9s-015`, 5 marks): verified

- Why: random 10% spot check
- A: `y = 2*x - 1` · B: `y = 2*x - 1` · CAS: `none`

### s-019 (`g9s-019`, 6 marks): verified

- Why: random 10% spot check
- A: `{10, 4/5, 3/5}` · B: `{10, 4/5, 3/5}` · CAS: `none`

## All items

| Question | Marks | Verdict | A | B | CAS | A steps checked |
|---|---|---|---|---|---|---|
| s-001 | 4 | verified | `8*sqrt(2)` | `8*sqrt(2)` | `8*sqrt(2)` | 4/4 |
| s-002 | 4 | verified | `2*sqrt(5)+2*sqrt(2)` | `2*sqrt(5)+2*sqrt(2)` | `-6/(-sqrt(5) + sqrt(2))` | 4/4 |
| s-003 | 4 | verified | `Interval.open(-4, oo)` | `Interval.open(-4, oo)` | `Interval.open(-4, oo)` | 4/4 |
| s-004 | 5 | verified | `Interval.Ropen(-2, 3)` | `Interval.Ropen(-2, 3)` | `Interval.Ropen(-2, 3)` | 4/4 |
| s-005 | 4 | verified | `2*(x-3)*(x+3)` | `2*(x-3)*(x+3)` | `none` | 2/2 |
| s-006 | 5 | verified | `(x-3)*(x**2+3*x+9)` | `(x-3)*(x**2+3*x+9)` | `none` | 3/3 |
| s-007 | 4 | verified | `(x-3)*(x-4)` | `(x-3)*(x-4)` | `none` | 2/2 |
| s-008 | 6 | verified · sampled | `1` | `1` | `none` | 5/5 |
| s-009 | 5 | verified · sampled | `{2, 3}` | `{2, 3}` | `{2, 3}` | 4/4 |
| s-010 | 6 | verified | `{(2+sqrt(10))/2, (2-sqrt(10))/2}` | `{(2+sqrt(10))/2, (2-sqrt(10))/2}` | `{1 - sqrt(10)/2, 1 + sqrt(10)/2}` | 4/5 |
| s-011 | 5 | verified · sampled | `6` | `6` | `none` | 5/5 |
| s-012 | 6 | verified | `(4, 3)` | `(4, 3)` | `none` | 6/6 |
| s-013 | 4 | verified | `5` | `5` | `5` | 3/4 |
| s-014 | 5 | verified | `(5, -6)` | `(5, -6)` | `none` | 4/5 |
| s-015 | 5 | verified · sampled | `y = 2*x - 1` | `y = 2*x - 1` | `none` | 4/4 |
| s-016 | 5 | verified | `proof` | `proof` | `none` | 3/4 |
| s-017 | 5 | verified | `55` | `55` | `none` | 2/4 |
| s-018 | 5 | verified | `90*pi` | `90*pi` | `90*pi` | 2/3 |
| s-019 | 6 | verified · sampled | `{10, 4/5, 3/5}` | `{10, 4/5, 3/5}` | `none` | 6/6 |
| s-020 | 4 | verified | `3/2` | `3/2` | `3/2` | 4/4 |
| s-021 | 4 | verified | `{6, 6}` | `{6, 6}` | `none` | 3/4 |
| s-022 | 4 | verified | `{2/5, 3/5}` | `{2/5, 3/5}` | `none` | 4/4 |

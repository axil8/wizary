# Pipeline report: Our own grade-12 scientific maths practice questions, by chapter

- Paper: `practice-g12-math` (sample), source: none (sample content)
- Solver A: none: code templates (variants.py), no AI; solver B: None
- Generated 2026-12-05 by `python3 scripts/pipeline/run.py`

## Numbers

- **G1 (target ≥ 98%): 100.0%**, 20 of 20 final answers confirmed (passes).
- Solver A vs the CAS's own answer: 14 of 14 (100.0%).
- Solver A vs solver B: 0 of 0 (None%).
- Solver A's steps: 68 of 68 machine-checked (100.0%), 0 failed.
- Cheap-marking rubric: 68 of 68 marked steps have a CAS key (100.0%).
- Verdicts: 20 verified, 0 need review; 1 sampled at random (10%). Zaid's queue: **1**.

## For Zaid: items to review

### ode-separable 1 (`g12p-ode-separable-1`, 5 marks): verified

- Why: random 10% spot check
- A: `Y(x) = C1*exp(4*x**2)` · B: `none` · CAS: `Y(x) = C1*exp(4*x**2)`

## All items

| Question | Marks | Verdict | A | B | CAS | A steps checked |
|---|---|---|---|---|---|---|
| complex-divide 1 | 5 | verified | `-1 + (-2)*i` | `none` | `-1 - 2*I` | 4/4 |
| complex-divide 2 | 5 | verified | `-1 + (2)*i` | `none` | `-1 + 2*I` | 4/4 |
| complex-quadratic 1 | 5 | verified | `{-1 + 4*i, -1 - 4*i}` | `none` | `{-1 - 4*I, -1 + 4*I}` | 4/4 |
| complex-quadratic 2 | 5 | verified | `{-1 + 3*i, -1 - 3*i}` | `none` | `{-1 - 3*I, -1 + 3*I}` | 4/4 |
| parabola 1 | 4 | verified | `y**2 = -8*x` | `none` | `none` | 3/3 |
| parabola 2 | 4 | verified | `y**2 = 8*x` | `none` | `none` | 3/3 |
| ellipse 1 | 5 | verified | `x**2/25 + y**2/9 = 1` | `none` | `none` | 3/3 |
| ellipse 2 | 5 | verified | `x**2/25 + y**2/16 = 1` | `none` | `none` | 3/3 |
| extrema 1 | 6 | verified | `{['-2', '14'], ['2', '-18']}` | `none` | `{['-2', '14'], ['2', '-18']}` | 4/4 |
| extrema 2 | 6 | verified | `{['-2', '16'], ['2', '-16']}` | `none` | `{['-2', '16'], ['2', '-16']}` | 4/4 |
| tangent 1 | 5 | verified | `y = 2*x + (-4)` | `none` | `none` | 3/3 |
| tangent 2 | 5 | verified | `y = 4*x + (-8)` | `none` | `none` | 3/3 |
| definite-integral 1 | 4 | verified | `12` | `none` | `12` | 3/3 |
| definite-integral 2 | 4 | verified | `5` | `none` | `5` | 3/3 |
| area 1 | 5 | verified | `4/3` | `none` | `4/3` | 4/4 |
| area 2 | 5 | verified | `9/2` | `none` | `9/2` | 4/4 |
| ode-separable 1 | 5 | verified · sampled | `Y(x) = C1*exp(4*x**2)` | `none` | `Y(x) = C1*exp(4*x**2)` | 3/3 |
| ode-separable 2 | 5 | verified | `Y(x) = C1*exp(2*x**2)` | `none` | `Y(x) = C1*exp(2*x**2)` | 3/3 |
| ode-direct 1 | 4 | verified | `Y(x) = 2*x**2 + (4)*x + C1` | `none` | `Y(x) = C1 + 2*x**2 + 4*x` | 3/3 |
| ode-direct 2 | 4 | verified | `Y(x) = 3*x**2 + (4)*x + C1` | `none` | `Y(x) = C1 + 3*x**2 + 4*x` | 3/3 |

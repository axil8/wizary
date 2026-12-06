# Pipeline report: Our own grade-9 physics practice questions, by chapter

- Paper: `practice-g9-physics` (sample), source: none (sample content)
- Solver A: claude-opus-5-5; solver B: claude-sonnet-5-5
- Generated 2026-12-06 by `python3 scripts/pipeline/run.py`

## Numbers

- **G1 (target ≥ 98%): 100.0%**, 34 of 34 final answers confirmed (passes).
- Solver A vs the CAS's own answer: 34 of 34 (100.0%).
- Solver A vs solver B: 34 of 34 (100.0%).
- Solver A's steps: 77 of 88 machine-checked (87.5%), 0 failed.
- Cheap-marking rubric: 88 of 88 marked steps have a CAS key (100.0%).
- Verdicts: 34 verified, 0 need review; 4 sampled at random (10%). Zaid's queue: **4**.

## For Zaid: items to review

### ف1 س3 (`g9phy-c1-static-3`, 3 marks): verified

- Why: random 10% spot check
- A: `0.8` · B: `0.8` · CAS: `0.800000000000*uC`

### ف2 س1 (`g9phy-c2-capacitors-1`, 3 marks): verified

- Why: random 10% spot check
- A: `5` · B: `5` · CAS: `5.00000000000*uF`

### ف3 س1 (`g9phy-c3-current-1`, 3 marks): verified

- Why: random 10% spot check
- A: `2` · B: `2` · CAS: `2.00000000000*A`

### ف3 س3 (`g9phy-c3-current-3`, 4 marks): verified

- Why: random 10% spot check
- A: `2` · B: `2` · CAS: `2.00000000000*A`

## All items

| Question | Marks | Verdict | A | B | CAS | A steps checked |
|---|---|---|---|---|---|---|
| ف1 س1 | 4 | verified | `0.6` | `0.6` | `0.600000000000*N` | 3/3 |
| ف1 س2 | 3 | verified | `5000` | `5000` | `5000.00000000*N/C` | 2/2 |
| ف1 س3 | 3 | verified · sampled | `0.8` | `0.8` | `0.800000000000*uC` | 3/3 |
| ف1 س4 | 4 | verified | `4` | `4` | `4.00000000000*N` | 2/3 |
| ف2 س1 | 3 | verified · sampled | `5` | `5` | `5.00000000000*uF` | 2/2 |
| ف2 س2 | 4 | verified | `2` | `2` | `2.00000000000*uF` | 3/4 |
| ف2 س3 | 4 | verified | `100` | `100` | `100.000000000*uC` | 3/3 |
| ف2 س4 | 5 | verified | `0.002` | `0.002` | `0.00200000000000*J` | 3/3 |
| ف3 س1 | 3 | verified · sampled | `2` | `2` | `2.00000000000*A` | 2/2 |
| ف3 س2 | 3 | verified | `3` | `3` | `3.00000000000*A` | 2/2 |
| ف3 س3 | 4 | verified · sampled | `2` | `2` | `2.00000000000*A` | 3/3 |
| ف3 س4 | 4 | verified | `2` | `2` | `2.00000000000*ohm` | 3/4 |
| ف3 س5 | 3 | verified | `110` | `110` | `110.000000000*W` | 2/2 |
| ف4 س1 | 3 | verified | `0.4` | `0.4` | `0.400000000000*N` | 2/2 |
| ف4 س2 | 4 | verified | `0.25` | `0.25` | `0.250000000000*N` | 3/3 |
| ف4 س3 | 4 | verified | `5` | `5` | `5.00000000000*A` | 2/2 |
| ف4 س4 | 4 | verified | `0.24` | `0.24` | `0.240000000000*N` | 3/3 |
| ف5 س1 | 3 | verified | `11` | `11` | `11.0000000000*V` | 1/2 |
| ف5 س2 | 3 | verified | `800` | `800` | `800.000000000` | 1/2 |
| ف5 س3 | 4 | verified | `0.5` | `0.5` | `0.500000000000*A` | 2/2 |
| ف5 س4 | 4 | verified | `20` | `20` | `20.0000000000*V` | 3/3 |
| ف6 س1 | 3 | verified | `340` | `340` | `340.000000000*m/s` | 2/2 |
| ف6 س2 | 4 | verified | `340` | `340` | `340.000000000*m` | 2/3 |
| ف6 س3 | 2 | verified | `0.02` | `0.02` | `0.0200000000000*s` | 2/2 |
| ف6 س4 | 3 | verified | `0.5` | `0.5` | `0.500000000000*m` | 2/2 |
| ف7 س1 | 3 | verified | `60` | `60` | `60.0000000000` | 2/2 |
| ف7 س2 | 2 | verified | `20` | `20` | `20.0000000000*cm` | 2/2 |
| ف7 س3 | 4 | verified | `15` | `15` | `15.0000000000*cm` | 3/4 |
| ف7 س4 | 3 | verified | `3` | `3` | `3.00000000000` | 1/2 |
| ف8 س1 | 3 | verified | `1.5` | `1.5` | `1.50000000000` | 2/2 |
| ف8 س2 | 4 | verified | `1.73` | `1.73` | `1.73205080757` | 2/3 |
| ف8 س3 | 3 | verified | `2*10**8` | `200000000` | `200000000.000*m/s` | 2/2 |
| ف8 س4 | 4 | verified | `60` | `60` | `60.0000000000*cm` | 3/4 |
| ف8 س5 | 4 | verified | `8` | `8` | `8.00000000000*cm` | 2/3 |

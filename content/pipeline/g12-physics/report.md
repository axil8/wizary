# Pipeline report: Our own grade-12 physics practice questions, by chapter

- Paper: `practice-g12-physics` (sample), source: none (sample content)
- Solver A: claude-opus-5-5; solver B: claude-sonnet-5-5
- Generated 2026-12-06 by `python3 scripts/pipeline/run.py`

## Numbers

- **G1 (target ≥ 98%): 100.0%**, 41 of 41 final answers confirmed (passes).
- Solver A vs the CAS's own answer: 40 of 40 (100.0%).
- Solver A vs solver B: 41 of 41 (100.0%).
- Solver A's steps: 125 of 142 machine-checked (88.0%), 0 failed.
- Cheap-marking rubric: 140 of 140 marked steps have a CAS key (100.0%).
- Verdicts: 41 verified, 0 need review; 4 sampled at random (10%). Zaid's queue: **4**.

## For Zaid: items to review

### ف1 س5 (`g12phy-c1-capacitors-5`, 5 marks): verified

- Why: random 10% spot check
- A: `3*V` · B: `3` · CAS: `3.00000000000*V`

### ف2 س3 (`g12phy-c2-induction-3`, 4 marks): verified

- Why: random 10% spot check
- A: `80*V` · B: `80` · CAS: `80.0000000000*V`

### ف6 س3 (`g12phy-c6-modern-3`, 4 marks): verified

- Why: random 10% spot check
- A: `4.83*10**14*Hz` · B: `4.83e14` · CAS: `4.82654600302E+14*Hz`

### ف8 س2 (`g12phy-c8-nuclear-2`, 5 marks): verified

- Why: random 10% spot check
- A: `3*h` · B: `3` · CAS: `3.00000000000*h`

## All items

| Question | Marks | Verdict | A | B | CAS | A steps checked |
|---|---|---|---|---|---|---|
| ف1 س1 | 4 | verified | `48*uC` | `48` | `48.0000000000*uC` | 3/3 |
| ف1 س2 | 4 | verified | `1*uF` | `1` | `1.00000000000*uF` | 3/3 |
| ف1 س3 | 5 | verified | `4.5*10**(-4)*J` | `0.00045` | `0.000450000000000*J` | 5/5 |
| ف1 س4 | 4 | verified | `177*pF` | `177` | `177.000000000*pF` | 4/4 |
| ف1 س5 | 5 | verified · sampled | `3*V` | `3` | `3.00000000000*V` | 5/6 |
| ف2 س1 | 4 | verified | `0.4*V` | `0.4` | `0.400000000000*V` | 3/3 |
| ف2 س2 | 4 | verified | `40*V` | `40` | `40.0000000000*V` | 4/4 |
| ف2 س3 | 4 | verified · sampled | `80*V` | `80` | `80.0000000000*V` | 4/4 |
| ف2 س4 | 4 | verified | `0.4*J` | `0.4` | `0.400000000000*J` | 3/3 |
| ف2 س5 | 5 | verified | `200*V` | `200` | `200.000000000*V` | 3/3 |
| ف3 س1 | 3 | verified | `311*V` | `311` | `311.126983722*V` | 2/2 |
| ف3 س2 | 4 | verified | `62.8*ohm` | `62.8` | `62.8000000000*ohm` | 3/3 |
| ف3 س3 | 4 | verified | `31.8*ohm` | `31.8` | `31.8471337580*ohm` | 4/4 |
| ف3 س4 | 6 | verified | `2*A` | `2` | `2.00000000000*A` | 6/6 |
| ف3 س5 | 5 | verified | `159*Hz` | `159` | `159.235668790*Hz` | 5/5 |
| ف4 س1 | 3 | verified | `3*m` | `3` | `3.00000000000*m` | 3/3 |
| ف4 س2 | 5 | verified | `39.8*kHz` | `39.8` | `39.8089171974*kHz` | 5/5 |
| ف4 س3 | 3 | verified | `5*10**14*Hz` | `500000000000000` | `5.00000000000E+14*Hz` | 3/3 |
| ف4 س4 | 4 | verified | `30*km` | `30` | `30.0000000000*km` | 4/5 |
| ف4 س5 | 4 | verified | `2*m` | `2` | `2.00000000000*m` | 4/4 |
| ف5 س1 | 4 | verified | `3*mm` | `3` | `3.00000000000*mm` | 3/3 |
| ف5 س2 | 4 | verified | `500*nm` | `500` | `500.000000000*nm` | 3/3 |
| ف5 س3 | 5 | verified | `14.5` | `14.5` | `14.4775121859` | 4/4 |
| ف5 س4 | 5 | verified | `100*nm` | `100` | `100.000000000*nm` | 3/4 |
| ف5 س5 | 4 | verified | `60` | `60` | `60.0000000000` | 2/3 |
| ف6 س1 | 4 | verified | `3.11*eV` | `3.11` | `3.10781250000*eV` | 3/3 |
| ف6 س2 | 6 | verified | `1.64*eV` | `1.64` | `1.64375000000*eV` | 4/5 |
| ف6 س3 | 4 | verified · sampled | `4.83*10**14*Hz` | `4.83e14` | `4.82654600302E+14*Hz` | 3/3 |
| ف6 س4 | 5 | verified | `0.364*nm` | `0.364` | `0.363885839737*nm` | 4/4 |
| ف6 س5 | 4 | verified | `500*nm` | `500` | `500.000000000*nm` | 2/3 |
| ف7 س1 | 3 | verified | `2*mA` | `2` | `2.00000000000*mA` | 1/2 |
| ف7 س2 | 3 | verified | `0.98` | `0.98` | `0.980000000000` | 1/2 |
| ف7 س3 | 4 | verified | `99` | `99` | `99.0000000000` | 2/3 |
| ف7 س4 | 3 | verified | `200` | `200` | `200.000000000` | 1/2 |
| ف7 س5 | 3 | verified | `2000` | `2000` | `2000.00000000` | 1/2 |
| ف8 س1 | 4 | verified | `5*g` | `5` | `5.00000000000*g` | 2/3 |
| ف8 س2 | 5 | verified · sampled | `3*h` | `3` | `3.00000000000*h` | 3/4 |
| ف8 س3 | 4 | verified | `28.3*MeV` | `28.3` | `28.3024000000*MeV` | 2/3 |
| ف8 س4 | 3 | verified | `7.975*MeV` | `7.98` | `7.97500000000*MeV` | 1/2 |
| ف8 س5 | 3 | verified | `1.8*10**11*J` | `1.8e11` | `180000000000*J` | 2/3 |
| ف8 س6 | 3 | verified | `(234, 90)` | `(234, 90)` | `none` | 2/3 |

# Pipeline report: Our own grade-12 chemistry practice questions, by chapter

- Paper: `practice-g12-chemistry` (sample), source: none (sample content)
- Solver A: claude-opus-5-5; solver B: claude-sonnet-5-5
- Generated 2026-12-06 by `python3 scripts/pipeline/run.py`

## Numbers

- **G1 (target ≥ 98%): 100.0%**, 42 of 42 final answers confirmed (passes).
- Solver A vs the CAS's own answer: 40 of 40 (100.0%).
- Solver A vs solver B: 42 of 42 (100.0%).
- Solver A's steps: 122 of 160 machine-checked (76.2%), 0 failed.
- Cheap-marking rubric: 155 of 160 marked steps have a CAS key (96.9%).
- Verdicts: 37 verified, 5 need review; 7 sampled at random (10%). Zaid's queue: **12**.

## For Zaid: items to review

### ف1 س1 (`g12chem-c1-thermo-1`, 4 marks): verified

- Why: random 10% spot check
- A: `5225*J` · B: `5225` · CAS: `5225.00000000*J`

### ف1 س2 (`g12chem-c1-thermo-2`, 5 marks): needs-review

- Why: A's marked steps [3] have no key, so the self-check can't mark them
- A: `-110.5*kJ` · B: `-110.5` · CAS: `-110.500000000*kJ`

### ف1 س3 (`g12chem-c1-thermo-3`, 5 marks): verified

- Why: random 10% spot check
- A: `-890.3*kJ` · B: `-890.3` · CAS: `-890.300000000*kJ`

### ف4 س2 (`g12chem-c4-electro-2`, 4 marks): verified

- Why: random 10% spot check
- A: `2Al + 3Cu^2+ -> 2Al^3+ + 3Cu` · B: `2Al + 3Cu^2+ -> 2Al^3+ + 3Cu` · CAS: `2Al + 3Cu^2+ -> 2Al^3+ + 3Cu`

### ف4 س5 (`g12chem-c4-electro-5`, 4 marks): verified

- Why: random 10% spot check
- A: `-212.3*kJ` · B: `-212.3` · CAS: `-212.300000000*kJ`

### ف5 س2 (`g12chem-c5-coordination-2`, 2 marks): needs-review

- Why: A's marked steps [1] have no key, so the self-check can't mark them
- A: `6` · B: `6` · CAS: `none`

### ف5 س3 (`g12chem-c5-coordination-3`, 3 marks): needs-review

- Why: A's marked steps [1] have no key, so the self-check can't mark them
- A: `3` · B: `3` · CAS: `3.00000000000`

### ف5 س4 (`g12chem-c5-coordination-4`, 3 marks): needs-review

- Why: A's marked steps [1] have no key, so the self-check can't mark them
- A: `4` · B: `4` · CAS: `4.00000000000`

### ف5 س5 (`g12chem-c5-coordination-5`, 3 marks): needs-review

- Why: A's marked steps [1] have no key, so the self-check can't mark them
- A: `227.5` · B: `227.5` · CAS: `227.5*g/mol`

### ف6 س2 (`g12chem-c6-organic-2`, 3 marks): verified

- Why: random 10% spot check
- A: `C2H5OH + 3O2 -> 2CO2 + 3H2O` · B: `C2H5OH + 3O2 -> 2CO2 + 3H2O` · CAS: `C2H5OH + 3O2 -> 2CO2 + 3H2O`

### ف6 س3 (`g12chem-c6-organic-3`, 5 marks): verified

- Why: random 10% spot check
- A: `17.6*g` · B: `17.6` · CAS: `17.6000000000*g`

### ف7 س1 (`g12chem-c7-analytical-1`, 4 marks): verified

- Why: random 10% spot check
- A: `0.08*M` · B: `0.08` · CAS: `0.0800000000000*M`

## All items

| Question | Marks | Verdict | A | B | CAS | A steps checked |
|---|---|---|---|---|---|---|
| ف1 س1 | 4 | verified · sampled | `5225*J` | `5225` | `5225.00000000*J` | 2/3 |
| ف1 س2 | 5 | needs-review | `-110.5*kJ` | `-110.5` | `-110.500000000*kJ` | 3/4 |
| ف1 س3 | 5 | verified · sampled | `-890.3*kJ` | `-890.3` | `-890.300000000*kJ` | 3/4 |
| ف1 س4 | 4 | verified | `-32.7*kJ` | `-32.7` | `-32.6980000000*kJ` | 2/3 |
| ف1 س5 | 4 | verified | `1106*K` | `1105.6` | `1105.59006211*K` | 2/3 |
| ف1 س6 | 4 | verified | `-198.3*J/K` | `-198.3` | `-198.300000000*J/K` | 3/4 |
| ف2 س1 | 4 | verified | `49` | `49` | `49.0000000000` | 1/2 |
| ف2 س2 | 6 | verified | `0.667*M` | `0.667` | `0.666666666667*M` | 3/5 |
| ف2 س3 | 5 | verified | `2.97*10**(-4)` | `0.000297` | `0.000297441998810` | 3/4 |
| ف2 س4 | 4 | verified | `40` | `40` | `40.0000000000` | 1/2 |
| ف2 س5 | 5 | verified | `0.267` | `0.267` | `0.266666666667` | 3/4 |
| ف3 س1 | 3 | verified | `2` | `2` | `2.00000000000` | 1/2 |
| ف3 س2 | 4 | verified | `12.7` | `12.70` | `12.6989700043` | 2/3 |
| ف3 س3 | 5 | verified | `2.87` | `2.87` | `2.87236374745` | 3/4 |
| ف3 س4 | 5 | verified | `5.05` | `5.05` | `5.04575749056` | 3/4 |
| ف3 س5 | 4 | verified | `1.69*10**(-10)` | `1.69e-10` | `1.69000000000e-10` | 2/3 |
| ف3 س6 | 5 | verified | `2*10**(-4)*M` | `2e-4` | `0.000200000000000*M` | 4/4 |
| ف3 س7 | 6 | verified | `5.13` | `5.13` | `5.12763625255` | 4/5 |
| ف4 س1 | 3 | verified | `1.10*V` | `1.1` | `1.10000000000*V` | 1/2 |
| ف4 س2 | 4 | verified · sampled | `2Al + 3Cu^2+ -> 2Al^3+ + 3Cu` | `2Al + 3Cu^2+ -> 2Al^3+ + 3Cu` | `2Al + 3Cu^2+ -> 2Al^3+ + 3Cu` | 4/4 |
| ف4 س3 | 5 | verified | `0.635*g` | `0.635` | `0.635000000000*g` | 3/5 |
| ف4 س4 | 5 | verified | `3860*s` | `3860` | `3860.00000000*s` | 4/5 |
| ف4 س5 | 4 | verified · sampled | `-212.3*kJ` | `-212.3` | `-212.300000000*kJ` | 2/3 |
| ف4 س6 | 5 | verified | `0.56*L` | `0.56` | `0.560000000000*L` | 4/5 |
| ف5 س1 | 3 | verified | `3` | `3` | `3.00000000000` | 2/3 |
| ف5 س2 | 2 | needs-review | `6` | `6` | `none` | 1/2 |
| ف5 س3 | 3 | needs-review | `3` | `3` | `3.00000000000` | 2/3 |
| ف5 س4 | 3 | needs-review | `4` | `4` | `4.00000000000` | 2/3 |
| ف5 س5 | 3 | needs-review | `227.5` | `227.5` | `227.5*g/mol` | 2/3 |
| ف6 س1 | 3 | verified | `C3H8 + 5O2 -> 3CO2 + 4H2O` | `C3H8 + 5O2 -> 3CO2 + 4H2O` | `C3H8 + 5O2 -> 3CO2 + 4H2O` | 3/3 |
| ف6 س2 | 3 | verified · sampled | `C2H5OH + 3O2 -> 2CO2 + 3H2O` | `C2H5OH + 3O2 -> 2CO2 + 3H2O` | `C2H5OH + 3O2 -> 2CO2 + 3H2O` | 3/3 |
| ف6 س3 | 5 | verified · sampled | `17.6*g` | `17.6` | `17.6000000000*g` | 5/5 |
| ف6 س4 | 6 | verified | `C6H12O6` | `C6H12O6` | `none` | 6/6 |
| ف7 س1 | 4 | verified · sampled | `0.08*M` | `0.08` | `0.0800000000000*M` | 3/4 |
| ف7 س2 | 5 | verified | `0.25*M` | `0.25` | `0.250000000000*M` | 3/5 |
| ف7 س3 | 5 | verified | `0.071*g` | `0.071` | `0.0710000000000*g` | 4/5 |
| ف7 س4 | 6 | verified | `50` | `50` | `50.0000000000` | 5/6 |
| ف7 س5 | 4 | verified | `0.4*M` | `0.4` | `0.400000000000*M` | 4/4 |
| ف7 س6 | 3 | verified | `0.2*M` | `0.2` | `0.200000000000*M` | 2/3 |
| ف7 س7 | 6 | verified | `8.9*g` | `8.9` | `8.90000000000*g` | 5/6 |
| ف7 س8 | 3 | verified | `Fe2O3 + 3CO -> 2Fe + 3CO2` | `Fe2O3 + 3CO -> 2Fe + 3CO2` | `Fe2O3 + 3CO -> 2Fe + 3CO2` | 2/3 |
| ف7 س9 | 6 | verified | `MnO4^- + 5Fe^2+ + 8H^+ -> Mn^2+ + 5Fe^3+ + 4H2O` | `MnO4^- + 5Fe^2+ + 8H^+ -> Mn^2+ + 5Fe^3+ + 4H2O` | `MnO4^- + 5Fe^2+ + 8H^+ -> Mn^2+ + 5Fe^3+ + 4H2O` | 5/6 |

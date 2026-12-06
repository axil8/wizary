# Pipeline report: Our own grade-9 chemistry practice questions, by chapter

- Paper: `practice-g9-chemistry` (sample), source: none (sample content)
- Solver A: claude-opus-5-5; solver B: claude-sonnet-5-5
- Generated 2026-12-06 by `python3 scripts/pipeline/run.py`

## Numbers

- **G1 (target ≥ 98%): 100.0%**, 30 of 30 final answers confirmed (passes).
- Solver A vs the CAS's own answer: 30 of 30 (100.0%).
- Solver A vs solver B: 30 of 30 (100.0%).
- Solver A's steps: 73 of 108 machine-checked (67.6%), 1 failed.
- Cheap-marking rubric: 88 of 88 marked steps have a CAS key (100.0%).
- Verdicts: 29 verified, 1 need review; 6 sampled at random (10%). Zaid's queue: **7**.

## For Zaid: items to review

### ف1 س3 (`g9chem-c1-mole-3`, 3 marks): needs-review

- Why: 1 of A's steps fail the CAS check
- A: `20` · B: `20` · CAS: `20.0000000000*g`
- A step 3: 0.5*M ≠ 20

### ف2 س4 (`g9chem-c2-solutions-4`, 4 marks): verified

- Why: random 10% spot check
- A: `400` · B: `400` · CAS: `400.000000000*mL`

### ف3 س3 (`g9chem-c3-acids-3`, 5 marks): verified

- Why: random 10% spot check
- A: `0.005` · B: `0.005` · CAS: `0.00500000000000*mol`

### ف3 س4 (`g9chem-c3-acids-4`, 4 marks): verified

- Why: random 10% spot check
- A: `10` · B: `10` · CAS: `10.0000000000*mL`

### ف3 س5 (`g9chem-c3-acids-5`, 3 marks): verified

- Why: random 10% spot check
- A: `CaCO3 + 2HCl -> CaCl2 + H2O + CO2` · B: `CaCO3 + 2HCl -> CaCl2 + H2O + CO2` · CAS: `CaCO3 + 2HCl -> CaCl2 + H2O + CO2`

### ف4 س2 (`g9chem-c4-alkali-2`, 5 marks): verified

- Why: random 10% spot check
- A: `2.24` · B: `2.24` · CAS: `2.24000000000*L`

### ف4 س4 (`g9chem-c4-alkali-4`, 5 marks): verified

- Why: random 10% spot check
- A: `4.4` · B: `4.4` · CAS: `4.40000000000*g`

## All items

| Question | Marks | Verdict | A | B | CAS | A steps checked |
|---|---|---|---|---|---|---|
| ف1 س1 | 3 | verified | `98` | `98` | `98.0*g/mol` | 3/4 |
| ف1 س2 | 2 | verified | `2` | `2` | `2.00000000000*mol` | 2/3 |
| ف1 س3 | 3 | needs-review | `20` | `20` | `20.0000000000*g` | 3/4 |
| ف1 س4 | 3 | verified | `4Fe + 3O2 -> 2Fe2O3` | `4Fe + 3O2 -> 2Fe2O3` | `4Fe + 3O2 -> 2Fe2O3` | 1/3 |
| ف1 س5 | 5 | verified | `36` | `36` | `36.0000000000*g` | 4/5 |
| ف2 س1 | 4 | verified | `0.4` | `0.4` | `0.400000000000*M` | 4/5 |
| ف2 س2 | 3 | verified | `10` | `10` | `10.0000000000` | 3/4 |
| ف2 س3 | 4 | verified | `5.85` | `5.85` | `5.85000000000*g` | 4/5 |
| ف2 س4 | 4 | verified · sampled | `400` | `400` | `400.000000000*mL` | 2/3 |
| ف2 س5 | 2 | verified | `40` | `40` | `40.0000000000*g/L` | 1/2 |
| ف3 س1 | 3 | verified | `2NaOH + H2SO4 -> Na2SO4 + 2H2O` | `2NaOH + H2SO4 -> Na2SO4 + 2H2O` | `2NaOH + H2SO4 -> Na2SO4 + 2H2O` | 1/3 |
| ف3 س2 | 5 | verified | `11.7` | `11.7` | `11.7000000000*g` | 4/5 |
| ف3 س3 | 5 | verified · sampled | `0.005` | `0.005` | `0.00500000000000*mol` | 3/4 |
| ف3 س4 | 4 | verified · sampled | `10` | `10` | `10.0000000000*mL` | 2/3 |
| ف3 س5 | 3 | verified · sampled | `CaCO3 + 2HCl -> CaCl2 + H2O + CO2` | `CaCO3 + 2HCl -> CaCl2 + H2O + CO2` | `CaCO3 + 2HCl -> CaCl2 + H2O + CO2` | 1/2 |
| ف4 س1 | 3 | verified | `2Na + 2H2O -> 2NaOH + H2` | `2Na + 2H2O -> 2NaOH + H2` | `2Na + 2H2O -> 2NaOH + H2` | 1/3 |
| ف4 س2 | 5 | verified · sampled | `2.24` | `2.24` | `2.24000000000*L` | 3/4 |
| ف4 س3 | 2 | verified | `84` | `84` | `84.0*g/mol` | 2/2 |
| ف4 س4 | 5 | verified · sampled | `4.4` | `4.4` | `4.40000000000*g` | 4/5 |
| ف4 س5 | 3 | verified | `39.3` | `39.3` | `39.3162393162` | 3/4 |
| ف5 س1 | 3 | verified | `2Mg + O2 -> 2MgO` | `2Mg + O2 -> 2MgO` | `2Mg + O2 -> 2MgO` | 1/3 |
| ف5 س2 | 5 | verified | `28` | `28` | `28.0000000000*g` | 4/5 |
| ف5 س3 | 5 | verified | `5.6` | `5.6` | `5.60000000000*L` | 3/4 |
| ف5 س4 | 2 | verified | `74` | `74` | `74.0*g/mol` | 2/2 |
| ف5 س5 | 3 | verified | `Ca + 2H2O -> Ca(OH)2 + H2` | `Ca + 2H2O -> Ca(OH)2 + H2` | `Ca + 2H2O -> Ca(OH)2 + H2` | 1/2 |
| ف6 س1 | 3 | verified | `4Al + 3O2 -> 2Al2O3` | `4Al + 3O2 -> 2Al2O3` | `4Al + 3O2 -> 2Al2O3` | 1/3 |
| ف6 س2 | 6 | verified | `6.72` | `6.72` | `6.72000000000*L` | 3/5 |
| ف6 س3 | 3 | verified | `342` | `342` | `342.0*g/mol` | 3/3 |
| ف6 س4 | 3 | verified | `52.9` | `52.9` | `52.9411764706` | 3/4 |
| ف6 س5 | 4 | verified | `2Al + 2NaOH + 2H2O -> 2NaAlO2 + 3H2` | `2Al + 2NaOH + 2H2O -> 2NaAlO2 + 3H2` | `2Al + 2NaOH + 2H2O -> 2NaAlO2 + 3H2` | 1/4 |

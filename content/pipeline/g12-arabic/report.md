# Pipeline report: Our own grade-12 arabic practice items, by chapter

- Paper: `practice-g12-arabic` (sample), source: none (sample content)
- Solver A: claude-opus-5-5; solver B: claude-sonnet-5-5
- Generated 2026-12-06 by `python3 scripts/pipeline/run.py`

## Numbers

- **G1 (target ≥ 98%): 82.9%**, 29 of 35 final answers confirmed (below target).
- Solver A vs the CAS's own answer: 0 of 0 (None%).
- Solver A vs solver B: 30 of 35 (85.7%).
- Solver A vs the question writer's hidden answer: 32 of 35 (91.4%); all three the same: 29 of 35. No computer proof in this subject, so every item goes to Zaid.
- Solver A's steps: 0 of 53 machine-checked (0.0%), 0 failed.
- Cheap-marking rubric: 0 of 53 marked steps have a CAS key (0.0%).
- Verdicts: 0 verified, 35 need review; 3 sampled at random (10%). Zaid's queue: **35**.

## For Zaid: items to review

### ف1 س1 (`g12ara-c1-istifham-1`, 2 marks): needs-review

- Why: no machine check for arabic: every item is reviewed by Zaid
- A: `A` · B: `A` · CAS: `none` · writer: `A`

### ف1 س2 (`g12ara-c1-istifham-2`, 2 marks): needs-review

- Why: no machine check for arabic: every item is reviewed by Zaid
- A: `B` · B: `B` · CAS: `none` · writer: `B`

### ف1 س3 (`g12ara-c1-istifham-3`, 2 marks): needs-review

- Why: no machine check for arabic: every item is reviewed by Zaid
- A: `C` · B: `C` · CAS: `none` · writer: `C`

### ف1 س4 (`g12ara-c1-istifham-4`, 2 marks): needs-review

- Why: no machine check for arabic: every item is reviewed by Zaid
- A: `اسم استفهام مبني على السكون في محل رفع مبتدأ` · B: `اسم استفهام مبني على السكون في محل رفع مبتدأ` · CAS: `none` · writer: `اسم استفهام مبني على السكون في محل رفع مبتدأ`

### ف1 س5 (`g12ara-c1-istifham-5`, 4 marks): needs-review

- Why: no machine check for arabic: every item is reviewed by Zaid; A's final answer does not match the question writer's key (Answer 3 drops the sign of building (sukun) on كم and the sign of nasb (fatha) on the tamyiz.); B's final answer does not match the question writer's key (كم: اسم استفهام مبني على السكون في محل نصب مفعول به مقدم؛ كتاباً: تمييز منصوب بالفتحة vs كم: اسم استفهام مبني في محل نصب مفعول به مقدم؛ كتاباً: تمييز منصوب)
- A: `كم: اسم استفهام مبني على السكون في محل نصب مفعول به مقدم؛ كتاباً: تمييز منصوب بالفتحة` · B: `كم: اسم استفهام مبني على السكون في محل نصب مفعول به مقدم؛ كتاباً: تمييز منصوب بالفتحة` · CAS: `none` · writer: `كم: اسم استفهام مبني في محل نصب مفعول به مقدم؛ كتاباً: تمييز منصوب`

### ف2 س1 (`g12ara-c2-nafy-1`, 2 marks): needs-review

- Why: no machine check for arabic: every item is reviewed by Zaid
- A: `D` · B: `D` · CAS: `none` · writer: `D`

### ف2 س2 (`g12ara-c2-nafy-2`, 2 marks): needs-review

- Why: no machine check for arabic: every item is reviewed by Zaid
- A: `A` · B: `A` · CAS: `none` · writer: `A`

### ف2 س3 (`g12ara-c2-nafy-3`, 2 marks): needs-review

- Why: no machine check for arabic: every item is reviewed by Zaid
- A: `B` · B: `B` · CAS: `none` · writer: `B`

### ف2 س4 (`g12ara-c2-nafy-4`, 2 marks): needs-review

- Why: no machine check for arabic: every item is reviewed by Zaid
- A: `اسم لا النافية للجنس مبني على الفتح في محل نصب` · B: `اسم لا النافية للجنس مبني على الفتح في محل نصب` · CAS: `none` · writer: `اسم لا النافية للجنس مبني على الفتح في محل نصب`

### ف2 س5 (`g12ara-c2-nafy-5`, 2 marks): needs-review

- Why: no machine check for arabic: every item is reviewed by Zaid
- A: `خبر ما الحجازية منصوب وعلامة نصبه الفتحة` · B: `خبر «ما» منصوب بالفتحة` · CAS: `none` · writer: `خبر ما العاملة عمل ليس منصوب`

### ف3 س1 (`g12ara-c3-tawkid-1`, 2 marks): needs-review

- Why: no machine check for arabic: every item is reviewed by Zaid
- A: `C` · B: `C` · CAS: `none` · writer: `C`

### ف3 س2 (`g12ara-c3-tawkid-2`, 2 marks): needs-review

- Why: no machine check for arabic: every item is reviewed by Zaid
- A: `D` · B: `D` · CAS: `none` · writer: `D`

### ف3 س3 (`g12ara-c3-tawkid-3`, 2 marks): needs-review

- Why: no machine check for arabic: every item is reviewed by Zaid
- A: `A` · B: `A` · CAS: `none` · writer: `A`

### ف3 س4 (`g12ara-c3-tawkid-4`, 2 marks): needs-review

- Why: no machine check for arabic: every item is reviewed by Zaid; A and B disagree on the final answer (Answer 1 does not state that the word is mudaf, and answer 3 drops the pronoun's function and the sign.); A's final answer does not match the question writer's key (Answer 1 does not state that the word is mudaf, and answer 3 drops the pronoun's function and the sign.); B's final answer does not match the question writer's key (توكيد معنوي منصوب بالفتحة وهو مضاف والهاء ضمير مبني في محل جر مضاف إليه vs توكيد معنوي منصوب)
- A: `توكيد معنوي منصوب بالفتحة، وهم في محل جر مضاف إليه` · B: `توكيد معنوي منصوب بالفتحة وهو مضاف والهاء ضمير مبني في محل جر مضاف إليه` · CAS: `none` · writer: `توكيد معنوي منصوب`

### ف3 س5 (`g12ara-c3-tawkid-5`, 6 marks): needs-review

- Why: no machine check for arabic: every item is reviewed by Zaid; A and B disagree on the final answer (Answer 1 names the lam in the khabar as al-lam al-mazlaqa, which is wrong because that lam is in its original place.); B's final answer does not match the question writer's key (القسم؛ إنَّ؛ اللام (لام التوكيد) vs القسم (والله)؛ إنّ؛ اللام في «لَنورٌ»)
- A: `القسم؛ إنّ؛ اللام المزحلقة` · B: `القسم؛ إنَّ؛ اللام (لام التوكيد)` · CAS: `none` · writer: `القسم (والله)؛ إنّ؛ اللام في «لَنورٌ»`

### ف4 س1 (`g12ara-c4-taqdim-1`, 2 marks): needs-review

- Why: no machine check for arabic: every item is reviewed by Zaid
- A: `B` · B: `B` · CAS: `none` · writer: `B`

### ف4 س2 (`g12ara-c4-taqdim-2`, 2 marks): needs-review

- Why: no machine check for arabic: every item is reviewed by Zaid
- A: `C` · B: `C` · CAS: `none` · writer: `C`

### ف4 س3 (`g12ara-c4-taqdim-3`, 2 marks): needs-review

- Why: no machine check for arabic: every item is reviewed by Zaid
- A: `D` · B: `D` · CAS: `none` · writer: `D`

### ف4 س4 (`g12ara-c4-taqdim-4`, 2 marks): needs-review

- Why: no machine check for arabic: every item is reviewed by Zaid; A and B disagree on the final answer (Answer 1 does not state that the word is mudaf, and answer 3 drops the pronoun's function and the sign.); B's final answer does not match the question writer's key (مبتدأ مؤخر مرفوع بالضمة وهو مضاف والهاء مضاف إليه vs مبتدأ مؤخر مرفوع)
- A: `مبتدأ مؤخر مرفوع بالضمة، والهاء في محل جر مضاف إليه` · B: `مبتدأ مؤخر مرفوع بالضمة وهو مضاف والهاء مضاف إليه` · CAS: `none` · writer: `مبتدأ مؤخر مرفوع`

### ف4 س5 (`g12ara-c4-taqdim-5`, 2 marks): needs-review

- Why: no machine check for arabic: every item is reviewed by Zaid
- A: `لأن الخبر اسم استفهام له الصدارة` · B: `لأن الخبر اسم استفهام وله الصدارة` · CAS: `none` · writer: `لأن الخبر اسم استفهام له الصدارة`

### ف5 س1 (`g12ara-c5-madh-1`, 2 marks): needs-review

- Why: no machine check for arabic: every item is reviewed by Zaid
- A: `A` · B: `A` · CAS: `none` · writer: `A`

### ف5 س2 (`g12ara-c5-madh-2`, 2 marks): needs-review

- Why: no machine check for arabic: every item is reviewed by Zaid
- A: `B` · B: `B` · CAS: `none` · writer: `B`

### ف5 س3 (`g12ara-c5-madh-3`, 2 marks): needs-review

- Why: no machine check for arabic: every item is reviewed by Zaid
- A: `C` · B: `C` · CAS: `none` · writer: `C`

### ف5 س4 (`g12ara-c5-madh-4`, 2 marks): needs-review

- Why: no machine check for arabic: every item is reviewed by Zaid
- A: `تمييز منصوب وعلامة نصبه الفتحة` · B: `تمييز منصوب بالفتحة` · CAS: `none` · writer: `تمييز منصوب`

### ف5 س5 (`g12ara-c5-madh-5`, 4 marks): needs-review

- Why: no machine check for arabic: every item is reviewed by Zaid; A and B disagree on the final answer (Answer 1 makes the whole clause the khabar muqaddam and misses the mukhassas as mubtada' muakhkhar, and answer 3 also omits it.); A's final answer does not match the question writer's key (Answer 1 makes the whole clause the khabar muqaddam and misses the mukhassas as mubtada' muakhkhar, and answer 3 also omits it.); B's final answer does not match the question writer's key (حبّ فعل ماضٍ جامد لإنشاء المدح، وذا اسم إشارة فاعل في محل رفع؛ العملُ مخصوص بالمدح مبتدأ مؤخر vs حبَّ: فعل ماضٍ مبني على الفتح؛ ذا: اسم إشارة مبني على السكون في محل رفع فاعل)
- A: `حبّ: فعل ماض جامد للمدح مبني على الفتح؛ ذا: اسم إشارة في محل رفع فاعل؛ والجملة في محل رفع خبر مقدم` · B: `حبّ فعل ماضٍ جامد لإنشاء المدح، وذا اسم إشارة فاعل في محل رفع؛ العملُ مخصوص بالمدح مبتدأ مؤخر` · CAS: `none` · writer: `حبَّ: فعل ماضٍ مبني على الفتح؛ ذا: اسم إشارة مبني على السكون في محل رفع فاعل`

### ف6 س1 (`g12ara-c6-taajjub-1`, 2 marks): needs-review

- Why: no machine check for arabic: every item is reviewed by Zaid
- A: `D` · B: `D` · CAS: `none` · writer: `D`

### ف6 س2 (`g12ara-c6-taajjub-2`, 2 marks): needs-review

- Why: no machine check for arabic: every item is reviewed by Zaid
- A: `A` · B: `A` · CAS: `none` · writer: `A`

### ف6 س3 (`g12ara-c6-taajjub-3`, 2 marks): needs-review

- Why: no machine check for arabic: every item is reviewed by Zaid
- A: `B` · B: `B` · CAS: `none` · writer: `B`

### ف6 س4 (`g12ara-c6-taajjub-4`, 2 marks): needs-review

- Why: no machine check for arabic: every item is reviewed by Zaid
- A: `ما أصدقَ الصديقَ!` · B: `ما أصدقَ الصديقَ!` · CAS: `none` · writer: `ما أصدقَ الصديقَ!`

### ف6 س5 (`g12ara-c6-taajjub-5`, 2 marks): needs-review

- Why: no machine check for arabic: every item is reviewed by Zaid
- A: `مفعول به منصوب وعلامة نصبه الفتحة` · B: `مفعول به منصوب بالفتحة` · CAS: `none` · writer: `مفعول به منصوب`

### ف7 س1 (`g12ara-c7-nida-1`, 2 marks): needs-review

- Why: no machine check for arabic: every item is reviewed by Zaid
- A: `C` · B: `C` · CAS: `none` · writer: `C`

### ف7 س2 (`g12ara-c7-nida-2`, 2 marks): needs-review

- Why: no machine check for arabic: every item is reviewed by Zaid
- A: `D` · B: `D` · CAS: `none` · writer: `D`

### ف7 س3 (`g12ara-c7-nida-3`, 2 marks): needs-review

- Why: no machine check for arabic: every item is reviewed by Zaid
- A: `A` · B: `A` · CAS: `none` · writer: `A`

### ف7 س4 (`g12ara-c7-nida-4`, 2 marks): needs-review

- Why: no machine check for arabic: every item is reviewed by Zaid; A and B disagree on the final answer (Answer 2 omits the type 'munada mufrad 'alam' from the i'rab.)
- A: `منادى مفرد علم مبني على الضم في محل نصب` · B: `منادى مبني على الضم في محل نصب` · CAS: `none` · writer: `منادى مفرد علم مبني على الضم في محل نصب`

### ف7 س5 (`g12ara-c7-nida-5`, 4 marks): needs-review

- Why: no machine check for arabic: every item is reviewed by Zaid
- A: `يا محمدانِ؛ لأن المنادى العلم المثنى يُبنى على الألف في محل نصب` · B: `يا محمدانِ أقبلا؛ لأن المنادى المفرد العلم المثنى يُبنى على الألف في محل نصب` · CAS: `none` · writer: `يا محمدانِ؛ لأنه منادى علم مثنى مبني على الألف في محل نصب`

## All items

| Question | Marks | Verdict | A | B | CAS | A steps checked |
|---|---|---|---|---|---|---|
| ف1 س1 | 2 | needs-review | `A` | `A` | `none` | 0/1 |
| ف1 س2 | 2 | needs-review | `B` | `B` | `none` | 0/1 |
| ف1 س3 | 2 | needs-review | `C` | `C` | `none` | 0/1 |
| ف1 س4 | 2 | needs-review | `اسم استفهام مبني على السكون في محل رفع مبتدأ` | `اسم استفهام مبني على السكون في محل رفع مبتدأ` | `none` | 0/2 |
| ف1 س5 | 4 | needs-review | `كم: اسم استفهام مبني على السكون في محل نصب مفعول به مقدم؛ كتاباً: تمييز منصوب بالفتحة` | `كم: اسم استفهام مبني على السكون في محل نصب مفعول به مقدم؛ كتاباً: تمييز منصوب بالفتحة` | `none` | 0/4 |
| ف2 س1 | 2 | needs-review | `D` | `D` | `none` | 0/1 |
| ف2 س2 | 2 | needs-review | `A` | `A` | `none` | 0/1 |
| ف2 س3 | 2 | needs-review | `B` | `B` | `none` | 0/1 |
| ف2 س4 | 2 | needs-review | `اسم لا النافية للجنس مبني على الفتح في محل نصب` | `اسم لا النافية للجنس مبني على الفتح في محل نصب` | `none` | 0/2 |
| ف2 س5 | 2 | needs-review · sampled | `خبر ما الحجازية منصوب وعلامة نصبه الفتحة` | `خبر «ما» منصوب بالفتحة` | `none` | 0/2 |
| ف3 س1 | 2 | needs-review | `C` | `C` | `none` | 0/1 |
| ف3 س2 | 2 | needs-review | `D` | `D` | `none` | 0/1 |
| ف3 س3 | 2 | needs-review | `A` | `A` | `none` | 0/1 |
| ف3 س4 | 2 | needs-review | `توكيد معنوي منصوب بالفتحة، وهم في محل جر مضاف إليه` | `توكيد معنوي منصوب بالفتحة وهو مضاف والهاء ضمير مبني في محل جر مضاف إليه` | `none` | 0/2 |
| ف3 س5 | 6 | needs-review | `القسم؛ إنّ؛ اللام المزحلقة` | `القسم؛ إنَّ؛ اللام (لام التوكيد)` | `none` | 0/3 |
| ف4 س1 | 2 | needs-review | `B` | `B` | `none` | 0/1 |
| ف4 س2 | 2 | needs-review | `C` | `C` | `none` | 0/1 |
| ف4 س3 | 2 | needs-review | `D` | `D` | `none` | 0/1 |
| ف4 س4 | 2 | needs-review | `مبتدأ مؤخر مرفوع بالضمة، والهاء في محل جر مضاف إليه` | `مبتدأ مؤخر مرفوع بالضمة وهو مضاف والهاء مضاف إليه` | `none` | 0/2 |
| ف4 س5 | 2 | needs-review | `لأن الخبر اسم استفهام له الصدارة` | `لأن الخبر اسم استفهام وله الصدارة` | `none` | 0/1 |
| ف5 س1 | 2 | needs-review | `A` | `A` | `none` | 0/1 |
| ف5 س2 | 2 | needs-review | `B` | `B` | `none` | 0/1 |
| ف5 س3 | 2 | needs-review | `C` | `C` | `none` | 0/1 |
| ف5 س4 | 2 | needs-review | `تمييز منصوب وعلامة نصبه الفتحة` | `تمييز منصوب بالفتحة` | `none` | 0/2 |
| ف5 س5 | 4 | needs-review | `حبّ: فعل ماض جامد للمدح مبني على الفتح؛ ذا: اسم إشارة في محل رفع فاعل؛ والجملة في محل رفع خبر مقدم` | `حبّ فعل ماضٍ جامد لإنشاء المدح، وذا اسم إشارة فاعل في محل رفع؛ العملُ مخصوص بالمدح مبتدأ مؤخر` | `none` | 0/4 |
| ف6 س1 | 2 | needs-review · sampled | `D` | `D` | `none` | 0/1 |
| ف6 س2 | 2 | needs-review | `A` | `A` | `none` | 0/1 |
| ف6 س3 | 2 | needs-review | `B` | `B` | `none` | 0/1 |
| ف6 س4 | 2 | needs-review | `ما أصدقَ الصديقَ!` | `ما أصدقَ الصديقَ!` | `none` | 0/2 |
| ف6 س5 | 2 | needs-review | `مفعول به منصوب وعلامة نصبه الفتحة` | `مفعول به منصوب بالفتحة` | `none` | 0/2 |
| ف7 س1 | 2 | needs-review | `C` | `C` | `none` | 0/1 |
| ف7 س2 | 2 | needs-review | `D` | `D` | `none` | 0/1 |
| ف7 س3 | 2 | needs-review · sampled | `A` | `A` | `none` | 0/1 |
| ف7 س4 | 2 | needs-review | `منادى مفرد علم مبني على الضم في محل نصب` | `منادى مبني على الضم في محل نصب` | `none` | 0/2 |
| ف7 س5 | 4 | needs-review | `يا محمدانِ؛ لأن المنادى العلم المثنى يُبنى على الألف في محل نصب` | `يا محمدانِ أقبلا؛ لأن المنادى المفرد العلم المثنى يُبنى على الألف في محل نصب` | `none` | 0/2 |

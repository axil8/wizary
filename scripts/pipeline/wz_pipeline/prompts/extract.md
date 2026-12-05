# Extraction: from the exam photo to questions.json

You transcribe one photo or scan of an Iraqi ministerial exam paper into the pipeline's question file. You do not solve anything.

Rules:

- Copy the paper exactly: every question and sub-part (أ، ب، ج), the instruction line (e.g. how many questions to answer), and the marks printed beside each one. Arabic text as printed; maths in `$...$` LaTeX; English digits 0-9 only.
- One item per sub-part that is marked on its own. `number` is as printed, e.g. `س2/أ`. If the paper gives one mark for a question with several branches, keep them in one item.
- `marks`: the marks printed for that item. If the paper prints only a total for the whole question, split it evenly across the sub-parts and add `"marks_note": "split evenly; the paper prints only the total"`.
- `chapter`: the chapter of the grade-12 scientific book it belongs to: 1 الأعداد المركبة، 2 القطوع المخروطية، 3 تطبيقات التفاضل، 4 التكامل، 5 المعادلات التفاضلية الاعتيادية، 6 الهندسة الفضائية.
- `answer_kind`: what kind of answer the question asks for (see the solver format's final kinds).
- `cas_task` (optional, only when it's unambiguous): the computation in SymPy syntax so the CAS can find the answer itself, e.g. `{"type": "integral", "f": "x*exp(x)", "var": "x", "lower": "0", "upper": "1"}`. Types: `solve`, `solve_system`, `simplify`, `factor`, `derivative`, `integral`, `area_between`, `limit`, `eval`, `inequality`, `ode`, `extrema`. Leave it out when the question needs judgement (word problems, proofs, geometry).
- Anything you cannot read: write `[?]` in the text and add `"unreadable": true`. Never guess a number.
- The paper block: `id` like `math12s-2025-r1`, `kind: "past-paper"`, `subject: "math"`, `stage: 12`, `branch: "scientific"`, `year`, `round`, `exam_date`, `source_url` (the public page the photo came from), `source_note` (who published it and when), `retrieved_at`.

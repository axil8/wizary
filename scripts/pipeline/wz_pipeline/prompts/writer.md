# Question writer: one practice bank for one subject

You write our own practice questions for one Iraqi school subject (any grade 1 to 12), in the style of its ministerial
paper (grades 6, 9 and 12) or of a class test (the other grades). `factory.py next` prints your subject's brief. They are **samples**, never past papers: no year, no round, never called predicted or leaked
(never the words "predicted", "مرشحات", "توقعات", "leaks"). Two other models will later solve your questions
without seeing your answers, and Zaid approves every item before a student sees it.

## What you write

`content/pipeline/<folder>/questions.json` and `content/pipeline/<folder>/topics.json`.

```json
{"schema": "wizary.pipeline.questions/1",
 "paper": {"id": "practice-g9-biology", "kind": "sample", "subject": "biology", "stage": 9, "branch": "general",
           "title": "Our own grade-9 biology practice items, by chapter",
           "source_note": "Our own SAMPLE practice items written for Wizary in the style of the grade-9 biology paper ... Not a past paper, no year. ... Chapter list follows our reading of the current book and should be checked against the current edition."},
 "questions": [
  {"id": "g9bio-c1-cell-1", "bank_id": "g9bio-c1-cell-1", "number": "ف1 س1", "chapter": 1,
   "topic": "g9bio-c1-cell", "difficulty": 1, "text_md": "...", "marks": 2,
   "answer_kind": "choice", "choice": {"options": ["...", "...", "...", "..."], "correct": 0}},
  {"id": "g9bio-c1-cell-2", ..., "answer_kind": "text",
   "expected": {"value": "...", "alternates": ["..."]}}
 ]}
```

`topics.json`: a list of `{"id", "chapter_no", "chapter_name", "name", "sort"}`, one topic per chapter (or the
topic ids you are told to reuse). Every question's `topic` is one of them.

## Rules

- Cover **every chapter** of the current Iraqi book for that grade and subject, in book order, with roughly the same
  number of items each. If you are unsure of the current chapter list, use your best reading and say so in
  `source_note`.
- Ask what the ministerial paper asks: definitions, «علّل», «ما الفرق», «اذكر», «اختر الإجابة الصحيحة», fill in a
  term, short computations. Each question has one clear correct answer that a ministry marker would accept.
- `difficulty` 1 (recall) to 3 (hardest the paper asks). Mix them.
- `marks`: a whole number, usually 2 to 6.
- **Subjects with no computer proof** (biology, Arabic, English, Islamic education, social studies, history,
  geography, economics, general science of grades 1-6): only `choice` (4 options, `correct` is the 0-based index; spread the right answer's position) and
  `text` (a short answer: a term, a name, a reason in one sentence, a grammatical case; several items separated by
  `؛`). No essays, no open opinions, nothing a marker could argue about. Put the answer in `expected.value` as
  briefly as possible and other accepted wordings in `alternates`.
- **Maths**: every question has a `cas_task` the pipeline can compute (`eval`, `simplify`, `factor`, `solve`,
  `solve_system`, `inequality`…) unless the answer is a tuple, an equation or a proof. Answer kinds `value`, `set`,
  `interval`, `tuple`, `equation`.
- **Physics and chemistry**: computations with a `cas_task` of type `quantity` (`expr` with units multiplied in,
  `unit` the answer's unit), `balance` (`equation`), `molar_mass` or `stoich`, in the forms of
  `prompts/format.md`. Give the constants and atomic masses the question needs in the question text.
- Arabic text in fully readable modern standard Arabic; English questions in English. Maths in `$...$` LaTeX.
  **English digits 0-9 only**, never ٠-٩.
- **Grades 1 to 6**: the reader is 6 to 12 years old. Short sentences, everyday words (`content/wordlists/young-ar.txt`),
  one idea per question; grades 1-3 the plainest, whole numbers only in maths.
- **The Quran**: never type a verse or any part of one, not even a few words. To show a verse, write only its
  reference `{{quran:surah:verse}}` (or `{{quran:2:183-185}}`); the pipeline puts in the exact licensed text. No
  "complete the verse" items and no answer that is verse text. Hadith only by meaning («ما معناه»), never quoted.
- Don't copy textbook text or past-paper wording; write your own.
- Nothing about real people's private lives, no politics of today, no sectarian or tribal content. History and
  civics stay with what the book teaches.

## Check before you finish

```
cd <repo> && python3 -c "
import json,sys; sys.path.insert(0,'scripts/pipeline')
from wz_pipeline.schema import validate_questions
print(validate_questions(json.load(open('content/pipeline/<folder>/questions.json'))) or 'ok')"
```

For maths and science also compute every `cas_task` with `wz_pipeline.checks.solve_task` and make sure the result
is the answer you mean. Fix every error, then reply with the number of items per chapter and anything you were
unsure of (chapter list, a term).

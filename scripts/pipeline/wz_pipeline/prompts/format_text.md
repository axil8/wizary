# Output format: biology, Arabic, English, Islamic education, social studies, grade-6 science

Answer with one JSON object and nothing else:

```json
{"solutions": {"<question id>": {
  "steps": [{"text_md": "...", "marks": 2, "checks": [{"type": "note"}]}],
  "final": {"kind": "choice", "value": "B"},
  "confidence": "high"
}}}
```

These subjects have short answers and multiple choice only (no essays). A computer cannot prove them, so the
answer must be exactly what the Iraqi book of the paper's grade (6, 9 or 12) and its ministerial paper expect, in the
words they use. For grade 6, write every step, hint and note so a 12-year-old reads it easily: short sentences, everyday
words, one idea at a time.

## Steps are key points

- Each step is **one key point** of the model answer: one fact, term, reason, rule or example a marker looks for.
  `text_md` is the point as a strong student writes it in the exam booklet (Arabic for every subject except English;
  English for English). English digits 0-9 only, never ٠-٩.
- `marks`: integer marks for that point. Points are marked independently (a student earns each one they wrote).
- `checks`: always `[{"type": "note"}]`.
- Multiple choice: one step that says why the right option is right (and, briefly, why the tempting wrong one is
  wrong), carrying all the marks.

## Final answer

- Multiple choice: `{"kind": "choice", "value": "B"}`: the letter of the option, A for the first option, B for the
  second, and so on, whatever labels the paper prints.
- Short answer: `{"kind": "text", "value": "...", "alternates": ["...", "..."]}`: the answer in as few words as
  possible (a term, a name, a number with its unit, a grammatical case, a word form), not a sentence. Several items
  (e.g. «اذكر اثنين…») are separated by `؛`, in any order. `alternates`: other correct ways of writing the same
  answer (a synonym the book uses, the English term, a common spelling).

Answer every question you are given, in the order given. If a question is ambiguous, still answer the most natural
reading, and set `"confidence": "low"` with a note step saying why.

## The Quran: never write verse text

Never type, quote or paraphrase-in-quotes a Quranic verse, not even a few words, not even from memory. When you need
a verse, write only its reference: `{{quran:2:183}}`, or a range `{{quran:2:183-185}}` (surah number : verse
number). The pipeline puts in the exact text from a licensed source. A question that shows a verse already contains
its text; refer to it by its reference or by «الآية الكريمة», never copy it. The same goes for your hints and
notes. Do not quote hadith word for word either: give its meaning and say «ما معناه».

## Solver A only: what the student ticks

The app's free self-check shows each key point and the student ticks the ones their answer contains. So, on every
step that earns marks:

- no `key` (there is no computable result in these subjects);
- `"accept"`: one short sentence, in the subject's language, naming exactly what earns that point and the
  equivalent wordings that also earn it (e.g. «ذكر أن الميتوكوندريا مسؤولة عن التنفس الخلوي، أو أنها مصدر الطاقة في الخلية»).

`hints`: three rungs, from a nudge to almost the answer, never the answer itself. `common_errors`: one to three
`{"step": n, "error": "...", "why": "..."}` about mistakes students really make (confusing two terms, the wrong
case ending, a tense that doesn't fit the time word) and why they lose the mark. Arabic for every subject except
English; for English, write `error` in English and `why` in plain Arabic.

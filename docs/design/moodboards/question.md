# Moodboard: question + worked solution

Mobbin, iOS, standard mode, queries `quiz question`, `step by step solution` (2026-12-03). Structure only; no colour, type or LTR layout taken.

| Reference | What we take |
|---|---|
| [Rover quiz](https://mobbin.com/screens/e9f1f235-d9d9-466a-824d-55b80dc007ef) | Small meta line above the question ("Question 4 of 4") → our meta line: topic · marks · sample badge. Question as the biggest text on the screen. Primary action pinned to the bottom. |
| [Brainly practice](https://mobbin.com/screens/231f74b0-d748-4394-9538-56872304c092) | The question sits on its own sheet over the page surface; a secondary "answer later" text action under the list. |
| [Brainly solution](https://mobbin.com/screens/531ca620-53ea-4e31-9501-e95fd06c8e54) | Solution as collapsed sections (Tip, Explanation, Step 1 of 1, Final answer) that open on tap → our hint and solution are revealed on demand, not shown by default, so the student tries first. |
| [Neo Financial steps](https://mobbin.com/screens/cf8ae976-4ec8-407c-9cb0-ee72a75e9deb) | Numbered step label above a title, steps separated by hairlines inside one card (no card-in-card). |
| [talabat how-to](https://mobbin.com/screens/2f68839e-8d97-493c-934f-6d0a0686860b) | Step number in a small circle on the start side, step text beside it → our solution rows, with the marks for the step on the end side. |

**Rejected:** emoji answer options (Ahead), full-colour quiz backgrounds (DoorDash), confetti/XP language. Wizary questions are written-answer, not multiple choice, so option lists are not used.

**Resulting structure (Question screen):** app bar (back, topic) → meta line (chapter · `5 درجات` · sample badge) → question card (statement with KaTeX) → "تلميح" disclosure → "الحل خطوة بخطوة" disclosure: numbered rows, each with its marks → self-check row ("كم درجة أخذت؟") → sticky primary "صحّح حلّي بالصورة".

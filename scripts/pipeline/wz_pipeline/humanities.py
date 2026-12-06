"""Biology, Arabic, English, Islamic education, social studies, history, geography, economics and general science
(grades 1-6): subjects with no computer proof.

There is nothing like SymPy for a short answer in Arabic or English, so here the checks are:
- multiple choice: both blind solvers and the question writer's key must name the same option;
- short answers: both solvers' short final answers must say the same thing after normalising
  spelling (vowel marks, alef forms, ة/ه, ى/ي, the article, punctuation, case), with each solver's
  own `alternates`, list items compared as a set; the writer's `expected` answer is a third opinion.

Agreement is evidence, never proof: every item of these subjects goes to Zaid's review queue.
"""
from __future__ import annotations

import re
from typing import Any

from .cas import Result

# "science" is the general-science book of grades 1-6 (no calculations in the paper); "social" is history, geography
# and civics (grades 4-9); history, geography and economics are the literary branch's own books (grades 10-12)
SUBJECTS = {"biology", "arabic", "english", "islamic", "social", "science", "history", "geography", "economics"}
LETTERS = "ABCDEF"
AR_LETTERS = "أبجدهو"  # how an Arabic paper labels options

_MARKS = re.compile("[ؐ-ًؚ-ٰٟۖ-ۭـ]")
_SPLIT = re.compile(r"\s*[؛;]\s*")
_EN_STOP = {"a", "an", "the"}


def is_humanities(subject: str | None) -> bool:
    return (subject or "") in SUBJECTS


def norm(text: str) -> str:
    """One spelling for comparison: Arabic without vowels or the article, English lower-case without articles."""
    t = _MARKS.sub("", str(text or "")).strip().lower()
    t = re.sub("[أإآٱ]", "ا", t).replace("ة", "ه").replace("ى", "ي").replace("ؤ", "و").replace("ئ", "ي")
    t = re.sub(r"[^\w\s]", " ", t)  # punctuation, brackets, quotes
    words = []
    for w in t.split():
        if w in _EN_STOP:
            continue
        if re.match(r"^[وف]?(بال|كال|لل|ال)", w) and len(w) > 4:
            w = re.sub(r"^[وف]?(بال|كال|لل|ال)", "", w)
        words.append(w)
    return " ".join(words)


def items(final: dict[str, Any]) -> list[set[str]]:
    """A text answer as a list of items, each the set of its accepted spellings."""
    main = [x for x in _SPLIT.split(str(final.get("value", ""))) if x.strip()]
    alts = final.get("alternates") or []
    out = []
    for i, m in enumerate(main):
        forms = {norm(m)}
        # an alternate written as "a؛b" lines up item by item; a single alternate belongs to a one-item answer
        for alt in alts:
            parts = [x for x in _SPLIT.split(str(alt)) if x.strip()]
            if len(parts) == len(main):
                forms.add(norm(parts[i]))
            elif len(main) == 1:
                forms.add(norm(alt))
        out.append({f for f in forms if f})
    return out


def same_text(a: dict[str, Any], b: dict[str, Any]) -> Result:
    ia, ib = items(a), items(b)
    if not ia or not ib:
        return Result(None, "text", "an answer is empty")
    if len(ia) != len(ib):
        return Result(False, "text", f"{len(ia)} item(s) vs {len(ib)}")
    left = list(ib)
    for forms in ia:
        hit = next((j for j, other in enumerate(left) if forms & other), None)
        if hit is None:
            return Result(False, "text", f"{a.get('value')} vs {b.get('value')}")
        left.pop(hit)
    return Result(True, "text", "same after normalising spelling")


def option_index(value: Any, n: int | None = None) -> int | None:
    """An option given as 0-based index, a Latin letter (A) or an Arabic one (أ)."""
    if isinstance(value, bool):
        return None
    if isinstance(value, int):
        i = value
    else:
        s = str(value or "").strip().strip("()").strip()
        if s.isdigit():
            i = int(s)
        elif s.upper()[:1] in LETTERS and len(s) == 1:
            i = LETTERS.index(s.upper())
        elif s[:1] in AR_LETTERS and len(s) == 1:
            i = AR_LETTERS.index(s)
        else:
            return None
    return i if n is None or 0 <= i < n else None


def same_choice(a: dict[str, Any], b: dict[str, Any]) -> Result:
    ia, ib = option_index(a.get("value")), option_index(b.get("value"))
    if ia is None or ib is None:
        return Result(None, "choice", "an option could not be read")
    return Result(ia == ib, "choice", "" if ia == ib else f"{LETTERS[ia] if ia < 6 else ia} vs {LETTERS[ib] if ib < 6 else ib}")


def writer_final(q: dict[str, Any]) -> dict[str, Any] | None:
    """The question writer's own answer, hidden from both solvers (like the CAS's for maths)."""
    ch = q.get("choice")
    if isinstance(ch, dict) and isinstance(ch.get("correct"), int):
        return {"kind": "choice", "value": LETTERS[ch["correct"]]}
    exp = q.get("expected")
    if isinstance(exp, dict) and exp.get("value"):
        return {"kind": "text", "value": exp["value"], "alternates": exp.get("alternates") or []}
    return None


def compare(a: dict[str, Any] | None, b: dict[str, Any] | None) -> Result:
    if not a or not b:
        return Result(None, "skipped", "a final answer is missing")
    if a.get("kind") == "choice" or b.get("kind") == "choice":
        if a.get("kind") != b.get("kind"):
            return Result(False, "choice", "one answer is an option, the other is not")
        return same_choice(a, b)
    if a.get("kind") == "text" and b.get("kind") == "text":
        return same_text(a, b)
    return Result(None, "skipped", f"cannot compare {a.get('kind')} with {b.get('kind')}")


def validate_question(q: dict[str, Any]) -> list[str]:
    errs = []
    kind = q.get("answer_kind")
    if kind not in ("choice", "text"):
        errs.append(f"answer_kind must be choice or text in this subject (no essays), not {kind!r}")
    if kind == "choice":
        ch = q.get("choice") or {}
        opts = ch.get("options")
        if not isinstance(opts, list) or not 2 <= len(opts) <= 6 or not all(isinstance(o, str) and o.strip() for o in opts):
            errs.append("choice.options: 2 to 6 non-empty options")
        elif not isinstance(ch.get("correct"), int) or not 0 <= ch["correct"] < len(opts):
            errs.append("choice.correct: the 0-based index of the right option")
        elif len({" ".join(o.split()) for o in opts}) != len(opts):  # options may differ only in vowel marks (grammar)
            errs.append("choice.options: two options are the same")
    if kind == "text" and not (q.get("expected") or {}).get("value"):
        errs.append("expected.value: the writer's short answer is required for a text question")
    return errs


def judged(code: Result, same: Any, note: str | None) -> Result:
    """A short answer's code comparison, replaced by a third model's reading of the meaning (solutions/judge.json).
    The code only matches near-identical wording; the judge decides whether a marker would give both full marks."""
    if code.ok is True or same is None:
        return code
    return Result(bool(same), "judge", "same meaning (third model as marker)" if same else (note or "different meaning (third model as marker)"))

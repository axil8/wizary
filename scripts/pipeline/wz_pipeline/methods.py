"""The textbook method notes (Z29): how the ministry book teaches each topic.

They live with the lessons in content/learn/<exam subject>.json (`lessons[].method`). A solver's prompt
carries the notes for the topics on its paper, so every stored solution follows the book's steps, words and
answer form, the way the student's teacher marks it. The notes are our own words with a page reference;
the book's text is never copied.
"""
from __future__ import annotations

import json
from pathlib import Path
from typing import Any

LEARN = Path(__file__).resolve().parents[3] / "content" / "learn"


def exam_subject_of(paper: dict[str, Any]) -> str:
    """Same rule as load.mjs examSubjectOf."""
    if paper.get("exam_subject_id"):
        return paper["exam_subject_id"]
    stage = int(paper.get("stage") or 0)
    if stage >= 10:
        return f"g{stage}-{'lit' if paper.get('branch') == 'literary' else 'sci'}-{paper.get('subject')}"
    return f"g{stage}-{paper.get('subject')}"


def load(exam: str, root: Path = LEARN) -> dict[str, dict[str, Any]]:
    """topic id → method, for one exam subject. Empty when the subject has no notes yet."""
    p = root / f"{exam}.json"
    if not p.exists():
        return {}
    doc = json.loads(p.read_text(encoding="utf-8"))
    return {l["topicId"]: l["method"] for l in doc.get("lessons", [])}


def block(questions: dict[str, Any], root: Path = LEARN) -> str:
    """The prompt section: the method of every topic on the paper, or '' when there are none."""
    methods = load(exam_subject_of(questions["paper"]), root)
    topics = [t for t in dict.fromkeys(q.get("topic") for q in questions["questions"]) if t in methods]
    if not topics:
        return ""
    out = ["How the ministry textbook teaches these topics. Solve the way the book does: its steps in its order,",
           "its words and notation, and the answer in its form. A different method that reaches the same answer",
           "can lose marks with the student's teacher.", ""]
    for t in topics:
        m = methods[t]
        out.append(f"Topic {t}{' (our reading, not yet checked against the printed book)' if m.get('source') != 'book' else ''}:")
        out += [f"  step: {s}" for s in m["steps"]]
        out += [f"  term: {x['term']} = {x['meaning']}" for x in m["terms"]]
        out += [f"  write: {s}" for s in m["conventions"]]
        out += [f"  avoid: {s}" for s in m["pitfalls"]]
    return "\n".join(out)

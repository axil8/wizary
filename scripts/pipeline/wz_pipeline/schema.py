"""The two file formats the pipeline reads, and their validation.

questions.json (one per paper, written at extraction):
  {"schema": "wizary.pipeline.questions/1",
   "paper": {"id", "kind": "past-paper"|"sample", "subject", "stage", "branch", "year"?, "round"?,
             "exam_date"?, "source_url"?, "source_note", "retrieved_at"?},
   "questions": [{"id", "number", "chapter", "topic", "text_md", "marks",
                  "answer_kind", "cas_task"?, "ode"?}]}

solutions/<solver>.json (one per solver per paper):
  {"schema": "wizary.pipeline.solutions/1", "solver": "A"|"B", "model", "prompt", "paper_id",
   "solutions": {"<question id>": {"steps": [{"text_md", "marks", "checks": [...], "key"?, "accept"?}],
                                    "final": {...}, "hints"?: [3 rungs], "common_errors"?: [...],
                                    "confidence"?: "high"|"medium"|"low"}}}
"""
from __future__ import annotations

import re
from typing import Any

from .cas import P, ParseError, parse_equation
from .science import in_unit, qvalue
from .science import parse_equation as parse_chem
from . import humanities, quran
from .text import banned_words, has_indic_digits

QUESTIONS_SCHEMA = "wizary.pipeline.questions/1"
SOLUTIONS_SCHEMA = "wizary.pipeline.solutions/1"
ANSWER_KINDS = {"value", "set", "interval", "equation", "antiderivative", "ode_solution", "tuple", "choice", "text", "proof", "quantity", "chem_equation"}
CHECK_TYPES = {"equal", "chain", "equation_equiv", "solve", "derivative", "integral", "limit", "eval",
               "satisfies", "inequality", "ode", "units", "balanced", "note",
               "dimensions", "molar_mass", "stoich", "approx", "approx_chain"}
ROUNDS = {1, 2, 3}  # 3 = the third (or special) round


def validate_questions(doc: dict[str, Any]) -> list[str]:
    errs: list[str] = []
    if doc.get("schema") != QUESTIONS_SCHEMA:
        errs.append(f"schema must be {QUESTIONS_SCHEMA}")
    p = doc.get("paper") or {}
    for k in ("id", "kind", "subject", "stage", "source_note"):
        if p.get(k) in (None, ""):
            errs.append(f"paper.{k} is required")
    if p.get("kind") == "past-paper":
        # AGENTS.md: a past-paper item needs a year, a round and a real public https source.
        if not isinstance(p.get("year"), int):
            errs.append("past-paper: paper.year is required")
        if p.get("round") not in ROUNDS:
            errs.append("past-paper: paper.round must be 1, 2 or 3")
        if not re.match(r"^https://\S+$", str(p.get("source_url", ""))):
            errs.append("past-paper: paper.source_url must be a public https URL")
        if not re.match(r"^\d{4}-\d{2}-\d{2}$", str(p.get("retrieved_at", ""))):
            errs.append("past-paper: paper.retrieved_at (YYYY-MM-DD) is required")
    elif p.get("kind") == "sample":
        if p.get("year") is not None or p.get("round") is not None:
            errs.append("sample: a sample paper never carries a year or round")
    else:
        errs.append("paper.kind must be past-paper or sample")
    seen: set[str] = set()
    qs = doc.get("questions") or []
    if not qs:
        errs.append("no questions")
    for q in qs:
        qid = q.get("id", "?")
        if qid in seen:
            errs.append(f"{qid}: duplicate id")
        seen.add(qid)
        for k in ("id", "number", "text_md", "marks", "answer_kind"):
            if q.get(k) in (None, ""):
                errs.append(f"{qid}: {k} is required")
        if not isinstance(q.get("marks"), int) or q.get("marks", 0) <= 0:
            errs.append(f"{qid}: marks must be a positive integer")
        if q.get("answer_kind") not in ANSWER_KINDS:
            errs.append(f"{qid}: answer_kind {q.get('answer_kind')!r} unknown")
        errs.extend(f"{qid}: {e}" for e in _text_rules(q.get("text_md", "")))
        for o in (q.get("choice") or {}).get("options") or []:
            errs.extend(f"{qid} option: {e}" for e in _text_rules(o))
        if humanities.is_humanities(p.get("subject")):
            errs.extend(f"{qid}: {e}" for e in humanities.validate_question(q))
    return errs


def validate_solutions(doc: dict[str, Any], questions: dict[str, Any]) -> list[str]:
    errs: list[str] = []
    if doc.get("schema") != SOLUTIONS_SCHEMA:
        errs.append(f"schema must be {SOLUTIONS_SCHEMA}")
    for k in ("solver", "model", "paper_id"):
        if not doc.get(k):
            errs.append(f"{k} is required")
    if doc.get("paper_id") != questions["paper"]["id"]:
        errs.append(f"paper_id {doc.get('paper_id')!r} does not match {questions['paper']['id']!r}")
    qids = {q["id"] for q in questions["questions"]}
    # physics and chemistry: a formula step's key (`Q = C*V`) is shown and ticked, not computed
    science = questions["paper"].get("subject") in ("physics", "chemistry")
    sols = doc.get("solutions") or {}
    for qid in sols:
        if qid not in qids:
            errs.append(f"{qid}: not a question of this paper")
    for qid, s in sols.items():
        steps = s.get("steps") or []
        if not steps:
            errs.append(f"{qid}: no steps")
        for i, st in enumerate(steps, 1):
            if not st.get("text_md"):
                errs.append(f"{qid} step {i}: text_md is required")
            if not isinstance(st.get("marks"), int) or st["marks"] < 0:
                errs.append(f"{qid} step {i}: marks must be an integer ≥ 0")
            if st.get("key") is not None and not (science and "=" in str(st["key"])):
                try:
                    (parse_equation if "=" in str(st["key"]) else P)(str(st["key"]))
                except ParseError as exc:
                    errs.append(f"{qid} step {i}: key does not parse ({exc})")
            for c in st.get("checks") or []:
                if c.get("type") not in CHECK_TYPES:
                    errs.append(f"{qid} step {i}: check type {c.get('type')!r} unknown")
            errs.extend(f"{qid} step {i}: {e}" for e in _text_rules(st.get("text_md", "")))
        final = s.get("final") or {}
        if final.get("kind") not in ANSWER_KINDS:
            errs.append(f"{qid}: final.kind {final.get('kind')!r} unknown")
        if final.get("kind") == "quantity" and in_unit(qvalue(final), final.get("unit")) is None:
            errs.append(f"{qid}: final quantity {final.get('value')!r} cannot be written in unit {final.get('unit')!r}")
        if final.get("kind") == "chem_equation":
            try:
                parse_chem(str(final.get("value")))
            except ValueError as exc:
                errs.append(f"{qid}: final equation does not read ({exc})")
        for h in s.get("hints") or []:
            errs.extend(f"{qid} hint: {e}" for e in _text_rules(h))
        for st in steps:
            if st.get("accept"):
                errs.extend(f"{qid} accept: {e}" for e in _text_rules(st["accept"]))
        for ce in s.get("common_errors") or []:
            for k in ("error", "why"):
                errs.extend(f"{qid} common error: {e}" for e in _text_rules(str(ce.get(k) or "")))
        if isinstance(final.get("value"), str):
            errs.extend(f"{qid} final: {e}" for e in _text_rules(final["value"]))
        if humanities.is_humanities(questions["paper"].get("subject")) and final.get("kind") not in ("choice", "text"):
            errs.append(f"{qid}: final.kind must be choice or text in this subject")
    return errs


def _text_rules(text: str) -> list[str]:
    out = []
    # Quranic text only verbatim from content/quran, through a {{quran:s:a}} reference (quran.py).
    try:
        out.extend(quran.problems(quran.expand(text)))
    except quran.QuranError as exc:
        out.append(f"verse reference: {exc}")
    if has_indic_digits(text):
        out.append("Arabic-Indic or Persian digits (use 0-9)")
    for w in banned_words(text):
        out.append(f"banned word {w!r}")
    return out

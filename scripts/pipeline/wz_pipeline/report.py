"""Run every check on one paper and write report.json + report.md.

Verdict per question:
  verified      solver A and solver B give the same final answer, the CAS agrees where it can
                compute the answer itself, every machine-checkable step of A holds, and A's marks
                add up to the question's marks.
  needs-review  anything else; the reasons are listed. These go to Zaid's review queue.
Independently, a deterministic 10% of questions is sampled for Zaid's spot check.

Biology, Arabic, English and Islamic education (humanities.py): there is no computer proof, so every item is
needs-review and goes to Zaid. The checks still run and are shown to him: both blind solvers and the question
writer's hidden key name the same option (multiple choice), or say the same short answer after normalising
spelling (short answers); A's key-point marks add up to the question.

Generated sets (paper.generator == "variants.py", always samples) have no second solver: the steps come from
code, not a model. They are held to a different bar instead: the question must have a cas_task, the CAS's own
answer must equal A's, and every marked step must carry a machine check that passes (no note-only steps).
"""
from __future__ import annotations

import hashlib
from datetime import date
from typing import Any

from . import checks, humanities, science
from .cas import Result

SAMPLE_RATE = 10  # percent


def sampled(paper_id: str, qid: str) -> bool:
    h = int(hashlib.sha256(f"{paper_id}:{qid}".encode()).hexdigest(), 16)
    return h % 100 < SAMPLE_RATE


def _run_steps(sol: dict[str, Any] | None, sci: bool = False) -> list[dict[str, Any]]:
    out = []
    for i, st in enumerate((sol or {}).get("steps") or [], 1):
        results = []
        for c in st.get("checks") or []:
            if sci:
                c = science.normalize_check(c, st.get("unit"))
            r = checks.run_check(c)
            results.append({"check": c, **r.as_dict()})
        km = science.key_matches_step({**st, "checks": [science.normalize_check(c, st.get("unit")) for c in st.get("checks") or []]}) if sci else None
        if km is not None:
            results.append({"check": {"type": "key"}, **km.as_dict()})
        out.append({"step": i, "marks": st.get("marks", 0), "has_key": st.get("key") is not None, "results": results})
    return out


def _step_summary(steps: list[dict[str, Any]]) -> dict[str, int]:
    s = {"steps": len(steps), "checked": 0, "passed": 0, "failed": 0, "undecided": 0, "numeric_only": 0}
    for st in steps:
        real = [r for r in st["results"] if r["method"] != "skipped"]
        if not real:
            continue
        s["checked"] += 1
        if any(r["ok"] is False for r in real):
            s["failed"] += 1
        elif any(r["ok"] is None for r in real):
            s["undecided"] += 1
        else:
            s["passed"] += 1
            if any(r["method"] == "numeric" for r in real):
                s["numeric_only"] += 1
    return s


def evaluate_question(q: dict[str, Any], a: dict[str, Any] | None, b: dict[str, Any] | None, paper_id: str,
                      generated: bool = False, paper_subject: str | None = None,
                      judged: dict[str, Any] | None = None) -> dict[str, Any]:
    reasons: list[str] = []
    sci = (paper_subject or "") in ("physics", "chemistry")
    a_steps, b_steps = _run_steps(a, sci), _run_steps(b, sci)
    a_sum, b_sum = _step_summary(a_steps), _step_summary(b_steps)
    if a is None:
        reasons.append("solver A has no solution")
    if generated:
        if not q.get("cas_task") and q.get("answer_kind") not in ("equation", "tuple"):
            reasons.append("generated question without a cas_task: the CAS cannot confirm its answer")
        unproven = [st["step"] for st in a_steps if st["marks"] > 0 and not any(r["ok"] is True for r in st["results"])]
        if unproven:
            reasons.append(f"generated question: marked steps {unproven} have no passing machine check")
    elif b is None:
        reasons.append("solver B has no solution")

    marks_a = sum(st.get("marks", 0) for st in (a or {}).get("steps") or [])
    if a is not None and marks_a != q["marks"]:
        reasons.append(f"A's step marks add to {marks_a}, the question is worth {q['marks']}")

    cas_final: dict[str, Any] | None = None
    cas_a = cas_b = None
    if q.get("cas_task"):
        try:
            cas_final = checks.solve_task(q["cas_task"])
        except Exception as exc:
            reasons.append(f"the CAS could not compute the answer itself ({type(exc).__name__}: {exc})")
        if cas_final:
            ode = q.get("ode") or q["cas_task"].get("ode")
            cas_a = checks.compare_finals((a or {}).get("final"), cas_final, ode) if a else None
            cas_b = checks.compare_finals((b or {}).get("final"), cas_final, ode) if b else None
            if cas_a is not None and cas_a.ok is not True:
                reasons.append(f"A's final answer does not match the CAS ({cas_a.note or cas_a.method})")
            if cas_b is not None and cas_b.ok is not True:
                reasons.append(f"B's final answer does not match the CAS ({cas_b.note or cas_b.method})")

    ab: Result | None = None
    is_proof = q.get("answer_kind") == "proof"
    hum = humanities.is_humanities(paper_subject)
    key_final = humanities.writer_final(q) if hum else None
    key_a = key_b = None
    if hum:
        reasons.append(f"no machine check for {paper_subject}: every item is reviewed by Zaid")
        if key_final:
            key_a = humanities.compare((a or {}).get("final"), key_final) if a else None
            key_b = humanities.compare((b or {}).get("final"), key_final) if b else None
            if judged and key_a is not None and key_final.get("kind") == "text":
                key_a = humanities.judged(key_a, judged.get("1v3"), judged.get("note"))
    if a and b:
        ab = humanities.compare(a.get("final"), b.get("final")) if hum else checks.compare_finals(a.get("final"), b.get("final"), q.get("ode"))
        if hum and judged and (a.get("final") or {}).get("kind") == "text":
            ab = humanities.judged(ab, judged.get("1v2"), judged.get("note"))
            if key_b is not None and key_b.ok is not True and ab.ok and key_a is not None and key_a.ok:
                key_b = Result(True, "judge", "B = A and A = the writer's key, as judged")
        if not is_proof and ab.ok is not True:
            reasons.append(f"A and B disagree on the final answer ({ab.note or ab.method})")
    if key_a is not None and key_a.ok is not True:
        reasons.append(f"A's final answer does not match the question writer's key ({key_a.note or key_a.method})")
    if key_b is not None and key_b.ok is not True:
        reasons.append(f"B's final answer does not match the question writer's key ({key_b.note or key_b.method})")

    # In the humanities a step is a key point the student ticks; it has no computable result by design.
    unkeyed = [] if hum else [n for n, st in enumerate((a or {}).get("steps") or [], 1) if st.get("marks", 0) > 0 and st.get("key") is None]
    if unkeyed:
        reasons.append(f"A's marked steps {unkeyed} have no key, so the self-check can't mark them")
    if a_sum["failed"]:
        reasons.append(f"{a_sum['failed']} of A's steps fail the CAS check")
    if b_sum["failed"]:
        reasons.append(f"{b_sum['failed']} of B's steps fail the CAS check")
    if a_sum["undecided"]:
        reasons.append(f"{a_sum['undecided']} of A's step checks could not be decided")
    if is_proof and a_sum["checked"] == 0:
        reasons.append("proof with no machine-checkable step")
    if (a or {}).get("confidence") == "low" or (b or {}).get("confidence") == "low":
        reasons.append("a solver marked its own confidence low")

    verdict = "needs-review" if reasons else "verified"
    return {
        "id": q["id"],
        "number": q["number"],
        "marks": q["marks"],
        "answer_kind": q.get("answer_kind"),
        "verdict": verdict,
        "reasons": reasons,
        "sampled_for_review": sampled(paper_id, q["id"]),
        "generated": generated,
        "finals": {"A": (a or {}).get("final"), "B": (b or {}).get("final"), "CAS": cas_final, **({"KEY": key_final} if hum else {})},
        "agreement": {
            "A_vs_B": ab.as_dict() if ab else None,
            "A_vs_CAS": cas_a.as_dict() if cas_a else None,
            "B_vs_CAS": cas_b.as_dict() if cas_b else None,
            **({"A_vs_KEY": key_a.as_dict() if key_a else None, "B_vs_KEY": key_b.as_dict() if key_b else None} if hum else {}),
        },
        "steps": {"A": a_sum, "B": b_sum},
        "step_detail": {"A": a_steps, "B": b_steps},
    }


def metrics(items: list[dict[str, Any]]) -> dict[str, Any]:
    finals = [i for i in items if i["answer_kind"] != "proof"]
    with_cas = [i for i in finals if i["agreement"]["A_vs_CAS"] is not None]
    cas_ok = [i for i in with_cas if i["agreement"]["A_vs_CAS"]["ok"] is True]
    with_ab = [i for i in finals if i["agreement"]["A_vs_B"] is not None]
    ab_ok = [i for i in with_ab if i["agreement"]["A_vs_B"]["ok"] is True]

    def confirmed(i: dict[str, Any]) -> bool:
        cas_r = i["agreement"]["A_vs_CAS"]
        key_r = i["agreement"].get("A_vs_KEY")
        if key_r is not None:
            # humanities: A must match the writer's hidden key and solver B
            ab_r = i["agreement"]["A_vs_B"]
            return key_r["ok"] is True and bool(ab_r and ab_r["ok"] is True)
        if i.get("generated") and cas_r is None:
            # A generated equation or pair: proven by its own marked steps (the point checks), all of which passed.
            return i["verdict"] == "verified"
        if cas_r is not None:
            return cas_r["ok"] is True
        ab_r = i["agreement"]["A_vs_B"]
        return bool(ab_r and ab_r["ok"] is True and i["steps"]["A"]["failed"] == 0)

    g1_ok = [i for i in finals if confirmed(i)]
    with_key = [i for i in finals if i["agreement"].get("A_vs_KEY") is not None]
    key_ok = [i for i in with_key if i["agreement"]["A_vs_KEY"]["ok"] is True]
    three = [i for i in key_ok if (i["agreement"]["A_vs_B"] or {}).get("ok") is True]
    steps_checked = sum(i["steps"]["A"]["checked"] for i in items)
    steps_total = sum(i["steps"]["A"]["steps"] for i in items)
    steps_failed = sum(i["steps"]["A"]["failed"] for i in items)
    marked = [st for i in items for st in i["step_detail"]["A"] if st["marks"] > 0]
    keyed = [st for st in marked if st["has_key"]]

    def pct(n: int, d: int) -> float | None:
        return round(100 * n / d, 1) if d else None

    return {
        "questions": len(items),
        "verified": sum(i["verdict"] == "verified" for i in items),
        "needs_review": sum(i["verdict"] == "needs-review" for i in items),
        "sampled_for_review": sum(i["sampled_for_review"] for i in items),
        "review_queue": sum(i["verdict"] == "needs-review" or i["sampled_for_review"] for i in items),
        "g1": {
            "definition": "share of questions with a final answer whose solver-A answer is confirmed: equal to the CAS's own answer where the CAS can compute it, otherwise equal to solver B's with no failing step",
            "confirmed": len(g1_ok), "of": len(finals), "percent": pct(len(g1_ok), len(finals)), "target_percent": 98.0,
            "passes": (pct(len(g1_ok), len(finals)) or 0) >= 98.0,
        },
        "a_vs_cas": {"agree": len(cas_ok), "of": len(with_cas), "percent": pct(len(cas_ok), len(with_cas))},
        "a_vs_b": {"agree": len(ab_ok), "of": len(with_ab), "percent": pct(len(ab_ok), len(with_ab))},
        "a_vs_key": {"agree": len(key_ok), "of": len(with_key), "percent": pct(len(key_ok), len(with_key)),
                     "meaning": "humanities: solver A vs the question writer's hidden answer"},
        "all_three": {"agree": len(three), "of": len(with_key), "percent": pct(len(three), len(with_key)),
                      "meaning": "humanities: writer, solver A and solver B all give the same answer"},
        "steps_A": {"total": steps_total, "machine_checked": steps_checked, "failed": steps_failed,
                    "coverage_percent": pct(steps_checked, steps_total)},
        "rubric_A": {"marked_steps": len(marked), "with_key": len(keyed), "percent": pct(len(keyed), len(marked)),
                     "meaning": "steps a student's line can be marked against by the CAS alone, with no AI call"},
    }


def build(questions: dict[str, Any], sol_a: dict[str, Any] | None, sol_b: dict[str, Any] | None,
          judge: dict[str, Any] | None = None) -> dict[str, Any]:
    pid = questions["paper"]["id"]
    sa = (sol_a or {}).get("solutions") or {}
    sb = (sol_b or {}).get("solutions") or {}
    generated = questions["paper"].get("generator") == "variants.py" and questions["paper"].get("kind") == "sample"
    subj = questions["paper"].get("subject")
    jd = (judge or {}).get("items") or {}
    items = [evaluate_question(q, sa.get(q["id"]), sb.get(q["id"]), pid, generated, subj, jd.get(q["id"])) for q in questions["questions"]]
    return {
        "schema": "wizary.pipeline.report/1",
        "paper": questions["paper"],
        "solvers": {
            "A": {k: (sol_a or {}).get(k) for k in ("model", "prompt", "created_at")},
            "B": {k: (sol_b or {}).get(k) for k in ("model", "prompt", "created_at")},
            **({"judge": {k: judge.get(k) for k in ("model", "created_at", "question")}} if judge else {}),
        },
        "generated_on": date.today().isoformat(),
        "metrics": metrics(items),
        "items": items,
    }


def _fmt_final(f: dict[str, Any] | None) -> str:
    if not f:
        return "none"
    k = f.get("kind")
    if k in ("set",):
        return "{" + ", ".join(str(v) for v in f.get("values", [])) + "}"
    if k == "tuple":
        return "(" + ", ".join(str(v) for v in f.get("values", [])) + ")"
    if k == "proof":
        return "proof"
    return str(f.get("value"))


def to_markdown(rep: dict[str, Any]) -> str:
    p, m = rep["paper"], rep["metrics"]
    title = p.get("title") or p["id"]
    src = p.get("source_url") or "none (sample content)"
    lines = [
        f"# Pipeline report: {title}",
        "",
        f"- Paper: `{p['id']}` ({p['kind']}), source: {src}",
        f"- Solver A: {rep['solvers']['A'].get('model')}; solver B: {rep['solvers']['B'].get('model')}",
        f"- Generated {rep['generated_on']} by `python3 scripts/pipeline/run.py`",
        "",
        "## Numbers",
        "",
        f"- **G1 (target ≥ 98%): {m['g1']['percent']}%**, {m['g1']['confirmed']} of {m['g1']['of']} final answers confirmed ({'passes' if m['g1']['passes'] else 'below target'}).",
        f"- Solver A vs the CAS's own answer: {m['a_vs_cas']['agree']} of {m['a_vs_cas']['of']} ({m['a_vs_cas']['percent']}%).",
        f"- Solver A vs solver B: {m['a_vs_b']['agree']} of {m['a_vs_b']['of']} ({m['a_vs_b']['percent']}%).",
        *([f"- Solver A vs the question writer's hidden answer: {m['a_vs_key']['agree']} of {m['a_vs_key']['of']} ({m['a_vs_key']['percent']}%); all three the same: {m['all_three']['agree']} of {m['all_three']['of']}. No computer proof in this subject, so every item goes to Zaid."] if m['a_vs_key']['of'] else []),
        f"- Solver A's steps: {m['steps_A']['machine_checked']} of {m['steps_A']['total']} machine-checked ({m['steps_A']['coverage_percent']}%), {m['steps_A']['failed']} failed.",
        f"- Cheap-marking rubric: {m['rubric_A']['with_key']} of {m['rubric_A']['marked_steps']} marked steps have a CAS key ({m['rubric_A']['percent']}%).",
        f"- Verdicts: {m['verified']} verified, {m['needs_review']} need review; {m['sampled_for_review']} sampled at random (10%). Zaid's queue: **{m['review_queue']}**.",
        "",
        "## For Zaid: items to review",
        "",
    ]
    queue = [i for i in rep["items"] if i["verdict"] == "needs-review" or i["sampled_for_review"]]
    if not queue:
        lines.append("Nothing to review.")
    for i in queue:
        why = "; ".join(i["reasons"]) if i["reasons"] else "random 10% spot check"
        lines += [
            f"### {i['number']} (`{i['id']}`, {i['marks']} marks): {i['verdict']}",
            "",
            f"- Why: {why}",
            f"- A: `{_fmt_final(i['finals']['A'])}` · B: `{_fmt_final(i['finals']['B'])}` · CAS: `{_fmt_final(i['finals']['CAS'])}`"
            + (f" · writer: `{_fmt_final(i['finals']['KEY'])}`" if i["finals"].get("KEY") else ""),
        ]
        for who in ("A", "B"):
            for st in i["step_detail"][who]:
                for r in st["results"]:
                    if r["ok"] is False or (r["ok"] is None and r["method"] == "error"):
                        lines.append(f"- {who} step {st['step']}: {r.get('note') or r['method']}")
        lines.append("")
    lines += ["## All items", "", "| Question | Marks | Verdict | A | B | CAS | A steps checked |", "|---|---|---|---|---|---|---|"]
    for i in rep["items"]:
        s = i["steps"]["A"]
        lines.append(
            f"| {i['number']} | {i['marks']} | {i['verdict']}{' · sampled' if i['sampled_for_review'] else ''} | `{_fmt_final(i['finals']['A'])}` | `{_fmt_final(i['finals']['B'])}` | `{_fmt_final(i['finals']['CAS'])}` | {s['checked']}/{s['steps']} |"
        )
    lines.append("")
    return "\n".join(lines)

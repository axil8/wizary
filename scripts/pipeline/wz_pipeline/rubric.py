"""rubric.json: what the app stores per question, so marking can run with plain code.

The free self-check (and later the cheap photo reader) never runs SymPy. For every marked step
the pipeline stores the step's `key` twice: as SymPy text, and as numbers the app can compare
with plain arithmetic:

  {"kind": "expr", "vars": ["x"], "points": [{"x": 0.5}, ...], "values": [[re, im], ...]}
      a student's expression is right if it gives the same values at the same points (|Δ| < 1e-6).
  {"kind": "equation", ...same...}
      values of (lhs - rhs); a student's equation is right if its values are a constant non-zero
      multiple of these (so 9x²+25y²=225 matches x²/25+y²/9=1).
  {"kind": "set", "items": [<expr fingerprint>, ...]}   unordered (solutions, roots)
  {"kind": "tuple", "items": [...]}                       ordered (a point, (mean, median))
  {"kind": "none"}                                         prose only: marked from `accept`

Science (physics, chemistry): a step's result is a number in a stated unit. The key stores the number
the student writes (in `unit`, e.g. "uF"), with `tol`: the relative difference the self-check allows (2%),
because the books round answers (SCIENCE_TOL). A balanced equation is stored as the tuple of its
coefficients in written order, so "2, 1, 2" is checkable.

Free variables are sampled at fixed points, so the app and the pipeline agree byte for byte.
"""
from __future__ import annotations

from typing import Any

import sympy as sp

from . import humanities
from .cas import P, ParseError, local_names, parse_equation
from .quran import expand as _q

SCIENCE_TOL = 0.02  # 2%: a student rounding to 2 or 3 significant figures; a wrong formula or power of ten is far outside
SCIENCE = {"physics", "chemistry"}
POINTS = (0.5, 1.3, 2.1)  # each free variable takes these values in turn (shifted per variable)


def _num(v: sp.Basic) -> list[float] | None:
    try:
        c = complex(sp.N(v, 20))
    except Exception:  # booleans, sets, anything without a number
        return None
    import math
    if not (math.isfinite(c.real) and math.isfinite(c.imag)):
        return None  # NaN or infinity never reaches the app
    def r(x: float) -> float:
        # 10 decimal places, but small science values (1.69e-10) keep 10 significant figures instead
        return float(f"{x:.10g}") if 0 < abs(x) < 1e-3 else round(x, 10)

    return [r(c.real), r(c.imag)]


def fingerprint_expr(expr: sp.Basic, kind: str = "expr") -> dict[str, Any]:
    syms = sorted((s for s in expr.free_symbols if s.name not in ("C", "C1")), key=lambda s: s.name)
    consts = [s for s in expr.free_symbols if s.name in ("C", "C1")]
    if consts:  # an antiderivative or ODE family: fix the constant at 0
        expr = expr.subs({c: 0 for c in consts})
    points, values = [], []
    for k in range(len(POINTS) if syms else 1):
        pt = {s.name: POINTS[(k + j) % len(POINTS)] for j, s in enumerate(syms)}
        val = _num(expr.subs({s: sp.Float(pt[s.name]) for s in syms}))
        if val is None:
            continue
        points.append(pt)
        values.append(val)
    return {"kind": kind, "vars": [s.name for s in syms], "points": points, "values": values}


def fingerprint(src: Any) -> dict[str, Any]:
    """Turn a key (SymPy text, or a list for a set) into numbers."""
    names = local_names()
    if src is None:
        return {"kind": "none"}
    if isinstance(src, list):
        return {"kind": "set", "items": [fingerprint(v) for v in src]}
    s = str(src).strip()
    try:
        if "=" in s and not any(op in s for op in ("<=", ">=", "==")):
            return {"sympy": s, **fingerprint_expr(parse_equation(s, names), "equation")}
        e = P(s, names)
    except ParseError as exc:
        return {"kind": "none", "sympy": s, "error": str(exc)}
    if isinstance(e, (set, frozenset, sp.FiniteSet)):
        # a set written as text, e.g. "{-4, 4}": the same as a list key, item by item in a fixed order
        items = sorted((sp.sympify(v) for v in e), key=sp.default_sort_key)
        return {"sympy": s, "kind": "set", "items": [fingerprint(str(v)) for v in items]}
    if isinstance(e, (sp.Tuple, tuple)) or isinstance(e, sp.Point):
        return {"sympy": s, "kind": "tuple", "items": [fingerprint_expr(sp.sympify(v)) for v in e]}
    if isinstance(e, (sp.Rel, sp.And, sp.Or)) and len(e.free_symbols) == 1:
        from .checks import _ineq_set
        e = _ineq_set(e, next(iter(e.free_symbols)))
    if isinstance(e, sp.Set):
        return {"sympy": s, **interval_fingerprint(e)}
    if isinstance(e, sp.logic.boolalg.BooleanAtom):
        return {"kind": "none", "sympy": s, "error": "the key is a true/false statement, not a value"}
    return {"sympy": s, **fingerprint_expr(e)}


def _end(v: sp.Basic) -> float | str:
    if v in (sp.oo, -sp.oo):
        return "inf" if v == sp.oo else "-inf"
    return round(float(v), 10)


def interval_fingerprint(st: sp.Set) -> dict[str, Any]:
    """A union of intervals as plain numbers: [{lo, hi, lo_open, hi_open}], or points for a finite set."""
    parts = list(st.args) if isinstance(st, sp.Union) else [st]
    out = []
    for p in parts:
        if isinstance(p, sp.Interval):
            out.append({"lo": _end(p.start), "hi": _end(p.end), "lo_open": bool(p.left_open), "hi_open": bool(p.right_open)})
        elif isinstance(p, sp.FiniteSet):
            out.extend({"lo": _end(x), "hi": _end(x), "lo_open": False, "hi_open": False} for x in p)
        else:
            return {"kind": "none", "error": f"unsupported set {p}"}
    return {"kind": "interval", "parts": out}


def _science(fp: dict[str, Any], unit: str | None) -> dict[str, Any]:
    """Rounded numbers: add the tolerance (and the unit to show) to every numeric part of a key."""
    if fp.get("kind") in ("expr", "equation"):
        fp = {**fp, "tol": SCIENCE_TOL}
        if unit:
            fp["unit"] = unit
    elif fp.get("kind") in ("set", "tuple"):
        fp = {**fp, "items": [_science(i, None) for i in fp["items"]]}
        if unit:
            fp["unit"] = unit
    return fp


def final_fingerprint(final: dict[str, Any] | None) -> dict[str, Any]:
    if not final:
        return {"kind": "none"}
    k = final.get("kind")
    if k == "quantity":
        from .science import in_unit, qvalue
        num = in_unit(qvalue(final), final.get("unit"))
        if num is None:
            return {"kind": "none", "error": "quantity has no unit to write it in"}
        fp = fingerprint_expr(sp.Float(num))
        fp["sympy"] = str(final.get("value"))
        return _science(fp, final.get("unit"))
    if k == "chem_equation":
        from .science import coefficients
        try:
            cs = coefficients(str(final.get("value")))
        except ValueError as exc:
            return {"kind": "none", "error": str(exc)}
        return {"kind": "tuple", "sympy": str(final.get("value")), "items": [fingerprint_expr(sp.Integer(c)) for c in cs]}
    if k == "set":
        return {"kind": "set", "items": [
            {"kind": "tuple", "items": [fingerprint(x) for x in v]} if isinstance(v, list) else fingerprint(v)
            for v in final.get("values", [])]}
    if k == "tuple":
        return {"kind": "tuple", "items": [fingerprint(v) for v in final.get("values", [])]}
    if k in ("value", "antiderivative"):
        return fingerprint(final.get("value"))
    if k == "equation":
        return fingerprint(final.get("value"))
    if k == "interval":
        try:
            return {"sympy": final.get("value"), **interval_fingerprint(P(final.get("value"), local_names()))}
        except ParseError as exc:
            return {"kind": "none", "error": str(exc)}
    if k == "ode_solution":
        rhs = str(final.get("value", "")).split("=", 1)[-1]
        return fingerprint(rhs)
    return {"kind": "none"}


def build(questions: dict[str, Any], sol_a: dict[str, Any] | None, rep: dict[str, Any]) -> dict[str, Any]:
    """One entry per question: steps with keys and fingerprints, hints, common errors, verdict."""
    sa = (sol_a or {}).get("solutions") or {}
    verdicts = {i["id"]: i for i in rep["items"]}
    science = questions["paper"].get("subject") in SCIENCE
    out = []
    for q in questions["questions"]:
        s = sa.get(q["id"])
        v = verdicts.get(q["id"], {})
        if not s:
            continue
        steps = []
        for n, st in enumerate(s.get("steps") or [], 1):
            key = fingerprint(st.get("key")) if st.get("key") is not None else {"kind": "none"}
            if science and "=" in str(st.get("key", "")):
                # a formula (Q = C*V): its letters are quantities, not unknowns, so the student ticks it
                key = {"kind": "none", "sympy": str(st["key"])}
            if science and key.get("vars"):
                # letters in a science key are a formula or a chemical (C6H12O6), not unknowns: ticked
                key = {"kind": "none", "sympy": str(st["key"])}
            if science:
                key = _science(key, st.get("unit"))
            steps.append({
                "ord": n,
                "marks": st.get("marks", 0),
                "text_md": _q(st["text_md"]),
                "accept": _q(st["accept"]) if st.get("accept") else st.get("accept"),
                "key": key,
            })
        out.append({
            "question_id": q["id"],
            "number": q["number"],
            "marks": q["marks"],
            "verdict": v.get("verdict"),
            "sampled_for_review": v.get("sampled_for_review"),
            "reasons": v.get("reasons", []),
            "final": {"answer": s.get("final"), "check": final_fingerprint(s.get("final"))},
            "steps": steps,
            "hints": [_q(h) for h in s.get("hints") or []],
            "common_errors": [{k: _q(v) if k in ("error", "why") and isinstance(v, str) else v for k, v in e.items()} for e in s.get("common_errors") or []],
            # Quran references put in verbatim (quran.py); the multiple-choice key the self-check uses
            **({"text_md": _q(q["text_md"])} if "{{quran:" in q.get("text_md", "") else {}),
            **({"choice": {"options": [_q(o) for o in q["choice"]["options"]], "correct": q["choice"]["correct"]}} if humanities.is_humanities(questions["paper"].get("subject")) and q.get("choice") else {}),
            "mark_split_note": "توزيع درجات تقريبي على نمط الوزاري",
        })
    return {
        "schema": "wizary.pipeline.rubric/1",
        "paper": questions["paper"],
        "points_rule": "each free variable takes POINTS[(k + j) % 3] at sample k, where j is its index in vars (sorted by name); POINTS = [0.5, 1.3, 2.1]",
        "items": out,
    }

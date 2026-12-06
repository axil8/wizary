"""Step checks, the CAS's own answer to a question (cas_task), and final-answer comparison.

A step check is a claim a solver makes inside a step, written so SymPy can test it:

  {"type": "equal", "lhs": "sqrt(50)", "rhs": "5*sqrt(2)"}
  {"type": "chain", "exprs": ["(x-3)*(x+3)", "x**2-9"]}
  {"type": "solve", "equation": "x**2-5*x+6 = 0", "var": "x", "solutions": ["2", "3"]}
  {"type": "derivative", "f": "x**3", "var": "x", "result": "3*x**2"}
  {"type": "integral", "f": "2*x", "var": "x", "lower": "0", "upper": "1", "result": "1"}
  {"type": "integral", "f": "2*x", "var": "x", "result": "x**2"}          (antiderivative: checked by differentiating)
  {"type": "limit", "f": "sin(x)/x", "var": "x", "to": "0", "result": "1"}
  {"type": "eval", "expr": "2*a+1", "subs": {"a": "3"}, "result": "7"}
  {"type": "inequality", "ineq": "3*x-7 < 5*x+1", "var": "x", "solution": "Interval.open(-4, oo)"}
  {"type": "satisfies", "equation": "x**2/25 + y**2/9 = 1", "subs": {"x": "5", "y": "0"}}
  {"type": "ode", "ode": "Derivative(Y(x), x) - 2*x", "solution": "Y(x) = x**2 + C1"}
  {"type": "equation_equiv", "lhs": "y - 3 = 2*(x - 2)", "rhs": "y = 2*x - 1"}
  {"type": "units", "expr": "2*kg * 3*m/s**2", "result": "6*N"}              (physics, science.py)
  {"type": "balanced", "equation": "2H2 + O2 -> 2H2O"}                      (chemistry, science.py)
  {"type": "dimensions", "formula": "Q = C*V", "units": {"Q": "C", "C": "F", "V": "V"}}   (physics)
  {"type": "molar_mass", "formula": "H2SO4", "result": "98"}                (chemistry)
  {"type": "stoich", "equation": "...", "given": {"H2": "4*g"}, "find": "H2O", "unit": "g", "result": "36*g"}
  {"type": "approx", "expr": "-log(2*10**-3, 10)", "result": "2.70"}       (a rounded number)

A cas_task is the same shape without the answer: the CAS computes it from the question alone.
"""
from __future__ import annotations

from typing import Any

import sympy as sp

from . import cas, science
from .cas import P, Result, local_names


def _var(name: str | None, names: dict[str, Any]) -> sp.Symbol:
    # the same symbol the parser makes for a name it does not know (no assumptions), so subs and solve find it
    return names.get(name or "x") or sp.Symbol(name or "x")


def _solve_set(equation: str, var: str | None, domain: str, names: dict[str, Any]) -> list[sp.Basic]:
    v = _var(var, names)
    names = {**names, v.name: v}  # an unknown named A or Z is the same symbol in the equation
    expr = cas.parse_equation(equation, names)
    dom = sp.S.Complexes if domain == "complex" else sp.S.Reals
    if domain == "complex":
        v = sp.Symbol(v.name)
        expr = expr.subs(_var(var, names), v)
    sol = sp.solveset(expr, v, domain=dom)
    if not isinstance(sol, sp.FiniteSet):
        raise ValueError(f"not a finite solution set: {sol}")
    return list(sol)


def _ineq_set(rel: sp.Basic, v: sp.Symbol) -> sp.Set:
    """Solution set of an inequality, or of several joined with & / |."""
    if isinstance(rel, sp.And):
        return sp.Intersection(*[_ineq_set(r, v) for r in rel.args])
    if isinstance(rel, sp.Or):
        return sp.Union(*[_ineq_set(r, v) for r in rel.args])
    return sp.solve_univariate_inequality(rel, v, relational=False)


def run_check(check: dict[str, Any]) -> Result:
    """Run one step check. Unknown types are skipped, not failed."""
    names = local_names()
    t = check.get("type")
    try:
        if t == "equal":
            return cas.equal(check["lhs"], check["rhs"], names)
        if t == "chain":
            exprs = check["exprs"]
            if len(exprs) < 2:
                return Result(None, "error", "chain needs two or more expressions")
            weakest = "symbolic"
            for a, b in zip(exprs, exprs[1:]):
                r = cas.equal(a, b, names)
                if not r.ok:
                    return Result(r.ok, r.method, f"chain breaks: {a} → {b}. {r.note}".strip())
                if r.method == "numeric":
                    weakest = "numeric"
            return Result(True, weakest)
        if t == "equation_equiv":
            return cas.equations_equivalent(check["lhs"], check["rhs"], names)
        if t == "solve":
            got = _solve_set(check["equation"], check.get("var"), check.get("domain", "real"), names)
            return cas.sets_equal([str(g) for g in got], check["solutions"], names)
        if t == "derivative":
            v = _var(check.get("var"), names)
            d = sp.diff(P(check["f"], names), v, int(check.get("order", 1)))
            return cas.equal(d, P(check["result"], names), names)
        if t == "integral":
            v = _var(check.get("var"), names)
            f = P(check["f"], names)
            res = P(check["result"], names)
            if "lower" in check and "upper" in check:
                val = sp.integrate(f, (v, P(check["lower"], names), P(check["upper"], names)))
                return cas.equal(val, res, names)
            # antiderivative: d/dx(result) == f (any constant is fine)
            r = cas.equal(sp.diff(res, v), f, names)
            return Result(r.ok, r.method, r.note or "checked by differentiating the antiderivative")
        if t == "limit":
            v = _var(check.get("var"), names)
            val = sp.limit(P(check["f"], names), v, P(check["to"], names), check.get("dir", "+-"))
            return cas.equal(val, P(check["result"], names), names)
        if t == "eval":
            subs = {_var(k, names): P(v, names) for k, v in check.get("subs", {}).items()}
            return cas.equal(P(check["expr"], names).subs(subs), P(check["result"], names), names)
        if t == "satisfies":
            subs = {_var(k, names): P(v, names) for k, v in check.get("subs", {}).items()}
            expr = cas.parse_equation(check["equation"], names).subs(subs)
            return cas.equal(expr, sp.Integer(0), names)
        if t == "inequality":
            v = _var(check.get("var"), names)
            rel = P(check["ineq"], names)
            got = _ineq_set(rel, v)
            return cas.sets_equal_expr(str(got), check["solution"], names)
        if t == "ode":
            return _check_ode(check["ode"], check["solution"], names)
        if t == "units":
            return science.quantities_equal(str(check["expr"]), str(check["result"]), check.get("tol", science.TOL))
        if t == "dimensions":
            return science.dimensions(check["formula"], check["units"])
        if t == "balanced":
            return science.balanced(check["equation"])
        if t == "molar_mass":
            return science.check_molar_mass(check)
        if t == "stoich":
            return science.check_stoich(check)
        if t == "approx":
            return science.approx(str(check["expr"]), str(check["result"]), check.get("tol", science.TOL))
        if t == "approx_chain":
            return science.approx_chain([str(e) for e in check["exprs"]], check.get("tol", science.TOL))
        if t == "note":
            return Result(None, "skipped", "prose step, nothing to compute")
        return Result(None, "skipped", f"unknown check type {t!r}")
    except KeyError as exc:
        return Result(None, "error", f"check {t!r} is missing {exc}")
    except Exception as exc:
        return Result(None, "error", f"{t}: {type(exc).__name__}: {exc}")


def _check_ode(ode: str, solution: str, names: dict[str, Any]) -> Result:
    eq = cas.parse_equation(ode, names)
    sol_src = solution.replace("y(x)", "Y(x)")
    if "=" in sol_src:
        lhs, rhs = sol_src.split("=", 1)
        sol = sp.Eq(P(lhs, names), P(rhs, names))
    else:
        sol = sp.Eq(names["Y"](names["x"]), P(sol_src, names))
    ok, residue = sp.checkodesol(eq, sol)
    return Result(bool(ok), "ode", "" if ok else f"does not satisfy the ODE (residue {residue})")


# ---------- the CAS's own answer ----------

def solve_task(task: dict[str, Any]) -> dict[str, Any]:
    """Compute the answer to a question from its cas_task alone. Returns a `final` object."""
    sci = science.solve_task(task)
    if sci is not None:
        return sci
    names = local_names()
    t = task["type"]
    if t == "solve":
        vals = _solve_set(task["equation"], task.get("var"), task.get("domain", "real"), names)
        return {"kind": "set", "values": [str(v) for v in vals]}
    if t == "solve_system":
        vs = [_var(v, names) for v in task["vars"]]
        eqs = [cas.parse_equation(e, names) for e in task["equations"]]
        sols = sp.solve(eqs, vs, dict=True)
        return {"kind": "set", "values": [[str(s[v]) for v in vs] for s in sols]}
    if t == "simplify":
        return {"kind": "value", "value": str(sp.simplify(P(task["expr"], names)))}
    if t == "factor":
        return {"kind": "value", "value": str(sp.factor(P(task["expr"], names)))}
    if t == "derivative":
        v = _var(task.get("var"), names)
        return {"kind": "value", "value": str(sp.diff(P(task["f"], names), v, int(task.get("order", 1))))}
    if t == "integral":
        v = _var(task.get("var"), names)
        f = P(task["f"], names)
        if "lower" in task:
            return {"kind": "value", "value": str(sp.simplify(sp.integrate(f, (v, P(task["lower"], names), P(task["upper"], names)))))}
        return {"kind": "antiderivative", "value": str(sp.integrate(f, v)), "var": v.name}
    if t == "area_between":
        v = _var(task.get("var"), names)
        f, g = P(task["f"], names), P(task.get("g", "0"), names)
        a, b = P(task["lower"], names), P(task["upper"], names)
        crossings = [c for c in sp.solveset(f - g, v, sp.Interval(a, b)) if c.is_real]
        pts = sorted({a, b, *crossings}, key=lambda q: float(q))
        area = sum(sp.Abs(sp.integrate(f - g, (v, p, q))) for p, q in zip(pts, pts[1:]))
        return {"kind": "value", "value": str(sp.nsimplify(sp.simplify(area)))}
    if t == "limit":
        v = _var(task.get("var"), names)
        return {"kind": "value", "value": str(sp.limit(P(task["f"], names), v, P(task["to"], names)))}
    if t == "eval":
        subs = {_var(k, names): P(v, names) for k, v in task.get("subs", {}).items()}
        return {"kind": "value", "value": str(sp.simplify(P(task["expr"], names).subs(subs)))}
    if t == "inequality":
        v = _var(task.get("var"), names)
        got = _ineq_set(P(task["ineq"], names), v)
        return {"kind": "interval", "value": str(got)}
    if t == "ode":
        eq = cas.parse_equation(task["ode"], names)
        sol = sp.dsolve(eq, names["Y"](names["x"]))
        return {"kind": "ode_solution", "value": f"Y(x) = {sol.rhs}", "ode": task["ode"]}
    if t == "extrema":
        v = _var(task.get("var"), names)
        f = P(task["f"], names)
        crit = sp.solveset(sp.diff(f, v), v, sp.S.Reals)
        if not isinstance(crit, sp.FiniteSet):
            raise ValueError(f"critical points not finite: {crit}")
        return {"kind": "set", "values": [[str(c), str(sp.simplify(f.subs(v, c)))] for c in crit]}
    raise ValueError(f"unknown cas_task type {t!r}")


# ---------- comparing two final answers ----------

def compare_finals(a: dict[str, Any] | None, b: dict[str, Any] | None, ode: str | None = None) -> Result:
    """Do two `final` objects say the same thing? Kinds: value, set, interval, equation,
    antiderivative, ode_solution, tuple, choice, text, proof."""
    if not a or not b:
        return Result(None, "skipped", "a final answer is missing")
    ka, kb = a.get("kind"), b.get("kind")
    names = local_names()
    if ka == "proof" or kb == "proof":
        return Result(None, "skipped", "proof: no final value to compare; steps are checked instead")
    if {ka, kb} == {"value", "set"}:  # one value vs a set of one
        va = a if ka == "set" else {"kind": "set", "values": [a["value"]]}
        vb = b if kb == "set" else {"kind": "set", "values": [b["value"]]}
        return cas.sets_equal(va["values"], vb["values"], names)
    if {ka, kb} == {"value", "quantity"}:  # a pure number written either way
        return science.quantities_equal(science.qvalue(a), science.qvalue(b))
    if ka != kb:
        if {ka, kb} <= {"interval", "set"}:
            pass
        else:
            return Result(False, "symbolic", f"different kinds of answer: {ka} vs {kb}")
    if ka == "value":
        return cas.equal(a["value"], b["value"], names)
    if ka == "tuple":
        return cas.sets_equal([a["values"]], [b["values"]], names)
    if ka == "set":
        if kb == "interval":
            return cas.sets_equal_expr(f"FiniteSet({', '.join(a['values'])})", b["value"], names)
        return cas.sets_equal(a["values"], b["values"], names)
    if ka == "interval":
        other = b["value"] if kb == "interval" else f"FiniteSet({', '.join(b['values'])})"
        return cas.sets_equal_expr(a["value"], other, names)
    if ka == "equation":
        return cas.equations_equivalent(a["value"], b["value"], names)
    if ka == "antiderivative":
        v = _var(a.get("var") or b.get("var"), names)
        d = sp.diff(P(a["value"], names) - P(b["value"], names), v)
        r = cas.equal(d, sp.Integer(0), names)
        return Result(r.ok, r.method, "antiderivatives differ by a constant" if r.ok else "antiderivatives differ by more than a constant")
    if ka == "ode_solution":
        o = ode or a.get("ode") or b.get("ode")
        if not o:
            return Result(None, "error", "ode_solution needs the ODE to compare")
        ra, rb = _check_ode(o, a["value"], names), _check_ode(o, b["value"], names)
        if ra.ok and rb.ok:
            return Result(True, "ode", "both satisfy the ODE")
        return Result(False, "ode", f"A: {ra.note or 'ok'}; B: {rb.note or 'ok'}")
    if ka == "quantity":
        return science.quantities_equal(science.qvalue(a), science.qvalue(b))
    if ka == "chem_equation":
        return science.same_reaction(a["value"], b["value"])
    if ka in ("choice", "text"):
        same = str(a.get("value", "")).strip() == str(b.get("value", "")).strip()
        return Result(same, "text", "" if same else f"{a.get('value')} vs {b.get('value')}")
    return Result(None, "skipped", f"unknown answer kind {ka!r}")

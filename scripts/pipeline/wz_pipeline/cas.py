"""The symbolic maths check (CAS). Pure SymPy, no network.

Every function here answers one question with a `Result`: did it hold, how was it shown
(symbolic proof or numeric sampling), and a short note for the disagreement report.

Expressions are written in SymPy syntax (`2*sqrt(2)`, `x**2`, `exp(x)`, `log(x)`), never LaTeX.
`i` is the imaginary unit, `e` is Euler's number, `ln` is the natural log.
"""
from __future__ import annotations

import random
import re
from dataclasses import dataclass, field
from typing import Any

import sympy as sp
from sympy.parsing.sympy_parser import (
    convert_xor,
    implicit_multiplication_application,
    parse_expr,
    standard_transformations,
)

TRANSFORMS = standard_transformations + (implicit_multiplication_application, convert_xor)
_FORBIDDEN = re.compile(r"__|\bimport\b|\blambda\b|\bexec\b|\beval\b|(?<!\.)\bopen\b|[;`]")

# Symbols the papers use. Everything is real unless the step says otherwise; `z` is complex.
_x, _y, _t, _r, _k, _a, _b, _c, _n, _m = sp.symbols("x y t r k a b c n m", real=True)
_z = sp.Symbol("z")
_Y = sp.Function("y")


def local_names(extra: dict[str, Any] | None = None) -> dict[str, Any]:
    names: dict[str, Any] = {
        "x": _x, "y": _y, "t": _t, "r": _r, "k": _k, "a": _a, "b": _b, "c": _c, "n": _n, "m": _m,
        "z": _z, "i": sp.I, "I": sp.I, "e": sp.E, "E": sp.E, "pi": sp.pi, "oo": sp.oo,
        "ln": sp.log, "log": sp.log, "sqrt": sp.sqrt, "root": sp.root, "Abs": sp.Abs, "abs": sp.Abs,
        "sin": sp.sin, "cos": sp.cos, "tan": sp.tan, "cot": sp.cot, "sec": sp.sec, "csc": sp.csc,
        "asin": sp.asin, "acos": sp.acos, "atan": sp.atan, "exp": sp.exp,
        "Interval": sp.Interval, "Union": sp.Union, "FiniteSet": sp.FiniteSet, "Reals": sp.S.Reals,
        "Eq": sp.Eq, "Derivative": sp.Derivative, "diff": sp.diff, "Integral": sp.Integral,
        "Rational": sp.Rational, "re": sp.re, "im": sp.im, "conjugate": sp.conjugate, "arg": sp.arg,
        "C1": sp.Symbol("C1"), "C": sp.Symbol("C"), "deg": sp.pi / 180,
        "Y": _Y, "Point": sp.Point, "Matrix": sp.Matrix,
    }
    if extra:
        names.update(extra)
    return names


class ParseError(ValueError):
    pass


def P(src: Any, names: dict[str, Any] | None = None) -> sp.Basic:
    """Parse one SymPy-syntax string (or a number) into an expression."""
    if isinstance(src, (int, float)):
        return sp.nsimplify(src)
    if not isinstance(src, str) or not src.strip():
        raise ParseError(f"empty or non-string expression: {src!r}")
    if _FORBIDDEN.search(src):
        raise ParseError(f"refused expression: {src!r}")
    s = src.strip().replace("^", "**").replace("−", "-").replace("×", "*").replace("÷", "/")
    try:
        return parse_expr(s, local_dict=names or local_names(), transformations=TRANSFORMS, evaluate=True)
    except Exception as exc:  # SymPy raises many kinds
        raise ParseError(f"cannot parse {src!r}: {exc}") from exc


def parse_equation(src: str, names: dict[str, Any] | None = None) -> sp.Expr:
    """`lhs = rhs` (or a bare expression meaning `= 0`) → lhs - rhs."""
    if "==" in src:
        src = src.replace("==", "=")
    if src.count("=") == 1 and not any(op in src for op in ("<=", ">=", "!=")):
        lhs, rhs = src.split("=")
        try:
            return sp.together(P(lhs, names) - P(rhs, names))
        except TypeError as exc:  # a letter that names a SymPy object (Q, S, N …), not a number
            raise ParseError(f"cannot read {src!r} as an equation: {exc}") from exc
    return P(src, names)


@dataclass
class Result:
    ok: bool | None  # None = could not decide
    method: str  # 'symbolic', 'numeric', 'set', 'ode', 'skipped', 'error'
    note: str = ""
    detail: dict[str, Any] = field(default_factory=dict)

    def as_dict(self) -> dict[str, Any]:
        d = {"ok": self.ok, "method": self.method}
        if self.note:
            d["note"] = self.note
        if self.detail:
            d["detail"] = self.detail
        return d


# ---------- equivalence ----------

def _numeric_zero(expr: sp.Expr, trials: int = 12, seed: int = 7) -> bool | None:
    """Sample free symbols at random points; None if it can't evaluate anywhere."""
    syms = sorted(expr.free_symbols, key=lambda s: s.name)
    rng = random.Random(seed)
    hits = 0
    for _ in range(trials * 3):
        subs = {s: sp.Float(rng.uniform(0.3, 2.7)) for s in syms}
        try:
            v = complex(sp.N(expr.subs(subs), 30))
        except (TypeError, ValueError, ZeroDivisionError):
            continue
        if v != v:  # nan
            continue
        if abs(v) > 1e-8 * max(1.0, 1.0):
            return False
        hits += 1
        if hits >= trials:
            break
    return True if hits >= 3 else None


def equal(a: Any, b: Any, names: dict[str, Any] | None = None) -> Result:
    """Are two expressions equal for all values of their variables?"""
    try:
        ea, eb = (P(a, names) if not isinstance(a, sp.Basic) else a), (P(b, names) if not isinstance(b, sp.Basic) else b)
    except ParseError as exc:
        return Result(None, "error", str(exc))
    diff = ea - eb
    try:
        if sp.simplify(diff) == 0:
            return Result(True, "symbolic")
        if sp.simplify(sp.expand_complex(sp.expand(diff))) == 0:
            return Result(True, "symbolic")
    except Exception:
        pass
    num = _numeric_zero(diff)
    if num is True:
        return Result(True, "numeric", "equal at sampled points, not proved symbolically")
    if num is False:
        return Result(False, "numeric", f"{a} ≠ {b}")
    return Result(None, "error", f"could not compare {a} and {b}")


def equations_equivalent(a: str, b: str, names: dict[str, Any] | None = None) -> Result:
    """Two equations describe the same curve/relation: (l1-r1) is a non-zero constant multiple of (l2-r2)."""
    try:
        ea, eb = parse_equation(a, names), parse_equation(b, names)
    except ParseError as exc:
        return Result(None, "error", str(exc))
    if sp.simplify(ea) == 0 or sp.simplify(eb) == 0:
        return Result(sp.simplify(ea) == sp.simplify(eb), "symbolic")
    ratio = sp.simplify(ea / eb)
    if ratio.free_symbols == set() and ratio != 0:
        return Result(True, "symbolic", f"same equation up to factor {ratio}")
    num, den = sp.fraction(sp.together(ea))
    num2, den2 = sp.fraction(sp.together(eb))
    r2 = sp.simplify(sp.expand(num) / sp.expand(num2))
    if r2.free_symbols == set() and r2 != 0:
        return Result(True, "symbolic", f"same equation after clearing denominators (factor {r2})")
    return Result(False, "symbolic", f"{a} is not a multiple of {b}")


def _to_set(values: list[Any], names: dict[str, Any] | None = None) -> list[sp.Basic]:
    out = []
    for v in values:
        if isinstance(v, (list, tuple)):
            out.append(sp.Tuple(*[P(x, names) for x in v]))
        else:
            out.append(P(v, names))
    return out


def sets_equal(a: list[Any], b: list[Any], names: dict[str, Any] | None = None) -> Result:
    """Unordered finite sets of values (or tuples, e.g. points), each matched by `equal`."""
    try:
        sa, sb = _to_set(a, names), _to_set(b, names)
    except ParseError as exc:
        return Result(None, "error", str(exc))
    if len(sa) != len(sb):
        return Result(False, "set", f"{len(sa)} values vs {len(sb)}")
    remaining = list(sb)
    weakest = "symbolic"
    for va in sa:
        match = None
        for vb in remaining:
            if isinstance(va, sp.Tuple) != isinstance(vb, sp.Tuple):
                continue
            if isinstance(va, sp.Tuple):
                if len(va) != len(vb):
                    continue
                rs = [equal(p, q) for p, q in zip(va, vb)]
                if all(r.ok for r in rs):
                    match = vb
                    if any(r.method == "numeric" for r in rs):
                        weakest = "numeric"
                    break
            else:
                r = equal(va, vb)
                if r.ok:
                    match = vb
                    if r.method == "numeric":
                        weakest = "numeric"
                    break
        if match is None:
            return Result(False, "set", f"{va} has no match")
        remaining.remove(match)
    return Result(True, weakest)


def sets_equal_expr(a: str, b: str, names: dict[str, Any] | None = None) -> Result:
    """Compare SymPy set expressions such as Interval.open(-4, oo) or Union(...)."""
    try:
        sa, sb = P(a, names), P(b, names)
        same = sp.simplify(sp.Complement(sa, sb)) == sp.S.EmptySet and sp.simplify(sp.Complement(sb, sa)) == sp.S.EmptySet
        return Result(bool(same), "symbolic", "" if same else f"{a} ≠ {b}")
    except Exception as exc:
        return Result(None, "error", f"cannot compare sets {a}, {b}: {exc}")

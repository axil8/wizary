"""Checks for physics and chemistry: quantities with units, and balanced chemical equations.

  {"type": "units", "expr": "2*kilogram * 3*meter/second**2", "result": "6*newton"}
  {"type": "balanced", "equation": "2H2 + O2 -> 2H2O"}
  final {"kind": "quantity", "value": "6*newton"}
"""
from __future__ import annotations

import re
from collections import Counter
from typing import Any

import sympy as sp
from sympy.physics import units as u

from .cas import P, ParseError, Result

UNIT_NAMES: dict[str, Any] = {
    n: getattr(u, n)
    for n in (
        "meter", "centimeter", "millimeter", "kilometer", "second", "minute", "hour", "kilogram", "gram",
        "newton", "joule", "watt", "volt", "ampere", "ohm", "coulomb", "hertz", "pascal", "kelvin", "mole",
        "tesla", "weber", "henry", "farad", "liter", "electronvolt", "degree",
    )
}
UNIT_NAMES.update({"m": u.meter, "s": u.second, "kg": u.kilogram, "g": u.gram, "N": u.newton, "J": u.joule,
                   "W": u.watt, "V": u.volt, "A": u.ampere, "C": u.coulomb, "Hz": u.hertz, "Pa": u.pascal,
                   "K": u.kelvin, "mol": u.mole, "cm": u.centimeter, "km": u.kilometer, "L": u.liter,
                   "T": u.tesla, "kJ": u.kilo * u.joule, "F": u.farad, "H": u.henry, "eV": u.electronvolt})
_SI = [u.kilogram, u.meter, u.second, u.ampere, u.kelvin, u.mole]


def _q(src: str) -> sp.Expr:
    from .cas import local_names

    names = local_names(UNIT_NAMES)
    return P(src, names)


def quantities_equal(a: str, b: str) -> Result:
    try:
        qa, qb = _q(a), _q(b)
    except ParseError as exc:
        return Result(None, "error", str(exc))
    if qb == 0:
        return Result(None, "error", "result is zero")
    ratio = sp.simplify(u.convert_to(qa / qb, _SI))
    if ratio.atoms(u.Quantity) or ratio.free_symbols:
        return Result(False, "units", f"different units or dimensions: {a} vs {b}")
    if abs(float(ratio) - 1) < 1e-9:
        return Result(True, "units")
    return Result(False, "units", f"{a} is {ratio} times {b}")


_TOKEN = re.compile(r"([A-Z][a-z]?)(\d*)|(\()|(\))(\d*)")


def formula_atoms(formula: str) -> Counter:
    """Count atoms in one formula, e.g. Ca(OH)2 or CuSO4·5H2O (charges like ^2+ are ignored)."""
    total: Counter = Counter()
    for part in re.split(r"[·.*]", re.sub(r"\^?[0-9]*[+-]$", "", formula.strip())):
        m = re.match(r"^(\d+)(.*)$", part)
        mult, body = (int(m.group(1)), m.group(2)) if m else (1, part)
        stack: list[Counter] = [Counter()]
        pos = 0
        while pos < len(body):
            t = _TOKEN.match(body, pos)
            if not t:
                raise ValueError(f"cannot read formula {formula!r} at {body[pos:]!r}")
            if t.group(1):
                stack[-1][t.group(1)] += int(t.group(2) or 1)
            elif t.group(3):
                stack.append(Counter())
            else:
                inner = stack.pop()
                k = int(t.group(5) or 1)
                for el, n in inner.items():
                    stack[-1][el] += n * k
            pos = t.end()
        for el, n in stack[0].items():
            total[el] += n * mult
    return total


def _side(side: str) -> Counter:
    total: Counter = Counter()
    for term in side.split(" + "):
        term = term.strip()
        if not term:
            continue
        m = re.match(r"^(\d+)\s*(.+)$", term)
        coef, f = (int(m.group(1)), m.group(2)) if m else (1, term)
        for el, n in formula_atoms(f).items():
            total[el] += coef * n
    return total


def balanced(equation: str) -> Result:
    eq = equation.replace("→", "->").replace("⟶", "->").replace("=", "->")
    if "->" not in eq:
        return Result(None, "error", "no arrow in the equation")
    lhs, rhs = eq.split("->", 1)
    try:
        left, right = _side(lhs), _side(rhs)
    except ValueError as exc:
        return Result(None, "error", str(exc))
    if left == right:
        return Result(True, "atoms")
    diff = {el: (left[el], right[el]) for el in set(left) | set(right) if left[el] != right[el]}
    return Result(False, "atoms", f"not balanced: {diff}")

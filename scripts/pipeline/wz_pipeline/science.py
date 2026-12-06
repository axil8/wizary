"""Checks for physics and chemistry. Pure SymPy and plain Python, no network.

Physics
  {"type": "units", "expr": "2*kg * 3*m/s**2", "result": "6*N"}            same quantity, same dimensions
  {"type": "dimensions", "formula": "X_L = 2*pi*f*L", "units": {"X_L": "ohm", "f": "Hz", "L": "H"}}
                                                                              both sides have the same dimensions
  final {"kind": "quantity", "value": "6*N", "unit": "N"}

Chemistry
  {"type": "balanced", "equation": "2H2 + O2 -> 2H2O"}                     atoms and charge balance
  {"type": "molar_mass", "formula": "H2SO4", "result": "98"}               g/mol, our table of atomic masses
  {"type": "stoich", "equation": "2H2 + O2 -> 2H2O", "given": {"H2": "4*g"}, "find": "H2O", "unit": "g",
   "result": "36*g"}                                                          moles through the coefficients
  {"type": "approx", "expr": "-log(2*10**-3, 10)", "result": "2.70"}      a rounded number (pH, logs)
  final {"kind": "chem_equation", "value": "2H2 + O2 -> 2H2O"}

Rounding: Iraqi answers are rounded (2 or 3 significant figures), so every comparison of a computed
number with a written one allows a relative difference of TOL (0.5%) unless the check gives `tol`.
A sign, a power of ten or a wrong formula is always far outside that.

Equations: `->`, `→`, `⇌` or `=` between the sides, ` + ` (with spaces) between species. States like
(aq) (s) (l) (g) are ignored. A charge is written at the end with a caret: Fe^3+, SO4^2-, OH^-, and an
electron is e^-.
"""
from __future__ import annotations

import re
from collections import Counter
from fractions import Fraction
from math import gcd
from typing import Any

import sympy as sp
from sympy.physics import units as u

from .cas import P, ParseError, Result

TOL = 0.005  # relative, for rounded numbers

UNIT_NAMES: dict[str, Any] = {
    n: getattr(u, n)
    for n in (
        "meter", "centimeter", "millimeter", "kilometer", "second", "minute", "hour", "kilogram", "gram",
        "newton", "joule", "watt", "volt", "ampere", "ohm", "coulomb", "hertz", "pascal", "kelvin", "mole",
        "tesla", "weber", "henry", "farad", "liter", "electronvolt", "degree", "radian",
    )
}
UNIT_NAMES.update({
    "m": u.meter, "s": u.second, "kg": u.kilogram, "g": u.gram, "N": u.newton, "J": u.joule,
    "W": u.watt, "V": u.volt, "A": u.ampere, "C": u.coulomb, "Hz": u.hertz, "Pa": u.pascal,
    "K": u.kelvin, "mol": u.mole, "cm": u.centimeter, "km": u.kilometer, "L": u.liter,
    "T": u.tesla, "Wb": u.weber, "F": u.farad, "H": u.henry, "eV": u.electronvolt, "rad": u.radian,
    "min": u.minute, "h": u.hour,
    # prefixed units the grade-12 books use (u = micro)
    "kJ": 1000 * u.joule, "MJ": 10**6 * u.joule, "kW": 1000 * u.watt, "MW": 10**6 * u.watt,
    "kWh": 1000 * u.watt * u.hour, "kV": 1000 * u.volt, "mV": u.volt / 1000,
    "mA": u.ampere / 1000, "uA": u.ampere / 10**6,
    "mF": u.farad / 1000, "uF": u.farad / 10**6, "nF": u.farad / 10**9, "pF": u.farad / 10**12,
    "mC": u.coulomb / 1000, "uC": u.coulomb / 10**6, "nC": u.coulomb / 10**9,
    "mH": u.henry / 1000, "uH": u.henry / 10**6, "mT": u.tesla / 1000, "uT": u.tesla / 10**6,
    "kohm": 1000 * u.ohm, "Mohm": 10**6 * u.ohm, "kHz": 1000 * u.hertz, "MHz": 10**6 * u.hertz,
    "mm": u.meter / 1000, "um": u.meter / 10**6, "nm": u.meter / 10**9, "pm": u.meter / 10**12,
    "fm": u.meter / 10**15, "ms": u.second / 1000, "us": u.second / 10**6, "ns": u.second / 10**9,
    "mg": u.gram / 1000, "mL": u.liter / 1000, "mmol": u.mole / 1000,
    "keV": 1000 * u.electronvolt, "MeV": 10**6 * u.electronvolt,
    "M": u.mole / u.liter,  # molar (mol/L)
    "amu": u.amu, "atm": 101325 * u.pascal,
})
_SI = [u.kilogram, u.meter, u.second, u.ampere, u.kelvin, u.mole]


def _names(extra: dict[str, Any] | None = None) -> dict[str, Any]:
    from .cas import local_names

    names = local_names(UNIT_NAMES)
    if extra:
        names.update(extra)
    return names


def _q(src: str, extra: dict[str, Any] | None = None) -> sp.Expr:
    return P(src, _names(extra))


def _si(expr: sp.Expr) -> sp.Expr:
    # a radian is a pure number in these books (ω in rad/s times seconds is an angle, not a unit)
    return sp.simplify(u.convert_to(expr.subs(u.radian, 1), _SI))


def _is_number(e: sp.Expr) -> bool:
    return not e.atoms(u.Quantity) and not e.free_symbols


def _tol(t: Any) -> float:
    """A check may loosen the rounding allowance, never tighten it below TOL (solvers round)."""
    try:
        return max(float(t), TOL)
    except (TypeError, ValueError):
        return TOL


def quantities_equal(a: str, b: str, tol: float = TOL) -> Result:
    """Same physical quantity: same dimensions and the numbers agree within `tol` (relative)."""
    tol = _tol(tol)
    try:
        qa, qb = _q(a), _q(b)
        if not isinstance(qa, sp.Expr) or not isinstance(qb, sp.Expr):
            raise ParseError(f"not a single quantity: {a} or {b}")
    except ParseError as exc:
        return Result(None, "error", str(exc))
    if qb == 0:
        return Result(True, "units") if qa == 0 else Result(None, "error", "result is zero")
    ratio = _si(qa / qb)
    if not _is_number(ratio):
        return Result(False, "units", f"different units or dimensions: {a} vs {b}")
    r = float(ratio)
    if abs(r - 1) <= tol:
        return Result(True, "units", "" if abs(r - 1) < 1e-9 else f"equal within rounding ({abs(r - 1) * 100:.2f}%)")
    return Result(False, "units", f"{a} is {r:.4g} times {b}")


def qvalue(final: dict[str, Any]) -> str:
    """A final quantity as one expression. `{"value": "48", "unit": "uC"}` (a bare number with its
    unit beside it) and `{"value": "48*uC", "unit": "uC"}` both mean 48 μC."""
    v, unit = str(final.get("value")), final.get("unit")
    if unit:
        try:
            if _is_number(_si(_q(v))) and not _is_number(_si(_q(unit))):
                return f"({v})*({unit})"
        except ParseError:
            pass
    return v


def in_unit(value: str, unit: str | None) -> float | None:
    """The number a student writes for `value` when the answer is asked in `unit` (None: a pure number)."""
    try:
        q = _q(value)
        ratio = _si(q / _q(unit)) if unit else _si(q)
    except (ParseError, ZeroDivisionError):
        return None
    if not _is_number(ratio):
        return None
    return float(ratio)


def dimensions(formula: str, units: dict[str, str]) -> Result:
    """Does a formula hold dimensionally? Every letter in it is given a unit; numbers and pi are pure."""
    if "=" not in formula:
        return Result(None, "error", "a formula needs an = sign")
    try:
        from .cas import local_names

        # the formula's letters mean only what `units` says (C is a capacitance here, not coulombs)
        names = local_names({k: _q(v) for k, v in units.items()})
        for k in ("x", "y", "t", "r", "k", "a", "b", "c", "n", "m", "z", "C", "C1", "E", "I", "Y"):
            if k not in units:
                names.pop(k, None)
        lhs_s, rhs_s = formula.split("=", 1)
        lhs, rhs = P(lhs_s, names), P(rhs_s, names)
    except (ParseError, KeyError) as exc:
        return Result(None, "error", str(exc))
    left = [s.name for s in (lhs.free_symbols | rhs.free_symbols)]
    if left:
        return Result(None, "error", f"no unit given for {', '.join(sorted(left))}")
    if rhs == 0 or lhs == 0:
        return Result(None, "error", "a side is zero")
    ratio = _si(lhs / rhs)
    if _is_number(ratio):
        return Result(True, "dimensions")
    return Result(False, "dimensions", f"the two sides of {formula} have different units")


def approx(expr: str, result: str, tol: float = TOL) -> Result:
    """A computed number against a rounded written number (pH, logarithms, long decimals)."""
    tol = _tol(tol)
    try:
        a, b = complex(sp.N(_q(expr))), complex(sp.N(_q(result)))
    except (ParseError, TypeError, ValueError, AttributeError) as exc:
        return Result(None, "error", f"approx: {exc}")
    if b == 0:
        ok = abs(a) < 1e-12
    else:
        ok = abs(a - b) <= tol * abs(b)
    return Result(ok, "approx", "" if ok else f"{expr} = {a.real:.6g}, not {result}")


# ---------- chemistry ----------

# Atomic masses as the Iraqi school books round them (g/mol).
ATOMIC_MASS: dict[str, float] = {
    "H": 1, "He": 4, "Li": 7, "Be": 9, "B": 11, "C": 12, "N": 14, "O": 16, "F": 19, "Ne": 20, "Na": 23,
    "Mg": 24, "Al": 27, "Si": 28, "P": 31, "S": 32, "Cl": 35.5, "Ar": 40, "K": 39, "Ca": 40, "Cr": 52,
    "Mn": 55, "Fe": 56, "Co": 59, "Ni": 59, "Cu": 63.5, "Zn": 65, "Br": 80, "Ag": 108, "Sn": 119,
    "I": 127, "Ba": 137, "Pt": 195, "Au": 197, "Hg": 201, "Pb": 207,
}

_TOKEN = re.compile(r"([A-Z][a-z]?)(\d*)|(\()|(\))(\d*)|(\[)|(\])(\d*)")
_STATE = re.compile(r"\((aq|s|l|g)\)")
_CHARGE = re.compile(r"\^(\d*)([+-])$")
_ELECTRON = {"e", "e^-", "e-"}


def _split_charge(formula: str) -> tuple[str, int]:
    f = _STATE.sub("", formula.strip())
    m = _CHARGE.search(f)
    if not m:
        # without a caret only a bare sign counts (OH-, NH4+ = one charge); write Fe^3+ for more
        if f.endswith(("+", "-")) and len(f) > 1:
            return f[:-1], 1 if f.endswith("+") else -1
        return f, 0
    n = int(m.group(1) or 1)
    return f[: m.start()], n if m.group(2) == "+" else -n


def formula_atoms(formula: str) -> Counter:
    """Count atoms in one formula, e.g. Ca(OH)2, [Cu(NH3)4]^2+ or CuSO4·5H2O (charge and state ignored)."""
    body_all, _ = _split_charge(formula)
    total: Counter = Counter()
    for part in re.split(r"[·.*]", body_all):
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
            elif t.group(3) or t.group(6):
                stack.append(Counter())
            else:
                if len(stack) < 2:
                    raise ValueError(f"unbalanced brackets in {formula!r}")
                inner = stack.pop()
                k = int((t.group(5) if t.group(4) else t.group(8)) or 1)
                for el, n in inner.items():
                    stack[-1][el] += n * k
            pos = t.end()
        if len(stack) != 1:
            raise ValueError(f"unbalanced brackets in {formula!r}")
        for el, n in stack[0].items():
            total[el] += n * mult
    return total


def molar_mass(formula: str) -> float:
    atoms = formula_atoms(formula)
    missing = [el for el in atoms if el not in ATOMIC_MASS]
    if missing:
        raise ValueError(f"no atomic mass for {', '.join(missing)}")
    return float(sum(ATOMIC_MASS[el] * n for el, n in atoms.items()))


def _terms(side: str) -> list[tuple[int, str]]:
    out = []
    for term in re.split(r"\s\+\s", side.strip()):
        term = term.strip()
        if not term:
            continue
        m = re.match(r"^(\d+(?:/\d+)?)\s*(.+)$", term)
        if m and not re.match(r"^\d", m.group(2)):
            out.append((Fraction(m.group(1)), m.group(2).strip()))
        else:
            out.append((Fraction(1), term))
    return out


def parse_equation(equation: str) -> tuple[list[tuple[Fraction, str]], list[tuple[Fraction, str]]]:
    eq = equation.replace("→", "->").replace("⟶", "->").replace("⇌", "->").replace("<->", "->").replace("<=>", "->")
    if "->" not in eq:
        if eq.count("=") == 1:
            eq = eq.replace("=", "->")
        else:
            raise ValueError("no arrow in the equation")
    lhs, rhs = eq.split("->", 1)
    return _terms(lhs), _terms(rhs)


def _side_count(terms: list[tuple[Fraction, str]]) -> tuple[Counter, Fraction]:
    atoms: Counter = Counter()
    charge = Fraction(0)
    for coef, f in terms:
        if f.strip() in _ELECTRON:
            charge -= coef
            continue
        _, q = _split_charge(f)
        charge += coef * q
        for el, n in formula_atoms(f).items():
            atoms[el] += coef * n
    return atoms, charge


def balanced(equation: str) -> Result:
    try:
        lhs, rhs = parse_equation(equation)
        (la, lq), (ra, rq) = _side_count(lhs), _side_count(rhs)
    except ValueError as exc:
        return Result(None, "error", str(exc))
    diff = {el: (str(la[el]), str(ra[el])) for el in set(la) | set(ra) if la[el] != ra[el]}
    if diff:
        return Result(False, "atoms", f"not balanced: {diff}")
    if lq != rq:
        return Result(False, "atoms", f"charge not balanced: {lq} vs {rq}")
    return Result(True, "atoms")


def _species_key(f: str) -> str:
    return _STATE.sub("", f).replace(" ", "")


def balance(equation: str) -> str:
    """Smallest whole-number coefficients for an equation written without them (or with wrong ones)."""
    lhs, rhs = parse_equation(equation)
    species = [f for _, f in lhs] + [f for _, f in rhs]
    sign = [1] * len(lhs) + [-1] * len(rhs)
    rows: dict[str, list[int]] = {}
    charges = []
    for j, f in enumerate(species):
        if f.strip() in _ELECTRON:
            charges.append(-1)
            continue
        _, q = _split_charge(f)
        charges.append(q)
        for el, n in formula_atoms(f).items():
            rows.setdefault(el, [0] * len(species))[j] = n
    mat = [[sign[j] * r[j] for j in range(len(species))] for r in rows.values()]
    if any(charges):
        mat.append([sign[j] * charges[j] for j in range(len(species))])
    ns = sp.Matrix(mat).nullspace()
    if len(ns) != 1:
        raise ValueError(f"no single balance ({len(ns)} independent solutions)")
    v = ns[0]
    lcm = sp.ilcm(*[sp.fraction(x)[1] for x in v])
    v = [x * lcm for x in v]
    if v[0] < 0:
        v = [-x for x in v]
    if any(x <= 0 for x in v):
        raise ValueError("cannot balance with positive coefficients")
    g = 0
    for x in v:
        g = gcd(g, int(x))
    v = [int(x) // g for x in v]

    def fmt(cs: list[int], fs: list[str]) -> str:
        return " + ".join(f"{'' if c == 1 else c}{f}" for c, f in zip(cs, fs))

    n = len(lhs)
    return f"{fmt(v[:n], species[:n])} -> {fmt(v[n:], species[n:])}"


def coefficients(equation: str) -> tuple[int, ...]:
    """The coefficients in written order, as whole numbers (fractions scaled up)."""
    lhs, rhs = parse_equation(equation)
    cs = [c for c, _ in lhs + rhs]
    lcm = 1
    for c in cs:
        lcm = lcm * c.denominator // gcd(lcm, c.denominator)
    return tuple(int(c * lcm) for c in cs)


def same_reaction(a: str, b: str) -> Result:
    """Two written equations: same species on each side, both balanced, coefficients in proportion."""
    try:
        la, ra = parse_equation(a)
        lb, rb = parse_equation(b)
    except ValueError as exc:
        return Result(None, "error", str(exc))
    da = {**{("L", _species_key(f)): c for c, f in la}, **{("R", _species_key(f)): c for c, f in ra}}
    db = {**{("L", _species_key(f)): c for c, f in lb}, **{("R", _species_key(f)): c for c, f in rb}}
    if set(da) != set(db):
        return Result(False, "atoms", f"different species: {a} vs {b}")
    k0 = next(iter(da))
    r = da[k0] / db[k0]
    if any(da[k] != r * db[k] for k in da):
        return Result(False, "atoms", "coefficients not in proportion")
    ba, bb = balanced(a), balanced(b)
    if not (ba.ok and bb.ok):
        return Result(False, "atoms", f"not balanced: {ba.note or bb.note}")
    return Result(True, "atoms")


def _moles(species: str, amount: str) -> sp.Expr:
    """An amount of a species (grams, moles, litres of gas at STP, or M*L of a solution) in moles."""
    q = _q(amount)
    if _is_number(_si(q / u.mole)):
        return sp.nsimplify(_si(q / u.mole))
    if _is_number(_si(q / u.gram)):
        return sp.nsimplify(_si(q / u.gram)) / sp.nsimplify(molar_mass(species))
    if _is_number(_si(q / u.liter)):
        return sp.nsimplify(_si(q / u.liter)) / sp.Rational(224, 10)  # gas at STP, 22.4 L/mol
    raise ValueError(f"cannot turn {amount} of {species} into moles")


def stoich(equation: str, given: dict[str, str], find: str, unit: str = "mol") -> sp.Expr:
    """Amount of `find` from the given amounts. With several reactants given, the limiting one decides."""
    lhs, rhs = parse_equation(equation)
    coef = {_species_key(f): sp.Rational(c.numerator, c.denominator) for c, f in lhs + rhs}
    key = _species_key(find)
    if key not in coef:
        raise ValueError(f"{find} is not in the equation")
    runs = []
    for sp_name, amount in given.items():
        k = _species_key(sp_name)
        if k not in coef:
            raise ValueError(f"{sp_name} is not in the equation")
        runs.append(_moles(sp_name, amount) / coef[k])
    extent = min(runs)
    n = extent * coef[key]
    if unit in ("mol",):
        return n * u.mole
    if unit == "g":
        return n * sp.nsimplify(molar_mass(find)) * u.gram
    if unit == "L":
        return n * sp.Rational(224, 10) * u.liter
    raise ValueError(f"unit {unit!r}: use mol, g or L")


def check_stoich(check: dict[str, Any]) -> Result:
    try:
        got = stoich(check["equation"], check["given"], check["find"], check.get("unit", "mol"))
    except (ValueError, ParseError) as exc:
        return Result(None, "error", f"stoich: {exc}")
    return quantities_equal(str(got), check["result"], float(check.get("tol", TOL)))


def check_molar_mass(check: dict[str, Any]) -> Result:
    try:
        mm = molar_mass(check["formula"])
    except ValueError as exc:
        return Result(None, "error", str(exc))
    return approx(str(mm), str(check["result"]).replace("*g/mol", ""), float(check.get("tol", TOL)))


# ---------- the CAS's own answer, science tasks ----------

def solve_task(task: dict[str, Any]) -> dict[str, Any] | None:
    """Science cas_task types; None when the type is not a science one."""
    t = task["type"]
    if t == "quantity":
        unit = task.get("unit")
        q = _q(task["expr"])
        if unit:
            num = _si(q / _q(unit))
            if not _is_number(num):
                raise ValueError(f"{task['expr']} is not in {unit}")
            return {"kind": "quantity", "value": f"{sp.N(num, 12)}*{unit}", "unit": unit}
        num = _si(q)
        if not _is_number(num):
            raise ValueError(f"{task['expr']} is not a pure number; give a unit")
        return {"kind": "quantity", "value": str(sp.N(num, 12))}
    if t == "stoich":
        unit = task.get("unit", "mol")
        got = stoich(task["equation"], task["given"], task["find"], unit)
        num = _si(got / _q(unit))
        return {"kind": "quantity", "value": f"{sp.N(num, 12)}*{unit}", "unit": unit}
    if t == "molar_mass":
        return {"kind": "quantity", "value": f"{molar_mass(task['formula'])}*g/mol", "unit": "g/mol"}
    if t == "balance":
        return {"kind": "chem_equation", "value": balance(task["equation"])}
    return None


def key_matches_step(step: dict[str, Any]) -> Result | None:
    """Science steps: is the step's `key` (what the student's line is marked against) the same result the
    step's own check proved? Catches a key typed in the wrong unit or with the wrong coefficients."""
    key = step.get("key")
    if key is None:
        return None
    unit = step.get("unit")
    try:
        single = isinstance(P(str(key)), sp.Expr) and not P(str(key)).free_symbols
    except ParseError:
        single = False
    for c in step.get("checks") or []:
        t = c.get("type")
        if t in ("units", "stoich") and c.get("result") and single:
            want = f"({key})*({unit})" if unit else str(key)
            r = quantities_equal(want, str(c["result"]), c.get("tol", TOL))
            return Result(r.ok, "key", "" if r.ok else f"key {key} {unit or ''} is not the step's result {c['result']}: {r.note}")
        # approx / equal checks often prove one part of the line (the denominator), not the line's
        # value the key holds, so they are not compared with the key.
        if t == "balanced" and c.get("equation"):
            try:
                want_cs = coefficients(c["equation"])
                got = P(str(key))
                got_cs = tuple(int(x) for x in (got if isinstance(got, (sp.Tuple, tuple)) else [got]))
            except (ValueError, ParseError, TypeError) as exc:
                return Result(None, "error", f"key {key}: {exc}")
            ok = got_cs == want_cs
            return Result(ok, "key", "" if ok else f"key {key} is not the coefficients {want_cs} of {c['equation']}")
    return None


def normalize_check(check: dict[str, Any], step_unit: str | None) -> dict[str, Any]:
    """Science steps: read a check the way a solver meant it.
    - `equal` / `chain` between plain numbers become `approx` (rounded numbers, not algebra).
    - a `units` or `stoich` result written as a bare number takes the unit: the check's own `unit`
      (stoich) or the step's `unit` (`{"result": "0.2", "unit": "mol"}` means 0.2 mol)."""
    t = check.get("type")
    try:
        if t == "equal":
            a, b = P(str(check["lhs"])), P(str(check["rhs"]))
            if isinstance(a, sp.Expr) and isinstance(b, sp.Expr) and not a.free_symbols and not b.free_symbols:
                return {"type": "approx", "expr": str(check["lhs"]), "result": str(check["rhs"]), "tol": check.get("tol", TOL)}
        if t == "chain":
            es = [P(str(e)) for e in check.get("exprs", [])]
            if len(es) >= 2 and all(isinstance(e, sp.Expr) and not e.free_symbols for e in es):
                return {"type": "approx_chain", "exprs": [str(e) for e in check["exprs"]], "tol": check.get("tol", TOL)}
        if t in ("units", "stoich") and check.get("result") is not None:
            unit = check.get("unit") if t == "stoich" else step_unit
            res = _q(str(check["result"]))
            if unit and isinstance(res, sp.Expr) and _is_number(_si(res)) and not _is_number(_si(_q(unit))):
                return {**check, "result": f"({check['result']})*({unit})"}
    except (ParseError, KeyError, TypeError):
        return check
    return check


def approx_chain(exprs: list[str], tol: Any = TOL) -> Result:
    for a, b in zip(exprs, exprs[1:]):
        r = approx(a, b, tol)
        if not r.ok:
            return Result(r.ok, "approx", f"chain breaks: {a} → {b}. {r.note}".strip())
    return Result(True, "approx")

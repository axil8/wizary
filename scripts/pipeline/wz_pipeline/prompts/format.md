# Output format (shared by both solvers)

Answer with one JSON object and nothing else:

```json
{"solutions": {"<question id>": {
  "steps": [{"text_md": "...", "marks": 2, "checks": [ ... ]}],
  "final": { ... },
  "confidence": "high"
}}}
```

## Steps

- `text_md`: one line of working as an Iraqi student writes it in the exam booklet: Arabic words, maths in `$...$` LaTeX, English digits 0-9 only (never ٠-٩).
- `marks`: integer marks this step earns.
- `key` and `accept` (solver A): see your role. `key` is the step's result in SymPy syntax: an expression, an equation `lhs = rhs`, an inequality, or a tuple `(5, -6)`.
- `checks`: claims in this step that a computer algebra system (SymPy) can test. Write expressions in **SymPy syntax, not LaTeX**: `2*sqrt(2)`, `x**2`, `exp(x)`, `log(x)` (natural log), `sin(x)`, `pi`, `i` for the imaginary unit, `oo` for infinity, `Y(x)` for the unknown function in a differential equation. Give every step that computes something at least one check. A step that is only words gets `[{"type": "note"}]`.

Check types:

| type | fields | holds when |
|---|---|---|
| `equal` | `lhs`, `rhs` | lhs = rhs for all values |
| `chain` | `exprs` (list) | each expression equals the next (a line like `a = b = c`) |
| `equation_equiv` | `lhs`, `rhs` (both equations with `=`) | the two equations are the same up to a non-zero factor |
| `solve` | `equation`, `var`, `solutions` (list), `domain` (`real` or `complex`) | the solution set is exactly `solutions` |
| `derivative` | `f`, `var`, `result`, `order` (default 1) | d^n f / dvar^n = result |
| `integral` | `f`, `var`, `result`, and `lower` + `upper` if definite | definite: value equals result; indefinite: d(result)/dvar = f |
| `limit` | `f`, `var`, `to`, `result` | the limit equals result |
| `eval` | `expr`, `subs` (object), `result` | substituting gives result |
| `satisfies` | `equation`, `subs` | the point satisfies the equation |
| `inequality` | `ineq`, `var`, `solution` (SymPy set, e.g. `Interval.open(-4, oo)`) | the solution set is exactly that |
| `ode` | `ode` (expression equal to 0, using `Y(x)`), `solution` (`Y(x) = ...`) | the solution satisfies the ODE |
| `units` | `expr`, `result` (with units: `kg`, `m`, `s`, `N`, `J`, `W`, `V`, `A`, `C`, `ohm`, `Hz`, `Pa`, `K`, `mol`, `cm`, `km`, `L`, `T`, `F`, `H`, `eV`) | physics: same quantity, same dimensions |
| `balanced` | `equation` (e.g. `2H2 + O2 -> 2H2O`) | chemistry: every element balances |
| `dimensions` | `formula` (with `=`), `units` (a unit for every letter in it, e.g. `{"Q": "C", "C": "F", "V": "V"}`) | physics: both sides have the same units |
| `approx` | `expr`, `result` (a rounded number), `tol` optional (default 0.005) | a computed number equals the rounded one (pH, logs, long decimals) |
| `molar_mass` | `formula`, `result` (g/mol, a number) | chemistry: the molar mass from the school-book atomic masses |
| `stoich` | `equation` (balanced), `given` (species → amount, e.g. `{"H2": "4*g"}`; amounts in `g`, `mol`, `L` of gas at STP, or `0.1*M*0.025*L`), `find` (species), `unit` (`g`, `mol` or `L`), `result` | chemistry: the amount through the coefficients; with several reactants given, the limiting one decides |
| `note` | | nothing to compute |

## Final answer

One of:

- `{"kind": "value", "value": "8*sqrt(2)"}`
- `{"kind": "set", "values": ["2", "3"]}`: solutions of an equation; points as lists: `[["5", "-6"]]`
- `{"kind": "tuple", "values": ["4", "3"]}`: an ordered pair or triple
- `{"kind": "interval", "value": "Interval.open(-4, oo)"}`
- `{"kind": "equation", "value": "x**2/25 + y**2/9 = 1"}`: an equation of a curve, line or plane
- `{"kind": "antiderivative", "value": "x**3/3 + C", "var": "x"}`
- `{"kind": "ode_solution", "value": "Y(x) = C1*exp(2*x)"}`
- `{"kind": "quantity", "value": "6*N", "unit": "N"}` (or `"value": "6"` with the same `unit`): a quantity, and `unit`: the unit the question asks the answer in (the student writes the number in it). A pure number (pH, Kc, a gain, an oxidation number, an angle in degrees, a percentage) is `{"kind": "quantity", "value": "2.87"}` with no unit.
- `{"kind": "chem_equation", "value": "2H2 + O2 -> 2H2O"}`: a balanced chemical equation
- `{"kind": "text", "value": "..."}`: only when nothing above fits (e.g. a type of conic)
- `{"kind": "proof"}`: a "prove that" question; its steps carry the checks

Answer every question you are given, in the order given. If a question is ambiguous or you are unsure, still answer, and set `"confidence": "low"` with a step `{"type": "note"}` saying why.

## Physics and chemistry

- **Units in checks** use these names, multiplied in: `kg`, `g`, `mg`, `m`, `cm`, `mm`, `um`, `nm`, `km`, `s`, `ms`, `h`, `N`, `J`, `kJ`, `eV`, `keV`, `MeV`, `W`, `kW`, `V`, `kV`, `mV`, `A`, `mA`, `uA`, `C`, `uC`, `nC`, `ohm`, `kohm`, `F`, `uF`, `nF`, `pF`, `H`, `mH`, `T`, `mT`, `Wb`, `Hz`, `kHz`, `MHz`, `Pa`, `atm`, `K`, `mol`, `mmol`, `L`, `mL`, `M` (mol/L), `rad`. `u` means micro: `4*uF` is 4 μF. Powers of ten as `3*10**8`. Temperatures in °C are not units: use a difference in `K`.
- A science step that earns marks also has **`"unit"`**: the unit its result is written in, and its **`key` is the number alone in that unit**. A step `$Q = CV = 4\times10^{-6}\times12 = 48\,\mu C$` has `"key": "48", "unit": "uC"` and the check `{"type": "units", "expr": "4*uF*12*V", "result": "48*uC"}`. The pipeline proves the key equals the check's result in that unit. Leave `unit` out for a pure number (pH, Kc, a ratio).
- **Round** as the books do (three significant figures is safe), and write the same rounded number in `key`, `result` and the final answer. Checks allow 0.5% for rounding.
- **Chemical equations**: species separated by ` + ` with spaces, `->` between the sides (`⇌` for equilibrium), states like `(aq)` allowed, charges at the end with a caret: `Fe^3+`, `SO4^2-`, `OH^-`, an electron `e^-`. Complex ions in brackets: `[Cu(NH3)4]^2+`. Give every balancing step the check `{"type": "balanced", ...}` and the key **the tuple of coefficients in written order**, e.g. `"key": "(2, 1, 2)"` for `2H2 + O2 -> 2H2O`.
- Use the constants and atomic masses the question gives. If it gives none, use the Iraqi book values (H 1, C 12, N 14, O 16, Na 23, Cl 35.5, Ca 40, Cu 63.5, Ag 108; $F = 96500\,C$; 22.4 L/mol at STP) and say so in the step.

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
- `{"kind": "quantity", "value": "6*N"}`: a physical quantity with its unit
- `{"kind": "text", "value": "..."}`: only when nothing above fits (e.g. a type of conic)
- `{"kind": "proof"}`: a "prove that" question; its steps carry the checks

Answer every question you are given, in the order given. If a question is ambiguous or you are unsure, still answer, and set `"confidence": "low"` with a step `{"type": "note"}` saying why.

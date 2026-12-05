"""Unit tests: python3 -m unittest discover -s scripts/pipeline/tests"""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from wz_pipeline import checks, report, schema  # noqa: E402
from wz_pipeline.cas import ParseError, P, equal  # noqa: E402


class CasTest(unittest.TestCase):
    def test_equal_symbolic(self):
        self.assertTrue(equal("sqrt(50)+3*sqrt(8)-sqrt(18)", "8*sqrt(2)").ok)
        self.assertFalse(equal("sqrt(50)", "6*sqrt(2)").ok)

    def test_complex_unit(self):
        self.assertTrue(equal("(1+i)**2", "2*i").ok)
        self.assertTrue(equal("(3+4i)/(1-2i)", "-1+2i").ok)

    def test_refuses_code(self):
        with self.assertRaises(ParseError):
            P("__import__('os')")

    def test_chain_breaks(self):
        r = checks.run_check({"type": "chain", "exprs": ["(x-3)*(x+3)", "x**2-9", "x**2+9"]})
        self.assertFalse(r.ok)

    def test_solve(self):
        self.assertTrue(checks.run_check({"type": "solve", "equation": "x**2-5x+6=0", "var": "x", "solutions": ["3", "2"]}).ok)
        self.assertFalse(checks.run_check({"type": "solve", "equation": "x**2-5x+6=0", "var": "x", "solutions": ["2"]}).ok)
        self.assertTrue(checks.run_check({"type": "solve", "equation": "x**2+4=0", "var": "x", "domain": "complex", "solutions": ["2i", "-2i"]}).ok)

    def test_calculus(self):
        self.assertTrue(checks.run_check({"type": "derivative", "f": "x*sin(x)", "var": "x", "result": "sin(x)+x*cos(x)"}).ok)
        self.assertTrue(checks.run_check({"type": "integral", "f": "2x", "var": "x", "lower": "0", "upper": "3", "result": "9"}).ok)
        self.assertTrue(checks.run_check({"type": "integral", "f": "cos(x)", "var": "x", "result": "sin(x)+C"}).ok)
        self.assertFalse(checks.run_check({"type": "integral", "f": "cos(x)", "var": "x", "result": "-sin(x)"}).ok)
        self.assertTrue(checks.run_check({"type": "limit", "f": "sin(x)/x", "var": "x", "to": "0", "result": "1"}).ok)

    def test_inequality(self):
        r = checks.run_check({"type": "inequality", "ineq": "3*x-7 < 5*x+1", "var": "x", "solution": "Interval.open(-4, oo)"})
        self.assertTrue(r.ok, r.note)

    def test_ode(self):
        r = checks.run_check({"type": "ode", "ode": "Derivative(Y(x), x) - 2*Y(x)", "solution": "Y(x) = C1*exp(2*x)"})
        self.assertTrue(r.ok, r.note)
        r = checks.run_check({"type": "ode", "ode": "Derivative(Y(x), x) - 2*Y(x)", "solution": "Y(x) = C1*exp(x)"})
        self.assertFalse(r.ok)

    def test_equation_equiv(self):
        r = checks.run_check({"type": "equation_equiv", "lhs": "9*x**2 + 25*y**2 = 225", "rhs": "x**2/25 + y**2/9 = 1"})
        self.assertTrue(r.ok, r.note)
        self.assertFalse(checks.run_check({"type": "equation_equiv", "lhs": "y = 2x - 1", "rhs": "y = 2x + 1"}).ok)

    def test_unknown_is_skipped_not_failed(self):
        self.assertIsNone(checks.run_check({"type": "magic"}).ok)

    def test_compare_finals(self):
        self.assertTrue(checks.compare_finals({"kind": "set", "values": ["(2+sqrt(10))/2", "(2-sqrt(10))/2"]},
                                              {"kind": "set", "values": ["1-sqrt(10)/2", "1+sqrt(10)/2"]}).ok)
        self.assertTrue(checks.compare_finals({"kind": "antiderivative", "value": "sin(x)**2/2", "var": "x"},
                                              {"kind": "antiderivative", "value": "-cos(x)**2/2 + C", "var": "x"}).ok)
        self.assertTrue(checks.compare_finals({"kind": "value", "value": "6"}, {"kind": "set", "values": ["6"]}).ok)
        self.assertTrue(checks.compare_finals({"kind": "set", "values": [["5", "-6"]]}, {"kind": "tuple", "values": ["5", "-6"]}).ok is not True)
        self.assertTrue(checks.compare_finals({"kind": "ode_solution", "value": "Y(x) = C1*exp(2*x)"},
                                              {"kind": "ode_solution", "value": "Y(x) = 3*C1*exp(2*x)"},
                                              ode="Derivative(Y(x), x) - 2*Y(x)").ok)

    def test_solve_task(self):
        self.assertEqual(checks.solve_task({"type": "integral", "f": "x*exp(x)", "var": "x", "lower": "0", "upper": "1"})["value"], "1")
        f = checks.solve_task({"type": "solve", "equation": "x**2 - 5*x + 6", "var": "x"})
        self.assertTrue(checks.compare_finals(f, {"kind": "set", "values": ["2", "3"]}).ok)
        area = checks.solve_task({"type": "area_between", "f": "x**2 - 1", "var": "x", "lower": "0", "upper": "2"})
        self.assertTrue(equal(area["value"], "2").ok, area)


class ScienceTest(unittest.TestCase):
    def test_units(self):
        self.assertTrue(checks.run_check({"type": "units", "expr": "2*kg * 3*m/s**2", "result": "6*N"}).ok)
        self.assertTrue(checks.run_check({"type": "units", "expr": "5*km", "result": "5000*m"}).ok)
        self.assertFalse(checks.run_check({"type": "units", "expr": "2*kg * 3*m/s**2", "result": "6*J"}).ok)
        self.assertFalse(checks.run_check({"type": "units", "expr": "2*kg * 3*m/s**2", "result": "7*N"}).ok)
        self.assertTrue(checks.compare_finals({"kind": "quantity", "value": "1.5*kJ/s"},
                                              {"kind": "quantity", "value": "1500*J/s"}).ok)

    def test_balanced(self):
        self.assertTrue(checks.run_check({"type": "balanced", "equation": "2H2 + O2 -> 2H2O"}).ok)
        self.assertTrue(checks.run_check({"type": "balanced", "equation": "Ca(OH)2 + 2HCl -> CaCl2 + 2H2O"}).ok)
        self.assertFalse(checks.run_check({"type": "balanced", "equation": "H2 + O2 -> H2O"}).ok)


class RubricTest(unittest.TestCase):
    def test_fingerprints(self):
        from wz_pipeline import rubric
        e = rubric.fingerprint("x**2 - 9")
        self.assertEqual(e["kind"], "expr")
        self.assertEqual(e["points"][0], {"x": 0.5})
        self.assertAlmostEqual(e["values"][0][0], -8.75)
        self.assertEqual(rubric.fingerprint("x > -4")["parts"][0]["lo"], -4.0)
        self.assertEqual(rubric.fingerprint("y = 2*x - 1")["kind"], "equation")
        self.assertEqual(len(rubric.fingerprint("(5, -6)")["items"]), 2)
        self.assertEqual(len(rubric.fingerprint("7")["values"]), 1)


class SchemaTest(unittest.TestCase):
    def paper(self, **kw):
        p = {"id": "t", "kind": "past-paper", "subject": "math", "stage": 12, "year": 2025, "round": 1,
             "source_url": "https://example.com/p", "source_note": "n", "retrieved_at": "2026-12-05"}
        p.update(kw)
        return {"schema": schema.QUESTIONS_SCHEMA, "paper": p,
                "questions": [{"id": "q1", "number": "س1", "text_md": "جد $x$", "marks": 5, "answer_kind": "value"}]}

    def test_past_paper_needs_source(self):
        self.assertEqual(schema.validate_questions(self.paper()), [])
        self.assertTrue(schema.validate_questions(self.paper(source_url="http://x")))
        self.assertTrue(schema.validate_questions(self.paper(year=None)))

    def test_sample_never_has_year(self):
        d = self.paper(kind="sample", year=2025, round=None, source_url=None)
        self.assertTrue(any("year" in e for e in schema.validate_questions(d)))

    def test_digits_and_words(self):
        d = self.paper()
        d["questions"][0]["text_md"] = "جد ٣"
        self.assertTrue(any("digits" in e for e in schema.validate_questions(d)))
        d["questions"][0]["text_md"] = "predicted"
        self.assertTrue(any("banned" in e for e in schema.validate_questions(d)))


class ReportTest(unittest.TestCase):
    def test_verdicts(self):
        q = {"schema": schema.QUESTIONS_SCHEMA,
             "paper": {"id": "s", "kind": "sample", "subject": "math", "stage": 12, "source_note": "t"},
             "questions": [
                 {"id": "q1", "number": "1", "text_md": "t", "marks": 4, "answer_kind": "value",
                  "cas_task": {"type": "integral", "f": "2*x", "var": "x", "lower": "0", "upper": "2"}},
                 {"id": "q2", "number": "2", "text_md": "t", "marks": 2, "answer_kind": "value"},
             ]}
        step = lambda m, c: {"text_md": "s", "marks": m, "checks": c, "key": "1"}  # noqa: E731
        a = {"solutions": {
            "q1": {"steps": [step(2, [{"type": "integral", "f": "2*x", "var": "x", "result": "x**2"}]),
                             step(2, [{"type": "eval", "expr": "x**2", "subs": {"x": "2"}, "result": "4"}])],
                   "final": {"kind": "value", "value": "4"}},
            "q2": {"steps": [step(2, [{"type": "equal", "lhs": "1+1", "rhs": "3"}])], "final": {"kind": "value", "value": "3"}},
        }}
        b = {"solutions": {"q1": {"steps": [step(0, [])], "final": {"kind": "value", "value": "4"}},
                           "q2": {"steps": [step(0, [])], "final": {"kind": "value", "value": "2"}}}}
        rep = report.build(q, a, b)
        v = {i["id"]: i for i in rep["items"]}
        self.assertEqual(v["q1"]["verdict"], "verified")
        self.assertEqual(v["q2"]["verdict"], "needs-review")
        self.assertEqual(rep["metrics"]["g1"]["confirmed"], 1)
        self.assertIn("A and B disagree", " ".join(v["q2"]["reasons"]))


if __name__ == "__main__":
    unittest.main()

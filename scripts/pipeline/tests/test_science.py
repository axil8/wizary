"""Physics and chemistry checks: python3 -m unittest discover -s scripts/pipeline/tests"""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from wz_pipeline import checks, rubric, science  # noqa: E402

run = checks.run_check


class PhysicsTest(unittest.TestCase):
    def test_units_and_prefixes(self):
        self.assertTrue(run({"type": "units", "expr": "4*uF * 12*V", "result": "48*uC"}).ok)
        self.assertTrue(run({"type": "units", "expr": "1/2 * 4*uF * (12*V)**2", "result": "2.88*10**-4*J"}).ok)
        self.assertFalse(run({"type": "units", "expr": "4*uF * 12*V", "result": "48*C"}).ok)  # power of ten
        self.assertFalse(run({"type": "units", "expr": "4*uF * 12*V", "result": "48*J"}).ok)  # wrong unit

    def test_rounding_tolerance(self):
        self.assertTrue(run({"type": "units", "expr": "10*V / (3*ohm)", "result": "3.33*A"}).ok)
        self.assertFalse(run({"type": "units", "expr": "10*V / (3*ohm)", "result": "3.0*A"}).ok)

    def test_dimensions(self):
        self.assertTrue(run({"type": "dimensions", "formula": "X_L = 2*pi*f*L", "units": {"X_L": "ohm", "f": "Hz", "L": "H"}}).ok)
        self.assertTrue(run({"type": "dimensions", "formula": "E = 1/2*C*V**2", "units": {"E": "J", "C": "F", "V": "V"}}).ok)
        self.assertFalse(run({"type": "dimensions", "formula": "E = C*V", "units": {"E": "J", "C": "F", "V": "V"}}).ok)
        self.assertIsNone(run({"type": "dimensions", "formula": "E = C*V", "units": {"E": "J"}}).ok)

    def test_radian_is_a_number(self):
        r = run({"type": "dimensions", "formula": "e = N*B*A*w", "units": {"e": "V", "N": "1", "B": "T", "A": "m**2", "w": "rad/s"}})
        self.assertTrue(r.ok, r.note)

    def test_solve_with_capital_unknown(self):
        self.assertTrue(run({"type": "solve", "equation": "238 = A + 4", "var": "A", "solutions": ["234"]}).ok)

    def test_bare_number_with_unit(self):
        self.assertTrue(checks.compare_finals({"kind": "quantity", "value": "48", "unit": "uC"}, {"kind": "quantity", "value": "48*uC"}).ok)

    def test_photon(self):
        r = run({"type": "units", "expr": "6.63*10**-34*J*s * 3*10**8*m/s / (500*nm)", "result": "3.978*10**-19*J"})
        self.assertTrue(r.ok, r.note)
        self.assertTrue(run({"type": "units", "expr": "3.978*10**-19*J", "result": "2.49*eV"}).ok)

    def test_quantity_task_and_finals(self):
        f = checks.solve_task({"type": "quantity", "expr": "1/(1/(6*uF) + 1/(3*uF))", "unit": "uF"})
        self.assertTrue(checks.compare_finals(f, {"kind": "quantity", "value": "2*uF", "unit": "uF"}).ok)
        self.assertFalse(checks.compare_finals(f, {"kind": "quantity", "value": "9*uF", "unit": "uF"}).ok)

    def test_key_matches_step(self):
        st = {"key": "48", "unit": "uC", "checks": [{"type": "units", "expr": "4*uF*12*V", "result": "48*uC"}]}
        self.assertTrue(science.key_matches_step(st).ok)
        st["key"] = "48*10**-6"
        self.assertFalse(science.key_matches_step(st).ok)


class ChemistryTest(unittest.TestCase):
    def test_balanced_with_states_and_charge(self):
        self.assertTrue(run({"type": "balanced", "equation": "2H2(g) + O2(g) -> 2H2O(l)"}).ok)
        self.assertTrue(run({"type": "balanced", "equation": "Cu^2+ + 2e^- -> Cu"}).ok)
        self.assertFalse(run({"type": "balanced", "equation": "Fe^3+ + e^- -> Fe"}).ok)  # charge
        self.assertTrue(run({"type": "balanced", "equation": "Zn + Cu^2+ -> Zn^2+ + Cu"}).ok)
        self.assertTrue(run({"type": "balanced", "equation": "NH3 + H2O ⇌ NH4+ + OH-"}).ok)
        self.assertTrue(run({"type": "balanced", "equation": "N2 + 3H2 ⇌ 2NH3"}).ok)
        self.assertFalse(run({"type": "balanced", "equation": "N2 + H2 ⇌ 2NH3"}).ok)

    def test_complex_ion(self):
        self.assertEqual(science.formula_atoms("[Cu(NH3)4]^2+")["H"], 12)
        self.assertEqual(science.formula_atoms("CuSO4·5H2O")["O"], 9)

    def test_molar_mass(self):
        self.assertTrue(run({"type": "molar_mass", "formula": "H2SO4", "result": "98"}).ok)
        self.assertTrue(run({"type": "molar_mass", "formula": "CaCO3", "result": "100"}).ok)
        self.assertFalse(run({"type": "molar_mass", "formula": "NaCl", "result": "58"}).ok)

    def test_stoich(self):
        self.assertTrue(run({"type": "stoich", "equation": "2H2 + O2 -> 2H2O", "given": {"H2": "4*g"}, "find": "H2O", "unit": "g", "result": "36*g"}).ok)
        # limiting reagent: 4 g H2 (2 mol) with 16 g O2 (0.5 mol) → O2 limits → 1 mol H2O
        self.assertTrue(run({"type": "stoich", "equation": "2H2 + O2 -> 2H2O", "given": {"H2": "4*g", "O2": "16*g"}, "find": "H2O", "unit": "mol", "result": "1*mol"}).ok)
        self.assertTrue(run({"type": "stoich", "equation": "CaCO3 -> CaO + CO2", "given": {"CaCO3": "50*g"}, "find": "CO2", "unit": "L", "result": "11.2*L"}).ok)
        self.assertTrue(run({"type": "stoich", "equation": "HCl + NaOH -> NaCl + H2O", "given": {"HCl": "0.1*M*0.025*L"}, "find": "NaOH", "unit": "mol", "result": "0.0025*mol"}).ok)

    def test_approx_ph(self):
        self.assertTrue(run({"type": "approx", "expr": "-log(2*10**-3, 10)", "result": "2.70"}).ok)
        self.assertFalse(run({"type": "approx", "expr": "-log(2*10**-3, 10)", "result": "3.70"}).ok)

    def test_balance_task(self):
        f = checks.solve_task({"type": "balance", "equation": "Al + O2 -> Al2O3"})
        self.assertTrue(checks.compare_finals(f, {"kind": "chem_equation", "value": "4Al + 3O2 -> 2Al2O3"}).ok)
        self.assertFalse(checks.compare_finals(f, {"kind": "chem_equation", "value": "2Al + O2 -> Al2O3"}).ok)
        f = checks.solve_task({"type": "balance", "equation": "MnO4^- + Fe^2+ + H^+ -> Mn^2+ + Fe^3+ + H2O"})
        self.assertTrue(science.balanced(f["value"]).ok, f["value"])

    def test_key_coefficients(self):
        st = {"key": "(4, 3, 2)", "checks": [{"type": "balanced", "equation": "4Al + 3O2 -> 2Al2O3"}]}
        self.assertTrue(science.key_matches_step(st).ok)
        st["key"] = "(2, 3, 2)"
        self.assertFalse(science.key_matches_step(st).ok)


class RubricTest(unittest.TestCase):
    def test_quantity_final_fingerprint(self):
        fp = rubric.final_fingerprint({"kind": "quantity", "value": "2*uF", "unit": "uF"})
        self.assertEqual(fp["kind"], "expr")
        self.assertAlmostEqual(fp["values"][0][0], 2.0)
        self.assertEqual(fp["unit"], "uF")
        self.assertEqual(fp["tol"], rubric.SCIENCE_TOL)

    def test_equation_final_fingerprint(self):
        fp = rubric.final_fingerprint({"kind": "chem_equation", "value": "4Al + 3O2 -> 2Al2O3"})
        self.assertEqual([i["values"][0][0] for i in fp["items"]], [4, 3, 2])


if __name__ == "__main__":
    unittest.main()

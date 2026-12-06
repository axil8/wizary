"""Short answers and multiple choice: agreement checks for subjects with no computer proof."""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from wz_pipeline import humanities as h  # noqa: E402
from wz_pipeline import report  # noqa: E402


class TestText(unittest.TestCase):
    def test_spelling_differences_agree(self):
        self.assertTrue(h.same_text({"value": "الميتوكوندريا"}, {"value": "ميتوكوندريا"}).ok)
        self.assertTrue(h.same_text({"value": "مَفْعُولٌ بِهِ"}, {"value": "مفعول به"}).ok)
        self.assertTrue(h.same_text({"value": "The passive voice."}, {"value": "passive voice"}).ok)
        self.assertTrue(h.same_text({"value": "إبراهيم"}, {"value": "ابراهيم"}).ok)

    def test_lists_in_any_order(self):
        self.assertTrue(h.same_text({"value": "الصوم؛ الصلاة"}, {"value": "الصلاة ؛ الصوم"}).ok)
        self.assertFalse(h.same_text({"value": "الصوم؛ الصلاة"}, {"value": "الصوم؛ الزكاة"}).ok)

    def test_alternates(self):
        self.assertTrue(h.same_text({"value": "الانقسام الاختزالي", "alternates": ["الانقسام المنصف"]}, {"value": "انقسام منصف"}).ok)
        self.assertFalse(h.same_text({"value": "حال"}, {"value": "تمييز"}).ok)


class TestChoice(unittest.TestCase):
    def test_letters(self):
        self.assertEqual(h.option_index("B"), 1)
        self.assertEqual(h.option_index("ب"), 1)
        self.assertEqual(h.option_index(2), 2)
        self.assertIsNone(h.option_index("Z"))
        self.assertTrue(h.compare({"kind": "choice", "value": "C"}, {"kind": "choice", "value": 2}).ok)
        self.assertFalse(h.compare({"kind": "choice", "value": "A"}, {"kind": "choice", "value": "B"}).ok)

    def test_key_point_subjects(self):
        # Z11: social studies and grade-6 science join the subjects with no computer proof
        for subject in ("biology", "arabic", "english", "islamic", "social", "science"):
            self.assertTrue(h.is_humanities(subject), subject)
        for subject in ("math", "physics", "chemistry", None):
            self.assertFalse(h.is_humanities(subject), subject)

    def test_validation(self):
        q = {"answer_kind": "choice", "choice": {"options": ["a", "b", "c"], "correct": 3}}
        self.assertTrue(h.validate_question(q))
        q["choice"]["correct"] = 1
        self.assertEqual(h.validate_question(q), [])
        self.assertTrue(h.validate_question({"answer_kind": "proof"}))  # no essays, no proofs
        self.assertTrue(h.validate_question({"answer_kind": "text"}))  # writer's answer required


class TestVerdict(unittest.TestCase):
    def test_always_reviewed_even_when_all_agree(self):
        q = {"id": "b1", "number": "1", "marks": 2, "answer_kind": "choice", "choice": {"options": ["x", "y"], "correct": 1}}
        sol = {"steps": [{"text_md": "y", "marks": 2, "checks": [{"type": "note"}]}], "final": {"kind": "choice", "value": "B"}}
        r = report.evaluate_question(q, sol, sol, "p", paper_subject="biology")
        self.assertEqual(r["verdict"], "needs-review")
        self.assertTrue(r["agreement"]["A_vs_KEY"]["ok"])
        self.assertTrue(r["agreement"]["A_vs_B"]["ok"])
        self.assertEqual([x for x in r["reasons"] if "no machine check" not in x], [])
        m = report.metrics([r])
        self.assertEqual((m["g1"]["confirmed"], m["all_three"]["agree"], m["review_queue"]), (1, 1, 1))

    def test_writer_disagreement_is_a_reason(self):
        q = {"id": "b1", "number": "1", "marks": 2, "answer_kind": "text", "expected": {"value": "حال"}}
        sol = {"steps": [{"text_md": "تمييز", "marks": 2, "checks": [{"type": "note"}]}], "final": {"kind": "text", "value": "تمييز"}}
        r = report.evaluate_question(q, sol, sol, "p", paper_subject="arabic")
        self.assertTrue(any("writer's key" in x for x in r["reasons"]))


if __name__ == "__main__":
    unittest.main()


class SetKeyText(unittest.TestCase):
    """Z24: a solver may write a set key as text ("{-4, 4}") instead of a list; both give the same numbers."""

    def test_text_set_equals_list_set(self):
        from wz_pipeline import rubric
        a = rubric.fingerprint("{4, -4}")
        b = rubric.fingerprint(["-4", "4"])
        self.assertEqual(a["kind"], "set")
        self.assertEqual([i["values"] for i in a["items"]], [i["values"] for i in b["items"]])

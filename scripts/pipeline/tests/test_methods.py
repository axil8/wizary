"""Z29: the textbook method notes reach the solvers' prompt."""
import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from wz_pipeline import methods, providers  # noqa: E402

ROOT = Path(__file__).resolve().parents[3]


def g9():
    return json.loads((ROOT / "content/pipeline/g9-math/questions.json").read_text(encoding="utf-8"))


class TestMethods(unittest.TestCase):
    def test_exam_subject_matches_loader_rule(self):
        self.assertEqual(methods.exam_subject_of({"stage": 9, "subject": "math"}), "g9-math")
        self.assertEqual(methods.exam_subject_of({"stage": 12, "subject": "physics"}), "g12-sci-physics")
        self.assertEqual(methods.exam_subject_of({"stage": 12, "branch": "literary", "subject": "math"}), "g12-lit-math")
        self.assertEqual(methods.exam_subject_of({"exam_subject_id": "x", "stage": 9}), "x")

    def test_prompt_carries_the_book_method_for_topics_on_the_paper(self):
        p = providers.user_prompt(g9())
        self.assertIn("How the ministry textbook teaches these topics", p)
        self.assertIn("Topic c1-roots", p)
        self.assertIn("Topic c7-prob", p)
        self.assertIn("إنطاق المقام", p)
        self.assertGreater(p.index("Questions:"), p.index("Topic c1-roots"))
        self.assertIn('"topic": "c1-roots"', p)

    def test_grade_12_maths_too(self):
        q = json.loads((ROOT / "content/pipeline/practice-g12-math/questions.json").read_text(encoding="utf-8"))
        self.assertIn("Topic g12m-c1-complex", providers.user_prompt(q))

    def test_no_notes_no_section(self):
        q = g9()
        with tempfile.TemporaryDirectory() as d:
            self.assertEqual(methods.block(q, root=Path(d)), "")
        q["paper"]["subject"] = "geology"
        self.assertNotIn("How the ministry textbook", providers.user_prompt(q))

    def test_solver_never_sees_the_key(self):
        self.assertNotIn("cas_task", providers.user_prompt(g9()))


if __name__ == "__main__":
    unittest.main()

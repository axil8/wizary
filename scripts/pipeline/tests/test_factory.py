"""Z24: the content factory lane sees every subject in the database and keeps a full order."""
import json
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import factory  # noqa: E402


class Lane(unittest.TestCase):
    def test_every_subject_from_the_migrations(self):
        subs = factory.subjects()
        self.assertIn("g12-lit-history", subs)
        self.assertIn("g1-math", subs)
        self.assertEqual(subs["g11-sci-physics"]["grade"], 11)

    def test_queue_lists_every_subject_once(self):
        order = factory.queue()
        self.assertEqual(len(order), len(set(order)))
        self.assertEqual(set(order), set(factory.subjects()), "add new subjects to content/factory/queue.json")

    def test_exam_id_matches_loader(self):
        self.assertEqual(factory.exam_id({"stage": 12, "branch": "literary", "subject": "history"}), "g12-lit-history")
        self.assertEqual(factory.exam_id({"stage": 12, "branch": "scientific", "subject": "math"}), "g12-sci-math")
        self.assertEqual(factory.exam_id({"stage": 7, "branch": "general", "subject": "physics"}), "g7-physics")

    def test_every_bank_belongs_to_a_subject(self):
        subs = factory.subjects()
        for sid in factory.banks():
            self.assertIn(sid, subs, f"a bank for {sid}, which is not a subject in the database")

    def test_young_brief(self):
        b = factory.brief(factory.subjects()["g2-math"])
        self.assertIn("young-ar.txt", b)
        self.assertIn("whole numbers", b)


if __name__ == "__main__":
    unittest.main()

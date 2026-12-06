"""Every generated practice question and similar-question variant passes the CAS check (Z7).

Builds every set from the templates in memory (no files written) and runs the pipeline's report on it:
each item must be `verified`, every marked step must carry a passing machine check, and nothing may
use a banned word or Arabic-Indic digits (the schema check)."""
from __future__ import annotations

import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import variants  # noqa: E402
from wz_pipeline import report, schema  # noqa: E402
from wz_pipeline.variant_templates import SETS  # noqa: E402


class GeneratedSets(unittest.TestCase):
    def test_every_item_is_proven(self) -> None:
        for set_id, spec in SETS.items():
            files = variants.build_set(set_id, spec)
            q, a = files["questions.json"], files["solutions/A.json"]
            self.assertEqual(schema.validate_questions(q), [], set_id)
            self.assertEqual(schema.validate_solutions(a, q), [], set_id)
            self.assertEqual(q["paper"]["kind"], "sample")
            self.assertNotIn("year", q["paper"])
            rep = report.build(q, a, None)
            for item in rep["items"]:
                with self.subTest(item=item["id"]):
                    self.assertEqual(item["verdict"], "verified", item["reasons"])
                    for st in item["step_detail"]["A"]:
                        if st["marks"] > 0:
                            self.assertTrue(any(r["ok"] is True for r in st["results"]), f"step {st['step']}")
            self.assertEqual(rep["metrics"]["g1"]["percent"], 100.0, set_id)

    def test_each_set_is_deterministic_and_distinct(self) -> None:
        for set_id, spec in SETS.items():
            one, two = variants.build_set(set_id, spec), variants.build_set(set_id, spec)
            self.assertEqual(one, two)
            texts = [x["text_md"] for x in one["questions.json"]["questions"]]
            self.assertEqual(len(texts), len(set(texts)), set_id)
            self.assertTrue(set(texts).isdisjoint(variants.parent_texts()), "a variant copies a bank question")

    def test_variants_point_at_their_parents(self) -> None:
        files = variants.build_set("variants-g9", SETS["variants-g9"])
        for m in files["variants.json"]["items"]:
            self.assertRegex(m["parent"] or "", r"^s-\d{3}$")


if __name__ == "__main__":
    unittest.main()

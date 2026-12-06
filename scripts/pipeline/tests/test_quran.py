"""Quranic text only verbatim from the vendored Tanzil file (content/quran/README.md)."""
import hashlib
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from wz_pipeline import quran, schema  # noqa: E402

PINNED = "d9cc8d03a5b6608874c0959b9508725c452dc73d1911740169a07c9301102c52"


class TestSource(unittest.TestCase):
    def test_file_is_unchanged(self):
        # Tanzil's terms: verbatim copies only. A refresh updates this hash in the same commit.
        self.assertEqual(hashlib.sha256(quran.TEXT.read_bytes()).hexdigest(), PINNED)

    def test_whole_quran_and_notice(self):
        self.assertEqual(len(quran.verses()), 6236)
        self.assertEqual(len(quran.surah_names()), 114)
        tail = quran.TEXT.read_text(encoding="utf-8")
        self.assertIn("CHANGING IT IS NOT ALLOWED", tail)
        self.assertIn("tanzil.net", tail)


class TestExpand(unittest.TestCase):
    def test_one_verse(self):
        out = quran.expand("قال تعالى: {{quran:2:183}}")
        self.assertIn("﴿" + quran.verses()[(2, 183)] + "﴾", out)
        self.assertIn("[البقرة: 183، نص تنزيل tanzil.net]", out)
        self.assertEqual(quran.problems(out), [])

    def test_range(self):
        out = quran.expand("{{quran:103:1-3}}")
        self.assertEqual(out.count("﴿"), 3)
        self.assertIn("[العصر: 1-3،", out)
        self.assertEqual(quran.problems(out), [])

    def test_bad_reference(self):
        with self.assertRaises(quran.QuranError):
            quran.expand("{{quran:1:8}}")
        with self.assertRaises(quran.QuranError):
            quran.expand("{{quran:115:1}}")


class TestProblems(unittest.TestCase):
    def test_quote_from_memory_is_caught(self):
        # plain spelling, no vowels: still the words of 2:183
        self.assertTrue(quran.problems("قال تعالى يا أيها الذين آمنوا كتب عليكم الصيام كما كتب على الذين من قبلكم"))

    def test_changed_letter_in_brackets_is_caught(self):
        v = quran.verses()[(112, 1)]
        self.assertTrue(quran.problems("﴿" + v.replace("أَحَدٌ", "احد") + "﴾"))

    def test_ordinary_text_passes(self):
        self.assertEqual(quran.problems("الصيام ركن من أركان الإسلام، يجب على المسلم البالغ العاقل القادر"), [])
        self.assertEqual(quran.problems("The mitochondria release energy."), [])

    def test_schema_refuses_a_typed_verse(self):
        q = {"schema": schema.QUESTIONS_SCHEMA,
             "paper": {"id": "t", "kind": "sample", "subject": "islamic", "stage": 12, "source_note": "t"},
             "questions": [{"id": "q1", "number": "1", "text_md": "ما معنى قوله تعالى: يا أيها الذين آمنوا كتب عليكم الصيام؟",
                            "marks": 2, "answer_kind": "text", "expected": {"value": "فرض"}}]}
        self.assertTrue(any("Quranic words" in e for e in schema.validate_questions(q)))
        q["questions"][0]["text_md"] = "ما معنى «كُتب» في قوله تعالى: {{quran:2:183}}"
        self.assertEqual(schema.validate_questions(q), [])


if __name__ == "__main__":
    unittest.main()

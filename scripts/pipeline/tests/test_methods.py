"""Z29: the textbook method notes reach the solvers' prompt."""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from wz_pipeline import methods, providers  # noqa: E402

ROOT = Path(__file__).resolve().parents[3]


def g9():
    return json.loads((ROOT / "content/pipeline/g9-math/questions.json").read_text(encoding="utf-8"))


def test_exam_subject_matches_loader_rule():
    assert methods.exam_subject_of({"stage": 9, "subject": "math"}) == "g9-math"
    assert methods.exam_subject_of({"stage": 12, "subject": "physics"}) == "g12-sci-physics"
    assert methods.exam_subject_of({"stage": 12, "branch": "literary", "subject": "math"}) == "g12-lit-math"
    assert methods.exam_subject_of({"exam_subject_id": "x", "stage": 9}) == "x"


def test_prompt_carries_the_book_method_for_topics_on_the_paper():
    p = providers.user_prompt(g9())
    assert "How the ministry textbook teaches these topics" in p
    assert "Topic c1-roots" in p and "Topic c7-prob" in p
    assert "إنطاق المقام" in p
    # the questions still come after, with their topic so the solver can match them
    assert p.index("Questions:") > p.index("Topic c1-roots")
    assert '"topic": "c1-roots"' in p


def test_no_notes_no_section(tmp_path):
    q = g9()
    assert methods.block(q, root=tmp_path) == ""
    q["paper"]["subject"] = "geology"
    assert "How the ministry textbook" not in providers.user_prompt(q)


def test_solver_never_sees_the_key():
    p = providers.user_prompt(g9())
    assert "cas_task" not in p

#!/usr/bin/env python3
"""Our own practice questions and similar-question variants, made by code and proven by the CAS. No AI call.

  python3 scripts/pipeline/variants.py            write every set into content/pipeline/<set>/
  python3 scripts/pipeline/variants.py --check    rebuild in memory and fail if a committed file is stale

Each set (wz_pipeline/variant_templates.py SETS) becomes a normal pipeline folder:
  questions.json        the questions (kind "sample": never a year, always labelled «نموذج تجريبي»)
  solutions/A.json      the template's worked steps, keys, hints and common errors (solver "variants.py")
  variants.json         parent question, template and seed per item (the loader writes question_variant from it)
  topics.json           new topics the questions use, if any (the loader creates missing ones)
Then `run.py` proves every step and the final answer and writes report.json and rubric.json. For a generated
set the report needs no solver B: instead the CAS must compute the answer itself and every marked step must pass
a machine check (report.py). Numbers are drawn from a seeded generator, so the output is the same on every run.
"""
from __future__ import annotations

import hashlib
import json
import random
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))

from wz_pipeline.variant_templates import SETS  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "content" / "pipeline"
TRIES = 50


def parent_texts() -> list[str]:
    """Texts of the questions already in the bank (the grade-9 samples), so no variant copies one."""
    path = OUT / "samples-g9" / "questions.json"
    return [q["text_md"] for q in json.loads(path.read_text(encoding="utf-8"))["questions"]] if path.exists() else []


def seed_for(set_id: str, template: str, n: int, attempt: int) -> int:
    return int(hashlib.sha256(f"{set_id}:{template}:{n}:{attempt}".encode()).hexdigest()[:8], 16)


def build_set(set_id: str, spec: dict) -> dict[str, dict]:
    questions, solutions, meta = [], {}, []
    # Never repeat a bank question: the parents' own texts count as already seen.
    seen: set[str] = set(parent_texts())
    for t in spec["templates"]:
        made = 0
        finals: set[str] = set()
        for attempt in range(TRIES):
            if made == spec["per_template"]:
                break
            seed = seed_for(set_id, t.id, made, attempt)
            item = t.make(random.Random(seed))
            fin = json.dumps(item.final, sort_keys=True)
            if item.text_md in seen or fin in finals:
                continue  # the same question or the same answer came up twice: draw again
            seen.add(item.text_md)
            finals.add(fin)
            made += 1
            qid = f"{spec['id_prefix']}-{t.id}-{made}"
            q = {
                # bank_id: the loader (load.mjs) keeps this id in the bank, so variants and the notebook stay stable.
                "id": qid, "bank_id": qid, "number": f"{t.id} {made}", "chapter": t.chapter, "topic": t.topic,
                "difficulty": t.difficulty, "text_md": item.text_md, "marks": item.marks, "answer_kind": item.answer_kind,
            }
            if item.cas_task:
                q["cas_task"] = item.cas_task
            if item.extra.get("ode"):
                q["ode"] = item.extra["ode"]
            questions.append(q)
            solutions[qid] = {"steps": item.steps, "final": item.final, "confidence": "high", "hints": item.hints,
                              "common_errors": item.common_errors}
            meta.append({"id": qid, "template": t.id, "seed": seed, "parent": t.parent, "topic": t.topic,
                         "chapter": t.chapter, "difficulty": t.difficulty})
        if made < spec["per_template"]:
            raise SystemExit(f"{set_id}/{t.id}: only {made} distinct questions after {TRIES} draws")
    paper = spec["paper"]
    return {
        "questions.json": {"schema": "wizary.pipeline.questions/1", "paper": paper, "questions": questions},
        "solutions/A.json": {
            "schema": "wizary.pipeline.solutions/1", "solver": "A", "model": "none: code templates (variants.py), no AI",
            "prompt": "wz_pipeline/variant_templates.py", "paper_id": paper["id"], "solutions": solutions,
        },
        "variants.json": {"schema": "wizary.variants/1", "set": set_id, "items": meta},
        # New topics for the loader (load.mjs creates the ones that are missing).
        **({"topics.json": [
            {"id": tid, "chapter_no": v[0], "chapter_name": v[1], "name": v[2], "sort": v[3] if len(v) > 3 else i + 1}
            for i, (tid, v) in enumerate(spec["topics"].items())
        ]} if spec.get("topics") else {}),
    }


def dumps(obj: dict | list) -> str:
    return json.dumps(obj, ensure_ascii=False, indent=2) + "\n"


def main(argv: list[str]) -> int:
    check = "--check" in argv
    stale = []
    for set_id, spec in SETS.items():
        files = build_set(set_id, spec)
        for name, obj in files.items():
            path = OUT / set_id / name
            text = dumps(obj)
            if check:
                if not path.exists() or path.read_text(encoding="utf-8") != text:
                    stale.append(str(path.relative_to(ROOT)))
            else:
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_text(text, encoding="utf-8")
        n = len(files["questions.json"]["questions"])
        print(f"{set_id}: {n} questions from {len(spec['templates'])} templates")
    if stale:
        print("stale (run python3 scripts/pipeline/variants.py):\n  " + "\n  ".join(stale), file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))

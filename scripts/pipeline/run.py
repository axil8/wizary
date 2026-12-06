#!/usr/bin/env python3
"""وزاري content pipeline, one command.

  python3 scripts/pipeline/run.py content/pipeline/g12-math          check every paper under a folder
  python3 scripts/pipeline/run.py content/pipeline/g12-math/2025-r1  check one paper
  python3 scripts/pipeline/run.py prompt <paper dir> --solver A      print the prompt for a $0 Claude Code run
  python3 scripts/pipeline/run.py prompt <paper dir> --solver B --chapters 1,2   only some chapters (split a long set)
  python3 scripts/pipeline/run.py wrap <paper dir> --solver A --model M part1.json part2.json
                                                                     join a solver's answers into solutions/A.json
  python3 scripts/pipeline/run.py solve <paper dir> --solver B --yes-spend   (API; needs Zaid's yes)

A paper folder holds questions.json and solutions/A.json, solutions/B.json. Checking writes
report.json, report.md and rubric.json (what the app stores) beside them, and, for a folder of papers, summary.md.
Exit code: 0 when every file is valid, 1 on a schema error (the gate result never fails the run).
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))

from wz_pipeline import providers, report, rubric, schema  # noqa: E402


def load(p: Path) -> dict | None:
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else None


def dump(p: Path, obj: dict) -> None:
    p.write_text(json.dumps(obj, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def check_paper(folder: Path) -> dict | None:
    q = load(folder / "questions.json")
    if q is None:
        print(f"{folder}: no questions.json", file=sys.stderr)
        return None
    errs = schema.validate_questions(q)
    sols = {}
    for s in ("A", "B"):
        doc = load(folder / "solutions" / f"{s}.json")
        if doc is not None:
            errs += [f"solutions/{s}.json: {e}" for e in schema.validate_solutions(doc, q)]
        sols[s] = doc
    if errs:
        print(f"{folder}: {len(errs)} schema error(s)", file=sys.stderr)
        for e in errs:
            print(f"  - {e}", file=sys.stderr)
        return None
    # humanities: a third model's judgement of short answers' meaning, when present (wz_pipeline/humanities.py)
    rep = report.build(q, sols["A"], sols["B"], load(folder / "solutions" / "judge.json"))
    dump(folder / "report.json", rep)
    (folder / "report.md").write_text(report.to_markdown(rep), encoding="utf-8")
    dump(folder / "rubric.json", rubric.build(q, sols["A"], rep))
    m = rep["metrics"]
    print(
        f"{q['paper']['id']}: {m['questions']} questions · G1 {m['g1']['percent']}% "
        f"({m['g1']['confirmed']}/{m['g1']['of']}) · A=B {m['a_vs_b']['percent']}% · "
        f"verified {m['verified']} · review queue {m['review_queue']}"
    )
    return rep


def summarise(folder: Path, reps: list[dict]) -> None:
    conf = sum(r["metrics"]["g1"]["confirmed"] for r in reps)
    of = sum(r["metrics"]["g1"]["of"] for r in reps)
    pct = round(100 * conf / of, 1) if of else None
    lines = [
        f"# Pipeline summary: {folder.name}",
        "",
        f"**G1: {pct}%** of final answers confirmed ({conf} of {of}); target ≥ 98%: {'passes' if pct and pct >= 98 else 'not met'}.",
        "",
        "| Paper | Kind | Questions | G1 | A = CAS | A = B | Verified | Review queue |",
        "|---|---|---|---|---|---|---|---|",
    ]
    for r in reps:
        m, p = r["metrics"], r["paper"]
        lines.append(
            f"| `{p['id']}` | {p['kind']} | {m['questions']} | {m['g1']['percent']}% | "
            f"{m['a_vs_cas']['agree']}/{m['a_vs_cas']['of']} | {m['a_vs_b']['agree']}/{m['a_vs_b']['of']} | "
            f"{m['verified']} | {m['review_queue']} |"
        )
    (folder / "summary.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"TOTAL G1 {pct}% ({conf}/{of})")


def main(argv: list[str]) -> int:
    if argv and argv[0] in ("prompt", "solve", "wrap"):
        ap = argparse.ArgumentParser(prog=f"run.py {argv[0]}")
        ap.add_argument("folder", type=Path)
        ap.add_argument("--solver", choices=["A", "B"], required=True)
        ap.add_argument("--model")
        ap.add_argument("--chapters", help="prompt: only these chapters, e.g. 1,2,3")
        ap.add_argument("--yes-spend", action="store_true")
        ap.add_argument("parts", nargs="*", type=Path, help="wrap: JSON answers {\"solutions\": {...}} to join")
        a = ap.parse_args(argv[1:])
        q = load(a.folder / "questions.json")
        if q is None:
            print("no questions.json", file=sys.stderr)
            return 1
        if a.chapters:
            keep = {int(c) for c in a.chapters.split(",")}
            q = {**q, "questions": [x for x in q["questions"] if x.get("chapter") in keep]}
        if argv[0] == "wrap":
            if not a.model or not a.parts:
                print("wrap needs --model and at least one part", file=sys.stderr)
                return 1
            sols: dict = {}
            for part in a.parts:
                doc = load(part) or {}
                sols.update(doc.get("solutions", doc))
            order = [x["id"] for x in q["questions"]]
            missing = [i for i in order if i not in sols]
            if missing:
                print(f"missing answers: {', '.join(missing)}", file=sys.stderr)
            (a.folder / "solutions").mkdir(exist_ok=True)
            dump(a.folder / "solutions" / f"{a.solver}.json",
                 providers.wrap({i: sols[i] for i in order if i in sols}, q, a.solver, a.model))
            return 1 if missing else 0
        if argv[0] == "prompt":
            print(providers.system_prompt(a.solver, q["paper"].get("subject")))
            print("---\n" + providers.user_prompt(q))
            return 0
        doc = providers.solve_with_api(q, a.solver, a.model, a.yes_spend)
        (a.folder / "solutions").mkdir(exist_ok=True)
        dump(a.folder / "solutions" / f"{a.solver}.json", doc)
        return 0

    ap = argparse.ArgumentParser(prog="run.py")
    ap.add_argument("folder", type=Path, nargs="?", default=Path("content/pipeline"))
    a = ap.parse_args(argv)
    if (a.folder / "questions.json").exists():
        return 0 if check_paper(a.folder) else 1
    papers = sorted(p.parent for p in a.folder.rglob("questions.json"))
    if not papers:
        print(f"no papers under {a.folder}", file=sys.stderr)
        return 1
    reps, ok = [], True
    for p in papers:
        r = check_paper(p)
        ok &= r is not None
        if r:
            reps.append(r)
    if reps:
        summarise(a.folder, reps)
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))

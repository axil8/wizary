#!/usr/bin/env python3
"""وزاري content factory lane (Z24): one subject at a time, from an empty switch to Zaid's review queue.

  python3 scripts/pipeline/factory.py status             every subject: items written, proven by code, waiting for Zaid
  python3 scripts/pipeline/factory.py next               the next empty subject in the lane's order, with its writer brief
  python3 scripts/pipeline/factory.py next --n 4         the next four (a run takes up to 4 subjects in parallel)
  python3 scripts/pipeline/factory.py judge-prompt <dir> short answers the code could not match, labels hidden
  python3 scripts/pipeline/factory.py judge-wrap <dir> --model M answers.json   → solutions/judge.json
  python3 scripts/pipeline/factory.py report <dir>...    a run's report → content/factory/runs/<date>-<first>.md

The lane's order is content/factory/queue.json. Subjects come from the migrations (exam_subject rows), so a new
grade or subject added as data shows up here by itself. Nothing in this file spends money or touches the live site:
writing and solving run as Claude Code sessions ($0), loading to the live database stays a separate step that needs
Zaid's yes (load.mjs --remote), and every item still waits for his approval in /review.
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import random
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PIPE = ROOT / "content" / "pipeline"
FACTORY = ROOT / "content" / "factory"
MIGRATIONS = ROOT / "apps" / "api" / "migrations"

sys.path.insert(0, str(Path(__file__).parent))

# ('g4-math', 4, 'general', 'math', 'الرياضيات', 'steps', ...)
_ROW = re.compile(r"\('(g\d+-[a-z-]+)',\s*(\d+),\s*'(general|scientific|literary)',\s*'([a-z]+)',\s*'([^']+)'")


def subjects() -> dict[str, dict]:
    """Every exam subject the database knows, from the migrations (later files win)."""
    out: dict[str, dict] = {}
    for f in sorted(MIGRATIONS.glob("*.sql")):
        for m in _ROW.finditer(f.read_text(encoding="utf-8")):
            sid, grade, branch, subject, title = m.groups()
            out[sid] = {"id": sid, "grade": int(grade), "branch": branch, "subject": subject, "title": title}
    return out


def exam_id(paper: dict) -> str:
    """Same rule as load.mjs examSubjectId."""
    if paper.get("exam_subject_id"):
        return paper["exam_subject_id"]
    if int(paper["stage"]) >= 10:
        return f"g{paper['stage']}-{'lit' if paper.get('branch') == 'literary' else 'sci'}-{paper['subject']}"
    return f"g{paper['stage']}-{paper['subject']}"


def load(p: Path) -> dict | None:
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else None


def banks() -> dict[str, list[dict]]:
    """Exam subject id → the folders that hold its items, with their report numbers."""
    out: dict[str, list[dict]] = {}
    for qf in sorted(PIPE.rglob("questions.json")):
        q = load(qf)
        rep = load(qf.parent / "report.json")
        m = (rep or {}).get("metrics") or {}
        n = len(q.get("questions") or [])
        out.setdefault(exam_id(q["paper"]), []).append({
            "folder": str(qf.parent.relative_to(ROOT)),
            "kind": q["paper"].get("kind"),
            "items": n,
            "solved": bool(rep),
            "proven": m.get("verified", 0),
            "waiting": m.get("review_queue", n if not rep else 0),
            "agree": (m.get("all_three") or m.get("a_vs_b") or {}).get("percent"),
        })
    return out


def queue() -> list[str]:
    return load(FACTORY / "queue.json")["order"]


def ordered() -> list[str]:
    """The lane's order: queue.json first, then any subject the migrations add later, by grade."""
    subs = subjects()
    order = [s for s in queue() if s in subs]
    rest = sorted((s for s in subs if s not in order), key=lambda s: (-subs[s]["grade"], s))
    return order + rest


def cmd_status(_: argparse.Namespace) -> int:
    subs, have = subjects(), banks()
    rows, empty = [], 0
    for sid in sorted(subs, key=lambda s: (-subs[s]["grade"], subs[s]["branch"], s)):
        b = have.get(sid, [])
        items = sum(x["items"] for x in b)
        if not items:
            empty += 1
        rows.append(f"| `{sid}` | {subs[sid]['title']} | {items} | {sum(x['proven'] for x in b)} | "
                    f"{sum(x['waiting'] for x in b)} | {', '.join(x['folder'].split('/')[-1] for x in b) or '—'} |")
    print("| Subject | Name | Items | Proven by code | Waiting for Zaid | Folders |\n|---|---|---|---|---|---|")
    print("\n".join(rows))
    print(f"\n{len(subs)} subjects, {len(subs) - empty} with a bank, {empty} empty.")
    return 0


def folder_for(sid: str) -> str:
    return sid  # g12-lit-history, g7-physics: the exam subject id is the folder name for every new bank


def brief(s: dict) -> str:
    """The writer brief for one subject: writer.md plus what this grade and subject need."""
    g, subj = s["grade"], s["subject"]
    from wz_pipeline import humanities
    text = humanities.is_humanities(subj)
    band = ("early" if g <= 3 else "primary" if g <= 6 else "teen" if g <= 9 else "senior")
    lines = [
        f"Subject: grade {g} {s['branch']} {s['title']} (exam subject `{s['id']}`).",
        f"Folder: content/pipeline/{folder_for(s['id'])}. Paper id: practice-{s['id']}, kind sample, subject {subj},"
        f" stage {g}, branch {s['branch']}.",
        "Read scripts/pipeline/wz_pipeline/prompts/writer.md and "
        f"scripts/pipeline/wz_pipeline/prompts/{'format_text.md' if text else 'format.md'}; follow them exactly.",
        "About 30 items, every chapter of the current book in book order; say in source_note that the chapter list "
        "is our best reading and must be checked against the current edition.",
    ]
    if band in ("early", "primary"):
        lines.append(f"Reader: a {g + 5}-{g + 6} year old ({band} band). Very short sentences, everyday words from "
                     "content/wordlists/young-ar.txt where possible, one idea per question, numbers small enough to "
                     "work in the head or on paper, no trick wording.")
    if g <= 3 and not text:
        lines.append("Maths for grades 1-3: whole numbers only, answer kind `value`, cas_task `eval`.")
    if g <= 3:
        lines.append("Grades 1-3 have no ministerial paper: write the kind of question a class test asks.")
    return "\n".join(lines)


def cmd_next(a: argparse.Namespace) -> int:
    subs, have = subjects(), banks()
    todo = [sid for sid in ordered() if not sum(x["items"] for x in have.get(sid, []))]
    if not todo:
        print("every subject has a bank")
        return 0
    for sid in todo[: a.n]:
        print(f"## {sid}\n{brief(subs[sid])}\n")
    print(f"{len(todo)} subjects still empty.")
    return 0


def _text_items(folder: Path) -> list[dict]:
    """Short answers where code could not match all three answers (A, B, writer's key)."""
    q, a, b = (load(folder / "questions.json"), load(folder / "solutions" / "A.json"),
               load(folder / "solutions" / "B.json"))
    rep = load(folder / "report.json")
    if not (q and a and b and rep):
        raise SystemExit("run run.py on the folder first (needs questions, A, B and the report)")
    qs = {x["id"]: x for x in q["questions"]}
    out = []
    for it in rep["items"]:
        ag = it.get("agreement") or {}
        if (it.get("finals", {}).get("A") or {}).get("kind") != "text":
            continue
        codes = [ag.get(k) or {} for k in ("A_vs_B", "A_vs_KEY", "B_vs_KEY")]
        if all(c.get("ok") and c.get("method") != "judge" for c in codes):
            continue
        fa, fb = a["solutions"][it["id"]]["final"], b["solutions"][it["id"]]["final"]
        key = qs[it["id"]].get("expected") or {}
        out.append({"id": it["id"], "question": qs[it["id"]]["text_md"],
                    "answers": {"1": fa.get("value"), "2": fb.get("value"), "3": key.get("value")},
                    "alternates": {"1": fa.get("alternates", []), "2": fb.get("alternates", []),
                                   "3": key.get("alternates", [])}})
    return out


JUDGE_Q = ("Would a ministry marker give both answers full marks as the same answer? 1 = solver A, 2 = solver B, "
           "3 = the question writer's key. Labels were hidden from the judge.")


def cmd_judge_prompt(a: argparse.Namespace) -> int:
    items = _text_items(a.folder)
    if not items:
        print("nothing to judge: code matched every short answer")
        return 0
    rng = random.Random(a.folder.name)  # the judge sees the three answers shuffled, as P, Q, R
    shown = []
    for it in items:
        labels = ["1", "2", "3"]
        rng.shuffle(labels)
        shown.append({"id": it["id"], "question": it["question"],
                      "answers": {L: {"value": it["answers"][k], "alternates": it["alternates"][k]}
                                  for L, k in zip("PQR", labels)},
                      "_map": dict(zip("PQR", labels))})
    (a.folder / "solutions").mkdir(exist_ok=True)
    (Path("/tmp") / f"judge-map-{a.folder.name}.json").write_text(
        json.dumps({s["id"]: s["_map"] for s in shown}), encoding="utf-8")
    print("You are a strict Iraqi ministry exam marker. For each question below, three students gave short answers "
          "P, Q and R (with other wordings they would also accept). For every pair (PQ, PR, QR) decide: would a "
          "marker give both answers full marks as the same correct answer? Spelling and wording differences do "
          "not matter; a missing or different fact does. Answer with JSON only: "
          '{"<id>": {"PQ": true, "PR": false, "QR": false, "note": "one short line when any pair is false"}}\n')
    print(json.dumps([{k: v for k, v in s.items() if k != "_map"} for s in shown], ensure_ascii=False, indent=1))
    return 0


def cmd_judge_wrap(a: argparse.Namespace) -> int:
    mp = json.loads((Path("/tmp") / f"judge-map-{a.folder.name}.json").read_text(encoding="utf-8"))
    ans = load(a.answers)
    items = {}
    for qid, m in mp.items():
        r = ans.get(qid)
        if r is None:
            print(f"missing judgement: {qid}", file=sys.stderr)
            return 1
        pair = {}
        for x, y in ("PQ", "PR", "QR"):
            k = "v".join(sorted((m[x], m[y])))
            pair[k] = bool(r[x + y])
        items[qid] = {**pair, **({"note": r["note"]} if r.get("note") else {})}
    doc = {"schema": "wizary.pipeline.judge/1", "model": a.model, "paper_id": load(a.folder / "questions.json")["paper"]["id"],
           "created_at": dt.date.today().isoformat(), "question": JUDGE_Q, "items": items}
    (a.folder / "solutions" / "judge.json").write_text(json.dumps(doc, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"{len(items)} judgements → {a.folder}/solutions/judge.json; now re-run run.py on the folder")
    return 0


def run_report(folders: list[Path], today: str | None = None) -> str:
    """One run's report: agreement, items proven by code, items waiting for Zaid, what to look at."""
    today = today or dt.date.today().isoformat()
    lines = [f"# Factory run {today}", "",
             "| Subject | Items | Writer, A and B agree | Proven by code | Waiting for Zaid |", "|---|---|---|---|---|"]
    tot = {"items": 0, "proven": 0, "waiting": 0}
    notes = []
    for f in folders:
        q, rep = load(f / "questions.json"), load(f / "report.json")
        m = rep["metrics"]
        agree = m.get("all_three") if m.get("all_three", {}).get("of") else m["a_vs_b"]
        lines.append(f"| `{exam_id(q['paper'])}` | {m['questions']} | {agree['agree']}/{agree['of']} | "
                     f"{m['verified']} | {m['review_queue']} |")
        tot["items"] += m["questions"]
        tot["proven"] += m["verified"]
        tot["waiting"] += m["review_queue"]
        for it in rep["items"]:
            bad = [r for r in it.get("reasons", []) if not r.startswith("no machine check")]
            if bad:
                notes.append(f"- `{it['id']}`: {'; '.join(bad)}")
    lines += ["", f"**Total:** {tot['items']} items, {tot['proven']} proven by code, {tot['waiting']} waiting for Zaid.",
              "", "## Items to look at first", ""] + (notes or ["- none: every answer agreed"])
    return "\n".join(lines) + "\n"


def cmd_report(a: argparse.Namespace) -> int:
    text = run_report(a.folders)
    out = FACTORY / "runs" / f"{dt.date.today().isoformat()}-{a.folders[0].name}.md"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(text, encoding="utf-8")
    print(text)
    print(f"→ {out.relative_to(ROOT)}")
    return 0


def main(argv: list[str]) -> int:
    ap = argparse.ArgumentParser(prog="factory.py")
    sp = ap.add_subparsers(dest="cmd", required=True)
    sp.add_parser("status")
    n = sp.add_parser("next")
    n.add_argument("--n", type=int, default=1)
    jp = sp.add_parser("judge-prompt")
    jp.add_argument("folder", type=Path)
    jw = sp.add_parser("judge-wrap")
    jw.add_argument("folder", type=Path)
    jw.add_argument("answers", type=Path)
    jw.add_argument("--model", required=True)
    r = sp.add_parser("report")
    r.add_argument("folders", type=Path, nargs="+")
    a = ap.parse_args(argv)
    return {"status": cmd_status, "next": cmd_next, "judge-prompt": cmd_judge_prompt,
            "judge-wrap": cmd_judge_wrap, "report": cmd_report}[a.cmd](a)


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))

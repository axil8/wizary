"""Where solutions come from.

- `files` (default, $0): solutions are drafted in a Claude Code session from `run.py prompt`
  and saved as solutions/A.json and solutions/B.json. Solver B runs in a separate session (or
  subagent, on a different model) that never sees A's file.
- `api` (costs money): calls the Anthropic Messages API. Off unless ANTHROPIC_API_KEY is set
  AND the caller passes --yes-spend, which needs Zaid's yes in chat first (AGENTS.md "Money").
"""
from __future__ import annotations

import hashlib
import json
import os
import urllib.request
from datetime import date
from pathlib import Path
from typing import Any

from . import humanities, methods, quran

PROMPTS = Path(__file__).parent / "prompts"
API_URL = "https://api.anthropic.com/v1/messages"
DEFAULT_MODELS = {"A": "claude-opus-5-5", "B": "claude-sonnet-5-5"}


def _format_file(subject: str | None) -> str:
    return "format_text.md" if humanities.is_humanities(subject) else "format.md"


def system_prompt(solver: str, subject: str | None = None) -> str:
    role = (PROMPTS / f"solver_{solver.lower()}.md").read_text(encoding="utf-8")
    fmt = (PROMPTS / _format_file(subject)).read_text(encoding="utf-8")
    return role.strip() + "\n\n" + fmt.strip() + "\n"


def prompt_id(solver: str, subject: str | None = None) -> str:
    h = hashlib.sha256(system_prompt(solver, subject).encode()).hexdigest()[:10]
    return f"solver_{solver.lower()}.md+{_format_file(subject)}@{h}"


def questions_for_solver(questions: dict[str, Any]) -> list[dict[str, Any]]:
    """What a solver may see: the question (verses put in verbatim) and the options, never the CAS task,
    the writer's key or another solver's work."""
    keep = ("id", "number", "topic", "text_md", "marks", "answer_kind")
    out = []
    for q in questions["questions"]:
        x = {k: q[k] for k in keep if k in q}
        x["text_md"] = quran.expand(x.get("text_md", ""))
        opts = (q.get("choice") or {}).get("options")
        if opts:
            x["options"] = {humanities.LETTERS[i]: quran.expand(o) for i, o in enumerate(opts)}
        out.append(x)
    return out


def user_prompt(questions: dict[str, Any]) -> str:
    p = questions["paper"]
    head = f"Paper: grade {p.get('stage')} {p.get('branch', '')} {p.get('subject')}"
    if p.get("year"):
        head += f", {p['year']} round {p.get('round')}"
    book = methods.block(questions)
    if book:
        head += "\n\n" + book
    return head + "\n\nQuestions:\n" + json.dumps(questions_for_solver(questions), ensure_ascii=False, indent=1)


def solve_with_api(questions: dict[str, Any], solver: str, model: str | None, yes_spend: bool) -> dict[str, Any]:
    key = os.environ.get("ANTHROPIC_API_KEY")
    if not key:
        raise SystemExit("ANTHROPIC_API_KEY is not set. Use the $0 route: run.py prompt, then save the JSON.")
    if not yes_spend:
        raise SystemExit("The API costs money. Pass --yes-spend only after Zaid has said yes in chat.")
    model = model or DEFAULT_MODELS[solver]
    body = {
        "model": model,
        "max_tokens": 32000,
        "system": system_prompt(solver, questions["paper"].get("subject")),
        "messages": [{"role": "user", "content": user_prompt(questions)}],
    }
    req = urllib.request.Request(
        API_URL,
        data=json.dumps(body).encode(),
        headers={"x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json"},
    )
    with urllib.request.urlopen(req, timeout=600) as resp:  # noqa: S310 (fixed https URL)
        data = json.load(resp)
    text = "".join(c.get("text", "") for c in data.get("content", []) if c.get("type") == "text")
    start, end = text.find("{"), text.rfind("}")
    parsed = json.loads(text[start : end + 1])
    return wrap(parsed["solutions"], questions, solver, model)


def wrap(solutions: dict[str, Any], questions: dict[str, Any], solver: str, model: str) -> dict[str, Any]:
    return {
        "schema": "wizary.pipeline.solutions/1",
        "solver": solver,
        "model": model,
        "prompt": prompt_id(solver, questions["paper"].get("subject")),
        "paper_id": questions["paper"]["id"],
        "created_at": date.today().isoformat(),
        "solutions": solutions,
    }

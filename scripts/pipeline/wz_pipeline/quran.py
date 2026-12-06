"""Quranic text: only verbatim from content/quran (Tanzil), never typed or generated.

Writers and solvers put a reference in their text, `{{quran:2:183}}` or `{{quran:2:183-185}}`; `expand`
puts in each verse exactly as Tanzil has it, wrapped as ﴿…﴾, followed by the reference and the source
(Tanzil's terms: say where the text comes from and link to tanzil.net). `problems` finds Quranic words
that did not come from a reference: five or more words in a row that match a verse (compared on the
consonant skeleton, so a quote from memory is caught even when its vowels or spelling differ), and any
﴿…﴾ that is not exactly one verse.
"""
from __future__ import annotations

import json
import re
from functools import lru_cache
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3] / "content" / "quran"
TEXT = ROOT / "tanzil-uthmani-min.txt"
SOURCE_AR = "نص تنزيل tanzil.net"
REF = re.compile(r"\{\{quran:(\d{1,3}):(\d{1,3})(?:-(\d{1,3}))?\}\}")
SPAN = re.compile(r"﴿([^﴾]*)﴾")
NGRAM = 5

_MARKS = re.compile("[ؐ-ًؚ-ٰٟۖ-ۭـ]")  # vowels, Quranic marks, tatweel
_WEAK = re.compile("[اأإآٱءؤئىيو]")  # long vowels and hamza seats: spelt differently in Uthmani and plain script


class QuranError(ValueError):
    pass


@lru_cache(maxsize=1)
def verses() -> dict[tuple[int, int], str]:
    out: dict[tuple[int, int], str] = {}
    for line in TEXT.read_text(encoding="utf-8").splitlines():
        if not line or line.startswith("#"):
            continue
        s, a, t = line.split("|", 2)
        out[(int(s), int(a))] = t
    return out


@lru_cache(maxsize=1)
def surah_names() -> dict[int, str]:
    return {s["id"]: s["name"] for s in json.loads((ROOT / "surahs.json").read_text(encoding="utf-8"))}


def skeleton(text: str) -> list[str]:
    """Consonant skeleton of each Arabic word: no vowels or marks, no long-vowel letters, ة as ه."""
    t = _MARKS.sub("", text).replace("ة", "ه")
    t = _WEAK.sub("", t)
    return [w for w in re.sub(r"[^ء-ي]+", " ", t).split() if w]


@lru_cache(maxsize=1)
def _index() -> frozenset[tuple[str, ...]]:
    grams: set[tuple[str, ...]] = set()
    for t in verses().values():
        w = skeleton(t)
        grams.update(tuple(w[i : i + NGRAM]) for i in range(len(w) - NGRAM + 1))
    return frozenset(grams)


@lru_cache(maxsize=1)
def _exact() -> frozenset[str]:
    return frozenset(verses().values())


def ref_label(s: int, a: int, b: int | None = None) -> str:
    name = surah_names().get(s)
    if name is None:
        raise QuranError(f"no surah {s}")
    span = f"{a}-{b}" if b and b != a else f"{a}"
    return f"[{name}: {span}، {SOURCE_AR}]"


def expand(text: str) -> str:
    """Replace every {{quran:s:a[-b]}} with the verbatim verses and their reference."""

    def one(m: re.Match[str]) -> str:
        s, a = int(m.group(1)), int(m.group(2))
        b = int(m.group(3)) if m.group(3) else a
        if b < a or b - a > 9:
            raise QuranError(f"bad verse range {m.group(0)}")
        vs = verses()
        missing = [n for n in range(a, b + 1) if (s, n) not in vs]
        if missing:
            raise QuranError(f"{m.group(0)}: no verse {s}:{missing[0]}")
        body = " ".join(f"﴿{vs[(s, n)]}﴾" for n in range(a, b + 1))
        return f"{body} {ref_label(s, a, b)}"

    return REF.sub(one, text or "")


def refs(text: str) -> list[str]:
    return [m.group(0) for m in REF.finditer(text or "")]


def problems(text: str) -> list[str]:
    """Quranic text that did not come verbatim from the source. Run on text after `expand`."""
    if not text or not re.search(r"[ء-ي]", text):
        return []
    out: list[str] = []
    exact = _exact()

    def strip(m: re.Match[str]) -> str:
        if m.group(1) not in exact:
            out.append(f"﴿…﴾ is not an exact verse from {TEXT.name}: «{m.group(1)[:40]}…»; write {{{{quran:surah:verse}}}} instead")
        return " | "

    rest = SPAN.sub(strip, text)
    idx = _index()
    for part in rest.split("|"):
        w = skeleton(part)
        for i in range(len(w) - NGRAM + 1):
            if tuple(w[i : i + NGRAM]) in idx:
                out.append(f"Quranic words not from a reference: «{' '.join(part.split()[:8])}…»; write {{{{quran:surah:verse}}}} instead")
                break
    return out

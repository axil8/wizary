"""Text rules from AGENTS.md that every pipeline file must meet."""
from __future__ import annotations

import re

_INDIC = re.compile(r"[٠-٩۰-۹]")
# AGENTS.md "Content integrity": never these words, for anything.
_BANNED = ("predicted", "leaked", "leaks", "مرشحات", "مرشحة", "توقعات", "تسريبات", "تسريب")  # as scripts/check-digits.mjs


def has_indic_digits(text: str) -> bool:
    return bool(_INDIC.search(text or ""))


def banned_words(text: str) -> list[str]:
    low = (text or "").lower()
    return [w for w in _BANNED if w in low]

# Quran text (verbatim, cited)

AGENTS.md rule for this folder: Quranic text in وزاري comes **only** from this file, never typed, generated or quoted from memory by a person or a model.

- `tanzil-uthmani-min.txt`: the whole Quran, one verse a line (`surah|verse|text`), **Tanzil Quran Text, Uthmani Minimal, version 1.1**, © 2007-2025 Tanzil Project, licence Creative Commons Attribution 3.0, with Tanzil's copyright block kept intact at the end of the file. Source and changes: https://tanzil.net
- `surahs.json`: surah names and verse counts (for references such as «البقرة: 183»).

## Licence terms we follow

Tanzil's terms (in the file's copyright block): copy only verbatim, never change the text, say that it comes from Tanzil Project and link to tanzil.net, keep the copyright block. So:

- The file is never edited. A test (`scripts/pipeline/tests/test_quran.py`) pins its SHA-256.
- Content never contains verse text typed by hand. Question writers and both AI solvers write a reference, `{{quran:2:183}}` or `{{quran:2:183-185}}`, and the pipeline puts in the verbatim text as `﴿…﴾ [البقرة: 183، نص تنزيل tanzil.net]`, so the source and link travel with every quote.
- `run.py` refuses any file where five or more words in a row match a verse but do not come from a reference (a quote from memory, even one letter off), and any `﴿…﴾` that is not an exact verse.

## Provenance (2026-12-06)

tanzil.net itself is blocked from our build machines, so the file was taken from the npm package `@muslims-community/quran` 1.1.0 (`dist/quran.json`, sha256 `a93b85d35660b1fbcce78a17fc50196845a0029e066aef77b2ff93ebee52ec5d`), which ships the Tanzil Uthmani Minimal text with Tanzil's licence and source fields (`"source": "Tanzil Project - https://tanzil.net"`, `"version": "1.1"`, `"license": "Creative Commons Attribution 3.0"`).

Checked against a second, independent copy (QUL Uthmani text in the npm package `quran-validator` 1.3.0): all 6,236 verses have the same words letter for letter once vowel marks and the spelling of long vowels are set aside (the two scripts spell some long vowels differently). 0 differences.

To refresh from tanzil.net directly: download «Uthmani Minimal», text with verse numbers, and compare line by line before replacing; update the pinned hash in the test in the same commit.

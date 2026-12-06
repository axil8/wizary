# vision-eval: cheap vision models for photo checking

Test harness for وزاري's paid photo check: can a cheap vision model read a handwritten answer and mark it against the stored step solution?

- `items.py`: 24 answers (17 maths, physics, chemistry, Arabic, English, one cheating note, two bad photos), 76 steps, with the true marks.
- `hw.py`, `make_set.py`, `make_hard.py`: render the answers as handwriting-style phone photos into `set/` and a messier `set_hard/`. Fonts are Google Fonts (OFL) from the `@fontsource` npm packages, converted to TTF in `/tmp/x1/fonts/ttf/` (not committed).
- `build_cfg.py` → `cfg.json`: the marking prompt and each photo's question and reference steps.
- `worker/worker.js`: the runner used for the test: a temporary Cloudflare Worker on a one-minute schedule that pulls jobs from KV, fetches each photo from GitHub, calls Workers AI and stores the answer. It was deleted after the run.
- `score.py`: scores answers against the true marks (step right = exact marks).
- `results.md`: the results of the 2026-12-05/06 run.

Rerun with real photos: put them in a new folder with an `items.py`-style truth list, then run the same prompt.

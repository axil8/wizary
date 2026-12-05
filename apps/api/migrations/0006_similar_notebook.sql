-- Z7: similar questions and the notebook of lost steps. New tables only, so no parent table is rebuilt.
-- (0006 was reserved for this by Z4, which took 0007; it applies after 0007 on the live database, which wrangler allows.)

-- ---------- Similar questions ----------
-- A variant is our own question made from a parent question by scripts/pipeline/variants.py: same method,
-- other numbers, every step and the final answer proven by the CAS. It is always a sample
-- (status draft-sample, labelled «نموذج تجريبي»), so the question table's own CHECKs keep it off any year.
CREATE TABLE question_variant (
  question_id   TEXT PRIMARY KEY REFERENCES question(id) ON DELETE CASCADE,
  parent_id     TEXT NOT NULL REFERENCES question(id) ON DELETE CASCADE,
  template      TEXT NOT NULL CHECK (length(template) > 0),   -- the variants.py template that made it
  seed          INTEGER NOT NULL,                              -- the numbers it drew, so it can be rebuilt
  CHECK (question_id <> parent_id)
);
CREATE INDEX question_variant_parent ON question_variant(parent_id);

-- ---------- Lost steps ----------
-- Which solution steps a student lost marks on, at their latest marked attempt of that question.
-- owner is 'p:' + pin id or 'd:' + anonymous device hash (as in `attempt`). Never a person.
-- Cleared when the question is solved with full marks; the card's schedule lives in review_card.
CREATE TABLE lost_step (
  owner         TEXT NOT NULL,
  question_id   TEXT NOT NULL REFERENCES question(id) ON DELETE CASCADE,
  step_ord      INTEGER NOT NULL CHECK (step_ord >= 1),
  lost_at       INTEGER NOT NULL,
  PRIMARY KEY (owner, question_id, step_ord)
);

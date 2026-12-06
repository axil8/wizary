-- Z9: student passes. A student buys one exam subject (25,000 IQD) or every subject of their stage and
-- branch (50,000 IQD) through a wayl link. Paying activates a PIN and grants pin_entitlement rows
-- (source 'pass'). A caller already on a PIN gets the pass added to that PIN; anyone else gets a new
-- locked PIN that opens on payment. 0006 is held by the open notebook PR, 0007 is the pipeline loader.
CREATE TABLE pass (
  id              TEXT PRIMARY KEY,
  kind            TEXT NOT NULL CHECK (kind IN ('subject', 'branch')),
  stage           INTEGER NOT NULL CHECK (stage IN (6, 9, 12)),
  branch          TEXT NOT NULL CHECK (branch IN ('general', 'scientific', 'literary')),
  exam_subject_id TEXT REFERENCES exam_subject(id),
  price_iqd       INTEGER NOT NULL CHECK (price_iqd > 0),
  status          TEXT NOT NULL CHECK (status IN ('pending', 'paid', 'cancelled')),
  pin_id          TEXT NOT NULL REFERENCES pin(id),
  new_pin         INTEGER NOT NULL CHECK (new_pin IN (0, 1)),  -- 1: the pass made this PIN (its code is shown on the pass page once paid)
  view_token_hash TEXT NOT NULL UNIQUE,                        -- SHA-256 of the student's private pass link
  wayl_reference  TEXT NOT NULL UNIQUE,
  created_at      INTEGER NOT NULL,
  paid_at         INTEGER,
  CHECK ((kind = 'subject') = (exam_subject_id IS NOT NULL)),
  CHECK ((stage = 12 AND branch IN ('scientific', 'literary')) OR (stage IN (6, 9) AND branch = 'general'))
);
CREATE INDEX pass_pin ON pass(pin_id);
CREATE TRIGGER pass_subject_match BEFORE INSERT ON pass WHEN NEW.exam_subject_id IS NOT NULL BEGIN SELECT RAISE(ABORT, 'pass_mismatch') WHERE NOT EXISTS (SELECT 1 FROM exam_subject e WHERE e.id = NEW.exam_subject_id AND e.stage = NEW.stage AND e.branch = NEW.branch); END;

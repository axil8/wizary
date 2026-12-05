-- Z4 (0007; 0006 is taken by PR 7): questions loaded from the content pipeline (scripts/pipeline/load.mjs) and Zaid's review of them.
-- One row per loaded question: what the machine checks found, and whether Zaid has let it through.
-- A loaded question is never served to students until released_at is set (lib/bank.ts visibleWhere),
-- and a past-paper question cannot become 'approved' while it is not released (trigger below).
-- New table and a trigger only, so no parent table is rebuilt.

CREATE TABLE pipeline_item (
  question_id   TEXT PRIMARY KEY REFERENCES question(id) ON DELETE CASCADE,
  run_id        TEXT NOT NULL,                  -- the pipeline folder's paper id, e.g. 'samples-g9'
  run_title     TEXT NOT NULL,
  content_hash  TEXT NOT NULL,                  -- SHA-256 of the pipeline input for this item; a reload with the same hash changes nothing
  verdict       TEXT NOT NULL CHECK (verdict IN ('verified', 'needs-review')),
  -- Why it is in Zaid's queue: 'unproven' (the checks could not prove it), 'spot-check' (the random 10%), 'none' (not queued).
  queue_why     TEXT NOT NULL CHECK (queue_why IN ('unproven', 'spot-check', 'none')),
  review_json   TEXT NOT NULL CHECK (json_valid(review_json)), -- both solvers' answers and steps, what was proven, reasons
  released_at   INTEGER,                        -- set when Zaid approves; NULL = students never see it
  loaded_at     INTEGER NOT NULL,
  CHECK ((verdict = 'needs-review') <= (queue_why = 'unproven'))
);
CREATE INDEX pipeline_item_run ON pipeline_item(run_id, queue_why);

CREATE TRIGGER pipeline_item_approve_gate BEFORE UPDATE OF status ON question
  WHEN NEW.status = 'approved'
   AND EXISTS (SELECT 1 FROM pipeline_item pi WHERE pi.question_id = NEW.id AND pi.released_at IS NULL)
BEGIN SELECT RAISE(ABORT, 'pipeline_item_not_released'); END;

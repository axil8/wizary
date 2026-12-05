-- Z3: the learning loop. Every bank question can carry a three-rung hint ladder and, per solution step,
-- stored notes on the common mistakes that lose that step's marks. All stored text, served from the
-- database: no model call anywhere on this path.
-- New tables only, so no parent table is rebuilt.

-- ---------- Hint ladder ----------
-- rung 1 'nudge': where to start looking. rung 2 'goal': what the next step must achieve.
-- rung 3 'step': the next step written out. A student sees them one at a time, in order.
CREATE TABLE hint_rung (
  question_id   TEXT NOT NULL REFERENCES question(id) ON DELETE CASCADE,
  rung          INTEGER NOT NULL CHECK (rung BETWEEN 1 AND 3),
  kind          TEXT NOT NULL CHECK (kind IN ('nudge', 'goal', 'step')),
  text_md       TEXT NOT NULL CHECK (length(text_md) > 0),
  PRIMARY KEY (question_id, rung),
  -- The rung number fixes its kind, so a ladder always reads nudge → goal → step.
  CHECK ((rung = 1 AND kind = 'nudge') OR (rung = 2 AND kind = 'goal') OR (rung = 3 AND kind = 'step'))
);

-- ---------- "Why this step loses marks" ----------
-- One row per common error on one solution step: what students write, and why the marker takes the mark.
CREATE TABLE step_mistake (
  question_id   TEXT NOT NULL,
  step_ord      INTEGER NOT NULL,
  sort          INTEGER NOT NULL CHECK (sort >= 1),
  mistake_md    TEXT NOT NULL CHECK (length(mistake_md) > 0),
  why_md        TEXT NOT NULL CHECK (length(why_md) > 0),
  PRIMARY KEY (question_id, step_ord, sort),
  FOREIGN KEY (question_id, step_ord) REFERENCES solution_step(question_id, ord) ON DELETE CASCADE
);

-- ---------- Where each student is on a question's ladder ----------
-- owner is 'p:' + pin id or 'd:' + anonymous device hash (as in `attempt`). Never a person.
-- rungs_seen only ever grows by one (the API refuses a skipped rung).
-- The worked solution unlocks when rungs_seen = 3, attempted_at is set, or an `attempt` row exists.
CREATE TABLE help_state (
  owner         TEXT NOT NULL,
  question_id   TEXT NOT NULL REFERENCES question(id) ON DELETE CASCADE,
  rungs_seen    INTEGER NOT NULL DEFAULT 0 CHECK (rungs_seen BETWEEN 0 AND 3),
  attempted_at  INTEGER,
  updated_at    INTEGER NOT NULL,
  PRIMARY KEY (owner, question_id)
);

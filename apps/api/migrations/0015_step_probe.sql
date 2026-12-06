-- Z28: guiding questions ("سؤال يقرّبك"), the Socratic part of the free self-check. When a student's step is
-- wrong, one short multiple-choice question leads them back to the idea before the worked step is shown.
-- At most two per step: sort 1 is the first question, sort 2 a narrower one after a wrong pick.
-- Stored text, checked by code: no model runs when a student uses them. Written by the content pipeline.
CREATE TABLE step_probe (
  question_id   TEXT NOT NULL,
  step_ord      INTEGER NOT NULL,
  sort          INTEGER NOT NULL CHECK (sort IN (1, 2)),
  ask_md        TEXT NOT NULL CHECK (length(ask_md) > 0),
  -- ["option", …], 2 to 4 options
  options_json  TEXT NOT NULL CHECK (json_valid(options_json) AND json_array_length(options_json) BETWEEN 2 AND 4),
  correct       INTEGER NOT NULL CHECK (correct >= 0 AND correct < json_array_length(options_json)),
  -- one line shown after the right pick: why it is right, never the step's result
  after_md      TEXT NOT NULL CHECK (length(after_md) > 0),
  PRIMARY KEY (question_id, step_ord, sort),
  FOREIGN KEY (question_id, step_ord) REFERENCES solution_step(question_id, ord) ON DELETE CASCADE
);

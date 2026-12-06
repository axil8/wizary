-- Z21: the family card. A student makes a share link for a parent; the parent opens it with no account and
-- sees the week's effort (days, questions worked, mistakes fixed, subjects touched), never a rank or a grade.
-- New table only, so no parent table is rebuilt.
-- owner is 'p:' + pin id or 'd:' + anonymous device hash (as in `attempt`). Never a person: no name, no phone.
-- The link itself is stored only as its SHA-256; the student sees it once and can stop it any time.
CREATE TABLE family_link (
  token_hash     TEXT PRIMARY KEY CHECK (length(token_hash) = 64),
  owner          TEXT NOT NULL CHECK (owner GLOB 'p:*' OR owner GLOB 'd:*'),
  created_at     INTEGER NOT NULL,
  revoked_at     INTEGER,
  last_viewed_at INTEGER
);
-- At most one live link per student: making a new one stops the old one.
CREATE UNIQUE INDEX family_link_live ON family_link(owner) WHERE revoked_at IS NULL;

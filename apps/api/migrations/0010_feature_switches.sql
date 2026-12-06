-- ZF: module system. Every feature is a module with a global on/off switch (students have no accounts, so
-- nothing is per user). The list of modules and their defaults lives in code (packages/shared/src/modules.ts);
-- this table stores only switches Zaid has changed, so a new module needs no migration.
-- Keys: 'module:<id>' and 'stage:<6|9|12>'. Exam subjects keep their own switch, exam_subject.live (0003).
CREATE TABLE feature_switch (
  key        TEXT PRIMARY KEY CHECK (key GLOB 'module:[a-z]*' OR key IN ('stage:6', 'stage:9', 'stage:12')),
  is_on      INTEGER NOT NULL CHECK (is_on IN (0, 1)),
  updated_at INTEGER NOT NULL,
  updated_by TEXT NOT NULL
);

-- Every change of any switch (module, stage or subject), newest last. Append-only.
CREATE TABLE switch_log (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  key        TEXT NOT NULL,              -- 'module:<id>', 'stage:<n>' or 'subject:<exam_subject id>'
  is_on      INTEGER NOT NULL CHECK (is_on IN (0, 1)),
  at         INTEGER NOT NULL,
  by         TEXT NOT NULL
);
CREATE INDEX switch_log_key ON switch_log(key, id);
CREATE TRIGGER switch_log_no_update BEFORE UPDATE ON switch_log BEGIN SELECT RAISE(ABORT, 'switch_log_append_only'); END;
CREATE TRIGGER switch_log_no_delete BEFORE DELETE ON switch_log BEGIN SELECT RAISE(ABORT, 'switch_log_append_only'); END;

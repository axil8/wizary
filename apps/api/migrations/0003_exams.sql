-- Z1: one engine for every exam. The bank widens from grade-9 maths to any stage, branch and subject,
-- and a PIN carries entitlements (which exam subjects it paid for) instead of being global.
-- PLAN-2027 §D.1. Existing grade-9 content moves under exam subject 'g9-math' unchanged.

-- `paper` and `topic` are rebuilt (SQLite cannot change a CHECK or add a foreign-key column in place).
-- D1 keeps foreign keys on, so each rebuild is: copy the rows aside, drop the table, create it again under
-- the SAME name, copy the rows back, drop the copy. Dropping the parent leaves deferred violations for
-- `question` rows; re-inserting the same ids into the table of that name clears them before commit.
-- (Creating `x_new` and renaming it would not: SQLite never re-checks on a rename, and the commit fails.)
PRAGMA defer_foreign_keys = true;

-- ---------- Exam subjects ----------
-- One row per (stage, branch, subject) that the ministry examines.
-- stage 6 and 9 have one track ('general'); grade 12 is 'scientific' (علمي) or 'literary' (أدبي) since 2023-24.
-- marking_kind: 'steps' (worked solutions, per-step marks), 'short' (definitions and تعليل, keyword rubric),
-- 'choice' (multiple choice, no AI), 'essay' (not in 2027). Only 'steps' is marked by photo today.
-- live = 1 when the subject is open to students (content and marking exist).
CREATE TABLE exam_subject (
  id            TEXT PRIMARY KEY,               -- e.g. 'g9-math', 'g12-sci-physics'
  stage         INTEGER NOT NULL CHECK (stage IN (6, 9, 12)),
  branch        TEXT NOT NULL CHECK (branch IN ('general', 'scientific', 'literary')),
  subject       TEXT NOT NULL CHECK (subject IN ('math', 'physics', 'chemistry', 'biology', 'science', 'arabic', 'english', 'islamic', 'social', 'history', 'geography', 'economics')),
  name_ar       TEXT NOT NULL,
  marking_kind  TEXT NOT NULL CHECK (marking_kind IN ('steps', 'short', 'choice', 'essay')),
  live          INTEGER NOT NULL DEFAULT 0 CHECK (live IN (0, 1)),
  sort          INTEGER NOT NULL,
  UNIQUE (stage, branch, subject),
  -- Grade 12 always has a branch; grades 6 and 9 never do.
  CHECK ((stage = 12 AND branch IN ('scientific', 'literary')) OR (stage IN (6, 9) AND branch = 'general'))
);

-- Catalogue from PLAN-2027 §A (VERIFIED subject lists). Live today: grade-9 maths (sample bank) and
-- grade-12 scientific maths (the launch slice; content arrives through the pipeline).
INSERT INTO exam_subject (id, stage, branch, subject, name_ar, marking_kind, live, sort) VALUES
  ('g12-sci-math',      12, 'scientific', 'math',      'الرياضيات',      'steps', 1, 1),
  ('g12-sci-physics',   12, 'scientific', 'physics',   'الفيزياء',       'steps', 0, 2),
  ('g12-sci-chemistry', 12, 'scientific', 'chemistry', 'الكيمياء',       'steps', 0, 3),
  ('g12-sci-biology',   12, 'scientific', 'biology',   'الأحياء',        'short', 0, 4),
  ('g12-sci-arabic',    12, 'scientific', 'arabic',    'اللغة العربية',  'short', 0, 5),
  ('g12-sci-english',   12, 'scientific', 'english',   'اللغة الإنكليزية', 'short', 0, 6),
  ('g12-sci-islamic',   12, 'scientific', 'islamic',   'التربية الإسلامية', 'short', 0, 7),
  ('g12-lit-math',      12, 'literary',   'math',      'الرياضيات',      'steps', 0, 1),
  ('g12-lit-history',   12, 'literary',   'history',   'التاريخ',        'short', 0, 2),
  ('g12-lit-geography', 12, 'literary',   'geography', 'الجغرافية',      'short', 0, 3),
  ('g12-lit-economics', 12, 'literary',   'economics', 'الاقتصاد',       'short', 0, 4),
  ('g12-lit-arabic',    12, 'literary',   'arabic',    'اللغة العربية',  'short', 0, 5),
  ('g12-lit-english',   12, 'literary',   'english',   'اللغة الإنكليزية', 'short', 0, 6),
  ('g12-lit-islamic',   12, 'literary',   'islamic',   'التربية الإسلامية', 'short', 0, 7),
  ('g9-math',            9, 'general',    'math',      'الرياضيات',      'steps', 1, 1),
  ('g9-physics',         9, 'general',    'physics',   'الفيزياء',       'steps', 0, 2),
  ('g9-chemistry',       9, 'general',    'chemistry', 'الكيمياء',       'steps', 0, 3),
  ('g9-biology',         9, 'general',    'biology',   'الأحياء',        'short', 0, 4),
  ('g9-arabic',          9, 'general',    'arabic',    'اللغة العربية',  'short', 0, 5),
  ('g9-english',         9, 'general',    'english',   'اللغة الإنكليزية', 'short', 0, 6),
  ('g9-islamic',         9, 'general',    'islamic',   'التربية الإسلامية', 'short', 0, 7),
  ('g9-social',          9, 'general',    'social',    'الاجتماعيات',    'short', 0, 8),
  ('g6-math',            6, 'general',    'math',      'الرياضيات',      'steps', 0, 1),
  ('g6-science',         6, 'general',    'science',   'العلوم',         'short', 0, 2),
  ('g6-arabic',          6, 'general',    'arabic',    'اللغة العربية',  'short', 0, 3),
  ('g6-english',         6, 'general',    'english',   'اللغة الإنكليزية', 'short', 0, 4),
  ('g6-islamic',         6, 'general',    'islamic',   'التربية الإسلامية', 'short', 0, 5),
  ('g6-social',          6, 'general',    'social',    'الاجتماعيات',    'short', 0, 6);

-- ---------- topic: now belongs to one exam subject ----------
CREATE TABLE topic_copy AS SELECT * FROM topic;
DROP TABLE topic;
CREATE TABLE topic (
  id              TEXT PRIMARY KEY,
  exam_subject_id TEXT NOT NULL REFERENCES exam_subject(id),
  chapter_no      INTEGER NOT NULL CHECK (chapter_no BETWEEN 1 AND 20),
  chapter_name    TEXT NOT NULL,
  name            TEXT NOT NULL,
  sort            INTEGER NOT NULL
);
INSERT INTO topic (id, exam_subject_id, chapter_no, chapter_name, name, sort)
  SELECT id, 'g9-math', chapter_no, chapter_name, name, sort FROM topic_copy;
DROP TABLE topic_copy;
CREATE INDEX topic_exam ON topic(exam_subject_id, chapter_no, sort);

-- ---------- paper: exam subject + four rounds ----------
-- round: 1 = الدور الأول, 2 = الدور الثاني, 3 = special round (الدور التكميلي, October), 4 = third round (الدور الثالث, November).
-- legacy_branch keeps the pre-2023-24 grade-12 split on old papers: 'biology' (احيائي) or 'applied' (تطبيقي).
CREATE TABLE paper_copy AS SELECT * FROM paper;
DROP TABLE paper;
CREATE TABLE paper (
  id              TEXT PRIMARY KEY,               -- e.g. 'g12-sci-math-2025-r1'
  exam_subject_id TEXT NOT NULL REFERENCES exam_subject(id),
  year            INTEGER NOT NULL CHECK (year BETWEEN 2000 AND 2100),
  round           INTEGER NOT NULL CHECK (round IN (1, 2, 3, 4)),
  legacy_branch   TEXT CHECK (legacy_branch IN ('biology', 'applied')),
  source_url      TEXT NOT NULL,                  -- a real, public source is required for any paper
  source_note     TEXT,
  exam_date       TEXT,                           -- YYYY-MM-DD if known
  ingested_at     INTEGER NOT NULL
);
INSERT INTO paper (id, exam_subject_id, year, round, source_url, source_note, exam_date, ingested_at)
  SELECT id, 'g9-math', year, round, source_url, source_note, exam_date, ingested_at FROM paper_copy;
DROP TABLE paper_copy;
CREATE UNIQUE INDEX paper_exam ON paper(exam_subject_id, year, round, COALESCE(legacy_branch, ''));

-- A past-paper question's topic and paper must belong to the same exam subject.
CREATE TRIGGER question_exam_match_insert BEFORE INSERT ON question WHEN NEW.paper_id IS NOT NULL BEGIN SELECT RAISE(ABORT, 'question_exam_mismatch') WHERE (SELECT exam_subject_id FROM paper WHERE id = NEW.paper_id) IS NOT (SELECT exam_subject_id FROM topic WHERE id = NEW.topic_id); END;
CREATE TRIGGER question_exam_match_update BEFORE UPDATE OF paper_id, topic_id ON question WHEN NEW.paper_id IS NOT NULL BEGIN SELECT RAISE(ABORT, 'question_exam_mismatch') WHERE (SELECT exam_subject_id FROM paper WHERE id = NEW.paper_id) IS NOT (SELECT exam_subject_id FROM topic WHERE id = NEW.topic_id); END;

-- ---------- Entitlements: what a PIN paid for ----------
-- A row grants either one exam subject (exam_subject_id set) or every subject of a stage and branch
-- (exam_subject_id NULL: the branch pass, which keeps covering subjects as they go live).
-- source: 'legacy' (PINs made before this migration), 'pack' (teacher pack), 'pass' (student pass), 'admin'.
CREATE TABLE pin_entitlement (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  pin_id          TEXT NOT NULL REFERENCES pin(id),
  stage           INTEGER NOT NULL CHECK (stage IN (6, 9, 12)),
  branch          TEXT NOT NULL CHECK (branch IN ('general', 'scientific', 'literary')),
  exam_subject_id TEXT REFERENCES exam_subject(id),
  source          TEXT NOT NULL CHECK (source IN ('legacy', 'pack', 'pass', 'admin')),
  granted_at      INTEGER NOT NULL,
  CHECK ((stage = 12 AND branch IN ('scientific', 'literary')) OR (stage IN (6, 9) AND branch = 'general'))
);
CREATE UNIQUE INDEX pin_entitlement_unique ON pin_entitlement(pin_id, stage, branch, COALESCE(exam_subject_id, '*'));
-- A single-subject grant must name a subject of the same stage and branch.
CREATE TRIGGER pin_entitlement_match BEFORE INSERT ON pin_entitlement WHEN NEW.exam_subject_id IS NOT NULL BEGIN SELECT RAISE(ABORT, 'entitlement_mismatch') WHERE NOT EXISTS (SELECT 1 FROM exam_subject e WHERE e.id = NEW.exam_subject_id AND e.stage = NEW.stage AND e.branch = NEW.branch); END;

-- Every PIN that exists today was sold for grade 9: it keeps all of grade 9.
INSERT INTO pin_entitlement (pin_id, stage, branch, exam_subject_id, source, granted_at)
  SELECT id, 9, 'general', NULL, 'legacy', created_at FROM pin;

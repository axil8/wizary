-- Z23: every grade 1 to 12. The catalogue widens from the three ministerial stages (6, 9, 12) to every
-- school year, each grade and each subject a switch. A new grade or subject is a data row, never code:
-- the grade's level, branches, age band and switch live here; its Arabic name is derived from the number.
--
-- exam_subject is rebuilt (SQLite cannot change a CHECK in place). D1 keeps foreign keys on, so the rebuild is
-- the same as 0003: copy aside, drop, create again under the SAME name, copy back, drop the copy. Children
-- (topic, paper, pin_entitlement, pass) keep their deferred references, which the re-inserted ids satisfy.
PRAGMA defer_foreign_keys = true;

-- ---------- grade: one row per school year ----------
-- level: primary (1-6, الابتدائية), intermediate (7-9, المتوسطة), preparatory (10-12, الإعدادية).
-- branches: JSON array of the tracks this grade has. 10-12 split into scientific/literary; the rest are 'general'.
-- ministerial: 1 for the three years with a national exam (6, 9, 12). Passes, exam dates and the paper timer
--   only exist for those; every other grade is free practice.
-- band: how the app talks and how big it writes for this age. early (1-3), primary (4-6), teen (7-9), senior (10-12).
-- live: the grade's switch. Off = its subjects disappear everywhere students look. New grades start off.
CREATE TABLE grade (
  stage       INTEGER PRIMARY KEY CHECK (stage BETWEEN 1 AND 12),
  level       TEXT NOT NULL CHECK (level IN ('primary', 'intermediate', 'preparatory')),
  branches    TEXT NOT NULL CHECK (json_valid(branches) AND json_type(branches) = 'array' AND json_array_length(branches) >= 1),
  ministerial INTEGER NOT NULL CHECK (ministerial IN (0, 1)),
  band        TEXT NOT NULL CHECK (band IN ('early', 'primary', 'teen', 'senior')),
  live        INTEGER NOT NULL DEFAULT 0 CHECK (live IN (0, 1)),
  sort        INTEGER NOT NULL
);

INSERT INTO grade (stage, level, branches, ministerial, band, live, sort) VALUES
  (1,  'primary',      '["general"]',                  0, 'early',   0, 12),
  (2,  'primary',      '["general"]',                  0, 'early',   0, 11),
  (3,  'primary',      '["general"]',                  0, 'early',   0, 10),
  (4,  'primary',      '["general"]',                  0, 'primary', 0, 9),
  (5,  'primary',      '["general"]',                  0, 'primary', 0, 8),
  (6,  'primary',      '["general"]',                  1, 'primary', 1, 3),
  (7,  'intermediate', '["general"]',                  0, 'teen',    0, 7),
  (8,  'intermediate', '["general"]',                  0, 'teen',    0, 6),
  (9,  'intermediate', '["general"]',                  1, 'teen',    1, 2),
  (10, 'preparatory',  '["scientific","literary"]',    0, 'senior',  0, 5),
  (11, 'preparatory',  '["scientific","literary"]',    0, 'senior',  0, 4),
  (12, 'preparatory',  '["scientific","literary"]',    1, 'senior',  1, 1);

-- The stage switches used to live in feature_switch ('stage:6' …, 0010). Carry Zaid's choice over, then
-- drop those rows: the grade row is the switch now. switch_log keeps logging 'stage:<n>'.
UPDATE grade SET live = 0 WHERE EXISTS (SELECT 1 FROM feature_switch fs WHERE fs.key = 'stage:' || grade.stage AND fs.is_on = 0);
DELETE FROM feature_switch WHERE key GLOB 'stage:*';

-- ---------- exam_subject: any grade, any subject ----------
CREATE TABLE exam_subject_copy AS SELECT * FROM exam_subject;
DROP TABLE exam_subject;
CREATE TABLE exam_subject (
  id            TEXT PRIMARY KEY,               -- e.g. 'g9-math', 'g12-sci-physics', 'g4-science'
  stage         INTEGER NOT NULL REFERENCES grade(stage),
  branch        TEXT NOT NULL CHECK (branch IN ('general', 'scientific', 'literary')),
  -- A subject key is data: lowercase letters only (math, physics, computer …). No fixed list.
  subject       TEXT NOT NULL CHECK (length(subject) BETWEEN 2 AND 20 AND subject NOT GLOB '*[^a-z]*'),
  name_ar       TEXT NOT NULL,
  marking_kind  TEXT NOT NULL CHECK (marking_kind IN ('steps', 'short', 'choice', 'essay')),
  live          INTEGER NOT NULL DEFAULT 0 CHECK (live IN (0, 1)),
  sort          INTEGER NOT NULL,
  UNIQUE (stage, branch, subject)
);
INSERT INTO exam_subject (id, stage, branch, subject, name_ar, marking_kind, live, sort)
  SELECT id, stage, branch, subject, name_ar, marking_kind, live, sort FROM exam_subject_copy;
DROP TABLE exam_subject_copy;

-- The branch must be one of the grade's tracks (replaces the old 6/9/12 CHECK).
CREATE TRIGGER exam_subject_branch_insert BEFORE INSERT ON exam_subject BEGIN SELECT RAISE(ABORT, 'exam_subject_branch') WHERE NOT EXISTS (SELECT 1 FROM grade g, json_each(g.branches) j WHERE g.stage = NEW.stage AND j.value = NEW.branch); END;
CREATE TRIGGER exam_subject_branch_update BEFORE UPDATE OF stage, branch ON exam_subject BEGIN SELECT RAISE(ABORT, 'exam_subject_branch') WHERE NOT EXISTS (SELECT 1 FROM grade g, json_each(g.branches) j WHERE g.stage = NEW.stage AND j.value = NEW.branch); END;

-- ---------- The other grades' subjects (all off; no content yet) ----------
-- Our reading of the Iraqi 2025-26 study plans, UNCONFIRMED: Zaid checks each list before a grade goes on.
-- Only examined academic subjects; art, sport and similar are left out. Marking: maths by steps, the rest short.
INSERT INTO exam_subject (id, stage, branch, subject, name_ar, marking_kind, live, sort) VALUES
  ('g1-arabic',  1, 'general', 'arabic',  'لغتي (القراءة)',     'short', 0, 1),
  ('g1-math',    1, 'general', 'math',    'الرياضيات',         'steps', 0, 2),
  ('g1-science', 1, 'general', 'science', 'العلوم',            'short', 0, 3),
  ('g1-islamic', 1, 'general', 'islamic', 'التربية الإسلامية',  'short', 0, 4),
  ('g1-english', 1, 'general', 'english', 'اللغة الإنكليزية',  'short', 0, 5),
  ('g2-arabic',  2, 'general', 'arabic',  'لغتي (القراءة)',     'short', 0, 1),
  ('g2-math',    2, 'general', 'math',    'الرياضيات',         'steps', 0, 2),
  ('g2-science', 2, 'general', 'science', 'العلوم',            'short', 0, 3),
  ('g2-islamic', 2, 'general', 'islamic', 'التربية الإسلامية',  'short', 0, 4),
  ('g2-english', 2, 'general', 'english', 'اللغة الإنكليزية',  'short', 0, 5),
  ('g3-arabic',  3, 'general', 'arabic',  'اللغة العربية',     'short', 0, 1),
  ('g3-math',    3, 'general', 'math',    'الرياضيات',         'steps', 0, 2),
  ('g3-science', 3, 'general', 'science', 'العلوم',            'short', 0, 3),
  ('g3-islamic', 3, 'general', 'islamic', 'التربية الإسلامية',  'short', 0, 4),
  ('g3-english', 3, 'general', 'english', 'اللغة الإنكليزية',  'short', 0, 5),
  ('g4-math',    4, 'general', 'math',    'الرياضيات',         'steps', 0, 1),
  ('g4-science', 4, 'general', 'science', 'العلوم',            'short', 0, 2),
  ('g4-arabic',  4, 'general', 'arabic',  'اللغة العربية',     'short', 0, 3),
  ('g4-english', 4, 'general', 'english', 'اللغة الإنكليزية',  'short', 0, 4),
  ('g4-islamic', 4, 'general', 'islamic', 'التربية الإسلامية',  'short', 0, 5),
  ('g4-social',  4, 'general', 'social',  'الاجتماعيات',       'short', 0, 6),
  ('g5-math',    5, 'general', 'math',    'الرياضيات',         'steps', 0, 1),
  ('g5-science', 5, 'general', 'science', 'العلوم',            'short', 0, 2),
  ('g5-arabic',  5, 'general', 'arabic',  'اللغة العربية',     'short', 0, 3),
  ('g5-english', 5, 'general', 'english', 'اللغة الإنكليزية',  'short', 0, 4),
  ('g5-islamic', 5, 'general', 'islamic', 'التربية الإسلامية',  'short', 0, 5),
  ('g5-social',  5, 'general', 'social',  'الاجتماعيات',       'short', 0, 6),
  ('g7-math',      7, 'general', 'math',      'الرياضيات',        'steps', 0, 1),
  ('g7-physics',   7, 'general', 'physics',   'الفيزياء',         'steps', 0, 2),
  ('g7-chemistry', 7, 'general', 'chemistry', 'الكيمياء',         'steps', 0, 3),
  ('g7-biology',   7, 'general', 'biology',   'الأحياء',          'short', 0, 4),
  ('g7-arabic',    7, 'general', 'arabic',    'اللغة العربية',    'short', 0, 5),
  ('g7-english',   7, 'general', 'english',   'اللغة الإنكليزية', 'short', 0, 6),
  ('g7-islamic',   7, 'general', 'islamic',   'التربية الإسلامية', 'short', 0, 7),
  ('g7-social',    7, 'general', 'social',    'الاجتماعيات',      'short', 0, 8),
  ('g8-math',      8, 'general', 'math',      'الرياضيات',        'steps', 0, 1),
  ('g8-physics',   8, 'general', 'physics',   'الفيزياء',         'steps', 0, 2),
  ('g8-chemistry', 8, 'general', 'chemistry', 'الكيمياء',         'steps', 0, 3),
  ('g8-biology',   8, 'general', 'biology',   'الأحياء',          'short', 0, 4),
  ('g8-arabic',    8, 'general', 'arabic',    'اللغة العربية',    'short', 0, 5),
  ('g8-english',   8, 'general', 'english',   'اللغة الإنكليزية', 'short', 0, 6),
  ('g8-islamic',   8, 'general', 'islamic',   'التربية الإسلامية', 'short', 0, 7),
  ('g8-social',    8, 'general', 'social',    'الاجتماعيات',      'short', 0, 8),
  ('g10-sci-math',      10, 'scientific', 'math',      'الرياضيات',        'steps', 0, 1),
  ('g10-sci-physics',   10, 'scientific', 'physics',   'الفيزياء',         'steps', 0, 2),
  ('g10-sci-chemistry', 10, 'scientific', 'chemistry', 'الكيمياء',         'steps', 0, 3),
  ('g10-sci-biology',   10, 'scientific', 'biology',   'الأحياء',          'short', 0, 4),
  ('g10-sci-arabic',    10, 'scientific', 'arabic',    'اللغة العربية',    'short', 0, 5),
  ('g10-sci-english',   10, 'scientific', 'english',   'اللغة الإنكليزية', 'short', 0, 6),
  ('g10-sci-islamic',   10, 'scientific', 'islamic',   'التربية الإسلامية', 'short', 0, 7),
  ('g10-lit-math',      10, 'literary',   'math',      'الرياضيات',        'steps', 0, 1),
  ('g10-lit-history',   10, 'literary',   'history',   'التاريخ',          'short', 0, 2),
  ('g10-lit-geography', 10, 'literary',   'geography', 'الجغرافية',        'short', 0, 3),
  ('g10-lit-arabic',    10, 'literary',   'arabic',    'اللغة العربية',    'short', 0, 4),
  ('g10-lit-english',   10, 'literary',   'english',   'اللغة الإنكليزية', 'short', 0, 5),
  ('g10-lit-islamic',   10, 'literary',   'islamic',   'التربية الإسلامية', 'short', 0, 6),
  ('g11-sci-math',      11, 'scientific', 'math',      'الرياضيات',        'steps', 0, 1),
  ('g11-sci-physics',   11, 'scientific', 'physics',   'الفيزياء',         'steps', 0, 2),
  ('g11-sci-chemistry', 11, 'scientific', 'chemistry', 'الكيمياء',         'steps', 0, 3),
  ('g11-sci-biology',   11, 'scientific', 'biology',   'الأحياء',          'short', 0, 4),
  ('g11-sci-arabic',    11, 'scientific', 'arabic',    'اللغة العربية',    'short', 0, 5),
  ('g11-sci-english',   11, 'scientific', 'english',   'اللغة الإنكليزية', 'short', 0, 6),
  ('g11-sci-islamic',   11, 'scientific', 'islamic',   'التربية الإسلامية', 'short', 0, 7),
  ('g11-lit-math',      11, 'literary',   'math',      'الرياضيات',        'steps', 0, 1),
  ('g11-lit-history',   11, 'literary',   'history',   'التاريخ',          'short', 0, 2),
  ('g11-lit-geography', 11, 'literary',   'geography', 'الجغرافية',        'short', 0, 3),
  ('g11-lit-economics', 11, 'literary',   'economics', 'الاقتصاد',         'short', 0, 4),
  ('g11-lit-arabic',    11, 'literary',   'arabic',    'اللغة العربية',    'short', 0, 5),
  ('g11-lit-english',   11, 'literary',   'english',   'اللغة الإنكليزية', 'short', 0, 6),
  ('g11-lit-islamic',   11, 'literary',   'islamic',   'التربية الإسلامية', 'short', 0, 7);

-- Z27: exam season mode. The exam calendar is data Zaid edits on /dates, never code. New tables only, so no
-- parent table is rebuilt. Days are Baghdad calendar days ('YYYY-MM-DD'); times are Baghdad 'HH:MM'.

-- One round of the national exam for one grade (rounds as in exams.ts: 1, 2, 3 = التكميلي, 4 = الثالث).
CREATE TABLE exam_window (
  stage       INTEGER NOT NULL REFERENCES grade(stage),
  round       INTEGER NOT NULL CHECK (round BETWEEN 1 AND 4),
  year        INTEGER NOT NULL CHECK (year BETWEEN 2024 AND 2100),
  starts_on   TEXT NOT NULL CHECK (starts_on GLOB '[0-9][0-9][0-9][0-9]-[0-1][0-9]-[0-3][0-9]'),
  ends_on     TEXT NOT NULL CHECK (ends_on GLOB '[0-9][0-9][0-9][0-9]-[0-1][0-9]-[0-3][0-9]'),
  results_on  TEXT CHECK (results_on IS NULL OR results_on GLOB '[0-9][0-9][0-9][0-9]-[0-1][0-9]-[0-3][0-9]'),
  -- Confirmed = announced by the ministry, so it must name its public source.
  confirmed   INTEGER NOT NULL DEFAULT 0 CHECK (confirmed IN (0, 1)),
  source_url  TEXT CHECK (source_url IS NULL OR source_url LIKE 'https://%'),
  results_url TEXT CHECK (results_url IS NULL OR results_url LIKE 'https://%'),
  -- Hours the internet is usually cut on exam mornings (for the "saved on your phone" note only).
  cut_from    TEXT CHECK (cut_from IS NULL OR cut_from GLOB '[0-2][0-9]:[0-5][0-9]'),
  cut_to      TEXT CHECK (cut_to IS NULL OR cut_to GLOB '[0-2][0-9]:[0-5][0-9]'),
  updated_at  INTEGER NOT NULL,
  updated_by  TEXT NOT NULL,
  PRIMARY KEY (stage, round, year),
  CHECK (ends_on >= starts_on),
  CHECK (results_on IS NULL OR results_on > ends_on),
  CHECK (confirmed = 0 OR source_url IS NOT NULL),
  CHECK ((cut_from IS NULL) = (cut_to IS NULL))
);

-- The timetable of a round: which exam subject is sat on which day. Optional: without it the quiet week shows
-- the round's first and last day only.
CREATE TABLE exam_sitting (
  stage            INTEGER NOT NULL,
  round            INTEGER NOT NULL,
  year             INTEGER NOT NULL,
  exam_subject_id  TEXT NOT NULL REFERENCES exam_subject(id),
  day              TEXT NOT NULL CHECK (day GLOB '[0-9][0-9][0-9][0-9]-[0-1][0-9]-[0-3][0-9]'),
  PRIMARY KEY (stage, round, year, exam_subject_id),
  FOREIGN KEY (stage, round, year) REFERENCES exam_window(stage, round, year) ON DELETE CASCADE
);

-- A paper must fall inside its round and belong to the round's grade.
CREATE TRIGGER exam_sitting_in_window BEFORE INSERT ON exam_sitting
WHEN NOT EXISTS (SELECT 1 FROM exam_window w WHERE w.stage = NEW.stage AND w.round = NEW.round AND w.year = NEW.year
                   AND NEW.day BETWEEN w.starts_on AND w.ends_on)
  OR NOT EXISTS (SELECT 1 FROM exam_subject e WHERE e.id = NEW.exam_subject_id AND e.stage = NEW.stage)
BEGIN SELECT RAISE(ABORT, 'sitting_outside_window'); END;

-- 2027, ASSUMED from the 2026 pattern until the ministry announces (all unconfirmed, shown «موعد تقديري»).
-- Round 1 first days match season.ts EXAM_DATES. Internet cut 06:00-08:00 is the reduced 2025-2026 pattern.
INSERT INTO exam_window (stage, round, year, starts_on, ends_on, results_on, confirmed, source_url, results_url, cut_from, cut_to, updated_at, updated_by) VALUES
  (6,  1, 2027, '2027-05-12', '2027-05-20', '2027-06-15', 0, NULL, NULL, '06:00', '08:00', 0, 'seed'),
  (6,  2, 2027, '2027-07-18', '2027-07-24', NULL,         0, NULL, NULL, '06:00', '08:00', 0, 'seed'),
  (9,  1, 2027, '2027-05-20', '2027-06-01', '2027-07-05', 0, NULL, NULL, '06:00', '08:00', 0, 'seed'),
  (9,  2, 2027, '2027-08-01', '2027-08-10', NULL,         0, NULL, NULL, '06:00', '08:00', 0, 'seed'),
  (12, 1, 2027, '2027-06-02', '2027-06-26', '2027-07-28', 0, NULL, NULL, '06:00', '08:00', 0, 'seed'),
  (12, 2, 2027, '2027-08-26', '2027-09-08', NULL,         0, NULL, NULL, '06:00', '08:00', 0, 'seed');

-- Wizary schema v1. Raw SQL, applied with `wrangler d1 migrations apply`.
-- Times are integer milliseconds since epoch (UTC). Money is integer IQD.
-- No table holds a student's name, phone, email or account. Devices and IPs are stored only as hashes.

PRAGMA foreign_keys = ON;

-- ---------- Bank ----------
CREATE TABLE topic (
  id            TEXT PRIMARY KEY,               -- e.g. 'c3-quadratic'
  chapter_no    INTEGER NOT NULL CHECK (chapter_no BETWEEN 1 AND 20),
  chapter_name  TEXT NOT NULL,
  name          TEXT NOT NULL,
  sort          INTEGER NOT NULL
);

CREATE TABLE paper (
  id            TEXT PRIMARY KEY,               -- e.g. 'math9-2024-r1'
  subject       TEXT NOT NULL DEFAULT 'math',
  grade         INTEGER NOT NULL DEFAULT 9,
  year          INTEGER NOT NULL CHECK (year BETWEEN 2000 AND 2100),
  round         INTEGER NOT NULL CHECK (round IN (1, 2)),
  source_url    TEXT NOT NULL,                  -- a real, public source is required for any paper
  source_note   TEXT,
  exam_date     TEXT,                           -- YYYY-MM-DD if known
  ingested_at   INTEGER NOT NULL,
  UNIQUE (subject, grade, year, round)
);

CREATE TABLE question (
  id            TEXT PRIMARY KEY,
  paper_id      TEXT REFERENCES paper(id),      -- NULL for sample content
  number        TEXT,                           -- as printed on the paper, e.g. 'س2/أ'
  topic_id      TEXT NOT NULL REFERENCES topic(id),
  text_md       TEXT NOT NULL,                  -- Arabic text with $...$ LaTeX
  hint_md       TEXT,
  figure_svg    TEXT,                           -- optional inline figure (sanitised SVG we author)
  marks         INTEGER NOT NULL CHECK (marks > 0),
  difficulty    INTEGER NOT NULL CHECK (difficulty IN (1, 2, 3)),
  status        TEXT NOT NULL CHECK (status IN ('draft', 'draft-sample', 'approved', 'rejected')),
  source_kind   TEXT NOT NULL CHECK (source_kind IN ('sample', 'past-paper')),
  source_note   TEXT,
  created_at    INTEGER NOT NULL,
  updated_at    INTEGER NOT NULL,
  -- A past-paper question must point at a paper (which carries year, round and source).
  CHECK (source_kind = 'sample' OR paper_id IS NOT NULL),
  -- Sample content can never be 'approved': it must be replaced or re-sourced first.
  CHECK (source_kind = 'past-paper' OR status IN ('draft-sample', 'rejected'))
);
CREATE INDEX question_topic ON question(topic_id, status);
CREATE INDEX question_paper ON question(paper_id);

CREATE TABLE solution_step (
  question_id   TEXT NOT NULL REFERENCES question(id) ON DELETE CASCADE,
  ord           INTEGER NOT NULL CHECK (ord >= 1),
  text_md       TEXT NOT NULL,
  marks         INTEGER NOT NULL CHECK (marks >= 0),
  PRIMARY KEY (question_id, ord)
);

CREATE TABLE review (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  question_id   TEXT NOT NULL REFERENCES question(id),
  reviewer      TEXT NOT NULL,                  -- a reviewer label, never a student
  decision      TEXT NOT NULL CHECK (decision IN ('approve', 'edit', 'reject', 'report')),
  notes         TEXT,
  created_at    INTEGER NOT NULL
);
CREATE INDEX review_question ON review(question_id);

-- ---------- Access ----------
CREATE TABLE pack (
  id            TEXT PRIMARY KEY,
  teacher_ref   TEXT NOT NULL,                  -- an opaque label the teacher chooses; no PII required
  size          INTEGER NOT NULL CHECK (size IN (25, 50, 100)),
  price_iqd     INTEGER NOT NULL CHECK (price_iqd > 0),
  status        TEXT NOT NULL CHECK (status IN ('pending', 'paid', 'cancelled')),
  view_token_hash TEXT NOT NULL UNIQUE,         -- the teacher's private link to see the pack
  wayl_reference TEXT UNIQUE,                   -- our reference id on the wayl link
  created_at    INTEGER NOT NULL,
  paid_at       INTEGER
);

CREATE TABLE pin (
  id            TEXT PRIMARY KEY,
  code_hash     TEXT NOT NULL UNIQUE,           -- HMAC-SHA256(PIN_PEPPER, code), hex
  pack_id       TEXT REFERENCES pack(id),
  status        TEXT NOT NULL CHECK (status IN ('locked', 'active', 'revoked')),
  created_at    INTEGER NOT NULL,
  activated_at  INTEGER,
  expires_at    INTEGER NOT NULL,
  markings_used INTEGER NOT NULL DEFAULT 0 CHECK (markings_used >= 0),
  markings_cap  INTEGER NOT NULL CHECK (markings_cap >= 0)
);
CREATE INDEX pin_pack ON pin(pack_id);

-- One row per device holding a PIN. At most LIMITS.maxDevicesPerPin active rows per PIN.
CREATE TABLE device (
  token_hash    TEXT PRIMARY KEY,               -- SHA-256 of the HttpOnly cookie value
  pin_id        TEXT NOT NULL REFERENCES pin(id),
  first_seen    INTEGER NOT NULL,
  last_seen     INTEGER NOT NULL,
  released_at   INTEGER
);
CREATE INDEX device_pin ON device(pin_id, released_at);

-- Free tier: anonymous device (cookie hash) or IP hash, per UTC day.
CREATE TABLE free_use (
  subject_hash  TEXT NOT NULL,                  -- 'd:' + device hash, or 'ip:' + ip hash
  day           TEXT NOT NULL,                  -- YYYY-MM-DD UTC
  count         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (subject_hash, day)
);

-- Fixed-window counters (rate limits and daily budgets).
CREATE TABLE rate_limit (
  key           TEXT NOT NULL,
  window_start  INTEGER NOT NULL,
  count         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (key, window_start)
);

-- ---------- Practice ----------
-- `owner` is 'p:' + pin id, or 'd:' + anonymous device hash. Never a person.
CREATE TABLE attempt (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  owner         TEXT NOT NULL,
  question_id   TEXT NOT NULL REFERENCES question(id),
  source        TEXT NOT NULL CHECK (source IN ('self', 'photo', 'mock')),
  score         INTEGER NOT NULL CHECK (score >= 0),
  max           INTEGER NOT NULL CHECK (max > 0),
  per_step      TEXT,                           -- JSON StepVerdict[] for photo marking
  created_at    INTEGER NOT NULL,
  CHECK (score <= max)
);
CREATE INDEX attempt_owner ON attempt(owner, created_at);
CREATE INDEX attempt_owner_q ON attempt(owner, question_id);

-- Spaced review state for questions where marks were lost (the mistakes notebook).
CREATE TABLE review_card (
  owner         TEXT NOT NULL,
  question_id   TEXT NOT NULL REFERENCES question(id),
  box           INTEGER NOT NULL DEFAULT 1 CHECK (box BETWEEN 1 AND 5),
  due_at        INTEGER NOT NULL,
  lapses        INTEGER NOT NULL DEFAULT 0,
  updated_at    INTEGER NOT NULL,
  PRIMARY KEY (owner, question_id)
);
CREATE INDEX review_card_due ON review_card(owner, due_at);

-- ---------- AI ----------
CREATE TABLE marking_cache (
  question_id   TEXT NOT NULL REFERENCES question(id),
  image_hash    TEXT NOT NULL,                  -- SHA-256 of the uploaded bytes
  engine        TEXT NOT NULL,
  result_json   TEXT NOT NULL,
  created_at    INTEGER NOT NULL,
  PRIMARY KEY (question_id, image_hash)
);

CREATE TABLE ai_usage (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  owner         TEXT NOT NULL,
  kind          TEXT NOT NULL CHECK (kind IN ('mark', 'tutor')),
  engine        TEXT NOT NULL,
  input_tokens  INTEGER NOT NULL DEFAULT 0,
  output_tokens INTEGER NOT NULL DEFAULT 0,
  cost_micro_usd INTEGER NOT NULL DEFAULT 0,
  created_at    INTEGER NOT NULL
);
CREATE INDEX ai_usage_day ON ai_usage(created_at);

-- ---------- Payments ----------
CREATE TABLE webhook_event (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  provider      TEXT NOT NULL,
  reference_id  TEXT NOT NULL,
  event         TEXT NOT NULL,
  body          TEXT NOT NULL,
  received_at   INTEGER NOT NULL,
  UNIQUE (provider, reference_id, event)
);

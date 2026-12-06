-- Z26: share and referral. New tables only, so no parent table is rebuilt.
-- Share cards need no table: the card is drawn on the student's phone from their own week.
-- A referral code belongs to an owner ('p:' + pin id or 'd:' + anonymous device hash, as in `attempt`), never
-- to a person: no name, phone, school or contact is stored. The code is a random public word meant to be
-- passed around (like a coupon), so it is stored as is.
CREATE TABLE referral_code (
  code        TEXT PRIMARY KEY CHECK (length(code) = 6 AND code GLOB '[A-Z2-9][A-Z2-9][A-Z2-9][A-Z2-9][A-Z2-9][A-Z2-9]'),
  owner       TEXT NOT NULL UNIQUE CHECK (owner GLOB 'p:*' OR owner GLOB 'd:*'),
  created_at  INTEGER NOT NULL
);

-- One row per friend who entered a code. A device can enter one code, ever (PRIMARY KEY on invitee).
-- The friend gets their extras at once; the code holder's reward lands only after the friend has solved
-- one question (rewarded_at), and at most REFERRAL.holderRewardsMax times per holder.
CREATE TABLE referral_use (
  invitee     TEXT PRIMARY KEY CHECK (invitee GLOB 'p:*' OR invitee GLOB 'd:*'),
  code        TEXT NOT NULL REFERENCES referral_code(code) ON DELETE CASCADE,
  holder      TEXT NOT NULL,
  created_at  INTEGER NOT NULL,
  rewarded_at INTEGER,
  CHECK (invitee <> holder)
);
CREATE INDEX referral_use_holder ON referral_use(holder, rewarded_at);
CREATE INDEX referral_use_code ON referral_use(code);

-- Extra photo markings spent so far, per owner. What was earned is counted from referral_use, so the
-- balance can never go above what the rules allow.
CREATE TABLE bonus_use (
  owner       TEXT PRIMARY KEY CHECK (owner GLOB 'p:*' OR owner GLOB 'd:*'),
  used        INTEGER NOT NULL DEFAULT 0 CHECK (used >= 0)
);

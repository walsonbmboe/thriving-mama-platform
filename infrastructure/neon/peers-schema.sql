-- ThrivingMama peer support schema (Neon Postgres)
-- Safe to run more than once: every statement uses IF NOT EXISTS.
-- user_id values are the Cognito "sub" (the user's unique ID). No emails or
-- phone numbers are stored here, so peers can never see contact details.

-- 1. Who has opted in to peer support, and what we match on.
CREATE TABLE IF NOT EXISTS peer_profiles (
  user_id                 TEXT PRIMARY KEY,
  display_name            TEXT NOT NULL,             -- first name + initial, e.g. "Fatima N."
  baby_stage              TEXT NOT NULL
    CHECK (baby_stage IN ('pregnant', '0-3m', '3-6m', '6-12m', '12m+')),
  language                TEXT NOT NULL
    CHECK (language IN ('en', 'fr', 'pcm')),
  country_code            TEXT NOT NULL DEFAULT 'XX',
  challenges              TEXT[] NOT NULL DEFAULT '{}',
  about_me                TEXT CONSTRAINT peer_profiles_about_me_length
                            CHECK (about_me IS NULL OR char_length(about_me) <= 200),
  is_active               BOOLEAN NOT NULL DEFAULT TRUE,  -- false = hidden from matching
  guidelines_accepted_at  TIMESTAMPTZ NOT NULL,           -- must accept community guidelines
  created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at              TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. A connection request between two mothers.
CREATE TABLE IF NOT EXISTS peer_connections (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id  TEXT NOT NULL REFERENCES peer_profiles(user_id) ON DELETE CASCADE,
  recipient_id  TEXT NOT NULL REFERENCES peer_profiles(user_id) ON DELETE CASCADE,
  status        TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'accepted', 'declined', 'ended')),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  responded_at  TIMESTAMPTZ,
  ended_at      TIMESTAMPTZ,
  CHECK (requester_id <> recipient_id)
);

-- Only one open (pending or accepted) connection per pair, in either direction.
-- A declined or ended pair may connect again later.
CREATE UNIQUE INDEX IF NOT EXISTS peer_connections_open_pair
  ON peer_connections (LEAST(requester_id, recipient_id), GREATEST(requester_id, recipient_id))
  WHERE status IN ('pending', 'accepted');

CREATE INDEX IF NOT EXISTS peer_connections_requester ON peer_connections (requester_id);
CREATE INDEX IF NOT EXISTS peer_connections_recipient ON peer_connections (recipient_id);

-- 3. Messages inside an accepted connection.
CREATE TABLE IF NOT EXISTS peer_messages (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  connection_id  UUID NOT NULL REFERENCES peer_connections(id) ON DELETE CASCADE,
  sender_id      TEXT NOT NULL REFERENCES peer_profiles(user_id) ON DELETE CASCADE,
  content        TEXT NOT NULL CHECK (char_length(content) BETWEEN 1 AND 2000),
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS peer_messages_thread ON peer_messages (connection_id, created_at);

-- 4. Blocks. A block hides both mothers from each other's matches and stops messages.
CREATE TABLE IF NOT EXISTS peer_blocks (
  blocker_id  TEXT NOT NULL REFERENCES peer_profiles(user_id) ON DELETE CASCADE,
  blocked_id  TEXT NOT NULL REFERENCES peer_profiles(user_id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (blocker_id, blocked_id),
  CHECK (blocker_id <> blocked_id)
);

CREATE INDEX IF NOT EXISTS peer_blocks_blocked ON peer_blocks (blocked_id);

-- 5. Reports, reviewed later by admins.
CREATE TABLE IF NOT EXISTS peer_reports (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id    TEXT NOT NULL REFERENCES peer_profiles(user_id) ON DELETE CASCADE,
  reported_id    TEXT NOT NULL REFERENCES peer_profiles(user_id) ON DELETE CASCADE,
  connection_id  UUID REFERENCES peer_connections(id) ON DELETE SET NULL,
  message_id     UUID REFERENCES peer_messages(id) ON DELETE SET NULL,
  reason         TEXT NOT NULL
    CHECK (reason IN ('harassment', 'inappropriate', 'spam', 'contact_sharing', 'safety_concern', 'other')),
  details        TEXT CHECK (details IS NULL OR char_length(details) <= 1000),
  status         TEXT NOT NULL DEFAULT 'open'
    CHECK (status IN ('open', 'reviewed', 'actioned')),
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS peer_reports_status ON peer_reports (status, created_at);

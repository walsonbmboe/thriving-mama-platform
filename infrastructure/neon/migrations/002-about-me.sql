-- Adds a short "About me" line to peer profiles (max 200 characters).
-- Safe to run more than once.
ALTER TABLE peer_profiles
  ADD COLUMN IF NOT EXISTS about_me TEXT;

ALTER TABLE peer_profiles
  DROP CONSTRAINT IF EXISTS peer_profiles_about_me_length;

ALTER TABLE peer_profiles
  ADD CONSTRAINT peer_profiles_about_me_length
  CHECK (about_me IS NULL OR char_length(about_me) <= 200);

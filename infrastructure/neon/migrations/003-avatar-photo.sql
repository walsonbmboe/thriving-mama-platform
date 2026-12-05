-- Adds avatar choice and profile photo to peer profiles.
-- avatar_id: one of the built-in avatars (shown to everyone).
-- photo_key: where her photo is stored in S3 (shown only to connected mothers).
-- Safe to run more than once.
ALTER TABLE peer_profiles
  ADD COLUMN IF NOT EXISTS avatar_id TEXT;

ALTER TABLE peer_profiles
  ADD COLUMN IF NOT EXISTS photo_key TEXT;

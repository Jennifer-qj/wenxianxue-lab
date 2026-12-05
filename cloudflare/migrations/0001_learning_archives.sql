-- Recovery credentials and plaintext notes never enter the database.
CREATE TABLE IF NOT EXISTS learning_archives (
  id TEXT PRIMARY KEY,
  ciphertext TEXT NOT NULL CHECK(length(ciphertext) <= 750000),
  revision INTEGER NOT NULL DEFAULT 1 CHECK(revision > 0),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE TABLE IF NOT EXISTS public_visits (
  day TEXT PRIMARY KEY,
  views INTEGER NOT NULL DEFAULT 0
);

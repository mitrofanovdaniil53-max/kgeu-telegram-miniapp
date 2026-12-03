-- Full current D1 schema for the shared API (backend/worker.js).
-- Use it to create a NEW empty database. Existing databases are upgraded with the
-- additive files in backend/migrations/ (wrangler d1 migrations apply), never with this file.
-- Keep it equal to 0001 + 0002 + ... (checked by tests/test_d1_schema_consistency.py).

CREATE TABLE IF NOT EXISTS student_services (
  telegram_user_id TEXT PRIMARY KEY,
  service_json TEXT NOT NULL,
  schema_version INTEGER NOT NULL DEFAULT 1,
  device_id TEXT NOT NULL DEFAULT '',
  updated_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_student_services_updated_at
  ON student_services(updated_at);

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS accounts (
  account_id TEXT PRIMARY KEY,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS account_identities (
  provider TEXT NOT NULL CHECK (provider IN ('telegram', 'vk')),
  provider_user_id TEXT NOT NULL,
  account_id TEXT NOT NULL,
  linked_at INTEGER NOT NULL,
  PRIMARY KEY (provider, provider_user_id),
  FOREIGN KEY (account_id) REFERENCES accounts(account_id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_account_identities_account
  ON account_identities(account_id);

CREATE TABLE IF NOT EXISTS account_state (
  account_id TEXT PRIMARY KEY,
  state_json TEXT NOT NULL,
  schema_version INTEGER NOT NULL DEFAULT 1,
  revision INTEGER NOT NULL DEFAULT 1,
  updated_at INTEGER NOT NULL,
  FOREIGN KEY (account_id) REFERENCES accounts(account_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS account_link_codes (
  code_hash TEXT PRIMARY KEY,
  source_account_id TEXT NOT NULL,
  source_provider TEXT NOT NULL CHECK (source_provider IN ('telegram', 'vk')),
  expires_at INTEGER NOT NULL,
  consumed_at INTEGER,
  created_at INTEGER NOT NULL,
  FOREIGN KEY (source_account_id) REFERENCES accounts(account_id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_account_link_codes_expiry
  ON account_link_codes(expires_at, consumed_at);

-- Limit guessing attempts for short-lived account-link codes.
CREATE TABLE IF NOT EXISTS account_link_attempts (
  provider TEXT NOT NULL CHECK (provider IN ('telegram', 'vk')),
  provider_user_id TEXT NOT NULL,
  window_started_at INTEGER NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (provider, provider_user_id)
);

CREATE INDEX IF NOT EXISTS idx_account_link_attempts_window
  ON account_link_attempts(window_started_at);

-- Migration, issue #313, for the `hih-registrations` database (NOT the analytics
-- one). Additive and safe to re-run; `registrations` is untouched.
--
-- MUST be applied to the remote database before the code that limits sign-ups is
-- deployed (a branch push already builds a preview on the same database), or
-- every valid sign-up from a counted source fails with 503.
--   npx wrangler d1 execute hih-registrations --remote --file db/migrations/0003-signup-attempts.sql
CREATE TABLE IF NOT EXISTS signup_attempts (
  source_hash TEXT NOT NULL,              -- SHA-256 of the salted address and UTC day; no IP
  created_at INTEGER NOT NULL             -- epoch ms
);

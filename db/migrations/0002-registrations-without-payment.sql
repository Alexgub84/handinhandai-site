-- One-time migration, issue #306, for the `hih-registrations` database (NOT the
-- analytics one). NOT idempotent: do not re-run.
--
-- MUST be applied to the remote database before the code that writes
-- `registered` rows is deployed (a branch push already builds a preview), or
-- every sign-up fails with 503.
--   npx wrangler d1 execute hih-registrations --remote --file db/migrations/0002-registrations-without-payment.sql
--
-- SQLite cannot change a CHECK constraint, so the table is rebuilt. Existing
-- rows are copied; `handoff` starts as 'none'.

CREATE TABLE registrations_new (
  id TEXT NOT NULL PRIMARY KEY,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  date_id TEXT NOT NULL,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  consent_whatsapp INTEGER NOT NULL CHECK (consent_whatsapp = 1),
  price_agorot INTEGER NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending','paid','declined','refunded','chargeback','registered')),
  payme_sale_id TEXT,
  payme_transaction_id TEXT,
  env TEXT NOT NULL CHECK (env IN ('live','preview')),
  payme_env TEXT NOT NULL CHECK (payme_env IN ('sandbox','production','none')),
  handoff TEXT NOT NULL DEFAULT 'none' CHECK (handoff IN ('none','sent','failed','skipped')),
  handoff_reason TEXT
);
INSERT INTO registrations_new
  (id, created_at, updated_at, date_id, name, phone, email, consent_whatsapp, price_agorot, status,
   payme_sale_id, payme_transaction_id, env, payme_env)
SELECT id, created_at, updated_at, date_id, name, phone, email, consent_whatsapp, price_agorot, status,
  payme_sale_id, payme_transaction_id, env, payme_env
FROM registrations;
DROP TABLE registrations;
ALTER TABLE registrations_new RENAME TO registrations;
CREATE UNIQUE INDEX registrations_payme_sale_id ON registrations (payme_sale_id);
CREATE INDEX registrations_date_env ON registrations (date_id, env);
CREATE UNIQUE INDEX registrations_one_per_date ON registrations (date_id, phone, env) WHERE status = 'registered';

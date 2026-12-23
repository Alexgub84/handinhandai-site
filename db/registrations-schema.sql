-- Workshop sign-ups (issue #304), D1 database `hih-registrations`.
-- Re-runnable. Apply with:
--   npx wrangler d1 execute hih-registrations --remote --file db/registrations-schema.sql
CREATE TABLE IF NOT EXISTS registrations (
  id TEXT NOT NULL PRIMARY KEY,           -- uuid, also PayMe `transaction_id`
  created_at INTEGER NOT NULL,            -- epoch ms
  updated_at INTEGER NOT NULL,            -- epoch ms
  date_id TEXT NOT NULL,                  -- YYYY-MM-DD from src/data/workshops.ts
  name TEXT NOT NULL,
  phone TEXT NOT NULL,                    -- E.164
  email TEXT NOT NULL,
  consent_whatsapp INTEGER NOT NULL CHECK (consent_whatsapp = 1),
  price_agorot INTEGER NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending','paid','declined','refunded','chargeback')),
  payme_sale_id TEXT,
  payme_transaction_id TEXT,
  env TEXT NOT NULL CHECK (env IN ('live','preview')),
  payme_env TEXT NOT NULL CHECK (payme_env IN ('sandbox','production'))
);
CREATE UNIQUE INDEX IF NOT EXISTS registrations_payme_sale_id ON registrations (payme_sale_id);
CREATE INDEX IF NOT EXISTS registrations_date_env ON registrations (date_id, env);

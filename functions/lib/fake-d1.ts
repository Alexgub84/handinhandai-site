// Test helper (not a route): a thin D1 adapter over an in-memory SQLite holding
// a real schema from db/, the registrations one unless told otherwise.

import { readFileSync } from 'node:fs';
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';

const REGISTRATIONS_SCHEMA = new URL('../../db/registrations-schema.sql', import.meta.url);

export function fakeDb(schema: URL = REGISTRATIONS_SCHEMA): { d1: D1Database; rows: () => Record<string, unknown>[]; exec: (sql: string) => void } {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(readFileSync(schema, 'utf8'));
  const d1 = {
    prepare: (sql: string) => {
      const statement = (args: SQLInputValue[]) => ({
        run: async () => ({ meta: { changes: Number(sqlite.prepare(sql).run(...args).changes) } }),
        first: async () => sqlite.prepare(sql).get(...args) ?? null,
        all: async () => ({ results: sqlite.prepare(sql).all(...args) }),
      });
      return { bind: (...args: SQLInputValue[]) => statement(args) };
    },
  } as unknown as D1Database;
  return {
    d1,
    rows: () => sqlite.prepare('SELECT * FROM registrations ORDER BY rowid').all() as Record<string, unknown>[],
    exec: (sql) => sqlite.exec(sql),
  };
}

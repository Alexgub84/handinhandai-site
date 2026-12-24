// Test helper (not a route): a thin D1 adapter over an in-memory SQLite holding
// the real registrations schema.

import { readFileSync } from 'node:fs';
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';

const SCHEMA = readFileSync(new URL('../../db/registrations-schema.sql', import.meta.url), 'utf8');

export function fakeDb(): { d1: D1Database; rows: () => Record<string, unknown>[]; exec: (sql: string) => void } {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(SCHEMA);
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

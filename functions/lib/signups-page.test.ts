import { test } from 'node:test';
import assert from 'node:assert/strict';

import { fakeDb } from './fake-d1.ts';
import { onRequestGet as signupsPage } from '../workshops-signups.ts';
import { onRequestGet as statsPage } from '../stats.ts';

type Handler = typeof signupsPage;

async function get(
  handler: Handler,
  query: string,
  env: Record<string, unknown>,
  headers: Record<string, string> = {},
): Promise<{ status: number; headers: Headers; text: string }> {
  const request = new Request(`https://handinhandai.com/workshops-signups${query}`, { headers });
  const res = await handler({ request, env } as unknown as Parameters<Handler>[0]);
  return { status: res.status, headers: res.headers, text: await res.text() };
}

interface Seed {
  id: string;
  name: string;
  dateId?: string;
  status?: string;
  env?: string;
}

// 23 Dec 2026 10:00 UTC, 12:00 in Israel.
const CREATED = Date.parse('2026-12-23T10:00:00Z');

function seeded(...seeds: Seed[]): ReturnType<typeof fakeDb> {
  const db = fakeDb();
  for (const s of seeds) {
    const q = (v: string) => `'${v.replace(/'/g, "''")}'`;
    db.exec(`INSERT INTO registrations
      (id, created_at, updated_at, date_id, name, phone, email, consent_whatsapp, price_agorot, status, env, payme_env)
      VALUES (${q(s.id)}, ${CREATED}, ${CREATED}, ${q(s.dateId ?? '2026-12-30')}, ${q(s.name)}, '+972501234567',
              'dana@example.com', 1, 89000, ${q(s.status ?? 'pending')}, ${q(s.env ?? 'live')}, 'sandbox')`);
  }
  return db;
}

const authed = (d1: D1Database) => ({ STATS_TOKEN: 'x', REGISTRATIONS_DB: d1 });
const section = (html: string, date: string): string =>
  html.split('<section>').find((part) => part.startsWith(`\n  <h2>${date}</h2>`)) ?? '';

test('404 with neither secret', async () => {
  const { d1 } = seeded({ id: '1', name: 'Dana Levi' });
  const res = await get(signupsPage, '?k=x', { REGISTRATIONS_DB: d1 });
  assert.equal(res.status, 404);
  assert.doesNotMatch(res.text, /Dana/);
});

test('404 with no token and with a wrong token', async () => {
  const { d1 } = seeded({ id: '1', name: 'Dana Levi' });
  for (const query of ['', '?k=', '?k=y']) assert.equal((await get(signupsPage, query, authed(d1))).status, 404, query);
});

test('an Access header alone opens nothing: the list takes STATS_TOKEN only', async () => {
  const { d1 } = seeded({ id: '1', name: 'Dana Levi' });
  const res = await get(signupsPage, '', { ACCESS_AUD: 'a', REGISTRATIONS_DB: d1 }, { 'cf-access-jwt-assertion': 'forged' });
  assert.equal(res.status, 404);
});

test('the right token shows name, phone, email, status and Israel time under the date', async () => {
  const { d1 } = seeded(
    { id: '1', name: 'דנה לוי', status: 'paid' },
    { id: '2', name: 'Old Row', dateId: '2026-01-01', status: 'refunded' },
  );
  const res = await get(signupsPage, '?k=x', authed(d1));
  assert.equal(res.status, 200);
  const day = section(res.text, '2026-12-30');
  assert.match(day, /<td dir="auto">דנה לוי<\/td>/);
  assert.match(day, /<td dir="ltr">\+972501234567<\/td>/);
  assert.match(day, /<td dir="ltr">dana@example\.com<\/td>/);
  assert.match(day, /<td>paid<\/td>/);
  assert.match(day, /23\/12\/2026, 12:00/);
  // A date no longer in the settings still lists its rows; a settings date with none still shows.
  assert.match(section(res.text, '2026-01-01'), /Old Row[\s\S]*refunded/);
  assert.match(section(res.text, '2027-01-06'), /No sign-ups/);
});

test('noindex, and never cached', async () => {
  const res = await get(signupsPage, '?k=x', authed(fakeDb().d1));
  assert.match(res.text, /<meta name="robots" content="noindex, nofollow">/);
  assert.equal(res.headers.get('x-robots-tag'), 'noindex, nofollow');
  assert.equal(res.headers.get('cache-control'), 'no-store');
});

test('preview rows are hidden, and shown with ?preview=1', async () => {
  const { d1 } = seeded({ id: '1', name: 'Live Person' }, { id: '2', name: 'Preview Person', env: 'preview' });
  const hidden = await get(signupsPage, '?k=x', authed(d1));
  assert.match(hidden.text, /Live Person/);
  assert.doesNotMatch(hidden.text, /Preview Person/);
  assert.match(hidden.text, /href="\?k=x&amp;preview=1"/);
  const shown = await get(signupsPage, '?k=x&preview=1', authed(d1));
  assert.match(shown.text, /Preview Person/);
  assert.match(shown.text, /href="\?k=x"/);
});

test('every value is escaped', async () => {
  const { d1 } = seeded({ id: '1', name: '<script>alert(1)</script>', dateId: '<b>date' });
  const res = await get(signupsPage, '?k=x', authed(d1));
  assert.doesNotMatch(res.text, /<script>|<b>date/);
  assert.match(res.text, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
});

test('no database: 503; a query error: 500, never a throw', async (t) => {
  t.mock.method(console, 'error', () => {});
  assert.equal((await get(signupsPage, '?k=x', { STATS_TOKEN: 'x' })).status, 503);
  const broken = { prepare: () => ({ bind: () => ({ all: async () => Promise.reject(new Error('boom')) }) }) };
  assert.equal((await get(signupsPage, '?k=x', { STATS_TOKEN: 'x', REGISTRATIONS_DB: broken })).status, 500);
});

test('/stats is still 404 without a secret', async () => {
  assert.equal((await get(statsPage as unknown as Handler, '?k=x', {})).status, 404);
});

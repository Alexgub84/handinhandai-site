// Issue #319: the facts Sasha reads, and the sign-ups she pulls when the hand-off did not arrive.
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { fakeDb } from './fake-d1.ts';
import { createFakeSashaClient, handOff } from './registrations.ts';
import { handleFacts } from '../api/workshops/facts.ts';
import { handleAck, handleUnsent } from '../api/workshops/unsent.ts';
import { workshop as realSettings, type Workshop } from '../../src/data/workshops.ts';

const MINUTE = 60_000;
// 30 Dec 2026 22:30 UTC is already 31 Dec in Israel.
const NOW = Date.parse('2026-12-30T22:30:00Z');
const SECRET = 'intake-secret-1';
const SITE = 'https://handinhandai.com';

type Json = Record<string, any>;

async function facts(workshop?: Workshop): Promise<Json> {
  const res = handleFacts({ workshop });
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('cache-control'), 'no-store');
  return (await res.json()) as Json;
}

const FACT_KEYS = [
  'version', 'name', 'pageUrl', 'priceIls', 'priceIncludesVat', 'groupSize', 'venue', 'cancellation',
  'workshops', 'included', 'takeHome', 'before', 'during', 'after', 'bring', 'faqs',
].sort();

test('facts: exact key sets, past dates stay, undecided facts are null', async () => {
  const body = await facts();
  assert.deepEqual(Object.keys(body).sort(), FACT_KEYS);
  assert.equal(body.version, 1);
  assert.equal(body.name, 'סדנת קלוד קוד לבעלי עסקים');
  assert.equal(body.pageUrl, 'https://handinhandai.com/workshops/');
  assert.equal(body.priceIls, realSettings.priceIls);
  assert.equal(body.priceIncludesVat, true);
  assert.equal(body.groupSize, realSettings.seats);
  assert.equal(body.venue, null);
  assert.equal(body.cancellation, null);
  assert.deepEqual(body.workshops.map((w: Json) => w.date), realSettings.evenings.map((e) => e.date));
  for (const w of body.workshops) {
    assert.deepEqual(Object.keys(w).sort(), ['date', 'endTime', 'prep', 'soldOut', 'startTime']);
    assert.equal(w.prep, null);
  }
  assert.deepEqual([body.before.length, body.during.length, body.after.length], [1, 1, 2]);
  for (const step of [...body.before, ...body.during, ...body.after, ...body.takeHome]) {
    assert.deepEqual(Object.keys(step).sort(), ['text', 'title']);
  }
  assert.equal(body.takeHome.length, 3);
  assert.equal(body.included.length, 6);
  assert.equal(body.bring.length, 2);
  assert.equal(body.faqs.length, 5);
  assert.equal(body.faqs[0].q, 'כבר התחלתי לבנות עם קלוד קוד. אפשר לבוא עם מה שיש לי?');
  assert.match(body.before[0].text, /אם כבר התחלתם לבנות, תביאו את מה שיש\./);
  for (const f of body.faqs) assert.deepEqual(Object.keys(f).sort(), ['a', 'q']);
});

test('facts: hand-kept settings never appear; prep and the cancel question appear once set', async () => {
  const body = await facts({
    ...realSettings,
    cancellation: 'עד שבוע לפני',
    paymentUrl: 'https://pay.example/x',
    evenings: [
      {
        date: '2020-01-01', startTime: '17:00', endTime: '21:00', label: 'evening', note: 'הערה', soldOut: true,
        heldByHand: 7, prep: { date: '2019-12-30', startTime: '10:00' },
      },
    ],
  });
  assert.deepEqual(body.workshops, [
    { date: '2020-01-01', startTime: '17:00', endTime: '21:00', soldOut: true, prep: { date: '2019-12-30', startTime: '10:00' } },
  ]);
  assert.doesNotMatch(JSON.stringify(body), /heldByHand|paymentUrl|pay\.example|הערה/);
  assert.equal(body.cancellation, 'עד שבוע לפני');
  assert.deepEqual(body.faqs.at(-1), { q: 'ואם אצטרך לבטל?', a: 'עד שבוע לפני' });
  assert.equal(body.faqs.length, 6);
});

interface Seed {
  id: string;
  status?: string;
  env?: string;
  handoff?: string;
  date?: string;
  created?: number;
}

function seeded(...seeds: Seed[]): ReturnType<typeof fakeDb> {
  const db = fakeDb();
  for (const s of seeds) {
    db.exec(`INSERT INTO registrations
      (id, created_at, updated_at, date_id, name, phone, email, consent_whatsapp, price_agorot, status, env, payme_env, handoff)
      VALUES ('${s.id}', ${s.created ?? NOW - 10 * MINUTE}, ${NOW - 5 * MINUTE}, '${s.date ?? '2027-01-06'}', 'דנה לוי',
        'phone-${s.id}', 'dana@example.com', 1, 89000, '${s.status ?? 'registered'}', '${s.env ?? 'live'}', 'none', '${s.handoff ?? 'failed'}')`);
  }
  return db;
}

interface Opts {
  secret?: string | null;
  env?: { SASHA_INTAKE_SECRET?: string };
  url?: string;
}

function call(d1: D1Database, method: 'GET' | 'POST', body: unknown, opts: Opts): Promise<Response> {
  const secret = opts.secret === undefined ? SECRET : opts.secret;
  const request = new Request(opts.url ?? `${SITE}/api/workshops/unsent`, {
    method,
    headers: secret === null ? {} : { 'x-intake-secret': secret },
    body: method === 'GET' ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
  });
  const env = { REGISTRATIONS_DB: d1, ...(opts.env ?? { SASHA_INTAKE_SECRET: SECRET }) };
  return method === 'GET' ? handleUnsent(request, env, { now: NOW }) : handleAck(request, env);
}

async function pull(d1: D1Database, opts: Opts = {}): Promise<Json[]> {
  const res = await call(d1, 'GET', null, opts);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('cache-control'), 'no-store');
  const body = (await res.json()) as Json;
  assert.deepEqual(Object.keys(body), ['signups']);
  return body.signups as Json[];
}

async function ack(d1: D1Database, signupIds: string[]): Promise<Json> {
  const res = await call(d1, 'POST', { signupIds }, {});
  assert.equal(res.status, 200);
  return (await res.json()) as Json;
}

test('gate: anything but the secret over https is a 404 that reads and writes nothing', async () => {
  const refused: Opts[] = [
    { secret: null },
    { secret: 'wrong' },
    { secret: `${SECRET}x` },
    { env: {} },
    { env: { SASHA_INTAKE_SECRET: '' }, secret: '' },
    { url: 'http://handinhandai.com/api/workshops/unsent' },
  ];
  const untouched = {
    prepare: () => assert.fail('the database was read'),
  } as unknown as D1Database;
  for (const opts of refused) {
    for (const method of ['GET', 'POST'] as const) {
      const res = await call(untouched, method, { signupIds: ['a'] }, opts);
      assert.equal(res.status, 404, `${method} ${JSON.stringify(opts)}`);
    }
  }
  for (const host of ['localhost:8788', '127.0.0.1:8788']) {
    const { d1 } = seeded({ id: 'a' });
    assert.equal((await pull(d1, { url: `http://${host}/api/workshops/unsent` })).length, 1);
  }
});

test('unsent: live registered rows not sent, at least 2 minutes old, date not past in Israel', async () => {
  const { d1 } = seeded(
    { id: 'none', handoff: 'none', created: NOW - 9 * MINUTE },
    { id: 'failed', handoff: 'failed', created: NOW - 8 * MINUTE },
    // Sold out in the data file, and its sign-up must still arrive.
    { id: 'skipped-today', handoff: 'skipped', date: '2026-12-31', created: NOW - 7 * MINUTE },
    { id: 'two-minutes', created: NOW - 2 * MINUTE },
    { id: 'sent', handoff: 'sent' },
    { id: 'preview', env: 'preview' },
    { id: 'pending', status: 'pending' },
    { id: 'paid', status: 'paid' },
    { id: 'young', created: NOW - 2 * MINUTE + 1 },
    { id: 'past', date: '2026-12-30' },
  );
  const signups = await pull(d1);
  assert.deepEqual(signups.map((s) => s.signupId), ['none', 'failed', 'skipped-today', 'two-minutes']);
  assert.deepEqual(signups[0], {
    signupId: 'none', name: 'דנה לוי', phone: 'phone-none', email: 'dana@example.com', workshopDate: '2027-01-06', consent: true,
  });
});

test('unsent: at most 20, oldest first', async () => {
  // Inserted newest first.
  const { d1 } = seeded(...Array.from({ length: 21 }, (_, i) => ({ id: `r${i}`, created: NOW - (10 + i) * MINUTE })));
  const ids = (await pull(d1)).map((s) => s.signupId);
  assert.deepEqual(ids, Array.from({ length: 20 }, (_, i) => `r${20 - i}`));
});

test('ack: marks once, leaves other rows and updated_at alone', async () => {
  const { d1, rows } = seeded(
    { id: 'a' },
    { id: 'preview', env: 'preview' },
    { id: 'pending', status: 'pending' },
    { id: 'sent', handoff: 'sent' },
  );
  const ids = ['a', 'a', 'preview', 'pending', 'sent', 'unknown'];
  assert.deepEqual(await ack(d1, ids), { marked: 1 });
  assert.deepEqual(await ack(d1, ids), { marked: 0 });
  assert.deepEqual(await ack(d1, []), { marked: 0 });
  assert.deepEqual(
    rows().map((r) => [r.id, r.handoff, r.handoff_reason, r.updated_at]),
    [
      ['a', 'sent', 'pulled', NOW - 5 * MINUTE],
      ['preview', 'failed', null, NOW - 5 * MINUTE],
      ['pending', 'failed', null, NOW - 5 * MINUTE],
      ['sent', 'sent', null, NOW - 5 * MINUTE],
    ],
  );
  assert.deepEqual(await pull(d1), []);
});

test('ack: a bad body is 400 and changes nothing', async () => {
  const { d1, rows } = seeded({ id: 'a' });
  const bad = [
    '', 'not json', 'null', '[]', {}, { signupIds: 'a' }, { signupIds: [''] }, { signupIds: ['a', 1] },
    { signupIds: Array.from({ length: 21 }, () => 'a') }, { signupIds: ['a'], pad: 'x'.repeat(4096) },
  ];
  for (const body of bad) {
    assert.equal((await call(d1, 'POST', body, {})).status, 400, JSON.stringify(body).slice(0, 40));
  }
  assert.equal(rows()[0].handoff, 'failed');
});

test('unsent: a database failure is a 503 with no personal data in the answer', async () => {
  const broken = { prepare: () => { throw new Error('D1 is down'); } } as unknown as D1Database;
  const logged: unknown[] = [];
  const original = console.error;
  console.error = (...args: unknown[]) => void logged.push(args);
  try {
    assert.equal((await call(broken, 'GET', null, {})).status, 503);
    assert.equal((await call(broken, 'POST', { signupIds: ['a'] }, {})).status, 503);
  } finally {
    console.error = original;
  }
  assert.equal(logged.length, 2);
});

test('pulled rows do not use up the hourly hand-off cap', async () => {
  const seeds = Array.from({ length: 20 }, (_, i) => ({ id: `r${i}` }));
  const { d1, rows } = seeded(...seeds, { id: 'new', handoff: 'none', created: NOW });
  assert.deepEqual(await ack(d1, seeds.map((s) => s.id)), { marked: 20 });
  const sasha = createFakeSashaClient();
  await handOff(d1, sasha, { signupId: 'new', name: 'n', phone: 'p', email: 'e', workshopDate: '2027-01-06' }, NOW);
  assert.equal(sasha.calls.length, 1);
  assert.equal(rows().at(-1)?.handoff, 'sent');
});

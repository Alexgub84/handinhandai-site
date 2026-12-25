import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

import { fakeDb } from './fake-d1.ts';
import { createFakePaymeClient, createPaymeClient, type PaymeClient } from './payme.ts';
import * as registrations from './registrations.ts';
import { DEFAULT_SEAT_CAP, HOLD_MS } from './registrations.ts';
import { onRequestGet as signupsPage } from '../workshops-signups.ts';
import { handleCheckout } from '../api/workshops/checkout.ts';
import { handleSeats } from '../api/workshops/seats.ts';
import { handleCallback } from '../api/payme-callback.ts';
import type { Workshop } from '../../src/data/workshops.ts';

const MINUTE = 60_000;
// 23 Dec 2026, 12:00 in Israel.
const NOW = Date.parse('2026-12-23T10:00:00Z');

const evening = (date: string, soldOut = false): Workshop['evenings'][number] => ({
  date, startTime: '17:00', endTime: null, label: null, note: null, soldOut,
});
const settings: Workshop = {
  evenings: [evening('2026-12-20'), evening('2026-12-27', true), evening('2026-12-30'), evening('2027-01-06')],
  videos: { build: null, talk: null },
  venue: null,
  seats: 10,
  priceIls: 890,
  cancellation: null,
  paymentUrl: null,
};

const envFor = (d1: D1Database) => ({
  REGISTRATIONS_DB: d1,
  WORKSHOP_PAYMENT: 'payme',
  PAYME_ENV: 'sandbox',
  PAYME_SELLER_ID: 'SELLER-1',
});

// A fresh sale id per call, as PayMe does (the column is unique).
function payme(sale: { status: string; price: number } = { status: 'completed', price: 89000 }) {
  let n = 0;
  return createFakePaymeClient({
    generateSale: () => {
      n += 1;
      return Promise.resolve({ url: `https://sandbox.payme.io/sale/generate/S${n}`, paymeSaleId: `S${n}` });
    },
    getSale: () => Promise.resolve(sale),
  });
}

const valid = { name: 'דנה לוי', phone: '050-1234567', email: 'Dana@Example.com', dateId: '2026-12-30', consent: true };

interface Opts {
  env?: Record<string, unknown>;
  client?: PaymeClient;
  now?: number;
  workshop?: Workshop;
  host?: string;
  sasha?: registrations.SashaClient;
  /** The page's own origin unless given; null sends no header. */
  origin?: string | null;
  ip?: string;
  ua?: string;
  handler?: typeof handleCheckout;
  /** Sasha's places answer; no network without it. */
  places?: (url: string, init?: RequestInit) => Promise<Response>;
}

async function checkout(d1: D1Database, body: unknown, opts: Opts = {}): Promise<{ status: number; body: Record<string, unknown> }> {
  const host = opts.host ?? 'handinhandai.com';
  const origin = opts.origin === undefined ? `https://${host}` : opts.origin;
  const request = new Request(`https://${host}/api/workshops/checkout`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(origin === null ? {} : { Origin: origin }),
      ...(opts.ip ? { 'cf-connecting-ip': opts.ip } : {}),
      ...(opts.ua ? { 'User-Agent': opts.ua } : {}),
    },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
  const res = await (opts.handler ?? handleCheckout)(request, opts.env ?? envFor(d1), {
    client: opts.client ?? payme(),
    now: opts.now ?? NOW,
    workshop: opts.workshop ?? settings,
    sasha: opts.sasha,
  });
  return { status: res.status, body: res.status === 501 ? {} : ((await res.json()) as Record<string, unknown>) };
}

type Seats = { dates: { dateId: string; cap: number; left: number | null; state?: string }[] };

async function seats(d1: D1Database, opts: Opts = {}): Promise<Seats> {
  const request = new Request(`https://${opts.host ?? 'handinhandai.com'}/api/workshops/seats`);
  const res = await handleSeats(request, opts.env ?? envFor(d1), {
    now: opts.now ?? NOW,
    workshop: opts.workshop ?? settings,
    fetch: opts.places ?? (() => Promise.reject(new Error('no places stub'))),
  });
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('cache-control'), 'no-store');
  return (await res.json()) as Seats;
}

const left = async (d1: D1Database, opts: Opts = {}): Promise<number | null | undefined> =>
  (await seats(d1, opts)).dates.find((d) => d.dateId === '2026-12-30')?.left;

async function callback(
  d1: D1Database,
  fields: Record<string, string>,
  client: PaymeClient,
  now = NOW + MINUTE,
): Promise<{ status: number; events: string[] }> {
  const lines: string[] = [];
  const request = new Request('https://handinhandai.com/api/payme-callback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(fields).toString(),
  });
  const res = await handleCallback(request, envFor(d1), { client, now, log: (line: string) => lines.push(line) });
  return { status: res.status, events: lines.map((l) => (JSON.parse(l) as { event: string }).event) };
}

const complete = { notify_type: 'sale-complete', payme_sale_id: 'S1', payme_transaction_id: 'T1' };

test('a valid sign-up writes a pending row and returns the sale url', async () => {
  const { d1, rows } = fakeDb();
  const client = payme();
  const res = await checkout(d1, { ...valid, name: '  דנה    לוי ' }, { client });
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { url: 'https://sandbox.payme.io/sale/generate/S1' });
  const [row] = rows();
  assert.equal(row.status, 'pending');
  assert.equal(row.name, 'דנה לוי');
  assert.equal(row.phone, '+972501234567');
  assert.equal(row.email, 'dana@example.com');
  assert.equal(row.date_id, '2026-12-30');
  assert.equal(row.consent_whatsapp, 1);
  assert.equal(row.price_agorot, 89000);
  assert.equal(row.payme_sale_id, 'S1');
  assert.equal(row.env, 'live');
  assert.equal(row.payme_env, 'sandbox');
  assert.deepEqual(client.calls[0].args[0], {
    price: 89000,
    productName: 'Claude Code workshop 2026-12-30',
    orderId: row.id,
    installments: 1,
    callbackUrl: 'https://handinhandai.com/api/payme-callback',
    returnUrl: 'https://handinhandai.com/workshops/?signup=return',
  });
});

const accepted: [string, string[]][] = [
  ['name', ['דנה לוי', "ז'אן-פייר", "אבו ח'אלד", 'Dana Levi']],
  ['phone', ['050-1234567', '0501234567', '050 123 4567', '(050) 1234567', '+972501234567', '+972-50-123-4567', '972501234567', '00972501234567']],
  ['email', ['  Dana.Levi+x@Mail.co.il ']],
];
const refused: [string, unknown[]][] = [
  ['name', ['12345', '<script>', 'https://evil.example', 'www.example.com', '', 'א', 'a'.repeat(81), 7]],
  ['phone', ['+14155552671', '050123456', '05012345678', '050-1234567 abc', '03-1234567', '077-1234567', '', 501234567]],
  ['email', ['a@b', 'a b@c.com', 'דנה@example.com', 'a@@b.com', 'a@b.c', `${'a'.repeat(250)}@b.com`, '']],
  ['dateId', ['2026-12-20', '2026-12-27', '2027-02-03', '30/12/2026', '']],
  ['consent', ['true', 1, false, undefined]],
];

test('accepted input forms are accepted', async () => {
  for (const [field, values] of accepted) {
    for (const value of values) {
      const { d1, rows } = fakeDb();
      const res = await checkout(d1, { ...valid, [field]: value });
      assert.equal(res.status, 200, `${field}=${value}`);
      if (field === 'phone') assert.equal(rows()[0].phone, '+972501234567', String(value));
    }
  }
});

test('refused input is a 400 naming the field, with no row', async () => {
  for (const [field, values] of refused) {
    for (const value of values) {
      const { d1, rows } = fakeDb();
      const res = await checkout(d1, { ...valid, [field]: value });
      assert.equal(res.status, 400, `${field}=${String(value)}`);
      assert.equal(res.body.field, field, `${field}=${String(value)}`);
      assert.equal(typeof res.body.error, 'string');
      assert.equal(rows().length, 0);
    }
  }
});

test('a body that is not a small JSON object is a 400 on body', async () => {
  for (const body of ['nope', '[]', 'null', JSON.stringify({ ...valid, pad: 'x'.repeat(5000) })]) {
    const { d1 } = fakeDb();
    const res = await checkout(d1, body);
    assert.equal(res.status, 400, body.slice(0, 20));
    assert.equal(res.body.field, 'body');
  }
});

test('the price comes from the settings, never from the request', async () => {
  const { d1, rows } = fakeDb();
  const client = payme();
  await checkout(d1, { ...valid, price: 1 }, { client });
  assert.equal(rows()[0]?.price_agorot, 89000);
  assert.equal((client.calls[0]?.args[0] as { price: number }).price, 89000);
});

test('no price set: 409 and no row', async () => {
  const { d1, rows } = fakeDb();
  const res = await checkout(d1, valid, { workshop: { ...settings, priceIls: null } });
  assert.equal(res.status, 409);
  assert.equal(rows().length, 0);
});

test('open dates follow the Israel day, not the UTC day', async () => {
  const { d1 } = fakeDb();
  // 23:30 UTC on 30 Dec is 31 Dec in Israel.
  const res = await checkout(d1, valid, { now: Date.parse('2026-12-30T23:30:00Z') });
  assert.equal(res.status, 400);
  assert.equal(res.body.field, 'dateId');
});

async function fill(d1: D1Database, count: number, client: PaymeClient, opts: Opts = {}): Promise<void> {
  for (let i = 0; i < count; i += 1) assert.equal((await checkout(d1, valid, { ...opts, client })).status, 200);
}

test('the 10th sign-up is accepted and the 11th is refused', async () => {
  const { d1, rows } = fakeDb();
  const client = payme();
  await fill(d1, 10, client);
  const res = await checkout(d1, valid, { client });
  assert.equal(res.status, 409);
  assert.deepEqual(res.body, { error: 'this date is full' });
  assert.equal(rows().length, 10);
  assert.equal(client.calls.length, 10);
});

test('seats: null means the default cap of 10', async () => {
  assert.equal(DEFAULT_SEAT_CAP, 10);
  const { d1 } = fakeDb();
  const client = payme();
  const workshop = { ...settings, seats: null };
  await fill(d1, 10, client, { workshop });
  assert.equal((await checkout(d1, valid, { client, workshop })).status, 409);
});

test('a pending row holds its seat for 20 minutes, a paid row always', async () => {
  assert.equal(HOLD_MS, 20 * MINUTE);
  const { d1, exec } = fakeDb();
  const client = payme();
  const workshop = { ...settings, seats: 1 };
  await fill(d1, 1, client, { workshop });
  assert.equal((await checkout(d1, valid, { client, workshop, now: NOW + 19 * MINUTE })).status, 409);
  assert.equal(await left(d1, { workshop, now: NOW + 21 * MINUTE }), 1);
  exec("UPDATE registrations SET status = 'paid'");
  assert.equal((await checkout(d1, valid, { client, workshop, now: NOW + 21 * MINUTE })).status, 409);
});

test('another env or payme_env does not count', async () => {
  const { d1, exec } = fakeDb();
  const client = payme();
  const workshop = { ...settings, seats: 1 };
  await fill(d1, 1, client, { workshop, host: 'localhost:8788' });
  assert.equal(await left(d1, { workshop }), 1);
  assert.equal(await left(d1, { workshop, host: 'localhost:8788' }), 0);
  exec("UPDATE registrations SET env = 'live', payme_env = 'production', status = 'paid'");
  assert.equal(await left(d1, { workshop }), 1);
  assert.equal((await checkout(d1, valid, { client, workshop })).status, 200);
});

test('env comes from the host', async () => {
  const { d1, rows } = fakeDb();
  const client = payme();
  await checkout(d1, valid, { client });
  await checkout(d1, valid, { client, host: 'localhost:8788' });
  assert.deepEqual(rows().map((r) => r.env), ['live', 'preview']);
});

test('PayMe not configured or not sandbox: 503 and no row', async () => {
  for (const over of [{ PAYME_ENV: undefined }, { PAYME_SELLER_ID: undefined }, { PAYME_ENV: 'production' }]) {
    const { d1, rows } = fakeDb();
    const client = payme();
    const res = await checkout(d1, valid, { env: { ...envFor(d1), ...over }, client });
    assert.equal(res.status, 503);
    assert.deepEqual(res.body, { error: 'payment not open yet' });
    assert.equal(rows().length, 0);
    assert.equal(client.calls.length, 0);
  }
});

test('a missing binding or a D1 error is a 503, never a throw', async () => {
  const broken = { prepare: () => { throw new Error('d1 down'); } } as unknown as D1Database;
  assert.equal((await checkout(broken, valid)).status, 503);
  const { d1 } = fakeDb();
  assert.equal((await checkout(d1, valid, { env: { ...envFor(d1), REGISTRATIONS_DB: undefined } })).status, 503);
  const res = await handleSeats(new Request('https://handinhandai.com/api/workshops/seats'), envFor(broken), {
    now: NOW,
    workshop: settings,
  });
  assert.equal(res.status, 503);
});

test('a failed generateSale answers 502 and frees the seat', async () => {
  const { d1, rows } = fakeDb();
  const client = createFakePaymeClient({ generateSale: () => Promise.reject(new Error('boom')) });
  const res = await checkout(d1, valid, { client });
  assert.equal(res.status, 502);
  assert.deepEqual(res.body, { error: 'payment provider error' });
  assert.equal(rows()[0].status, 'declined');
  assert.equal(await left(d1), 10);
});

async function signedUp(): Promise<ReturnType<typeof fakeDb>> {
  const db = fakeDb();
  await checkout(db.d1, valid);
  return db;
}

test('callback marks paid once; a repeat changes nothing', async () => {
  const { d1, rows } = await signedUp();
  const client = payme();
  const fields = { ...complete, transaction_id: String(rows()[0]?.id) };
  assert.deepEqual(await callback(d1, fields, client), { status: 200, events: ['paid'] });
  assert.equal(rows()[0].status, 'paid');
  assert.equal(rows()[0].payme_transaction_id, 'T1');
  assert.equal(rows()[0].updated_at, NOW + MINUTE);
  assert.equal((await callback(d1, fields, client, NOW + 5 * MINUTE)).status, 200);
  assert.equal(rows().length, 1);
  assert.equal(rows()[0].updated_at, NOW + MINUTE);
  assert.deepEqual(client.calls.map((c) => c.method), ['getSale', 'getSale']);
});

test('an unconfirmed or wrong-priced sale stays pending', async () => {
  for (const sale of [{ status: 'initial', price: 89000 }, { status: 'completed', price: 100 }]) {
    const { d1, rows } = await signedUp();
    assert.deepEqual(await callback(d1, complete, payme(sale)), { status: 200, events: ['unconfirmed'] });
    assert.equal(rows()[0]?.status, 'pending');
  }
});

test('the price is checked against the row, not against today’s setting', async () => {
  const { d1, rows } = fakeDb();
  await checkout(d1, valid, { workshop: { ...settings, priceIls: 500 } });
  await callback(d1, complete, payme({ status: 'completed', price: 50000 }));
  assert.equal(rows()[0]?.status, 'paid');
});

test('an unknown sale id answers 200 and logs unknown-order', async () => {
  const { d1 } = await signedUp();
  const client = payme();
  assert.deepEqual(await callback(d1, { ...complete, payme_sale_id: 'NOPE' }, client), { status: 200, events: ['unknown-order'] });
  assert.equal(client.calls.length, 0);
});

test('a mismatched transaction_id changes nothing', async () => {
  const { d1, rows } = await signedUp();
  const res = await callback(d1, { ...complete, transaction_id: 'someone-else' }, payme());
  assert.equal(res.status, 200);
  assert.equal(rows()[0]?.status, 'pending');
});

test('sale-failure declines a pending row and never a paid one', async () => {
  const { d1, rows, exec } = await signedUp();
  const fields = { notify_type: 'sale-failure', payme_sale_id: 'S1' };
  const failed = payme({ status: 'failed', price: 89000 });
  await callback(d1, fields, failed);
  assert.equal(rows()[0]?.status, 'declined');
  exec("UPDATE registrations SET status = 'paid'");
  await callback(d1, fields, failed);
  assert.equal(rows()[0].status, 'paid');
});

test('a confirmed refund frees the seat; a forged one is ignored', async () => {
  const { d1, rows, exec } = await signedUp();
  exec("UPDATE registrations SET status = 'paid'");
  const fields = { notify_type: 'refund', payme_sale_id: 'S1' };
  await callback(d1, fields, payme({ status: 'completed', price: 89000 }));
  assert.equal(rows()[0]?.status, 'paid');
  assert.equal(await left(d1), 9);
  await callback(d1, fields, payme({ status: 'refunded', price: 89000 }));
  assert.equal(rows()[0].status, 'refunded');
  assert.equal(await left(d1), 10);
});

test('a confirmed chargeback moves paid to chargeback', async () => {
  const { d1, rows, exec } = await signedUp();
  exec("UPDATE registrations SET status = 'paid'");
  await callback(d1, { notify_type: 'sale-chargeback', payme_sale_id: 'S1' }, payme({ status: 'chargeback', price: 89000 }));
  assert.equal(rows()[0]?.status, 'chargeback');
});

test('callback answers 200 on garbage, an unknown type, and a getSale failure', async () => {
  const { d1, rows } = await signedUp();
  const lines: string[] = [];
  const res = await handleCallback(
    new Request('https://handinhandai.com/api/payme-callback', {
      method: 'POST',
      headers: { 'Content-Type': 'multipart/form-data; boundary=x' },
      body: 'not a form',
    }),
    envFor(d1),
    { client: payme(), log: (line: string) => lines.push(line) },
  );
  assert.equal(res.status, 200);
  assert.match(lines.join('\n'), /callback-unreadable/);
  assert.deepEqual(await callback(d1, { notify_type: 'sale-authorized', payme_sale_id: 'S1' }, payme()), { status: 200, events: ['ignored'] });
  const down = createFakePaymeClient({ getSale: () => Promise.reject(new Error('down')) });
  assert.deepEqual(await callback(d1, complete, down), { status: 200, events: ['verify-failed'] });
  assert.equal(rows()[0]?.status, 'pending');
});

test('seats lists open dates only, with no personal data', async () => {
  const { d1 } = await signedUp();
  assert.deepEqual(await seats(d1), {
    dates: [
      { dateId: '2026-12-30', cap: 10, left: 9 },
      { dateId: '2027-01-06', cap: 10, left: 10 },
    ],
  });
});

test('a non-sandbox PAYME_ENV is refused', () => {
  assert.throws(() => createPaymeClient({ PAYME_ENV: 'production', PAYME_SELLER_ID: 'S' }), /sandbox/);
  assert.throws(() => createPaymeClient({ PAYME_SELLER_ID: 'S' }), /sandbox/);
});

test('refundSale posts the sale id and optional amount to the sandbox API', async () => {
  const seen: { url: string; body: Record<string, unknown> }[] = [];
  const fakeFetch = (url: string, init?: RequestInit): Promise<Response> => {
    seen.push({ url, body: JSON.parse(String(init?.body)) as Record<string, unknown> });
    return Promise.resolve(new Response(JSON.stringify({ status_code: 0, sale_status: 'refunded' })));
  };
  await createPaymeClient({ PAYME_ENV: 'sandbox', PAYME_SELLER_ID: 'SELLER-1' }, fakeFetch).refundSale('S9', 500);
  assert.equal(seen[0].url, 'https://sandbox.payme.io/api/refund-sale');
  assert.deepEqual(seen[0].body, { seller_payme_id: 'SELLER-1', payme_sale_id: 'S9', sale_refund_amount: 500, language: 'he' });
});

// Sign-up with no payment (issue #306): the switch is off.

const SECRET = 'intake-secret-1';
const INTAKE = 'https://sasha.example/intake';
const offEnv = (d1: D1Database, over: Record<string, unknown> = {}) => ({
  REGISTRATIONS_DB: d1,
  SASHA_INTAKE_URL: INTAKE,
  SASHA_INTAKE_SECRET: SECRET,
  ...over,
});
const DONE = { registered: true };
const phoneNo = (n: number): string => `050-12345${String(n).padStart(2, '0')}`;

/** The real Sasha client over a fake socket. */
function sashaOver(answer: (init: RequestInit) => Promise<Response>) {
  const seen: { url: string; init: RequestInit }[] = [];
  const client = registrations.createSashaClient({ url: INTAKE, secret: SECRET }, (url, init) => {
    seen.push({ url, init: init! });
    return answer(init!);
  });
  return { client, seen };
}

test('switch off: the sign-up is saved as registered, with no PayMe call and no PAYME_* set', async () => {
  for (const flag of [undefined, '', 'PayMe', 'on']) {
    const { d1, rows } = fakeDb();
    const client = payme();
    const res = await checkout(d1, valid, { env: offEnv(d1, { WORKSHOP_PAYMENT: flag }), client, sasha: registrations.createFakeSashaClient?.() });
    assert.equal(res.status, 200, String(flag));
    assert.deepEqual(res.body, DONE);
    const [row] = rows();
    assert.equal(row.status, 'registered');
    assert.equal(row.payme_env, 'none');
    assert.equal(row.env, 'live');
    assert.equal(row.price_agorot, 89000);
    assert.equal(client.calls.length, 0);
  }
});

test('switch off: the exact body and header reach Sasha once, and the row says sent', async () => {
  const { d1, rows } = fakeDb();
  const { client, seen } = sashaOver(async () => new Response(null, { status: 204 }));
  await checkout(d1, valid, { env: offEnv(d1), sasha: client });
  assert.equal(seen.length, 1);
  assert.equal(seen[0].url, INTAKE);
  assert.equal(seen[0].init.method, 'POST');
  assert.equal(seen[0].init.redirect, 'manual');
  assert.deepEqual(seen[0].init.headers, {
    'Content-Type': 'application/json',
    'x-intake-secret': SECRET,
    'x-signup-answer': '1',
  });
  assert.deepEqual(JSON.parse(String(seen[0].init.body)), {
    signupId: rows()[0].id,
    name: 'דנה לוי',
    phone: '+972501234567',
    email: 'dana@example.com',
    workshopDate: '2026-12-30',
    consent: true,
  });
  assert.equal(rows()[0].handoff, 'sent');
});

test('a repeat (same date and phone) answers the same, adds no row and sends Sasha the same id', async () => {
  const { d1, rows } = fakeDb();
  const sasha = registrations.createFakeSashaClient();
  const opts = { env: offEnv(d1), sasha };
  const first = await checkout(d1, valid, opts);
  const again = await checkout(d1, { ...valid, name: 'Other Name', phone: '+972501234567' }, opts);
  assert.deepEqual(again, first);
  assert.equal(rows().length, 1);
  assert.deepEqual(sasha.calls.map((call) => call.signupId), [rows()[0].id, rows()[0].id]);
  await checkout(d1, { ...valid, dateId: '2027-01-06' }, opts);
  await checkout(d1, valid, { ...opts, host: 'localhost:8788' });
  assert.equal(rows().length, 3);
});

test('registered rows never take a public seat or close a date', async () => {
  const { d1, rows } = fakeDb();
  const env = offEnv(d1);
  const workshop = { ...settings, seats: 2 };
  for (let i = 0; i < 5; i += 1) {
    const res = await checkout(d1, { ...valid, phone: phoneNo(i) }, { env, workshop, sasha: registrations.createFakeSashaClient() });
    assert.equal(res.status, 200);
  }
  assert.equal(rows().length, 5);
  // With payment on they do not count.
  assert.equal(await left(d1, { workshop }), 2);
});

const held = (n: number, seats = 3): Workshop => ({
  ...settings,
  seats,
  evenings: settings.evenings.map((e) => (e.date === '2026-12-30' ? { ...e, heldByHand: n } : e)),
});

test('a date full by hand is refused', async () => {
  const { d1, rows } = fakeDb();
  const env = offEnv(d1);
  const res = await checkout(d1, valid, { env, workshop: held(3) });
  assert.equal(res.status, 409);
  assert.deepEqual(res.body, { error: 'this date is full' });
  assert.equal(rows().length, 0);
});

test('payment on: paid rows and heldByHand both count', async () => {
  const { d1, exec } = fakeDb();
  const client = payme();
  const workshop = held(2);
  assert.equal((await checkout(d1, valid, { client, workshop })).status, 200);
  exec("UPDATE registrations SET status = 'paid'");
  assert.equal(await left(d1, { workshop }), 0);
  assert.equal((await checkout(d1, valid, { client, workshop })).status, 409);
});

test('past and sold-out dates are refused with the switch off', async () => {
  for (const dateId of ['2026-12-20', '2026-12-27']) {
    const { d1, rows } = fakeDb();
    const res = await checkout(d1, { ...valid, dateId }, { env: offEnv(d1) });
    assert.equal(res.status, 400);
    assert.equal(res.body.field, 'dateId');
    assert.equal(rows().length, 0);
  }
});

async function failing(t: { mock: { method: typeof import('node:test').mock.method } }, answer: (init: RequestInit) => Promise<Response>) {
  const lines: string[] = [];
  for (const level of ['log', 'warn', 'error'] as const) {
    t.mock.method(console, level, (...args: unknown[]) => void lines.push(args.map(String).join(' ')));
  }
  const { d1, rows } = fakeDb();
  const { client } = sashaOver(answer);
  const res = await checkout(d1, valid, { env: offEnv(d1), sasha: client });
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, DONE);
  assert.equal(rows()[0].handoff, 'failed');
  const logged = lines.join('\n');
  assert.ok(logged.includes(String(rows()[0].id)), 'the sign-up id is logged');
  assert.doesNotMatch(logged, /דנה|972501234567|1234567|dana@|intake-secret/);
  return logged;
}

test('a 500 from Sasha: the person gets 200, the row says failed, logs carry id and status only', async (t) => {
  assert.match(await failing(t, async () => new Response('boom', { status: 500 })), /500/);
});

test('a redirect from Sasha is a failure', async (t) => {
  await failing(t, async () => new Response(null, { status: 302, headers: { location: 'https://elsewhere.example' } }));
});

test('a thrown fetch is a failure', async (t) => {
  await failing(t, () => Promise.reject(new TypeError('network down dana@example.com')));
});

test('no answer within 4 seconds is a failure', async (t) => {
  const started = Date.now();
  await failing(
    t,
    (init) =>
      new Promise((_, reject) => {
        const keepAlive = setTimeout(() => reject(new Error('never aborted')), 8000);
        init.signal?.addEventListener('abort', () => {
          clearTimeout(keepAlive);
          reject(init.signal?.reason);
        });
      }),
  );
  const waited = Date.now() - started;
  assert.ok(waited >= 3900 && waited < 4900, `waited ${waited} ms`);
});

test('secret or URL unset, or a URL that is not https: skipped with the reason, no call', async () => {
  const cases: [Record<string, unknown>, string][] = [
    [{ SASHA_INTAKE_URL: undefined }, 'not-set'],
    [{ SASHA_INTAKE_SECRET: undefined }, 'not-set'],
    [{ SASHA_INTAKE_SECRET: '' }, 'not-set'],
    [{ SASHA_INTAKE_URL: 'http://sasha.example/intake' }, 'url-not-https'],
    [{ SASHA_INTAKE_URL: 'http://localhost.sasha.example/' }, 'url-not-https'],
    [{ SASHA_INTAKE_URL: 'not a url' }, 'url-not-https'],
  ];
  for (const [over, reason] of cases) {
    const { d1, rows } = fakeDb();
    const sasha = registrations.createFakeSashaClient();
    const res = await checkout(d1, valid, { env: offEnv(d1, over), sasha });
    assert.equal(res.status, 200);
    assert.equal(rows()[0].handoff, 'skipped', JSON.stringify(over));
    assert.equal(rows()[0].handoff_reason, reason, JSON.stringify(over));
    assert.equal(sasha.calls.length, 0);
  }
  for (const url of ['http://127.0.0.1:9/x', 'http://localhost:9/x']) {
    const { d1, rows } = fakeDb();
    await checkout(d1, valid, { env: offEnv(d1, { SASHA_INTAKE_URL: url }), sasha: registrations.createFakeSashaClient() });
    assert.equal(rows()[0].handoff, 'sent', url);
  }
});

test('at most 20 hand-offs per rolling hour; past it the sign-up is saved and skipped', async () => {
  const { d1, rows } = fakeDb();
  const sasha = registrations.createFakeSashaClient();
  const env = offEnv(d1);
  for (let i = 0; i < 21; i += 1) {
    assert.equal((await checkout(d1, { ...valid, phone: phoneNo(i) }, { env, sasha, now: NOW + i })).status, 200);
  }
  assert.equal(sasha.calls.length, 20);
  assert.equal(rows()[20].handoff, 'skipped');
  assert.equal(rows()[20].handoff_reason, 'hourly-cap');
  await checkout(d1, { ...valid, phone: phoneNo(30) }, { env, sasha, now: NOW + 61 * MINUTE });
  assert.equal(sasha.calls.length, 21);
  assert.equal(rows()[21].handoff, 'sent');
});

test('the answer waits for Sasha', async () => {
  const { d1, rows } = fakeDb();
  let release = (): void => {};
  const sasha = registrations.createFakeSashaClient(
    () => new Promise((resolve) => (release = () => resolve({ status: 200 }))),
  );
  let answered = false;
  const answer = checkout(d1, valid, { env: offEnv(d1), sasha }).then((res) => ((answered = true), res));
  while (sasha.calls.length === 0) await new Promise((resolve) => setImmediate(resolve));
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(answered, false);
  release();
  assert.equal((await answer).status, 200);
  assert.equal(rows()[0].handoff, 'sent');
});

// Issue #327: Sasha counts the places, so the answer is hers.

const FULL = { error: 'this date is full' };
const PULLABLE = NOW + 3 * MINUTE;
const answering = (status: number, result?: string) =>
  registrations.createFakeSashaClient(() => Promise.resolve({ status, result }));
const sashaFull = () => sashaOver(async () => Response.json({ ok: false, result: 'full' }, { status: 409 })).client;
const silent = () => registrations.createFakeSashaClient(() => Promise.reject(new Error('timeout')));
const offered = async (d1: D1Database) => (await registrations.unsentSignUps(d1, PULLABLE)).map((s) => s.signupId);

test('Sasha answers full: 409, no row, the attempt still counted', async () => {
  const { d1, rows } = fakeDb();
  const res = await checkout(d1, valid, { env: limited(d1), sasha: sashaFull(), ip: IP });
  assert.equal(res.status, 409);
  assert.deepEqual(res.body, FULL);
  assert.equal(rows().length, 0);
  assert.equal((await attempts(d1)).length, 1);
});

test('no clear answer from Sasha: 200, one row, not sent, offered by the pull', async (t) => {
  t.mock.method(console, 'error', () => {});
  t.mock.method(console, 'warn', () => {});
  const status = (code: number, body = '') => () => sashaOver(async () => new Response(body || null, { status: code })).client;
  const cases: [string, () => registrations.SashaClient, string, Record<string, unknown>?][] = [
    ['silent', silent, 'failed'],
    ['500', status(500), 'failed'],
    ['302', status(302), 'failed'],
    ['401', status(401), 'failed'],
    ['429', status(429), 'failed'],
    ['409 that does not say full', status(409, '{"ok":false}'), 'failed'],
    ['409 that is not JSON', status(409, 'full'), 'failed'],
    ['500 that says full', status(500, '{"result":"full"}'), 'failed'],
    ['unset', () => registrations.createFakeSashaClient(), 'skipped', { SASHA_INTAKE_URL: undefined }],
  ];
  for (const [what, sasha, handoff, over] of cases) {
    const { d1, rows } = fakeDb();
    const res = await checkout(d1, valid, { env: offEnv(d1, over), sasha: sasha() });
    assert.equal(res.status, 200, what);
    assert.deepEqual(res.body, DONE, what);
    assert.equal(rows().length, 1, what);
    assert.equal(rows()[0].handoff, handoff, what);
    assert.deepEqual(await offered(d1), [rows()[0].id], what);
  }
});

test('past the hourly cap: 200, the row is saved, skipped and offered by the pull', async (t) => {
  t.mock.method(console, 'warn', () => {});
  const { d1, rows } = fakeDb();
  const sasha = registrations.createFakeSashaClient();
  for (let i = 0; i < 20; i += 1) await checkout(d1, { ...valid, phone: phoneNo(i) }, { env: offEnv(d1), sasha });
  const res = await checkout(d1, valid, { env: offEnv(d1), sasha });
  assert.deepEqual(res.body, DONE);
  assert.equal(rows()[20].handoff, 'skipped');
  assert.deepEqual(await offered(d1), [rows()[20].id]);
});

test('the answer of an older Sasha is sent', async () => {
  const { d1, rows } = fakeDb();
  const { client } = sashaOver(async () => Response.json({ ok: true, welcome: 'sent' }));
  assert.deepEqual((await checkout(d1, valid, { env: offEnv(d1), sasha: client })).body, DONE);
  assert.equal(rows()[0].handoff, 'sent');
});

test('a repeat of a sent row with no answer: one row, a new id, not sent, offered by the pull', async (t) => {
  t.mock.method(console, 'error', () => {});
  const { d1, rows } = fakeDb();
  await checkout(d1, valid, { env: offEnv(d1), sasha: answering(200) });
  const before = rows()[0].id;
  const again = silent();
  assert.deepEqual((await checkout(d1, valid, { env: offEnv(d1), sasha: again })).body, DONE);
  assert.equal(again.calls[0].signupId, before);
  assert.equal(rows().length, 1);
  assert.notEqual(rows()[0].id, before);
  assert.equal(rows()[0].handoff, 'failed');
  assert.deepEqual(await offered(d1), [rows()[0].id]);
});

test('a repeat of a sent row whose hand-off cannot even start is still offered again', async (t) => {
  t.mock.method(console, 'error', () => {});
  const { d1, rows } = fakeDb();
  await checkout(d1, valid, { env: offEnv(d1), sasha: answering(200) });
  const broken = {
    prepare: (sql: string) => {
      if (sql.includes("SET handoff = 'failed', updated_at")) throw new Error('D1 is busy');
      return d1.prepare(sql);
    },
  } as unknown as D1Database;
  assert.deepEqual((await checkout(broken, valid, { env: offEnv(broken), sasha: answering(200) })).body, DONE);
  assert.deepEqual(await offered(d1), [rows()[0].id]);
});

test('a repeat answered full keeps the existing row as it was', async (t) => {
  t.mock.method(console, 'error', () => {});
  for (const sasha of [answering(200), silent()]) {
    const { d1, rows } = fakeDb();
    await checkout(d1, valid, { env: offEnv(d1), sasha });
    const { id, handoff, handoff_reason } = rows()[0];
    const res = await checkout(d1, valid, { env: offEnv(d1), sasha: sashaFull() });
    assert.equal(res.status, 409);
    assert.deepEqual(res.body, FULL);
    assert.equal(rows().length, 1);
    assert.deepEqual(
      { id: rows()[0].id, handoff: rows()[0].handoff, handoff_reason: rows()[0].handoff_reason },
      { id, handoff, handoff_reason },
    );
  }
});

test('an unanswered repeat whose row was removed meanwhile is saved again', async (t) => {
  t.mock.method(console, 'error', () => {});
  const { d1, rows, exec } = fakeDb();
  await checkout(d1, valid, { env: offEnv(d1), sasha: silent() });
  // The first request of the same person is told "full" while this one still waits.
  const gone = registrations.createFakeSashaClient(() => {
    exec('DELETE FROM registrations');
    return Promise.reject(new Error('timeout'));
  });
  const res = await checkout(d1, valid, { env: offEnv(d1), sasha: gone });
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, DONE);
  assert.equal(rows().length, 1);
  assert.deepEqual(await offered(d1), [rows()[0].id]);
});

// Issue #327: without payment the public count is Sasha's.

const OPEN = [
  { dateId: '2026-12-30', cap: 10, left: null, state: 'open' },
  { dateId: '2027-01-06', cap: 10, left: null, state: 'open' },
];
const placesBody = (over: object = {}) => ({
  version: 1,
  dates: [
    { date: '2026-12-30', places: 10, left: 4, state: 'last' },
    { date: '2027-01-06', places: 10, left: 0, state: 'full' },
  ],
  ...over,
});
const sashaPlaces = (answer: () => Promise<Response> = async () => Response.json(placesBody())) => {
  const calls: { url: string; init?: RequestInit }[] = [];
  const fetch = (url: string, init?: RequestInit) => {
    calls.push({ url, init });
    return answer();
  };
  return { calls, fetch };
};
// The good answers are cached by address, so each case asks its own.
let hosts = 0;
const placesEnv = (d1: D1Database, over: Record<string, unknown> = {}) =>
  offEnv(d1, { SASHA_INTAKE_URL: `https://sasha-${(hosts += 1)}.example/intake/workshop-signup`, ...over });

test('seats: Sasha’s open, last and full are passed through, with no secret sent', async () => {
  const { d1 } = fakeDb();
  const sasha = sashaPlaces();
  const env = placesEnv(d1);
  assert.deepEqual(await seats(d1, { env, places: sasha.fetch }), {
    dates: [
      { dateId: '2026-12-30', cap: 10, left: 4, state: 'last' },
      { dateId: '2027-01-06', cap: 10, left: 0, state: 'full' },
    ],
  });
  assert.equal(sasha.calls[0].url, new URL('/api/public/workshop-places', env.SASHA_INTAKE_URL).href);
  assert.equal(sasha.calls[0].init?.redirect, 'manual');
  assert.ok(sasha.calls[0].init?.signal);
  assert.equal(sasha.calls[0].init?.headers, undefined);
});

test('seats: a date Sasha does not list is open', async () => {
  const { d1 } = fakeDb();
  const sasha = sashaPlaces(async () => Response.json({ version: 1, dates: [] }));
  assert.deepEqual(await seats(d1, { env: placesEnv(d1), places: sasha.fetch }), { dates: OPEN });
});

test('seats: no good answer from Sasha leaves every date open', async (t) => {
  t.mock.method(console, 'error', () => {});
  const cases: [string, () => Promise<Response>, Record<string, unknown>?][] = [
    ['silent', () => Promise.reject(new Error('timeout'))],
    ['404', async () => new Response('', { status: 404 })],
    ['503', async () => Response.json(placesBody(), { status: 503 })],
    ['not JSON', async () => new Response('<p>hi</p>')],
    ['another version', async () => Response.json(placesBody({ version: 2 }))],
    ['no list', async () => Response.json({ version: 1 })],
    ['an unknown state', async () => Response.json(placesBody({ dates: [{ date: '2026-12-30', left: 1, state: 'few' }] }))],
    ['a negative count', async () => Response.json(placesBody({ dates: [{ date: '2026-12-30', left: -1, state: 'full' }] }))],
    ['unset', async () => Response.json(placesBody()), { SASHA_INTAKE_URL: undefined }],
    ['plain http', async () => Response.json(placesBody()), { SASHA_INTAKE_URL: 'http://sasha.example/intake' }],
  ];
  for (const [what, answer, over] of cases) {
    const { d1 } = fakeDb();
    const sasha = sashaPlaces(answer);
    assert.deepEqual(await seats(d1, { env: placesEnv(d1, over), places: sasha.fetch }), { dates: OPEN }, what);
    if (over) assert.equal(sasha.calls.length, 0, what);
  }
});

test('seats: a good answer is kept for 30 seconds, a failure is not kept', async (t) => {
  t.mock.method(console, 'error', () => {});
  const { d1 } = fakeDb();
  const env = placesEnv(d1);
  let status = 503;
  const sasha = sashaPlaces(async () => Response.json(placesBody(), { status }));
  const ask = (now: number) => left(d1, { env, places: sasha.fetch, now });
  assert.equal(await ask(NOW), null);
  status = 200;
  assert.equal(await ask(NOW + 1), 4);
  assert.equal(await ask(NOW + 29_000), 4);
  assert.equal(sasha.calls.length, 2);
  await ask(NOW + 31_000);
  assert.equal(sasha.calls.length, 3);
  await left(d1, { env: { ...env, SASHA_PLACES_CACHE_MS: '0' }, places: sasha.fetch, now: NOW + 31_001 });
  assert.equal(sasha.calls.length, 4);
});

test('seats: with payment on Sasha is not asked', async () => {
  const { d1 } = fakeDb();
  const sasha = sashaPlaces();
  const res = await seats(d1, { env: { ...envFor(d1), ...placesEnv(d1, { WORKSHOP_PAYMENT: 'payme' }) }, places: sasha.fetch });
  assert.deepEqual(res.dates[0], { dateId: '2026-12-30', cap: 10, left: 10 });
  assert.equal(sasha.calls.length, 0);
});

test('invisible direction marks are stripped from name, phone and email', async () => {
  const { d1, rows } = fakeDb();
  const res = await checkout(d1, {
    ...valid,
    name: '\u200Fדנה לוי\u200E',
    phone: '\u202A+972 50-123-4567\u202C\u200F',
    email: '\u2066dana@example.com\u2069',
  });
  assert.equal(res.status, 200);
  assert.equal(rows()[0].name, 'דנה לוי');
  assert.equal(rows()[0].phone, '+972501234567');
  assert.equal(rows()[0].email, 'dana@example.com');
});

test('the private list shows registered rows with their hand-off and reason', async () => {
  const { d1 } = fakeDb();
  await checkout(d1, valid, { env: offEnv(d1, { SASHA_INTAKE_URL: undefined }) });
  await checkout(d1, { ...valid, phone: phoneNo(1) }, { env: offEnv(d1), sasha: registrations.createFakeSashaClient() });
  const res = await signupsPage({
    request: new Request('https://handinhandai.com/workshops-signups?k=x'),
    env: { STATS_TOKEN: 'x', REGISTRATIONS_DB: d1 },
  } as unknown as Parameters<typeof signupsPage>[0]);
  const html = await res.text();
  assert.match(html, /<b>Hand-off<\/b>/);
  assert.match(html, /<td>registered<\/td><td>skipped \(not-set\)<\/td>/);
  assert.match(html, /<td>registered<\/td><td>sent<\/td>/);
});

test('the migration turns the #304 table into the schema file’s table, keeping its rows', () => {
  const sql = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');
  const shape = (db: DatabaseSync) => ({
    columns: db.prepare('PRAGMA table_info(registrations)').all(),
    indexes: db
      .prepare("SELECT sql FROM sqlite_master WHERE type = 'index' AND sql IS NOT NULL ORDER BY name")
      .all(),
    checks: String(db.prepare("SELECT sql FROM sqlite_master WHERE name = 'registrations'").get()?.sql)
      .replace(/--.*$/gm, '')
      .match(/CHECK \([^)]*\)+/g),
  });
  const fresh = new DatabaseSync(':memory:');
  fresh.exec(sql('../../db/registrations-schema.sql'));
  const old = new DatabaseSync(':memory:');
  old.exec(`CREATE TABLE registrations (
      id TEXT NOT NULL PRIMARY KEY, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL, date_id TEXT NOT NULL,
      name TEXT NOT NULL, phone TEXT NOT NULL, email TEXT NOT NULL,
      consent_whatsapp INTEGER NOT NULL CHECK (consent_whatsapp = 1), price_agorot INTEGER NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('pending','paid','declined','refunded','chargeback')),
      payme_sale_id TEXT, payme_transaction_id TEXT,
      env TEXT NOT NULL CHECK (env IN ('live','preview')),
      payme_env TEXT NOT NULL CHECK (payme_env IN ('sandbox','production')));
    CREATE UNIQUE INDEX registrations_payme_sale_id ON registrations (payme_sale_id);
    CREATE INDEX registrations_date_env ON registrations (date_id, env);
    INSERT INTO registrations VALUES ('a', 1, 2, '2026-12-30', 'n', 'p', 'e', 1, 89000, 'paid', 'S', 'T', 'live', 'sandbox');`);
  old.exec(sql('../../db/migrations/0002-registrations-without-payment.sql'));
  assert.deepEqual(shape(old), shape(fresh));
  const row = old.prepare('SELECT * FROM registrations').get();
  assert.equal(row?.payme_transaction_id, 'T');
  assert.equal(row?.payme_env, 'sandbox');
  assert.equal(row?.handoff, 'none');
});

test('a phone pasted with invisible or non-breaking characters, or dotted, is accepted', async () => {
  const phones = [
    '050\u00A0123\u00A04567',
    '050\u2011123\u20114567',
    '050\u200B1234567',
    '\u061C050-1234567',
    '050.123.4567',
  ];
  for (const phone of phones) {
    const { d1, rows } = fakeDb();
    const res = await checkout(d1, { ...valid, phone }, { env: offEnv(d1, { SASHA_INTAKE_URL: undefined }) });
    assert.equal(res.status, 200, JSON.stringify(phone));
    assert.equal(rows()[0].phone, '+972501234567', JSON.stringify(phone));
  }
});

test('a repeat is answered as before even when heldByHand has since filled the date', async () => {
  const { d1, rows } = fakeDb();
  const sasha = registrations.createFakeSashaClient();
  const env = offEnv(d1);
  const first = await checkout(d1, valid, { env, sasha, workshop: held(2) });
  const again = await checkout(d1, valid, { env, sasha, workshop: held(3) });
  assert.deepEqual(again, first);
  assert.equal(rows().length, 1);
  assert.equal(sasha.calls.length, 2);
  assert.equal((await checkout(d1, { ...valid, phone: phoneNo(1) }, { env, sasha, workshop: held(3) })).status, 409);
});

// Issue #313: the page's own origin only, and a few sign-ups per source per day.

const IP = '203.0.113.7';
const DAY = 24 * 60 * MINUTE;
const TOO_MANY = { error: 'too many sign-ups, try again tomorrow' };
const limited = (d1: D1Database, over: Record<string, unknown> = {}) => offEnv(d1, { ANALYTICS_SALT: 'pepper', ...over });

const attempts = (d1: D1Database) =>
  d1.prepare('SELECT * FROM signup_attempts').bind().all().then((r) => r.results as Record<string, unknown>[]);

/** Ten sign-ups, one per phone, from one source: everything the cap allows. */
async function spend(d1: D1Database, opts: Opts): Promise<void> {
  for (let i = 0; i < 10; i += 1) {
    assert.equal((await checkout(d1, { ...valid, phone: phoneNo(i) }, opts)).status, 200, `request ${i + 1}`);
  }
}

test('no Origin, a foreign one, null or garbage: 403, no row, nothing called', async () => {
  for (const env of [undefined, 'off']) {
    for (const origin of [null, 'https://evil.example', 'https://handinhandai.com.evil.example', 'null', 'garbage', '']) {
      const { d1, rows } = fakeDb();
      const client = payme();
      const sasha = registrations.createFakeSashaClient();
      const res = await checkout(d1, valid, { env: env ? limited(d1) : undefined, client, sasha, origin, ip: IP });
      assert.equal(res.status, 403, String(origin));
      assert.deepEqual(res.body, { error: 'origin not allowed' });
      assert.equal(rows().length, 0);
      assert.equal((await attempts(d1)).length, 0);
      assert.equal(client.calls.length, 0);
      assert.equal(sasha.calls.length, 0);
    }
  }
});

test('the page’s own origin passes on every host it is served from', async () => {
  for (const [host, origin] of [
    ['handinhandai.com', 'https://handinhandai.com'],
    ['handinhandai-site.pages.dev', 'https://handinhandai-site.pages.dev'],
    ['localhost:8788', 'http://localhost:8788'],
  ]) {
    const { d1 } = fakeDb();
    assert.equal((await checkout(d1, valid, { env: offEnv(d1), host, origin })).status, 200, host);
  }
});

test('the 11th request from one source is refused, whatever its user agent: no row, no Sasha', async () => {
  assert.equal(registrations.SIGNUPS_PER_DAY, 10);
  const { d1, rows } = fakeDb();
  const sasha = registrations.createFakeSashaClient();
  const opts = { env: limited(d1), sasha, ip: IP };
  await spend(d1, opts);
  for (const ua of ['Mozilla/5.0 A', 'Mozilla/5.0 B']) {
    const res = await checkout(d1, { ...valid, phone: phoneNo(20) }, { ...opts, ua });
    assert.equal(res.status, 429);
    assert.deepEqual(res.body, TOO_MANY);
  }
  assert.equal(rows().length, 10);
  assert.equal(sasha.calls.length, 10);
});

test('another source passes, and so does the next UTC day; day-old attempts are deleted', async () => {
  const { d1 } = fakeDb();
  const opts = { env: limited(d1), ip: IP };
  await spend(d1, opts);
  const extra = { ...valid, phone: phoneNo(20) };
  assert.equal((await checkout(d1, extra, { ...opts, ip: '203.0.113.8' })).status, 200);
  assert.equal((await checkout(d1, extra, { ...opts, now: Date.parse('2026-12-23T23:59:00Z') })).status, 429);
  assert.equal((await checkout(d1, extra, { ...opts, now: Date.parse('2026-12-24T00:00:00Z') })).status, 200);
  await checkout(d1, extra, { ...opts, now: NOW + DAY + MINUTE });
  assert.equal((await attempts(d1)).length, 2);
});

test('IPv6 addresses in one /64 share the count; another /64 does not', async () => {
  const { d1 } = fakeDb();
  const opts = { env: limited(d1) };
  await spend(d1, { ...opts, ip: '2001:db8:1:2::1' });
  const extra = { ...valid, phone: phoneNo(20) };
  for (const ip of ['2001:db8:1:2:ffff:ffff:ffff:ffff', '2001:0DB8:0001:0002::9']) {
    assert.equal((await checkout(d1, extra, { ...opts, ip })).status, 429, ip);
  }
  assert.equal((await checkout(d1, extra, { ...opts, ip: '2001:db8:1:3::1' })).status, 200);
});

test('a refused input does not count; a repeat does, and over the cap both phones get 429', async () => {
  const { d1, rows } = fakeDb();
  const opts = { env: limited(d1), ip: IP };
  for (let i = 0; i < 12; i += 1) assert.equal((await checkout(d1, { ...valid, phone: '1' }, opts)).status, 400);
  assert.equal((await attempts(d1)).length, 0);
  for (let i = 0; i < 10; i += 1) assert.equal((await checkout(d1, valid, opts)).status, 200);
  assert.equal(rows().length, 1);
  assert.equal((await checkout(d1, valid, opts)).status, 429);
  assert.equal((await checkout(d1, { ...valid, phone: phoneNo(1) }, opts)).status, 429);
});

test('no salt or no IP: accepted, nothing written about the source, one error per isolate', async (t) => {
  const errors: string[] = [];
  t.mock.method(console, 'error', (...args: unknown[]) => void errors.push(args.map(String).join(' ')));
  // A fresh module, so the once-per-isolate flag has not been used by an earlier case.
  const fresh = (await import(`../api/workshops/checkout.ts?${'fresh-isolate'}`)) as { handleCheckout: typeof handleCheckout };
  for (const [over, ip] of [[{ ANALYTICS_SALT: undefined }, IP], [{ ANALYTICS_SALT: '' }, IP], [{}, undefined]] as const) {
    const { d1, rows } = fakeDb();
    const opts = { env: limited(d1, over), ip, handler: fresh.handleCheckout };
    for (let i = 0; i < 12; i += 1) assert.equal((await checkout(d1, { ...valid, phone: phoneNo(i) }, opts)).status, 200);
    assert.equal(rows().length, 12);
    assert.equal((await attempts(d1)).length, 0);
  }
  const unlimited = errors.filter((line) => line.includes('no sign-up limit'));
  assert.equal(unlimited.length, 1);
  assert.doesNotMatch(unlimited[0], /203\.0\.113/);
});

test('payment on: the 11th request is refused with no row and no PayMe sale', async () => {
  const { d1, rows } = fakeDb();
  const client = payme();
  const opts = { env: { ...envFor(d1), ANALYTICS_SALT: 'pepper' }, client, ip: IP, workshop: { ...settings, seats: 30 } };
  await spend(d1, opts);
  const res = await checkout(d1, valid, opts);
  assert.equal(res.status, 429);
  assert.equal(rows().length, 10);
  assert.equal(client.calls.length, 10);
});

test('no IP, name, phone or email is kept in the attempts table or logged on a refusal', async (t) => {
  const lines: string[] = [];
  for (const level of ['log', 'warn', 'error'] as const) {
    t.mock.method(console, level, (...args: unknown[]) => void lines.push(args.map(String).join(' ')));
  }
  const { d1 } = fakeDb();
  const opts = { env: limited(d1), ip: IP, sasha: registrations.createFakeSashaClient() };
  await spend(d1, opts);
  await checkout(d1, valid, opts);
  await checkout(d1, valid, { ...opts, origin: 'https://evil.example' });
  const kept = await attempts(d1);
  assert.equal(kept.length, 10);
  assert.deepEqual(Object.keys(kept[0]), ['source_hash', 'created_at']);
  assert.match(String(kept[0].source_hash), /^[0-9a-f]{64}$/);
  assert.equal(lines.join('\n'), '');
});

test('migration 0003 makes the schema file’s attempts table, and can be run twice', () => {
  const sql = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');
  const columns = (db: DatabaseSync) => db.prepare('PRAGMA table_info(signup_attempts)').all();
  const fresh = new DatabaseSync(':memory:');
  fresh.exec(sql('../../db/registrations-schema.sql'));
  const migrated = new DatabaseSync(':memory:');
  migrated.exec(sql('../../db/migrations/0003-signup-attempts.sql'));
  migrated.exec(sql('../../db/migrations/0003-signup-attempts.sql'));
  assert.equal(columns(fresh).length, 2);
  assert.deepEqual(columns(migrated), columns(fresh));
});

test('a limiter that fails (table missing, D1 error) accepts and saves the sign-up, one error per isolate', async (t) => {
  const errors: string[] = [];
  t.mock.method(console, 'error', (...args: unknown[]) => void errors.push(args.map(String).join(' ')));
  const fresh = (await import(`../api/workshops/checkout.ts?${'broken-limiter'}`)) as { handleCheckout: typeof handleCheckout };
  const { d1, rows, exec } = fakeDb();
  exec('DROP TABLE signup_attempts');
  const opts = { env: limited(d1), ip: IP, handler: fresh.handleCheckout, sasha: registrations.createFakeSashaClient() };
  for (let i = 0; i < 2; i += 1) assert.equal((await checkout(d1, { ...valid, phone: phoneNo(i) }, opts)).status, 200);
  assert.equal(rows().length, 2);
  const unlimited = errors.filter((line) => line.includes('no sign-up limit'));
  assert.equal(unlimited.length, 1);
  assert.doesNotMatch(unlimited[0], /203\.0\.113|972/);
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { run } from '../../scripts/fetch-workshop-dates.mjs';

// 2 Feb 2027 in Israel: every clock here is fixed, so the file never goes stale.
const NOW = Date.parse('2027-02-02T09:00:00Z');
const URL_OK = 'https://dates.example/api/public/workshop-dates';
const LIVE = { CF_PAGES_BRANCH: 'main', WORKSHOP_DATES_URL: URL_OK };

const day = (date: string, over: Record<string, unknown> = {}) => ({
  date, startTime: '17:00', endTime: '21:00', label: 'evening', note: null, soldOut: false,
  heldByHand: null, seats: 8, priceIls: 950, priceIncludesVat: true, venue: 'תל אביב', cancellation: 'ביטול עד יומיים לפני',
  prep: null, ...over,
});
const answer = (...workshops: unknown[]) => ({ version: 1, workshops });

async function build(body: unknown, opts: { env?: Record<string, string>; status?: number; now?: number } = {}) {
  const calls: string[] = [];
  const written: string[] = [];
  const logged: string[] = [];
  const code = await run({
    env: opts.env ?? LIVE,
    now: opts.now ?? NOW,
    fetch: async (url: Parameters<typeof fetch>[0]) => {
      calls.push(String(url));
      if (body instanceof Error) throw body;
      return new Response(typeof body === 'string' ? body : JSON.stringify(body), { status: opts.status ?? 200 });
    },
    write: (text: string) => written.push(text),
    log: (line: string) => logged.push(line),
  });
  return { code, calls, written, log: logged.join('\n') };
}

/** The values the written file exports. */
async function exported(text: string): Promise<Record<string, unknown>> {
  const js = text.replace(/^import type .*$/m, '').replace(/^(export const \w+)(?::[^=]+)? =/gm, '$1 =');
  return { ...(await import(`data:text/javascript,${encodeURIComponent(js)}`)) };
}

const notProduction: Record<string, string>[] = [
  {},
  { CF_PAGES_BRANCH: 'feat/x', WORKSHOP_DATES_URL: URL_OK },
  { WORKSHOP_DATES_URL: URL_OK },
];
for (const env of notProduction) {
  test(`not a production build (${JSON.stringify(env)}): no request, nothing written`, async () => {
    const r = await build(answer(day('2027-02-10')), { env });
    assert.deepEqual([r.code, r.calls.length, r.written.length], [0, 0, 0]);
  });
}

test('a good answer is written with every value', async () => {
  const r = await build(
    answer(
      day('2027-02-10', { heldByHand: 2, soldOut: true, prep: { date: '2027-02-08', startTime: '10:00' }, extra: 'x' }),
      day('2027-02-17', { endTime: null, label: null, note: 'שורה' }),
    ),
  );
  assert.equal(r.code, 0, r.log);
  assert.deepEqual(r.calls, [URL_OK]);
  assert.deepEqual(await exported(r.written[0]!), {
    evenings: [
      { date: '2027-02-10', startTime: '17:00', endTime: '21:00', label: 'evening', note: null, soldOut: true, heldByHand: 2, prep: { date: '2027-02-08', startTime: '10:00' } },
      { date: '2027-02-17', startTime: '17:00', endTime: null, label: null, note: 'שורה', soldOut: false },
    ],
    seats: 8, priceIls: 950, priceIncludesVat: true, venue: 'תל אביב', cancellation: 'ביטול עד יומיים לפני',
  });
});

test('a past date with other values does not fail; upcoming ones give the values', async () => {
  const r = await build(answer(day('2027-01-05', { priceIls: 500, venue: null, seats: 3 }), day('2027-02-02')));
  assert.equal(r.code, 0, r.log);
  const data = await exported(r.written[0]!);
  assert.deepEqual([data.priceIls, data.seats, data.venue], [950, 8, 'תל אביב']);
});

test('the day is Israel’s: after midnight there, yesterday is past', async () => {
  const r = await build(answer(day('2027-02-02', { priceIls: 500 }), day('2027-02-03')), { now: Date.parse('2027-02-02T22:30:00Z') });
  assert.equal(r.code, 0, r.log);
});

test('no upcoming date: the latest past one gives the values', async () => {
  const r = await build(answer(day('2027-01-20', { priceIls: 700 }), day('2027-01-05', { priceIls: 500 })));
  assert.equal(r.code, 0, r.log);
  assert.equal((await exported(r.written[0]!)).priceIls, 700);
});

test('an empty list is valid: no dates and no values', async () => {
  const r = await build(answer());
  assert.equal(r.code, 0, r.log);
  assert.deepEqual(await exported(r.written[0]!), {
    evenings: [], seats: null, priceIls: null, priceIncludesVat: true, venue: null, cancellation: null,
  });
});

test('no price: the VAT flag is not asked for', async () => {
  const r = await build(answer(day('2027-02-10', { priceIls: null, priceIncludesVat: null, seats: null })));
  assert.equal(r.code, 0, r.log);
  assert.equal((await exported(r.written[0]!)).priceIls, null);
});

const refused = async (body: unknown, names: RegExp, opts?: Parameters<typeof build>[1]) => {
  const r = await build(body, opts);
  assert.equal(r.code, 1);
  assert.equal(r.written.length, 0);
  assert.match(r.log, names);
  return r;
};

test('503: three attempts, then the build fails', async () => {
  const r = await refused(answer(day('2027-02-10')), /503/, { status: 503 });
  assert.equal(r.calls.length, 3);
});

test('no answer: three attempts, then the build fails', async () => {
  const r = await refused(new Error('connect ECONNREFUSED'), /ECONNREFUSED/);
  assert.equal(r.calls.length, 3);
});

test('an HTML body fails the build', async () => {
  await refused('<!doctype html><p>down', /fetch failed/);
});

test('a missing variable fails a production build', async () => {
  const r = await refused(answer(), /WORKSHOP_DATES_URL/, { env: { CF_PAGES_BRANCH: 'main' } });
  assert.equal(r.calls.length, 0);
});

test('plain http is refused, except on this machine', async () => {
  const env = (url: string) => ({ CF_PAGES_BRANCH: 'main', WORKSHOP_DATES_URL: url });
  const r = await refused(answer(), /https/, { env: env('http://dates.example/x') });
  assert.equal(r.calls.length, 0);
  assert.equal((await build(answer(), { env: env('http://localhost:8/x') })).code, 0);
  assert.equal((await build(answer(), { env: env('http://127.0.0.1:8/x') })).code, 0);
});

test('an address with a name or password is refused before any call', async () => {
  const env = { CF_PAGES_BRANCH: 'main', WORKSHOP_DATES_URL: 'https://name:word@dates.example/x' };
  const r = await refused(answer(), /must be an https address/, { env });
  assert.equal(r.calls.length, 0);
});

const bad: [string, unknown, RegExp][] = [
  ['version 2', { version: 2, workshops: [] }, /version/],
  ['no list', { version: 1 }, /workshops/],
  ['an entry that is not an object', answer(null), /workshops\[0\]/],
  ['an impossible date', answer(day('2027-02-30')), /\.date/],
  ['a date in another format', answer(day('10/02/2027')), /\.date/],
  ['a duplicate date', answer(day('2027-02-10'), day('2027-02-10')), /2027-02-10/],
  ['a bad start hour', answer(day('2027-02-10', { startTime: '25:00' })), /startTime/],
  ['a bad end hour', answer(day('2027-02-10', { endTime: '9:00' })), /endTime/],
  ['an unknown label', answer(day('2027-02-10', { label: 'night' })), /label/],
  ['a note that is not text', answer(day('2027-02-10', { note: 3 })), /note/],
  ['soldOut missing', answer(day('2027-02-10', { soldOut: undefined })), /soldOut/],
  ['negative heldByHand', answer(day('2027-02-10', { heldByHand: -1 })), /heldByHand/],
  ['seats as text', answer(day('2027-02-10', { seats: '10' })), /seats/],
  ['a fraction price', answer(day('2027-02-10', { priceIls: 8.5 })), /priceIls/],
  ['VAT as text', answer(day('2027-02-10', { priceIncludesVat: 'yes' })), /priceIncludesVat/],
  ['venue missing', answer(day('2027-02-10', { venue: undefined })), /venue/],
  ['cancellation that is not text', answer(day('2027-02-10', { cancellation: {} })), /cancellation/],
  ['a prep meeting with a bad date', answer(day('2027-02-10', { prep: { date: 'soon', startTime: '10:00' } })), /prep\.date/],
  ['a price without VAT', answer(day('2027-02-10', { priceIncludesVat: false })), /priceIncludesVat/],
  ['a price with VAT unknown', answer(day('2027-02-10', { priceIncludesVat: null })), /priceIncludesVat/],
  ...(['priceIls', 'priceIncludesVat', 'venue', 'cancellation', 'seats'] as const).map((field): [string, unknown, RegExp] => [
    `upcoming dates that differ in ${field}`,
    answer(day('2027-02-10'), day('2027-02-17', { [field]: field === 'priceIncludesVat' ? false : null })),
    new RegExp(`differ in ${field}\\b`),
  ]),
];
for (const [name, body, names] of bad) {
  test(`refused: ${name}`, async () => {
    await refused(body, names);
  });
}

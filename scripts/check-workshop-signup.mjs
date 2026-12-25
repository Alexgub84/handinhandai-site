#!/usr/bin/env node
/**
 * End-to-end check of the workshop sign-up server (issues #304, #306): the built
 * site under `wrangler pages dev` with a throwaway local D1.
 *
 *   npm run build && node scripts/check-workshop-signup.mjs [--list]
 *   npm run build && PAYME_SELLER_ID=<sandbox seller> node scripts/check-workshop-signup.mjs --payme [--pay] [--list] [--refund]
 *
 * The default run is the sign-up with no payment, with a local stub as Sasha:
 * no person, browser or PayMe. --payme runs the payment path against PayMe's
 * real sandbox; without --pay it needs no browser and no person. With --pay
 * (implies --payme) it prints a sale url and waits for a test-card payment made
 * by hand, then checks `paid`. --list also checks the private /workshops-signups
 * page and that /stats still opens. --refund (needs --pay) refunds the paid sale
 * with payme-refund.mjs.
 */

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { request } from 'node:http';
import { setTimeout as sleep } from 'node:timers/promises';

import { SECRET, sashaStub, signupServer } from './lib/signup-server.mjs';

const sellerId = process.env.PAYME_SELLER_ID;
const pay = process.argv.includes('--pay');
const payme = pay || process.argv.includes('--payme');
if (payme && !sellerId) {
  console.error('PAYME_SELLER_ID is not set (a PayMe sandbox seller id)');
  process.exit(1);
}
const list = process.argv.includes('--list');
const refund = process.argv.includes('--refund');
if (refund && !pay) {
  console.error('--refund needs --pay: only a paid sale can be refunded');
  process.exit(1);
}
// The sandbox refuses localhost return URLs, so the requests carry the public host.
const HOST = 'handinhandai.com';
const local = signupServer();
const { query } = local;

let port;
function send(method, path, body, type = 'application/json', host = HOST, extra = {}) {
  return new Promise((resolve, reject) => {
    // The page's own origin; `extra` can override it, and `undefined` drops it.
    const headers = { Host: host, Origin: `https://${host}`, ...extra };
    if (headers.Origin === undefined) delete headers.Origin;
    if (body !== undefined) Object.assign(headers, { 'Content-Type': type, 'Content-Length': Buffer.byteLength(body) });
    const req = request({ host: '127.0.0.1', port, method, path, headers, timeout: 60_000 }, (res) => {
      let text = '';
      res.setEncoding('utf8');
      res.on('data', (chunk) => (text += chunk));
      res.on('end', () => resolve({ status: res.statusCode, text }));
    });
    req.on('timeout', () => req.destroy(new Error(`${method} ${path} timed out`)));
    req.on('error', reject);
    req.end(body);
  });
}

const signUp = { name: 'Test Sandbox', phone: '050-1234567', email: 'sandbox-test@example.com', consent: true };

async function checkout(over, host) {
  const body = JSON.stringify({ ...signUp, ...over });
  const res = await send('POST', '/api/workshops/checkout', body, 'application/json', host);
  return { status: res.status, body: JSON.parse(res.text) };
}

async function seatsFor(dateId) {
  const res = await send('GET', '/api/workshops/seats');
  assert.equal(res.status, 200, res.text);
  const { dates } = JSON.parse(res.text);
  return dateId ? dates.find((d) => d.dateId === dateId) : dates[0];
}

async function notify(row, type) {
  const fields = { notify_type: type, payme_sale_id: row.payme_sale_id, transaction_id: row.id };
  const res = await send('POST', '/api/payme-callback', new URLSearchParams(fields).toString(), 'application/x-www-form-urlencoded');
  assert.equal(res.status, 200);
}

const rowNow = async () => (await query('SELECT * FROM registrations ORDER BY rowid LIMIT 1'))[0];

async function paidSaleStatus(saleId) {
  const res = await fetch('https://sandbox.payme.io/api/get-sales', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ seller_payme_id: sellerId, sale_payme_id: saleId }),
  });
  return (await res.json()).items?.[0]?.sale_status;
}

/** The list page's section for one date. */
async function listed(dateId, query = '?k=x') {
  const res = await send('GET', `/workshops-signups${query}`);
  assert.equal(res.status, 200, res.text);
  return res.text.split('<section>').find((part) => part.includes(`<h2>${dateId}</h2>`)) ?? '';
}

async function checkList(dateId, status) {
  for (const query of ['', '?k=wrong']) {
    assert.equal((await send('GET', `/workshops-signups${query}`)).status, 404, `list with "${query}"`);
  }
  const day = await listed(dateId);
  assert.ok(day.includes(`>${signUp.name}</td>`), `name is not listed under ${dateId}`);
  assert.ok(day.includes('>+972501234567</td>'), 'phone is not listed');
  assert.ok(day.includes(`<td>${status}</td>`), `status ${status} is not listed`);
  assert.equal((await send('GET', '/stats?k=x')).status, 200, '/stats no longer opens');
  console.log(`list: 404 without and with a wrong token; k=x shows the ${status} sign-up under ${dateId}; /stats 200`);
}

// The requests above carry the production host, so their rows are `live`. This
// one comes from the preview host; PayMe's answer does not matter, the row does.
async function checkPreviewHidden(dateId) {
  const name = 'Preview Sandbox';
  await checkout({ dateId, name }, 'handinhandai-site.pages.dev');
  assert.equal((await query(`SELECT env FROM registrations WHERE name = '${name}'`))[0]?.env, 'preview');
  assert.ok(!(await listed(dateId)).includes(name), 'a preview row is shown by default');
  assert.ok((await listed(dateId, '?k=x&preview=1')).includes(name), '?preview=1 does not show the preview row');
  console.log('preview row: hidden by default, shown with ?preview=1 (the other rows of this run are live)');
}

async function checkRefund(row, dateId) {
  const before = (await seatsFor(dateId)).left;
  execFileSync('node', ['--experimental-strip-types', 'scripts/payme-refund.mjs', row.payme_sale_id], {
    env: { ...process.env, PAYME_ENV: 'sandbox' },
    stdio: 'inherit',
  });
  await notify(row, 'refund');
  assert.equal((await rowNow()).status, 'refunded');
  assert.equal((await seatsFor(dateId)).left, before + 1);
  console.log('refunded; the seat is free again');
}

async function startServer(bindings) {
  port = await local.start(bindings);
  return seatsFor();
}

async function checkRefusals(dateId) {
  const body = JSON.stringify({ ...signUp, dateId });
  for (const Origin of [undefined, 'https://evil.example', 'null']) {
    const res = await send('POST', '/api/workshops/checkout', body, 'application/json', HOST, { Origin });
    assert.equal(res.status, 403, `Origin ${Origin}: ${res.text}`);
  }
  console.log('no Origin, a foreign one and null: 403');
  for (const [field, over] of [
    ['phone', { phone: '03-1234567' }],
    ['dateId', { dateId: '2020-01-01' }],
    ['consent', { consent: undefined }],
  ]) {
    const res = await checkout({ dateId, ...over });
    assert.equal(res.status, 400, `${field}: ${JSON.stringify(res.body)}`);
    assert.equal(res.body.field, field);
  }
  console.log('bad phone, past date and missing consent: 400');
}

async function paymentRun({ dateId, cap, left }) {
  const sale = await checkout({ dateId });
  assert.equal(sale.status, 200, JSON.stringify(sale.body));
  assert.match(sale.body.url, /^https:\/\/sandbox\.payme\.io\//);
  const row = await rowNow();
  assert.equal(row.status, 'pending');
  assert.equal(row.env, 'live');
  assert.equal(row.price_agorot, 89000);
  assert.ok(row.payme_sale_id);
  assert.equal((await seatsFor(dateId)).left, left - 1);
  console.log('sale created, row pending, one seat held');

  await notify(row, 'sale-complete');
  assert.equal((await rowNow()).status, 'pending');
  // Pending alone could also mean the check never reached PayMe.
  for (let i = 0; !local.log().includes('"event":"unconfirmed"'); i += 1) {
    assert.ok(i < 20, 'the callback did not log PayMe refusing to confirm the sale');
    await sleep(500);
  }
  console.log('sale-complete for the unpaid sale: stays pending');

  if (list) {
    await checkList(dateId, 'pending');
    await checkPreviewHidden(dateId);
  }

  if (pay) {
    console.log(`PAY NOW (test card, within 10 minutes): ${sale.body.url}`);
    for (let i = 0; (await paidSaleStatus(row.payme_sale_id)) !== 'completed'; i += 1) {
      assert.ok(i < 120, 'nobody paid within 10 minutes');
      await sleep(5000);
    }
    await notify(row, 'sale-complete');
    const paid = await rowNow();
    assert.equal(paid.status, 'paid');
    await notify(row, 'sale-complete');
    assert.equal((await rowNow()).updated_at, paid.updated_at);
    console.log('paid once; the repeat changed nothing');
    if (list) await checkList(dateId, 'paid');
    if (refund) await checkRefund(row, dateId);
  }

  for (let free = (await seatsFor(dateId)).left; free > 0; free -= 1) {
    const res = await checkout({ dateId });
    assert.equal(res.status, 200, JSON.stringify(res.body));
  }
  const over = await checkout({ dateId });
  assert.equal(over.status, 409, JSON.stringify(over.body));
  assert.equal((await seatsFor(dateId)).left, 0);
  console.log(`sign-up ${cap + 1}: 409`);
}

/** One source, with the salt set: ten sign-up requests a day, then 429. */
async function limitRun(dateId) {
  const before = (await rows()).length;
  const attempt = (i) =>
    send(
      'POST',
      '/api/workshops/checkout',
      JSON.stringify({ ...signUp, dateId, phone: `050-44444${String(i).padStart(2, '0')}` }),
      'application/json',
      HOST,
      { 'cf-connecting-ip': '203.0.113.7', 'User-Agent': `check/${i}` },
    );
  for (let i = 0; i < 10; i += 1) {
    const res = await attempt(i);
    assert.equal(res.status, 200, `request ${i + 1}: ${res.text}`);
  }
  const over = await attempt(10);
  assert.equal(over.status, 429, over.text);
  assert.equal((await rows()).length, before + 10);
  assert.equal((await query('SELECT COUNT(*) AS n FROM signup_attempts'))[0].n, 10);
  console.log('salt set: the 11th request from one source is 429, no row');
}

const rows = () => query('SELECT * FROM registrations ORDER BY rowid');

/** The local database is read through wrangler, so the row is polled. */
async function handoffOf(phone, expected) {
  let row;
  for (let i = 0; i < 20; i += 1) {
    row = (await query(`SELECT * FROM registrations WHERE phone = '${phone}' AND env = 'live'`))[0];
    if (row?.handoff === expected) return row;
    await sleep(500);
  }
  assert.fail(`handoff of ${phone} is ${row?.handoff}, expected ${expected}`);
}

async function registerOk(over) {
  const res = await checkout(over);
  assert.equal(res.status, 200, JSON.stringify(res.body));
  assert.deepEqual(res.body, { registered: true });
}

async function registrationRun(stub, { dateId, cap, left }) {
  await checkRefusals(dateId);

  await registerOk({ dateId });
  const row = await handoffOf('+972501234567', 'sent');
  assert.equal(row.status, 'registered');
  assert.equal(row.payme_env, 'none');
  assert.equal(row.env, 'live');
  assert.equal(row.price_agorot, 89000);
  assert.equal(stub.received.length, 1);
  const [sent] = stub.received;
  assert.equal(sent.method, 'POST');
  assert.equal(sent.path, '/intake');
  assert.equal(sent.secret, SECRET);
  assert.deepEqual(JSON.parse(sent.body), {
    signupId: row.id,
    name: signUp.name,
    phone: '+972501234567',
    email: signUp.email,
    workshopDate: dateId,
    consent: true,
  });
  console.log('registered; Sasha got the body and header once; handoff sent');

  await registerOk({ dateId });
  assert.equal((await rows()).length, 1);
  assert.equal(stub.received.length, 2);
  assert.equal(JSON.parse(stub.received[1].body).signupId, row.id);
  console.log('repeat: same answer, no new row, the same id sent again');

  stub.status = 500;
  await registerOk({ dateId, phone: '050-7654321' });
  await handoffOf('+972507654321', 'failed');
  stub.status = 200;
  console.log('Sasha answers 500: the person still gets 200, handoff failed');

  stub.status = 409;
  stub.body = JSON.stringify({ ok: false, result: 'full' });
  const refused = await checkout({ dateId, phone: '050-8888888' });
  assert.equal(refused.status, 409, JSON.stringify(refused.body));
  assert.equal((await rows()).length, 2);
  stub.status = 200;
  stub.body = '';
  console.log('Sasha says full: 409, no row');

  // Two rows hold an attempt so far; 19 more make 21, one past the hourly cap of 20.
  for (let i = 0; i < 19; i += 1) await registerOk({ dateId, phone: `050-22222${String(i).padStart(2, '0')}` });
  await handoffOf('+972502222218', 'skipped');
  // The other hand-offs run after their answers: wait until the 19 good ones are recorded.
  for (let i = 0; (await query("SELECT COUNT(*) AS n FROM registrations WHERE handoff = 'sent'"))[0].n < 19; i += 1) {
    assert.ok(i < 20, 'the hand-offs did not finish');
    await sleep(500);
  }
  const [capped] = await query("SELECT handoff_reason FROM registrations WHERE phone = '+972502222218'");
  assert.equal(capped.handoff_reason, 'hourly-cap');
  // 20 rows' attempts, plus the repeat and the refused one.
  assert.equal(stub.received.length, 22);
  assert.equal((await rows()).length, 21);
  assert.ok((await rows()).length > cap);
  assert.equal((await seatsFor(dateId)).left, left);
  console.log(`21 registered for ${cap} seats, the public count unchanged; the 21st hand-off skipped (hourly-cap)`);

  if (list) {
    await checkList(dateId, 'registered');
    await checkPreviewHidden(dateId);
  }
}

let stub;
try {
  await local.d1(['--file', 'db/registrations-schema.sql']);
  if (list) await local.d1(['--file', 'db/analytics-schema.sql'], 'hih-analytics');
  // Every variable is passed, empty ones too, so a local .dev.vars cannot change the run.
  // The salt is empty (no limit) because the runs below send more than ten sign-ups.
  const sasha = (url, secret) => [`SASHA_INTAKE_URL=${url}`, `SASHA_INTAKE_SECRET=${secret}`];
  if (!payme) stub = await sashaStub();
  const first = await startServer(
    payme
      ? ['WORKSHOP_PAYMENT=payme', 'PAYME_ENV=sandbox', `PAYME_SELLER_ID=${sellerId}`, 'ANALYTICS_SALT=']
      : ['WORKSHOP_PAYMENT=', 'ANALYTICS_SALT=', ...sasha(stub.url, SECRET)],
  );
  console.log(`open date ${first.dateId}: ${first.left ?? 'uncounted'} of ${first.cap} left`);

  if (payme) {
    await checkRefusals(first.dateId);
    await paymentRun(first);
  } else {
    await registrationRun(stub, first);
    await local.stop();
    await startServer(['WORKSHOP_PAYMENT=', 'ANALYTICS_SALT=', ...sasha('', '')]);
    const calls = stub.received.length;
    await registerOk({ dateId: first.dateId, phone: '050-3333333' });
    const row = await handoffOf('+972503333333', 'skipped');
    assert.equal(row.handoff_reason, 'not-set');
    assert.equal(stub.received.length, calls);
    console.log('restarted without the Sasha variables: handoff skipped (not-set), no call');
    await local.stop();
    await startServer(['WORKSHOP_PAYMENT=', 'ANALYTICS_SALT=local-salt', ...sasha('', '')]);
    await limitRun(first.dateId);
  }
  console.log('OK');
} catch (error) {
  console.error(error);
  console.error(local.log().slice(-3000));
  process.exitCode = 1;
} finally {
  stub?.close();
  await local.close();
}

#!/usr/bin/env node
/**
 * End-to-end check of the workshop sign-up server (issue #304): the built site
 * under `wrangler pages dev`, a throwaway local D1 and PayMe's real sandbox.
 *
 *   npm run build && PAYME_SELLER_ID=<sandbox seller> node scripts/check-workshop-signup.mjs [--pay] [--list] [--refund]
 *
 * Without --pay it needs no browser and no person. With --pay it prints a sale
 * url and waits for a test-card payment made by hand, then checks `paid`.
 * --list also checks the private /workshops-signups page and that /stats still
 * opens. --refund (needs --pay) refunds the paid sale with payme-refund.mjs.
 */

import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { request } from 'node:http';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

const sellerId = process.env.PAYME_SELLER_ID;
if (!sellerId) {
  console.error('PAYME_SELLER_ID is not set (a PayMe sandbox seller id)');
  process.exit(1);
}
const pay = process.argv.includes('--pay');
const list = process.argv.includes('--list');
const refund = process.argv.includes('--refund');
if (refund && !pay) {
  console.error('--refund needs --pay: only a paid sale can be refunded');
  process.exit(1);
}
const WRANGLER = 'wrangler@4.176.2';
// The sandbox refuses localhost return URLs, so the requests carry the public host.
const HOST = 'handinhandai.com';
const persist = mkdtempSync(join(tmpdir(), 'workshop-signup-'));

function d1(args, database = 'hih-registrations') {
  return execFileSync(
    'npx',
    ['--yes', WRANGLER, 'd1', 'execute', database, '--local', '--persist-to', persist, ...args],
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
  );
}
const query = (sql) => JSON.parse(d1(['--json', '--command', sql]))[0].results;

const freePort = () =>
  new Promise((resolve) => {
    const server = createServer().listen(0, () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });

let port;
function send(method, path, body, type = 'application/json', host = HOST) {
  return new Promise((resolve, reject) => {
    const headers = { Host: host };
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

const rowNow = () => query('SELECT * FROM registrations ORDER BY rowid LIMIT 1')[0];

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
  assert.equal(query(`SELECT env FROM registrations WHERE name = '${name}'`)[0]?.env, 'preview');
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
  assert.equal(rowNow().status, 'refunded');
  assert.equal((await seatsFor(dateId)).left, before + 1);
  console.log('refunded; the seat is free again');
}

let server;
let log = '';
try {
  d1(['--file', 'db/registrations-schema.sql']);
  if (list) d1(['--file', 'db/analytics-schema.sql'], 'hih-analytics');
  port = await freePort();
  server = spawn(
    'npx',
    [
      '--yes', WRANGLER, 'pages', 'dev', 'dist',
      '--port', String(port), '--inspector-port', String(await freePort()), '--persist-to', persist,
      '--binding', 'PAYME_ENV=sandbox', `PAYME_SELLER_ID=${sellerId}`, 'STATS_TOKEN=x',
    ],
    { detached: true, stdio: ['ignore', 'pipe', 'pipe'] },
  );
  server.stdout.on('data', (chunk) => (log += chunk));
  server.stderr.on('data', (chunk) => (log += chunk));

  let first;
  for (let i = 0; !first; i += 1) {
    assert.ok(i < 90 && server.exitCode === null, 'wrangler pages dev did not start');
    await sleep(1000);
    first = await send('GET', '/api/workshops/seats').then(() => seatsFor(), () => undefined);
  }
  const { dateId, cap, left } = first;
  console.log(`open date ${dateId}: ${left} of ${cap} left`);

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

  const sale = await checkout({ dateId });
  assert.equal(sale.status, 200, JSON.stringify(sale.body));
  assert.match(sale.body.url, /^https:\/\/sandbox\.payme\.io\//);
  const row = rowNow();
  assert.equal(row.status, 'pending');
  assert.equal(row.env, 'live');
  assert.equal(row.price_agorot, 89000);
  assert.ok(row.payme_sale_id);
  assert.equal((await seatsFor(dateId)).left, left - 1);
  console.log('sale created, row pending, one seat held');

  await notify(row, 'sale-complete');
  assert.equal(rowNow().status, 'pending');
  // Pending alone could also mean the check never reached PayMe.
  for (let i = 0; !log.includes('"event":"unconfirmed"'); i += 1) {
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
    const paid = rowNow();
    assert.equal(paid.status, 'paid');
    await notify(row, 'sale-complete');
    assert.equal(rowNow().updated_at, paid.updated_at);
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
  console.log('OK');
} catch (error) {
  console.error(error);
  console.error(log.slice(-3000));
  process.exitCode = 1;
} finally {
  if (server?.pid && server.exitCode === null) process.kill(-server.pid, 'SIGTERM');
  rmSync(persist, { recursive: true, force: true });
}

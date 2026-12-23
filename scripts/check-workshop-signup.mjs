#!/usr/bin/env node
/**
 * End-to-end check of the workshop sign-up server (issue #304): the built site
 * under `wrangler pages dev`, a throwaway local D1 and PayMe's real sandbox.
 *
 *   npm run build && PAYME_SELLER_ID=<sandbox seller> node scripts/check-workshop-signup.mjs [--pay]
 *
 * Without --pay it needs no browser and no person. With --pay it prints a sale
 * url and waits for a test-card payment made by hand, then checks `paid`.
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
const WRANGLER = 'wrangler@4.176.2';
// The sandbox refuses localhost return URLs, so the requests carry the public host.
const HOST = 'handinhandai.com';
const persist = mkdtempSync(join(tmpdir(), 'workshop-signup-'));

function d1(args) {
  return execFileSync(
    'npx',
    ['--yes', WRANGLER, 'd1', 'execute', 'hih-registrations', '--local', '--persist-to', persist, ...args],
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
function send(method, path, body, type = 'application/json') {
  return new Promise((resolve, reject) => {
    const headers = { Host: HOST };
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

async function checkout(over) {
  const res = await send('POST', '/api/workshops/checkout', JSON.stringify({ ...signUp, ...over }));
  return { status: res.status, body: JSON.parse(res.text) };
}

async function seatsFor(dateId) {
  const res = await send('GET', '/api/workshops/seats');
  assert.equal(res.status, 200, res.text);
  const { dates } = JSON.parse(res.text);
  return dateId ? dates.find((d) => d.dateId === dateId) : dates[0];
}

async function saleComplete(row) {
  const fields = { notify_type: 'sale-complete', payme_sale_id: row.payme_sale_id, transaction_id: row.id };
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

let server;
let log = '';
try {
  d1(['--file', 'db/registrations-schema.sql']);
  port = await freePort();
  server = spawn(
    'npx',
    [
      '--yes', WRANGLER, 'pages', 'dev', 'dist',
      '--port', String(port), '--inspector-port', String(await freePort()), '--persist-to', persist,
      '--binding', 'PAYME_ENV=sandbox', `PAYME_SELLER_ID=${sellerId}`,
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

  await saleComplete(row);
  assert.equal(rowNow().status, 'pending');
  // Pending alone could also mean the check never reached PayMe.
  for (let i = 0; !log.includes('"event":"unconfirmed"'); i += 1) {
    assert.ok(i < 20, 'the callback did not log PayMe refusing to confirm the sale');
    await sleep(500);
  }
  console.log('sale-complete for the unpaid sale: stays pending');

  if (pay) {
    console.log(`PAY NOW (test card, within 10 minutes): ${sale.body.url}`);
    for (let i = 0; (await paidSaleStatus(row.payme_sale_id)) !== 'completed'; i += 1) {
      assert.ok(i < 120, 'nobody paid within 10 minutes');
      await sleep(5000);
    }
    await saleComplete(row);
    const paid = rowNow();
    assert.equal(paid.status, 'paid');
    await saleComplete(row);
    assert.equal(rowNow().updated_at, paid.updated_at);
    console.log('paid once; the repeat changed nothing');
  }

  for (let taken = cap - left + 1; taken < cap; taken += 1) {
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

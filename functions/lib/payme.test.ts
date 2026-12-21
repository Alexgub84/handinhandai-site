import { test } from 'node:test';
import assert from 'node:assert/strict';

import { createFakePaymeClient, createPaymeClient } from './payme.ts';
import { handleCheckout } from '../api/checkout.ts';
import { handleCallback } from '../api/payme-callback.ts';

const env = { PAYME_ENV: 'sandbox', PAYME_SELLER_ID: 'SELLER-1', COURSE_PRICE_AGOROT: '10000' };

function checkoutRequest(body: unknown = {}): Request {
  return new Request('https://example.com/api/checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

function callbackRequest(fields: Record<string, string>): Request {
  return new Request('https://example.com/api/payme-callback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(fields).toString(),
  });
}

function logCollector(): { lines: string[]; log: (line: string) => void } {
  const lines: string[] = [];
  return { lines, log: (line) => lines.push(line) };
}

test('checkout returns the sale url from the client', async () => {
  const client = createFakePaymeClient();
  const res = await handleCheckout(checkoutRequest(), env, client);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { url: 'https://sandbox.payme.io/sale/generate/FAKE-1' });
  assert.equal(client.calls.length, 1);
  assert.equal(client.calls[0].method, 'generateSale');
  const input = client.calls[0].args[0] as { price: number; installments: number };
  assert.equal(input.price, 10000);
  assert.equal(input.installments, 1);
});

test('checkout answers 503 when the seller id is missing', async () => {
  const client = createFakePaymeClient();
  const res = await handleCheckout(checkoutRequest(), { PAYME_ENV: 'sandbox' }, client);
  assert.equal(res.status, 503);
  assert.deepEqual(await res.json(), { error: 'payments not configured' });
  assert.equal(client.calls.length, 0);
});

test('checkout answers 502 JSON, never throws, when the client fails', async () => {
  const client = createFakePaymeClient({ generateSale: () => Promise.reject(new Error('boom')) });
  const res = await handleCheckout(checkoutRequest(), env, client);
  assert.equal(res.status, 502);
  assert.deepEqual(await res.json(), { error: 'payment provider error' });
});

test('checkout rejects installments outside 1..3', async () => {
  const res = await handleCheckout(checkoutRequest({ installments: 9 }), env, createFakePaymeClient());
  assert.equal(res.status, 400);
});

test('callback answers 200 on a garbage body', async () => {
  const { lines, log } = logCollector();
  const req = new Request('https://example.com/api/payme-callback', {
    method: 'POST',
    headers: { 'Content-Type': 'multipart/form-data; boundary=x' },
    body: 'not a form',
  });
  const res = await handleCallback(req, env, createFakePaymeClient(), log);
  assert.equal(res.status, 200);
  assert.match(lines.join('\n'), /callback-unreadable/);
});

test('callback sale-complete re-checks the sale and logs paid', async () => {
  const client = createFakePaymeClient();
  const { lines, log } = logCollector();
  const res = await handleCallback(
    callbackRequest({ notify_type: 'sale-complete', payme_sale_id: 'S1', payme_transaction_id: 'T1' }),
    env,
    client,
    log,
  );
  assert.equal(res.status, 200);
  assert.deepEqual(client.calls.map((c) => c.method), ['getSale']);
  const event = JSON.parse(lines[0]);
  assert.equal(event.event, 'paid');
  assert.equal(event.paymeSaleId, 'S1');
});

test('callback sale-complete that getSale does not confirm is not logged as paid', async () => {
  const client = createFakePaymeClient({ getSale: () => Promise.resolve({ status: 'initial', price: 10000 }) });
  const { lines, log } = logCollector();
  await handleCallback(callbackRequest({ notify_type: 'sale-complete', payme_sale_id: 'S1' }), env, client, log);
  assert.equal(JSON.parse(lines[0]).event, 'unconfirmed');
});

test('callback sale-failure logs declined', async () => {
  const { lines, log } = logCollector();
  await handleCallback(callbackRequest({ notify_type: 'sale-failure', payme_sale_id: 'S2' }), env, createFakePaymeClient(), log);
  assert.equal(JSON.parse(lines[0]).event, 'declined');
});

test('callback refund and chargeback are logged', async () => {
  const { lines, log } = logCollector();
  const client = createFakePaymeClient();
  const refund = await handleCallback(callbackRequest({ notify_type: 'refund', payme_sale_id: 'S3' }), env, client, log);
  const chargeback = await handleCallback(callbackRequest({ notify_type: 'sale-chargeback', payme_sale_id: 'S3' }), env, client, log);
  assert.equal(refund.status, 200);
  assert.equal(chargeback.status, 200);
  assert.deepEqual(lines.map((l) => JSON.parse(l).event), ['refunded', 'chargeback']);
});

test('callback still answers 200 when getSale throws', async () => {
  const client = createFakePaymeClient({ getSale: () => Promise.reject(new Error('down')) });
  const { lines, log } = logCollector();
  const res = await handleCallback(callbackRequest({ notify_type: 'sale-complete', payme_sale_id: 'S1' }), env, client, log);
  assert.equal(res.status, 200);
  assert.equal(JSON.parse(lines[0]).event, 'verify-failed');
});

test('a non-sandbox PAYME_ENV is refused', () => {
  assert.throws(() => createPaymeClient({ PAYME_ENV: 'live', PAYME_SELLER_ID: 'S' }), /sandbox/);
  assert.throws(() => createPaymeClient({ PAYME_SELLER_ID: 'S' }), /sandbox/);
});

test('refundSale posts the sale id and optional amount to the sandbox API', async () => {
  const seen: { url: string; body: Record<string, unknown> }[] = [];
  const fakeFetch = (url: string | URL | Request, init?: RequestInit): Promise<Response> => {
    seen.push({ url: String(url), body: JSON.parse(String(init?.body)) });
    return Promise.resolve(new Response(JSON.stringify({ status_code: 0, sale_status: 'refunded' })));
  };
  const client = createPaymeClient(env, fakeFetch);
  await client.refundSale('S9', 500);
  assert.equal(seen[0].url, 'https://sandbox.payme.io/api/refund-sale');
  assert.deepEqual(seen[0].body, { seller_payme_id: 'SELLER-1', payme_sale_id: 'S9', sale_refund_amount: 500, language: 'he' });
});

# PayMe sandbox run, 21 Dec 2026 (issue #287, part 3)

Purpose: prove the checkout, callback and refund code against PayMe's real sandbox without Alex.

Setup: PayMe's published demo seller key (quickstart, `MPLDEMO-MPLDEMO-MPLDEMO-1234567`, a shared public demo account, key is in PayMe's public docs) in an untracked `.dev.vars` (`PAYME_ENV=sandbox`). `npm run build`, then `npx wrangler@4.176.2 pages dev dist --port 8788 --local`. Browser: Alex's Brave, own tab, closed after. Only PayMe's published test cards. The form demanded name, phone and email: placeholders were typed (Test Sandbox, 0500000000, sandbox-test@example.com), plus the documented test ID 008336174 and zip 12345.

## Findings

1. Sandbox refuses localhost URLs. `generate-sale` with `sale_return_url=http://localhost:8788/...` returns `status_code 1, status_error_code 21` ("check links"). Worked around only for this run by sending the request with `Host: handinhandai.com` (so `new URL(request.url).origin` is the public site). No code change.
2. The sale's return URL is the real `https://handinhandai.com/claude-course/thanks`, which returned the site's 404 because the page is not deployed on production yet. The buyer would land on a 404 until this branch ships.
3. The shared demo seller forces 3D Secure rules. The two non-3DS cards from PayMe's list (local Israeli 5326105300985846 and international 4557430402053431) both failed with error 21017 ("verification failed"). The documented 3DS test card 4918914107195005 (07/28, CVV 123, code 555) went through. So the "success" run is a 3DS payment on a foreign-flagged card. A private test account may behave differently.
4. `get-sales` real shape matches the code: `items[0].sale_status` and `items[0].sale_price` (agorot, 10000). `refund-sale` returns `sale_status` (`refunded`). No change to `functions/lib/payme.ts`, its fake or its tests was needed.

## 1. Checkout (request and response)

```
POST http://localhost:8788/api/checkout   Host: handinhandai.com
{"installments":1}
-> 200 {"url":"https://sandbox.payme.io/sale/generate/SALE1797-883940B6-8K3E9RYW-6MF40N9Q"}
```
Sent to PayMe by `generateSale`: `seller_payme_id` (masked, `MPLDEMO-...`), `sale_price 10000`, `currency ILS`, `installments 1`, callback `https://handinhandai.com/api/payme-callback`, return `https://handinhandai.com/claude-course/thanks`. PayMe answered `status_code 0`.

## 2. Paid sale (3DS card 4918914107195005, code 555)

Hosted page, then the Poseidon Bank 3DS challenge, then redirect to `.../claude-course/thanks?payme_status=success&payme_sale_id=SALE1797-883940B6-8K3E9RYW-6MF40N9Q&price=10000&currency=ILS&is_foreign_card=1` (signature masked).
`get-sales` after payment: `sale_status completed`, `sale_price 10000`, `sale_is_3ds true`.

Callback replay (documented sale-complete form fields, real sale id) to `POST localhost:8788/api/payme-callback` -> HTTP 200, log line after `getSale` checked the real sandbox:
```
{"event":"paid","notifyType":"sale-complete","paymeSaleId":"SALE1797-883940B6-8K3E9RYW-6MF40N9Q","paymeTransactionId":"TRAN1797-883960Y6-PPPUWFRA-GGP8Z3I2","orderId":"0ad58174-7ef5-4635-ba4c-a9cf4ec3f4f9","saleStatus":"completed","salePrice":10000}
```

## 3. Declined sale (card 4000000000000002)

Sale SALE1797-883979IU-O7GLHAK3-SHJ64NAB. Hosted page showed "Refusal by credit company, try another card (20004)". `get-sales`: `sale_status failed`, `sale_error_code 20004`. Replayed `sale-failure` callback -> 200, log:
```
{"event":"declined","notifyType":"sale-failure","paymeSaleId":"SALE1797-883979IU-O7GLHAK3-SHJ64NAB"}
```
Before that, the two 21017 failures in finding 3 were also declines (two more sales, not replayed).

## 4. Refund

```
PAYME_ENV=sandbox PAYME_SELLER_ID=<masked> node --experimental-strip-types scripts/payme-refund.mjs SALE1797-883940B6-8K3E9RYW-6MF40N9Q
-> { status: 'refunded' }
```
`get-sales` afterwards: `sale_status refunded`, `sale_price 10000`. Without the env vars the script exits with the "PAYME_ENV must be sandbox" error, as designed. Refund callback replay (`notify_type=refund`) -> 200, log:
```
{"event":"refunded","notifyType":"refund","paymeSaleId":"SALE1797-883940B6-8K3E9RYW-6MF40N9Q"}
```

## Screenshots (Brave captures, outside the repo)

- Hosted page, 21017 decline: /var/folders/_c/t0h5scn95kz0cvqq9lk14rcr0000gn/T/claude-chrome-screenshots-NFA85r/screenshot-1797883915041-10.jpg
- 3DS challenge: .../screenshot-1797883956290-12.jpg
- Return page after payment (404 on production): .../screenshot-1797883966097-13.jpg
- 20004 decline: .../screenshot-1797884023347-17.jpg

## Not checked

Callback signature (needs a partner key). A real PayMe-originated callback (cannot reach localhost). The form fields of the hosted page were never screenshotted before filling at full width. The sandbox was a shared demo account.

# Work order: #287 part 2, PayMe checkout in sandbox mode

Purpose: the Claude course page's join button takes a buyer to PayMe's hosted Hebrew payment page (sandbox only), and the site learns about the result (paid, declined, refunded, chargeback). Alex's words, 2026-12-21: "we need to manage like rejections and refunds and different stuff ... We for sure need some test environment ... try to implement this, even if it's only on testing." Research and API facts: docs/specs/course-payments-research.md (read its PayMe section; follow the PayMe docs it links for exact field names).

Packages check: PayMe has no official JS SDK worth taking; the calls are plain fetch to a JSON API. No new dependency.

## Design (settled)
- `functions/lib/payme.ts`: a small client with `generateSale`, `getSale` (POST /get-sales by payme_sale_id), `refundSale`. Base URL from env `PAYME_ENV` ("sandbox" -> https://sandbox.payme.io/api, anything else refused at boot of the call with a clear error: this order is sandbox-only). Seller id from env `PAYME_SELLER_ID`. A deterministic fake with the same signatures that records its calls, injected in tests.
- `functions/api/checkout.ts` (POST): validates input (none needed beyond an optional installments 1..3), creates an order id, calls generateSale with price from env `COURSE_PRICE_AGOROT` (default placeholder 10000), ILS, Hebrew, callback URL `/api/payme-callback`, return URL `/claude-course/thanks`; returns `{ url }` or a 502 JSON error (never throws). If PAYME_SELLER_ID is missing, returns 503 `{ error: "payments not configured" }`.
- `functions/api/payme-callback.ts` (POST, form body): always answers 200 within the handler (log and swallow). Parses notify_type, payme_sale_id, transaction_id; re-checks the sale with getSale (status and amount) before trusting it; logs one structured line per event: sale-complete, sale-failure / decline, refund, sale-chargeback. shortcut: no storage of orders or access yet (log only), upgrade when course delivery is built (D1).
- `src/pages/claude-course/thanks.astro`: noindex placeholder "thank you / payment received or failed" page reusing claude-course's existing classes; add it to the sitemap filter. Moving claude-course.astro into a folder is allowed if needed.
- On src/pages/claude-course.astro: the elements carrying data-payment-hook="course-checkout" call POST /api/checkout and redirect to the returned url; on error show the existing placeholder text "payments not open yet". Tiny inline script, no new CSS.
- Env documented in README (PAYME_ENV, PAYME_SELLER_ID, COURSE_PRICE_AGOROT) and `.dev.vars.example`. No secret committed.
- Refund: no admin UI in this order. `refundSale` exists and is tested; a one-off script `scripts/payme-refund.mjs <payme_sale_id> [amount]` calls it against sandbox.

## File map (max 8)
functions/lib/payme.ts, functions/api/checkout.ts, functions/api/payme-callback.ts, functions/lib/payme.test.ts (covers checkout + callback handlers with the fake), src/pages/claude-course.astro (or claude-course/index.astro), src/pages/claude-course/thanks.astro, astro.config.mjs, README.md + .dev.vars.example (docs; count as one).

## Acceptance
1. `npm run build` exits 0.
2. `node --experimental-strip-types --test functions/lib/payme.test.ts` passes, with tests for: checkout returns url from fake; checkout 503 without seller id; callback answers 200 on garbage body; callback for sale-complete calls getSale and logs paid; callback for refund and chargeback logs them; non-sandbox PAYME_ENV refused. Show the red run first (tdd).
3. `git diff --stat origin/main -- '*.css' | wc -l` prints 0.

Live sandbox run is NOT part of this order (no seller id yet). Mixed-version: the page and functions deploy together on Cloudflare; an old page has no hook script, so nothing calls the new API. Live data: none, sandbox only.

Work on branch feat/issue-287-claude-course-page in the existing worktree .claude/worktrees/w287. Stop at 150 turns. Report under 1,500 tokens with SKIPPED and RISK.

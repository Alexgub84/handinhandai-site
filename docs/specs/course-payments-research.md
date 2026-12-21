# Course payments research (issue #287)

Date: 2026-12-21. Purpose: pick ONE payment provider for selling an online Claude course from Israel. Site: Astro static, Cloudflare Pages Functions. Buyers mostly Israeli, some international.

Alex's criteria (2026-12-21): "much easier to integrate and bulletproof, like because we need to manage like rejections and refunds and different stuff. Which one is easier to work with?" and "We for sure need some test environment".

## Recommendation

1. Recommended: PayMe (sold directly under the brand Paid, paid.co.il). Only provider found where the sandbox is self-serve and free, no contract, no human. Hosted page, Hebrew, installments, Apple Pay, Google Pay and Bit on the page, refund API with callback, tax documents via an iCount app, public docs with copy-paste quickstart.
2. Runner-up: PayPlus. Best-reviewed by Israeli developers, documented Staging environment, hosted page link API, IPN, signed callbacks, invoice flag. Sandbox needs a signup and a contact from PayPlus (human).
3. Not recommended: Grow (Meshulam). Cheapest published price, but two community posts of people leaving it angrily, Bit/Apple Pay/Google Pay have no sandbox, API credentials come from support, API reportedly costs extra, max 2 refunds through API.
4. Not an option: Stripe (Israel not supported; Stripe is recruiting an Israel manager, Globes 2026-10-20, not launched). Lemon Squeezy (closed to new sellers 2026-11-16, ends 2027-03-31). Paddle (works with software, not courses or coaching per one source; MoR means no Israeli tax invoice per sale).

Facts that would change the choice: see end.

## Comparison (shortlist)

| | PayMe/Paid | PayPlus | Cardcom | Tranzila | Grow | Hyp |
|---|---|---|---|---|---|---|
| Public sandbox, no human | Yes, self-serve test account in dashboard | No, staging account after contact | No (terminal 1000 public, API user needs support; published test user was locked, HTTP code 605) | No, request via WhatsApp | Partly, credentials from support | Test terminal prefix 00100, needs KEY/PassP from Hyp |
| Hosted page + redirect | Yes `generate-sale` | Yes `generateLink` | Yes `LowProfile/Create` | Iframe / payment request | Yes `createPaymentProcess` | Yes `APISign` |
| Hebrew page | Yes (default he) | Yes | Yes | Yes | Yes | Yes |
| Bit / Apple / Google Pay | Yes in prod; Apple and Google work in sandbox | Yes | Yes | Yes | Yes, but NO sandbox for them | Yes |
| Installments | 1-12 fixed or buyer chooses up to N | Yes (acquirer config) | Up to 36 | Yes | Up to 12 | Yes |
| Tax invoice on payment | iCount app (extra fee, not testable in sandbox) | Invoice+ module (extra fee), `initial_invoice` flag | Built in, `Document` object in same call | Invoices API | Built in, invoice webhook | Built in |
| Refund API | `refund-sale`, partial and full, `refund` callback, credit document | Yes (charge_method 4, dashboard) | `RefundByTransactionId`, `CancelDoc` | Yes, needs credit password | `refundTransaction`, max 2 via API, no invoice for refund | `zikoyapi` |
| Decline handling | Test cards force each error code | Test card rejected | Over 5000 NIS simulates decline | Ask support | Test card list | CCode in redirect |
| Webhook | Form POST, 5 s, 3 attempts, signature is partner-only, so verify via `get-sales` | `refURL_callback`, hash validation, `send_failure_callback` | Unsigned JSON, retried 7 times, verify with `GetLpResult` | notify_url_address | Server callback then must call `approveTransaction` | Redirect signature check |
| Fees | Paid: 1.2% + 1 NIS per sale, no monthly, 99 NIS setup; or 69 NIS monthly + 1.2% | Not published | About 1.2%, not published | Quote | 0.75% + 59/mo (Light 1% + 29/mo); API extra reported | Quote, from 79/mo |
| Own acquirer (single contract) | Yes (aggregator) | No, gateway only, needs acquirer | Yes | Yes | Yes | Yes (via Max) |

## Sources and key findings per provider

### PayMe / Paid
- Docs: https://docs.payme.io/payments/getting-started/quickstart , /authentication , /test-cards-and-payment-methods , /callbacks , /payments/post-sale-actions/post-refund-sale
- Product page with prices: https://paid.co.il/payment-api
- Sandbox: "if you already have a PayMe account, open the test account from the dashboard: Switch to test account, Create test account. A developer with no account registers at paid.co.il." Sandbox is free and asks for no signatures. The Try-it button is a shared demo without own keys. Not verified by us: whether registration needs identity checks before the dashboard opens.
- Base URLs: sandbox `https://sandbox.payme.io/api/`, production `https://live.payme.io/api/`.
- Auth: one secret `seller_payme_id` (MPL) in body, server-side only.
- Test cards: local Israeli card 5326105300985846 12/30 CVV 658 ID 008336174 (installments, ILS). Decline 4000000000000002 (20004). Other decline codes per card. 3DS cards, Apple Pay test cards, direct debit test accounts documented.
- Limits found: callback signature formula needs partner key, so a plain merchant must verify via `POST /get-sales`; documented as the safe practice. Callback must answer within 5 seconds, 3 attempts then dropped, so a periodic reconciliation is needed. No self-service key rotation. Invoices (iCount) do not work in the sandbox. Minimum sale 5 NIS by default, partial refund min 5 NIS. 3DS for foreign cards, 500 NIS and up, 3 or more installments.
- Chargeback callbacks exist (`sale-chargeback`).
- Fees from the Paid page: 1 NIS + 1.2% per transaction, setup 99 NIS, payout on the 6th of next month; second plan 69 NIS monthly + 1.2%. Prices from 2024 page, re-verify.

### PayPlus
- Docs: https://docs.payplus.co.il/en/payplus/latest (Hebrew and English, interactive explorer, 240 guides, 142 API pages), generateLink https://docs.payplus.co.il/en/payplus/latest/post-paymentpages-generatelink
- Staging `https://restapidev.payplus.co.il/api/v1.0/`, prod `https://restapi.payplus.co.il/api/v1.0/`. Staging dashboard myaccountdev.payplus.co.il.
- Sandbox access: docs say contact them to open a test account and receive API key, secret key, payment page UID. Human step, no contract mentioned.
- Sandbox cards: success 5326-1402-8077-9844 05/30 CVV 000; rejected 5326-1402-0001-0120.
- Flow: server `POST PaymentPages/generateLink`, redirect to `payment_page_link`, `refURL_callback` webhook, `send_failure_callback`, `POST PaymentPages/ipn` to re-read a transaction, `Invoice/GetDocuments`, validation of `hash` and `user-agent` headers with secret key. Calls must be server-side.
- Invoice: `initial_invoice: true`, requires Invoice+ service (extra cost, from about 19 NIS/month per one comparison site), 49-day trial reported.
- Prices not published. Gateway only: needs its own acquirer agreement per one source (Grow and PayPlus described as "all-in" by another source; conflicting, ask).
- Community: recommended by one commenter in the Vibe Coding group; developer-experience blog (orvirt.com, 2026-02) ranks it first for Next.js developers.

### Cardcom
- Docs: https://secure.cardcom.solutions/api/v11/docs (OpenAPI), https://kb.cardcom.solutions/apijosn/en/articles/503 , refund https://kb.cardcom.solutions/apijosn/en/articles/506 , Cardcom OpenFields repo docs on GitHub (webhook, void, documents).
- Test: terminal 1000, Israeli test card 4580280000000008 (installments), tourist card 4580000000000000, over 5000 NIS simulates failure. API user: one support page publishes `cardtest26` with a password; another page (2026-08-27) says ask support. We called `LowProfile/Create` with terminal 1000 and that public user (no password sent): response 605 "user blocked, reset password". So the public test user is unusable; a support contact (03-9436100, support@secure.cardcom.co.il) creates a test company. Human step.
- Strong points: tax document created in the same page call (`Document`), `CancelDoc` for refund plus credit document, `ExternalUniqTranId`, retries 7 times, `GetLpResult` verification, up to 36 installments, own acquirer license. Webhook unsigned. Docs aimed at C# and PHP, no official JS SDK (blog complaint).
- Community: recommended with good support; one user reported a rare problem solved quickly.
- Fees not published, about 1.2% per blog.

### Tranzila
- Docs: https://docs.tranzila.com (English, task guides, quickstart, Invoices API, Bit API with refund).
- Test terminal: "Request access" button opens a WhatsApp chat (human). Test and production are separate terminals. Void may not work on test accounts (open source plugin note). Stripe test cards do not work.
- API V2 uses HMAC signed headers (app key, nonce, timestamp). Handshake amount-lock needs Token Module purchase (a commercial item). Refund legacy needs CreditPass.
- Fees by quote; "from 29 NIS a month" is for mobile clearing.

### Grow (Meshulam)
- Docs: https://developers.grow.business (Light API, multipart form, server-side only). Sandbox `https://sandbox.meshulam.co.il/api/light/server/1.0/`. Test cards 4580458045804580, 4580000000000000, 4580111111111121. Bit, Google Pay, Apple Pay have no test environment (processed live and charged). Production only after Grow approves your testing.
- Credentials userId and pageCode issued by support. Webhooks must be enabled by support.
- Refund max 2 via API, none for same-day partial (cancel only), no invoice for refund.
- Flow requires `approveTransaction` after the server callback.
- Fees published: 0.75% + 59 NIS/month annual (Light 1% + 29/month), no setup, includes 100 documents. Payout available from the 1st of the next month. Chargeback fee 55 NIS, refund fee 6.9 NIS.
- Community: three posts found where people want to leave Grow ("not Grow", "leaving in anger"); one commenter said Grow API access is a separate roughly 300 NIS per month, not worth it for a small business (single unverified claim; check).

### Others
- Sumit (https://app.sumit.co.il/help/developers/swagger): Swagger with `billing/payments/beginredirect` (payment plus document, IPNURL) and `creditguy/gateway/beginredirect`; connects to Upay for clearing. Recommended in the Facebook thread for combined invoices plus clearing. Sandbox not verified.
- Morning (Green Invoice): API https://developers.morning.co/api, sandbox sandbox.greeninvoice.co.il self-registration, `payment/received` webhook; it resells Grow clearing (0.95 to 1.6% + 1.2 NIS per one source). Strong if Alex already keeps books in Morning; not verified as payment gateway quality.
- Hyp (YaadPay): https://developers.hyp.co.il/pay , test terminals start 00100, test card 5253360311315452 12/29 CVV 493 ID 890108558, failure card 4580458045804580, refund `action=zikoyapi`. Credentials still from Hyp.
- iCount: paypage API (`paypage/generate_sale`), invoices built in; sandbox not verified.
- Pelecard: two public SANDBOX gateways per a 2026-09 comparison; not examined further.

### International
- Stripe: not available to Israeli businesses (stripe.com/global, founderpayouts.com checked 2026-10-30; Globes 2026-10-20). Workaround is a US entity; not worth it.
- Lemon Squeezy: closed to new sellers 2026-11-16, stops 2027-03-31 (replaced by Stripe Managed Payments which is not available for Israeli business locations as far as the sources show).
- Paddle: Israel not on unsupported list, but software only per MakerMargin (2026-10-23); MoR (about 5% + 0.50 USD). Israeli tax effect: one reconciliation invoice monthly (adircpa.com).
- Other MoR that list Israel: Polar, Dodo Payments, Creem, Gumroad, AgentaOS. Not examined for course suitability.
- PayPal: available in Israel; 3.4% + 1.2 NIS domestic; no installments; weak for tax invoices.
- International buyers can pay by foreign card on the Israeli gateways (PayMe flags `buyer_card_is_foreign`; Cardcom "tourist card" 3.5% at Grow). USD/EUR accepted on PayMe and Cardcom. VAT on exported digital courses to foreign consumers is not handled by any Israeli gateway (we are the seller); confirm with the accountant.

### Course platforms
- Thinkific, Teachable, Kajabi: built on Stripe or PayPal, no Israeli invoicing. CourseStack docs themselves say to use an external provider only if Stripe is unsupported, and to call their Enrollments API after a webhook. Not a fit for Hebrew site with Israeli tax invoice.
- Studix (Israeli course platform) connects Cardcom, Grow, Tranzila, PayPlus, Morning, Sumit, Invoice4U through a webhook. Not pursued: Alex builds on his own Astro site.
- Cardcom page for digital courses describes the same flow: payment page, webhook opens course access, automatic invoice.

## Community signal (Facebook, read-only, Alex's Brave)
Extension was attached. Searched "סליקה לקורס דיגיטלי". Posts read (all paraphrased, no names):
- Vibe Coding Israel, 2026-11-22: a builder asked for an Israeli provider with API, installments, few fixed fees. Answers: Grow with green invoice exists but API access reportedly costs about 300 NIS monthly; one advised deciding first whether you need card storage and recurring versus one payment, and checking the provider has a webhook so access updates on payment; asker needs installments with immediate full credit to the business. A third answered PayPlus.
- "I am Shulman" group, 2025-09-16, 44 comments: asker explicitly wants to leave Grow. Replies named Cardcom (excellent support), someone said Grow is suffering at the moment, Sumit (sells invoices plus clearing, connects to Upay, no extra fee), Upay, and a consultant summary: clearing companies are Isracard, Max, Cal; gateway software has many vendors; clearing fee about 0.6 to 0.85% depending on volume and risk; gateway page 60 to 150 NIS monthly depending on transactions, with invoices; vendors Pelecard, PayPlus and others.
- Another group post: someone leaving Meshulam angrily asked for alternatives.
- Reading limited to visible comments of two threads; thousands of other posts not read.

## What Alex has to do (test environment)
PayMe: open https://paid.co.il , press register (הרשמה), then in the dashboard click your name, Switch to test account, Create test account. Then Admin, API & Integration shows the sandbox seller_payme_id. The signup form itself was not tried; if it demands identity documents before the dashboard opens, fall back to PayPlus (contact for staging) or Cardcom (support phone).

## Integration shape (PayMe)
1. Browser POSTs to a Cloudflare Pages Function `/api/checkout` (our own) with product id.
2. Function calls `POST https://sandbox.payme.io/api/generate-sale` with `seller_payme_id`, `sale_price` in agorot, `currency ILS`, `product_name`, `transaction_id` (our order id), `installments` (e.g. 106), `sale_callback_url`, `sale_return_url`, language he. Returns `sale_url`. Function returns it; browser redirects.
3. Buyer pays on the hosted page (cards, Bit, Apple Pay, Google Pay, 3DS).
4. PayMe POSTs form data to `/api/payme-callback` (`notify_type` sale-complete, sale-failure, refund, sale-chargeback). Function answers 200 inside 5 seconds, dedupes on notify_type + payme_sale_id + payme_transaction_id, then calls `POST /get-sales` to confirm `sale_status` and `sale_price` before granting access. Periodic reconciliation with `get-sales`.
5. Refund: `POST /refund-sale` with `payme_sale_id` and optional `sale_refund_amount`; callback `refund`, credit document if invoicing is active.
6. Return page is signed by `payme_signature` but not trusted alone.
Storage of orders and course access needs a store (Cloudflare D1 or KV); not decided here.

## Facts that would change the choice
- PayMe registration needing a signed contract or ID checks before sandbox: then PayPlus.
- PayMe/iCount invoicing price or inability to issue the tax document per sale: then Cardcom (invoice in the same call) becomes the pick, at the cost of a phone call for the test user.
- Aggregator onboarding or reserve conditions for digital products (refund-heavy). Ask PayMe about the seven-day or longer cancellation right and chargeback fee.
- Fee at live volumes: PayPlus and Cardcom prices are quotes and may be lower than PayMe's 1.2% + 1 NIS.
- If Alex already keeps books in Morning or Sumit, their built-in payment plus document flow may beat a gateway plus separate invoice service.
- International buyers matter more than expected: a MoR (Polar, Dodo, Paddle if it accepts courses) removes VAT abroad, at about 5% plus fee, but gives no Israeli tax invoice per sale.

## Second pass, 21 Dec: Facebook groups

Method: Alex's Brave, own tab, read-only (group search, open post, read comments; nothing posted, reacted or joined). 16 groups he is a member of were searched; about 70 threads opened with their comments. Queries used: סליקה, חברת סליקה, סליקה לקורס, דף תשלום, משולם, Grow, PayPlus / פיי פלוס, קארדקום, PayMe, פיימי / פיי מי, סאמיט, טרנזילה, Upay, החזר כספי, API סליקה, paid.co.il, הקפאת חשבון סליקה. Names are paraphrased, no people. Counts are statements (comments), not threads; bare list mentions ("try X") count as weak positives. Only 2025-2026 counted unless marked old. Facebook search shows only a few threads per query, so these are lower bounds, not a census.

### Groups covered and yield
- Developers: Vibe Coding - Israel (the rich one, about 35 threads), מפתחי WEB ישראל (2 old threads, 2019-2020, nothing usable), Claude Code IL (1 thread), קודרס קלאן / Claude Code (no payment threads), קלוד קוד הרשמית (none), Claude Anthropic AI (none), סביבת פיתוח (old, 2021-2022).
- Small business / e-commerce: וורדפרס Woocommerce ווקומרס (about 20 threads, many 2025), עצמאים בישראל (nothing), הבית לעסקים קטנים (nothing), מורנינג של עצמאות (2 threads, 2020 and 2022 only), יזמים מתפרנסים ומספרים (nothing relevant), קהילת העצמאים (nothing), עשה זאת בעצמך בדיגיטלי (nothing).
- Course creators / coaches: מאמנים אישיים, יועצים, מנחי סדנאות (4 threads, no provider named), AI Creators Israel (nothing on clearing). The first pass's "I am Shulman" group was not found by name in his group list, so it was not repeated.
- Honest limit: there is no group in his list dedicated to course creators that discusses clearing. Course-specific evidence is thin: one Dec 2022 Morning-group thread (a first-time course seller; the best-supported answer was Meshulam/Grow, "least bad", old) and the Nov 2026 Vibe Coding thread already in the first pass.

### Mentions per provider (2025-2026)
| Provider | Positive | Negative | Main reasons |
|---|---|---|---|
| PayPlus | about 12 | 1 | Positive: works well for subscriptions and standing orders, invoices and API in one, help during integration, docs readable by Claude Code, "worth the monthly retainer", about 0.6% with the right acquirer, Isracard plus PayPlus judged best for e-commerce. Negative (Oct 2025): slow to answer. Retainer exists. |
| Grow / Meshulam | about 7 (mostly WooCommerce owners) | about 8 (mostly developers) | Positive: no monthly fee ("no clearing, no payment"), service until 22:00, all-in-one. Negative: the API costs about 500 NIS plus VAT a month (said five separate times, Mar and Jun 2026; one person got it cut to about 100), called "the worst" and "very bad" (May 2026), checkout hanging, Bit conversion not tracked, plugin conflicts. |
| Tranzila | 5 | 3 | Positive: easy to wire to Claude Code, good support, free API and test terminal (Jun 2026). Negative: asker explicitly excludes it, callback fields missing and orders stuck at "pending" (Jan 2025, two people), seen as older, weaker for international. |
| Sumit (with Upay) | 5 | 3 | Positive: cheapest (about 1.1%), direct WooCommerce plugin, Upay clearing. Negative: more expensive long term, fee per sub-merchant, one ironic "few enjoy Sumit". |
| Cardcom | 2 | 0 | Positive: best prices found, full API with iframe, phone support that answers, "easy" (Mar and May 2026). Old UI. Cannot do sub-merchants. |
| Hyp (YaadPay) | 0 | 1 | "Really bad" (Oct 2026). |
| PayMe / Paid | 1 (bare name in a list, Jun 2026) | 1 | Negative (May 2026, from a user of several years): "the least convenient and least accessible, especially for AI tools". No freeze, KYC, support-quality, payout or refund report in any group, in either direction. Older: a 2020 reply and a 2022 user note that Isracard-branded terminals are in fact run by PayMe, with no CVV exemption. |
| iCount | 1 | 0 | 45-day free trial for development; two vendor posts ignored. |
| Stripe / Lemon Squeezy | n/a | n/a | Stripe unavailable to an Israeli business (Atlas LLC workaround). One builder was approved on Lemon Squeezy in Mar 2026 (before the closure noted in the first pass). |

Vendor staff posting in threads (Tranzila, PayPlus, Cardcom, iCount, Freemius, Lynxbe) were not counted.

### What changes versus the first pass
- The first pass called PayMe the best. The groups do not support that. PayMe is almost never named (2 mentions in two years across 16 groups), and the one real review is negative on ease of use. Absence is not evidence of a problem: no freeze or KYC horror story exists, but also no praise of its refunds or declines.
- PayPlus is the clear community favourite among builders (about 12 to 1), with the specific reason that matches Alex's criterion: documentation an AI coding agent can read, plus integration help. Its one negative is response time.
- Grow splits by audience: fine for shop owners, avoided by developers because of the API fee. Matches the first pass.
- Tranzila: mixed; one source says a free test terminal exists, still needs checking (below).
- Net: the recommendation does not stand as "PayMe is the best". Revised: PayPlus is the better-supported production choice; PayMe is the choice only if "can start building today with no human" outweighs the thin track record. The deciding fact is Alex's willingness to make one request to PayPlus for a staging account.

### Task B: test environment without Alex (checked 21 Dec, no account created, no personal data entered)
- PayMe: the public docs quickstart carries a demo seller key. `POST https://sandbox.payme.io/api/generate-sale` with that demo key returned HTTP 200 and a real sandbox `sale_url` and `payme_sale_id` today. So a developer can build against the sandbox right now with no signup (shared demo account, other people's sales may be visible, not for any real work). Own sandbox keys: docs say register at paid.co.il, then "Switch to test account" in the dashboard; registration step 1 asks only email, phone, country, business type, field and a supplier number, with terms. Whether later KYC steps (ID, business documents) come before the dashboard could not be seen without entering data. Docs also say a test account cannot be converted to live.
- PayPlus: staging API host answers (`restapidev.payplus.co.il`, HTTP 422 "MISSING API_KEY" without keys). No public credentials; keys need a contact with PayPlus.
- Cardcom: public terminal 1000 and API user `cardtest26` rejected again, HTTP 401, code 605 "user blocked". Needs support.
- Tranzila: no public test credentials found in docs.tranzila.com; test terminal by request (WhatsApp). One Jun 2026 community comment says it gives an API and a test terminal free; not verified.
- Sumit: Swagger published (HTTP 200); an API call without credentials answers "missing CompanyID/APIKey". Credentials need an account; none public.
- Grow: sandbox host answers (HTTP 200 with error 701 "userId invalid"). userId and pageCode come from support.
- Upay: no developer docs or test credentials found publicly; used through Sumit.

# Record workshop sign-ups and create test-mode PayMe sales (issue #304, order A of 2)

Order B (private list, refund script, docs) is `docs/work-orders/304-b-workshop-signups-list-docs.md`, stacked on this branch.

## Intent
New server endpoints accept a workshop sign-up, hold a seat, create a PayMe sandbox sale at the price in the workshop settings, and record the payment result once. No page calls them: no visitor sees a difference after merge. Instruction: Alex, 23 Dec 2026, "Do what you can now" (`~/.claude/decisions/hand-in-hand.md`, block "2026-12-23 (night)").

## Rulings (manager, settled)
1. Server side only. No change to any page, component, CSS or Hebrew copy.
2. New D1 database `hih-registrations`, binding `REGISTRATIONS_DB`, production and preview. Never the analytics database.
3. `POST /api/workshops/checkout`, `POST /api/payme-callback`, `GET /api/workshops/seats` as below.
4. Production PayMe stays refused in code.

## Design

### Reading the workshop settings from a function
One way: a relative import with the extension, `import { workshop } from '../../../src/data/workshops.ts'`. Precedent: `functions/wa/[slug].ts` imports `../../src/data/site-contact`. No `@/` alias. The `.ts` extension is required so `node --test` can load the same file. `workshops.ts` has no imports of its own. Do NOT import `src/lib/workshops-view.ts`: it imports extensionless (node cannot load it) and its `localIsoDate` gives the server's UTC day. Settings are baked into the function bundle, so a change needs a redeploy, same as the page.

### Schema (`db/registrations-schema.sql`, re-runnable with IF NOT EXISTS)
`registrations`: `id TEXT PRIMARY KEY` (uuid, also PayMe `transaction_id`), `created_at INTEGER`, `updated_at INTEGER` (epoch ms), `date_id TEXT`, `name TEXT`, `phone TEXT` (E.164), `email TEXT`, `consent_whatsapp INTEGER NOT NULL CHECK (consent_whatsapp = 1)`, `price_agorot INTEGER`, `status TEXT CHECK (status IN ('pending','paid','declined','refunded','chargeback'))`, `payme_sale_id TEXT`, `payme_transaction_id TEXT`, `env TEXT CHECK (env IN ('live','preview'))`, `payme_env TEXT CHECK (payme_env IN ('sandbox','production'))`. All NOT NULL except the two PayMe ids. Unique index on `payme_sale_id`; index on `(date_id, env)`.

### Checkout, in this order
1. `PAYME_ENV` / `PAYME_SELLER_ID` unset, or `createPaymeClient` throws (non-sandbox): 503 `{error:"payment not open yet"}`, no row.
2. Validate (table below). Body over 4 KB or not a JSON object: 400. Failure: 400 `{error:"<readable>", field:"<name|phone|email|dateId|consent|body>"}`.
3. Open date = in `workshop.evenings`, `date >= today in Asia/Jerusalem`, not `soldOut`. `priceIls === null`: 409. Price = `priceIls * 100`; any price in the body is ignored.
4. Insert `pending` with ONE statement, `INSERT ... SELECT ... WHERE (SELECT COUNT(*) ... ) < ?cap`, so two requests cannot both take the last seat. Zero changes: 409 `{error:"this date is full"}`. Counted: same date, same env, `status='paid'` or (`status='pending'` and `created_at > now - 20 min`). `cap = workshop.seats ?? DEFAULT_SEAT_CAP` (`= 10`, issue #295, one named constant); hold is a second named constant.
5. `generateSale` (orderId = row id, `installments: 1`, callback `<origin>/api/payme-callback`, return `<origin>/workshops/?signup=return`, productName `Claude Code workshop <dateId>`). Store `payme_sale_id`. Return 200 `{url}`.
6. `generateSale` fails: set the row `declined` (frees the seat), 502 `{error:"payment provider error"}`.
Never throws. A missing binding or a D1 error answers 503 and logs; logs never contain name, phone or email.

### Callback
Always 200. Find the row by `payme_sale_id` only (the unique index); if `transaction_id` is present and differs from the row id, log and change nothing. No row: log `unknown-order`. Every notify type is re-checked with `getSale` before writing:

| notify_type | getSale status required | from | to |
|---|---|---|---|
| sale-complete (price must equal the row's `price_agorot`, not today's setting) | completed | pending, declined | paid |
| sale-failure | failed | pending | declined |
| refund | refunded | paid, pending | refunded |
| sale-chargeback | chargeback | paid | chargeback |

The update is `UPDATE ... WHERE id=? AND status IN (from)`; zero changes on a repeat is success and leaves `updated_at` alone. Store `payme_transaction_id` when present. `completed`, `failed`, `refunded` were seen on the sandbox (287 run doc); the `chargeback` string was not: check PayMe's docs and report under RISK.

### Seats
`GET /api/workshops/seats` returns `{dates:[{dateId, cap, left}]}` for open dates only, `left >= 0`, same env and count rule as checkout, `Cache-Control: no-store`, no personal data.

### Accepted input
| value | accepted | refused |
|---|---|---|
| name | trimmed, spaces collapsed, 2-80 characters; letters of any script and marks, space, `'` `’` `׳` `"` `״` `-` `.`; at least 2 letters. `דנה לוי`, `ז'אן-פייר`, `אבו ח'אלד`, `Dana Levi` | digits only, `<script>`, URLs, empty |
| phone | `050-1234567`, `0501234567`, `050 123 4567`, `(050) 1234567`, `+972501234567`, `+972-50-123-4567`, `972501234567`, `00972501234567`; all stored `+972501234567` | non-Israeli, too short or long, any letters |
| email | trimmed, lowercased, max 254, one `@`, no spaces or `<>,;:"()`, domain with a dot and 2+ character ending | `a@b`, `a b@c.com`, Hebrew local part |
| dateId | exact `YYYY-MM-DD` of an open date | past, sold out, unknown |
| consent | boolean `true` | `"true"`, `1`, missing |

### Phone package
Checked npm: `libphonenumber-js` (MIT, 1.13.19, registry updated 2026-12-17, no runtime dependencies expected; confirm on install). Taken, pinned exactly `"libphonenumber-js": "1.13.19"`. Reason: the accepted forms above and length/prefix validity are the hard part. Use `parsePhoneNumberFromString(input, { defaultCountry: 'IL', extract: false })` and require `country === 'IL' && isValid()`. Tried in a scratch install: every accepted form above normalises correctly; `050123456`, `050-1234567 abc` are refused; `+14155552671` returns country US (so the country check is needed); landline `03-1234567` passes.

### PayMe code
Bring from `origin/feat/issue-287-claude-course-page` with `git show` (use `"${B}:path"` quoting in zsh): `functions/lib/payme.ts`, `functions/api/checkout.ts` (rewritten at the new path), `functions/api/payme-callback.ts`, `functions/lib/payme.test.ts` (merged into the new test file), `.dev.vars.example`, the `.dev.vars` line of `.gitignore`. Drop `coursePriceAgorot`, `COURSE_PRICE_AGOROT`, the placeholder price, the log-only `shortcut`, and installments input. Do not bring `src/pages/claude-course*`, `astro.config.mjs`, or the branch's spec docs.

### Tests (write red first)
Today: `payme.test.ts` uses `node:test`, run by hand with `node --experimental-strip-types --test`. Main has no unit runner (only Playwright in `tests/`), and CI runs no unit tests. The runner is built into Node, so add only the script `"test:unit": "node --experimental-strip-types --test functions/lib/*.test.ts"`. Local Node is 24.21, CI is 22.

Database in unit tests: a fake D1 that is a thin adapter (`prepare().bind().run()/first()/all()`, `meta.changes`) over `node:sqlite` `DatabaseSync(':memory:')`, loading the real schema file. Real SQL and the real unique index, no dependency. It lives inside the test file. PayMe is `createFakePaymeClient`. Handlers take `now` and the workshop settings as injectable arguments.

Red cases:
- validation: each row of the table, the failing `field` named
- price comes from settings (body `price: 1` ignored); `priceIls: null` refused; past and sold-out dates refused
- cap: 10th accepted, 11th 409; `seats: null` gives 10; pending at 19 min holds, at 21 min does not; paid always holds; other env does not count
- env unset: 503 and zero rows; `PAYME_ENV=production` refused; generateSale failure frees the seat
- callback: paid once; repeat changes nothing; unconfirmed getSale stays pending; wrong price stays pending; unknown sale id 200; mismatched transaction_id ignored; refund frees the seat; forged refund (getSale says completed) ignored
- env tagging: host `handinhandai.com` gives `live`, `localhost:8788` gives `preview`
- seats response has no personal fields

## File map
12 files plus the lockfile. Over 8 even after the prescribed split.
- `db/registrations-schema.sql` - NEW
- `wrangler.toml` - `[[d1_databases]]` and `[[env.preview.d1_databases]]` for `REGISTRATIONS_DB`, keeping both `ANALYTICS_DB` blocks; `database_id` from step 0
- `functions/lib/payme.ts` - NEW (from 287, price helper removed)
- `functions/lib/registrations.ts` - NEW: validation, constants, Israel date, seat SQL, status transitions
- `functions/lib/registrations.test.ts` - NEW: fake D1 and all red cases
- `functions/api/workshops/checkout.ts` - NEW
- `functions/api/workshops/seats.ts` - NEW
- `functions/api/payme-callback.ts` - NEW
- `scripts/check-workshop-signup.mjs` - NEW: the end-to-end check
- `package.json`, `package-lock.json` - `libphonenumber-js`, `test:unit`
- `.dev.vars.example`, `.gitignore` - `PAYME_ENV=sandbox`, `PAYME_SELLER_ID=`; ignore `.dev.vars`

Environment variables are read from `context.env`, as `functions/api/e.ts` does. No secret in the repo.

## Step 0 and rollout (manager, not the builder)
This Mac is logged in to Cloudflare (`wrangler whoami`: alexg@handinhandai.com, account `6b5b9fdfbc45ff1bfb80b724ea0623e9`, `d1 (write)`). `d1 list` shows only `hih-analytics`; `hih-registrations` does not exist yet. Nothing was created while drafting.

The database and schema must exist BEFORE the binding deploys, and pushing the branch already builds a Pages preview.
1. Before the builder starts: `npx wrangler@4.176.2 d1 create hih-registrations`, give the builder the `database_id`.
2. After the builder, before the first push, from the worktree:
   `npx wrangler@4.176.2 d1 execute hih-registrations --remote --file db/registrations-schema.sql`
3. Check: `npx wrangler@4.176.2 d1 execute hih-registrations --remote --command "SELECT name FROM sqlite_master"`
4. Set no `PAYME_*` variable on Cloudflare as part of this order. Production then answers "payment not open yet".

Mixed versions: new functions with the current page is the only state there is, and the current page never calls them. Live data: new empty database; `hih-analytics` untouched; no migration.

## Acceptance criteria
Run from `.claude/worktrees/w304` after `npm ci`.
1. `npm run test:unit` - exits 0, all red cases above pass. Fails on any validation, cap, price, idempotency, unknown-order or env-tag regression.
2. `npm run build` - exits 0. Fails on a type error in `functions/` (tsconfig includes it) or a broken settings import.
3. `npm run build && PAYME_SELLER_ID=MPLDEMO-MPLDEMO-MPLDEMO-1234567 node scripts/check-workshop-signup.mjs --pay` - exits 0. The id is PayMe's public demo seller (`docs/specs/payme-sandbox-run.md` on the 287 branch).
   The script: makes a temp persist dir; applies the schema with `wrangler d1 execute hih-registrations --local --persist-to <dir>`; starts `npx --yes wrangler@4.176.2 pages dev dist --port <free> --persist-to <dir> --binding PAYME_ENV=sandbox PAYME_SELLER_ID=...`; sends requests with `node:http` and `Host: handinhandai.com` (sandbox refuses localhost return URLs; `fetch` cannot override Host); takes the first open date from the seats endpoint; POSTs checkout; reads the row with `d1 execute --local --json` and sees `pending`, `env=live`, `price_agorot=89000`; sees `left` down by one; sends a callback for the unpaid sale and sees it stay `pending`; with `--pay`, prints the sale url and polls `get-sales` (10 min) until someone pays with test card 4918914107195005, 07/28, CVV 123, code 555 in Alex's Brave; replays `sale-complete` twice and sees `paid` with `updated_at` unchanged by the second; signs up until 10 seats are taken and sees the 11th get 409; stops the server.
   Fails on: PayMe rejecting the sale, a row not written, a callback trusted without payment, a non-idempotent repeat, a wrong count, an 11th accepted. Without a payment it times out and fails. Stops working after 13 Jan 2027 unless new dates are set.

## Out of scope
The form on the page and the after-payment screen. `src/**` (read only). A real PayMe account, production payment, tax invoices, cancellation terms, privacy text. Sasha and WhatsApp sending. PayMe vs PayPlus. `functions/api/e.ts`, `functions/stats.ts`, `functions/_middleware.ts`, the analytics database. PR 289 and its branch. Rate limiting and de-duplication.

## Open questions
- A buyer who pays after the 20-minute hold, when the date has filled, is recorded `paid` over the cap. Accept in test mode; decide before real money.
- A `getSale` failure in the callback answers 200 (ruled), so PayMe does not retry and the row stays `pending`.
- Anyone can fill a date with unpaid holds for 20 minutes at a time (no rate limit). Decide before the form ships.
- The database counts only its own rows: places sold by hand (27 Dec sold out, 30 Dec "last places") are not in it, so seats reports 10 for 30 Dec.

## Proposed (not applied; manager decides)
- "Open date" here also excludes `soldOut`, which the ruling ("not past") did not say. This one IS written into the design.
- Count seats by `payme_env` as well as `env`, or sandbox paid rows in `live` will occupy real seats once production payment starts.
- Accept mobile numbers only (`libphonenumber-js/mobile`): the number is for WhatsApp.
- Add `npm run test:unit` to `.github/workflows/test.yml`; CI runs none of this today.
- The ruled e2e ("replayed callback makes it paid") cannot run unattended: it needs a real test-card payment. Written as `--pay` above.

## Builder rules
- Work in a worktree `.claude/worktrees/w304` on branch feat/issue-304-workshop-signup-server off main.
- Never open the PR. Do not push either (a push deploys a preview; step 2 comes first). Do not create anything on Cloudflare.
- Stop at 150 turns, commit what is done and return what remains.
- Commit messages: `feat: ... (#304)`; the PR body (written by the manager) says `Part of #304`.
- The report carries SKIPPED, RISK and a "Not done" line.
- Last instruction: look for other places with the same fault or pattern, list each as fixed or left with the reason.

## Manager rulings on the Proposed section (23 Dec 2026, final; these override anything above that disagrees)
- Step 0 is done: `hih-registrations` exists, `database_id = "226eb7fc-67de-4035-ab9d-0def1ba4f20b"`, binding name `REGISTRATIONS_DB`, used for production and preview.
- The builder applies the schema to the remote database (step 2 and 3 of the rollout) before the first push. The database is new and empty. The builder touches no other remote resource and sets no variable on Cloudflare.
- Seats count rows of the same `env` AND the same `payme_env`. Accepted.
- Mobile numbers only (Israeli mobile, normalised to E.164); a landline is a readable 400. Accepted.
- `npm run test:unit` is added to the CI workflow (`.github/workflows/test.yml` joins the file map). Accepted.
- 12 files plus the lockfile and the workflow are accepted for this order; no further split.
- Acceptance 3 runs WITHOUT `--pay`: `npm run build && PAYME_SELLER_ID=MPLDEMO-MPLDEMO-MPLDEMO-1234567 node scripts/check-workshop-signup.mjs`. Without a payment it must assert: the sale is created and the row is pending; a replayed sale-complete callback for the unpaid sale leaves the row pending (PayMe's own answer is trusted, not the callback); the held seat lowers the seats answer by one; a sign-up past the cap is refused with 409; an invalid phone, a past date and a missing consent are 400. It must exit 0 with no browser and no person. `--pay` stays as an optional mode that waits for a test-card payment made by hand; the paid transition is covered by the unit tests with the fake PayMe, and the real test-card run is listed under "Not done".
- The private list (order B) accepts `STATS_TOKEN` only.

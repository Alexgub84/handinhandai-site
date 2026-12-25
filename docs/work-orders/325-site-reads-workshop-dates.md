# Build the workshop page from Sasha's date details

## Intent
A date, hour, price, seat count, place, cancellation term or online evening changed in Sasha appears on /workshops, in the sign-up form and in /api/workshops/facts after a rebuild, with no code change. If Railway does not answer, the live page stays as it is.

Repo: /Users/alexguberman/Projects/handinhandai-site (issue #325), own worktree, branch feat/issue-325-dates-from-sasha. Read CLAUDE.md "Workshops page" and "Workshop sign-ups and payment". Instruction: Alex, 25 Dec 2026, "Build"; add it to docs/decisions/DECISIONS.md. Needs 392-1 live in production.

## Design (DRAFT - manager decides)
`scripts/fetch-workshop-dates.mjs`, first step of `npm run build`.
- Acts only when `CF_PAGES_BRANCH === 'main'` (same test as src/lib/build-env.ts). Otherwise (local, CI, tests, preview) exits 0 without network; the committed snapshot is used.
- Reads env `WORKSHOP_DATES_URL` (https; `GET <A>/api/public/workshop-dates`), 3 attempts, 10 s each. Missing variable, non-200, bad JSON or invalid content: print which, exit 1, write nothing. The build fails and Cloudflare keeps the live deploy.
- Writes `src/data/workshop-dates.generated.ts` (data only, via JSON.stringify) exporting `evenings`, `seats`, `priceIls`, `priceIncludesVat`, `venue`, `cancellation`. Pages compiles `functions/` after the build command from the same checkout, so page, functions and facts all get it.
- The committed copy of that file is the snapshot: today's seed values. It is frozen test data; nothing refreshes it outside a production build.
- `workshops.ts` takes these values from it (`workshop.evenings|seats|priceIls|venue|cancellation`, `priceIncludesVat`); the `Workshop` and `Evening` shapes do not change, so checkout.ts, seats.ts, facts.ts, registrations.ts and workshops-signups.ts stay as they are. null heldByHand, seats, price stay as today's placeholders/defaults. videos, paymentUrl and all sales text stay hand-written.
- Contract (392-1): `{version:1, workshops:[{date,startTime,endTime,label:"evening"|"morning"|null,note,soldOut,heldByHand,seats,priceIls,priceIncludesVat,venue,cancellation,prep:{date,startTime}|null}]}`. Validate every field (type, ISO date, HH:MM, unique dates, non-negative integers) by hand; unknown keys ignored; no new dependency. An empty list is valid.
- One value per page: the page, the seat cap and the price charged are single values (workshops.astro:74-76, checkout.ts `workshop.priceIls`, registrations.ts `seatCap`), while Sasha stores them per date. Take them from the upcoming published dates (Israel day; if none, the latest past one; if the list is empty, null). If upcoming dates disagree in price, VAT, venue, cancellation or seats, fail the production build naming the field: showing one of them would be wrong, and per-date display is a visual change that needs Claude Design.
- workshops.astro:30: the description says "עד 10 בקבוצה" by hand; take the number from `workshop.seats` and drop that phrase when null. No new Hebrew. `priceIncludesVat` false or null must not print "כולל מע״מ" (workshops-view.ts, the `price` line): since no unapproved Hebrew may be added, make the validator require `true` whenever a price is set.

## File map
- scripts/fetch-workshop-dates.mjs - NEW: gate, fetch, validate, write (export the pure parts for tests)
- src/data/workshop-dates.generated.ts - NEW: snapshot
- src/data/workshops.ts - `workshop` and `priceIncludesVat` read the snapshot; update the header comment; import with the `.ts` extension (node tests strip types)
- package.json - `build` runs the script first
- src/pages/workshops.astro:30 - description from seats
- Tests: functions/lib/workshop-dates.test.ts (NEW; `test:unit` picks it up); tests/signup-flow.e2e.spec.ts:33-42 (`buildFixtureSite` rewrites `evenings` in workshops.ts by regex: point it at the generated file); tests/workshops.spec.ts:6-25 (compare against fixtures, not the snapshot)
- Docs: CLAUDE.md "Workshops page" and "Workshop sign-ups and payment"; README.md (Page structure and the /api/workshops/facts row, line 91); docs/analytics/site-changes.md dated entry

## Red tests
Invalid cases (each exit 1, file untouched): 503, HTML body, version 2, bad date, duplicate date, differing upcoming prices, price with VAT not true, missing variable on main. Non-main: no fetch call. Past date with a different price does not fail. Snapshot checks use fixed clocks or own fixtures: run the unit tests with the clock after 2027-02-01 and nothing may break.

## Acceptance criteria
- `npm run test:unit` - green. Fails if a bad answer writes the file or passes.
- `npm run build && npm run test && npx playwright test -c playwright.signup.config.ts && git diff --exit-code src/data/workshop-dates.generated.ts` - exits 0. Fails if the page differs from today's, a test needs the network, or a local build rewrote the snapshot.
- `CF_PAGES_BRANCH=main WORKSHOP_DATES_URL=https://127.0.0.1:1 npm run build` - exits non-zero naming the fetch failure. Fails if a production build falls back to the snapshot.

Ruling (manager, 25 Dec 2026): the design above is approved as written. `heldByHand` stays in the public shape.

## Release
- Order: A (392-1, then 2, 3) with the seed; then this; then the hook (392-4).
- Old A + new site: the production build gets 404 and fails; the live page stays; no site change of any kind can deploy until A is up. The new site's facts keep the v1 shape, so old A still reads them.
- New A + old site: Sasha answers from her table and ignores the site's date file, so editing workshops.ts no longer reaches her, and her edits do not reach the page or the form until this ships (and, before 392-4, until a manual redeploy).
- Before merge the manager sets `WORKSHOP_DATES_URL` in Cloudflare Pages, Production only, and confirms the Pages build command is `npm run build`. After deploy: compare /api/workshops/facts and /workshops with the values before.
- Live data: none touched here (no D1 change). A's migration adds one table and 4 rows in production Postgres.
- A Railway outage blocks every site deploy, not only workshop ones.

## Out of scope
Any layout, style or copy change; facts contract shape; D1 schema; sign-ups going straight to Railway; payment; moving sales text.

Stop at 120 turns: commit what is green, say what is left.
Closing instruction: search for other places holding a date, hour, price, seat count, place or term by hand (public/og/workshops/og.jpg, the privacy page, tests, functions, scripts/check-workshop-signup.mjs) and list each as fixed or left, with file:line.

## Open questions
- `heldByHand` (places sold by hand) becomes readable on a public address. Ruling 3 includes it; today facts.ts deliberately leaves it out.
- With one value per page, a date with its own price or place blocks the site update until the page is redesigned.

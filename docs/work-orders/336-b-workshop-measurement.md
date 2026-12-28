# Show on /stats where /workshops visitors stop and what they press

Issue #336, order B. Base: `origin/main` after order A merges (both add to CLAUDE.md and
site-changes.md). Own worktree. PR body says "Part of #336" (PROPOSED).

Cite: `docs/decisions/DECISIONS.md`, "2026-12-28 (fourth)", ruling (2): "The workshop page
reports, per section, how far people scroll and which buttons they press or do not press, so he
can see where they stop." (Uncommitted in the main checkout on the day this was written.)

## Intent
Alex opens `/stats` and sees a /workshops card: how many arrived and from where, how many reached
each section in page order, how far they scrolled, how often each button was pressed (zero
included), and how many opened the sign-up, pressed send and got through. A visitor sees no
change, and nothing new is collected.

## What the page sends today (read from origin/main)
- Sections, all with `data-track-section`: `workshop-hero`, `-who`, `-teacher`, `-take`,
  `-evening`, `-seat`, `-faq`, `-closing`; also `workshop-signup-success` and
  `workshop-signup-error-{dateId,full,name,phone,email,consent,failed}`. Reach and dwell are sent.
- Every link, button, input, summary and video has `data-track` (test "every pressable control
  carries its label"). The phone bar is `workshop-bar-to-dates`.
- Scroll depth per visit (`depth`), and `view` with source and utm.

`/stats` today: site-wide tables only, mixed across pages and cut at 20 rows (sections, clicks),
one site-wide depth table, no /workshops card. Gaps: no per-page reach in order; unpressed buttons
are invisible; purchase and submit labels split by date; no depth or sources for this page; no
started-versus-sent.

So the gap is entirely in `/stats`. PROPOSED: `src/pages/workshops.astro` is not touched.

## Design (DRAFT - manager decides)
Follow the per-guide and per-part pattern in `functions/stats.ts`. New
`functions/lib/workshop-funnel.ts` holds the hand-kept lists (sections in DOM order, button labels
without dates, as `GUIDES` is hand-kept) and renders the card.

- Arrived, sources, per-section reach and median dwell: add `'/workshops'` to the path list of the
  existing `guideArrived`, `guideSources` and `guidePartsStats` queries. No per-section query and
  never a UNION branch per section (D1 refuses a compound SELECT past 5 terms, CLAUDE.md).
- One new grouped query for presses on `path = '/workshops'`: label with its date suffix removed
  in SQL (`substr(label, -10) GLOB '20??-??-??'`, and `-none`), then `COUNT(*)` and
  `COUNT(DISTINCT session)` by the stripped label. Stripping before counting keeps a session that
  pressed on two dates counted once. D1 limits LIKE/GLOB patterns to 50 bytes.
- One new query for depth: `MAX(value)` per session on the path, bucketed like the site table.
- Sign-up row, distinct sessions: started = `workshop-buy-card` or `-closing`; pressed send =
  `workshop-signup-submit` or `-retry`; sent = section `workshop-signup-success`. Started and
  pressed send come from the query above grouped as two extra CASE columns or a second grouped
  query, builder's choice, no UNION. Error sections are listed under it.
- Each section: count and percent of arrived. Each known button: count, sessions, percent of
  arrived, shown at 0. A label on the path that is not in the list is shown below as "other",
  never dropped.
- Card notes, one line: the page was rebuilt on 27-28 Dec, so older section names are not counted;
  on a wide screen the sign-up card sits beside the text, so its reach is not a scroll step;
  a visitor who came through another page of the site reads as "direct".
- Every query keeps `ENV_CLAUSE` and the day window.

PROPOSED: no reach per step inside "how it works" (nesting a section would change which section
a click is filed under) and no per-source sign-up split.

Packages: none taken. This is queries and a table over the existing first-party collector; a
third-party analytics tool is against the site's no-third-party rule.

## File map
- functions/lib/workshop-funnel.ts - NEW, lists and card rendering
- functions/stats.ts - `/workshops` added to three queries, two or three new queries, card mounted
- functions/lib/workshop-funnel.test.ts - NEW, runs `/stats` over SQLite
- functions/lib/fake-d1.ts - `fakeDb` takes an optional schema file (default unchanged)
- CLAUDE.md - "Visitor analytics": the /workshops card; a new section or button goes in the list
- docs/analytics/site-changes.md - dated line: /stats gained the card, collection unchanged

## Tests first
Load `tdd-workflow`. Seed `db/analytics-schema.sql` rows, call `onRequestGet` with `STATS_TOKEN`,
stub `fetch` for the GitHub releases call. Show failing before the code:
- "the workshop card reports arrived, reach in page order, depth and presses": fails because
  there is no card. Seed: two sessions, one stops at `workshop-teacher`, one presses buy on two
  dates, submits and reaches success.
- Wrong-way cases: a button nobody pressed shows 0; preview rows are hidden; no rows renders the
  card with zeros and no error; an unknown label appears under "other"; guide cards are unchanged.
- "the lists match the page": every `data-track-section` and every button `data-track` in
  `src/pages/workshops.astro` is in the lists. Fails when the page gains one the card lacks.
If `node:sqlite` will not bind the `?1` parameters as D1 does, fix the adapter, not the SQL.

## Acceptance criteria
- `npm run test:unit` - all pass. Fails on a wrong count, a missing zero row, list drift from the
  page, or a change to what guide cards or the private list show.
- `npm run build` - exits 0. Fails on a type error in the functions checked by the build.
- `npm run build && npx wrangler pages dev --binding STATS_TOKEN=x --port <free port>` then
  `curl -s "http://localhost:<port>/stats?k=x&preview=1" | grep -c "Workshops funnel"` - prints 1
  after applying `db/analytics-schema.sql` with `wrangler d1 execute hih-analytics --local`.
  Fails (500 page or 0) if real D1 rejects a query that SQLite accepted. Stop the server by its
  recorded process id.
Before the PR, walk the local page once in a headed browser and confirm the card's numbers move
(headless visits are dropped by design).

## Mixed versions and live data
The page and collector do not change. An old open tab posting to new functions, or old rows in the
window: unknown section names are not counted, unknown labels show under "other". New page with
old functions cannot happen from this order. Production D1 works as it is: only existing columns
(`path`, `type`, `section`, `label`, `value`, `session`, `env`); no migration.

Privacy page: no change. Nothing new is collected, and section 13 of
`src/pages/privacy-sasha.astro` already states sections seen, buttons clicked and scroll depth.

## Out of scope
- Storing the source on the sign-up row: needs a new column in `hih-registrations` by migration
  applied before deploy, the form sending utm with the sign-up, and a privacy section 15 line.
- The registrations database, `functions/api/e.ts`, `Analytics.astro`, any visible page change.
- Sasha's intake body, `scripts/usage/*.sql`, the site-wide tables, a redesign of `/stats`.
- The dwell measure's existing limit (largest single stretch per visit, not the total).

## Open questions
None beyond the PROPOSED items.

## Builder rules
Builder stops at 150 turns, commits what is done and returns what remains.

Last instruction, the same-fault question: what other pages have this fault (no per-page view of
reach and presses)? Report each as fixed or left, fixing nothing outside the file map:
- Guides: have per-part reach, but no unpressed buttons, depth or full source list. Left.
- `/plumbing`, `/about`, `/install-skill`, `/app-publishing`, `/articles/`: no card. Left: no
  report was asked for them.
- Homepage: site-wide contact funnel only. Left.
- Site-wide Clicks table: date-suffixed workshop labels stay split there. Left: the card answers it.

## Rulings (manager, 28 Dec 2026) - these replace every PROPOSED mark above
- `src/pages/workshops.astro` is not touched. All work is in `/stats`.
- docs/analytics/site-changes.md is REMOVED from this order's file map (order 336-a owns that file today and the two run side by side; a stats card changes nothing a visitor sees).
- In CLAUDE.md edit only the "Visitor analytics" section.
- The card also shows, from the existing click labels, how many opened the sign-up form and how many sent it, so the ones who opened and left can be read as the difference.
- No reach per step inside "how it works", no split per source, no change to the registrations database. Accepted.
- The PR body says "Part of #336". The builder does not open the PR.

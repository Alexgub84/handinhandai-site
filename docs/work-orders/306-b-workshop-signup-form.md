# Sign a person up for a workshop date with no payment, and hand them to Sasha (issue #306)

Stacks on `feat/issue-304-workshop-signup-server` (PR 305, not merged). Part A (server) is dispatchable now. Part B (page) waits for the Claude Design drawing and the Hebrew.

Instruction, Alex, 23 Dec 2026 22:48: "the sign up payment button will do everything except of the whole connection. So it's like I press the button and it's like I paid, and then my name is added to some database, and then I'll get a message from Sasha, and we need to submit template about signing up to the course and this, and later we add the payment." Recorded in `~/.claude/decisions/hand-in-hand.md`, block "2026-12-23 22:48".

## Intent
On /workshops the purchase button opens a short sign-up. Submitting saves the person as registered for the picked date, with no payment, and hands them to Sasha, who sends a WhatsApp welcome. If the hand-off fails or is not set up, the sign-up still succeeds and the private list shows who Alex must write to by hand.

## Design (DRAFT - manager decides)

### Rulings already made (settled)
- The PayMe step stays in the code behind a switch that is off.
- A submitted sign-up is saved as registered for the picked date with no payment.
- After saving, the site calls Sasha with authentication. A failed call never fails the sign-up and is recorded.
- Secret not set: the hand-off is skipped silently and recorded.

### Proposed
**Switch.** Env var `WORKSHOP_PAYMENT`. Exactly `payme` runs today's path (hold, PayMe sale, `{url}`). Unset or anything else runs the new path, which needs no `PAYME_*` variable. `payme.ts` and `payme-callback.ts` are not edited.

**New path, in order** (`POST /api/workshops/checkout`; URL and body unchanged):
1. Read and validate as today (same 400 `{error, field}`), price null still 409.
2. A `registered` row with the same date, phone and `env` exists: answer 200 `{registered:true}`, insert nothing, hand off nothing. Same answer as a new sign-up, so it reveals nothing about who is registered.
3. One `INSERT ... SELECT ... WHERE count < cap` with status `registered`. Zero changes: 409 as today. A unique-index collision (two simultaneous presses) answers as step 2.
4. Answer 200 `{registered:true}`. The hand-off runs after the answer (`context.waitUntil`, injected into the handler for tests).

**Schema** (edit `db/registrations-schema.sql` in place; #304 is unmerged and the table is empty):
- `status` also allows `registered`; `payme_env` also allows `none` (written by the new path).
- New `handoff TEXT NOT NULL DEFAULT 'none' CHECK (handoff IN ('none','sent','failed','skipped'))`. Anything other than `sent` means "write by hand".
- `CREATE UNIQUE INDEX IF NOT EXISTS registrations_one_per_date ON registrations (date_id, phone, env) WHERE status = 'registered'`.
- `price_agorot` stores today's setting: what the person was quoted.

**Seat rule.** `env = ? AND (status = 'registered' OR (payme_env = ? AND (paid OR fresh pending)))`. A `registered` row counts whatever the payment setting is, so switching payment on later does not free these people's seats. Checkout and seats keep sharing this one rule.

**Contract with Sasha** (her endpoint does not exist; this is what the site sends):
- `POST <SASHA_INTAKE_URL>`, headers `Content-Type: application/json`, `x-intake-secret: <SASHA_INTAKE_SECRET>`.
- Body: `{"signupId":"<uuid>","name":"<string>","phone":"+9725XXXXXXXX","email":"<string>","workshopDate":"YYYY-MM-DD"}`. These six values (five fields plus the header) and nothing else.
- Any 2xx: `sent`. Anything else, a network error, a redirect (`redirect: 'manual'`) or no answer in 5 s: `failed`. No retry.
- Either variable unset, or the URL is not https (http allowed for `127.0.0.1` / `localhost` only): `skipped`, no call.
- Sasha must treat a repeated `signupId` as already done.
- Logs carry the sign-up id and HTTP status only, never name, phone, email or secret.
- Code: a small `SashaClient` with a real and a fake (records calls), in `registrations.ts`.

**Private list.** Show the `registered` status and a `handoff` column.

**Packages.** Nothing new: `fetch` does the call, `libphonenumber-js` is already in.

**Accepted input** (server, from #304; the form in B accepts exactly this and shows the server's refusal per field):
| field | accepted | refused |
|---|---|---|
| name | trimmed, spaces collapsed, 2-80 characters; letters and marks of any script, space, `'` `’` `׳` `"` `״` `-` `.`; at least 2 letters | digits, emoji, `<`, URLs, bare domains, empty |
| phone | Israeli mobile only: digits, space, `( ) -`, leading `+`; e.g. `050-1234567`, `0501234567`, `(050) 1234567`, `+972-50-123-4567`, `972501234567`, `00972501234567`; stored `+972501234567` | landline, foreign, letters, dots, wrong length |
| email | trimmed, lowercased, max 254, one `@`, ASCII local part, no spaces or `<>,;:"()`, domain with a dot and 2+ character ending | `a@b`, `a b@c.com`, Hebrew local part |
| dateId | a date that is not past (Israel day) and not sold out | anything else |
| consent | boolean `true` | anything else |

New in A: invisible direction marks (U+200E, U+200F, U+202A-U+202E, U+2066-U+2069) are removed from name, phone and email before validating. A number pasted from contacts on a phone can carry them, and today it is refused.

### Mixed versions
- Old page, new server: the live page calls no endpoint. No visible change.
- New page, old server (rollback, or a preview without A): the answer is not `{registered:true}` (503 "payment not open yet", 404 or 405). The page must treat anything but 200 with `registered:true` or `url` as failure: keep what was typed, show the error and the WhatsApp link. Never show success by default.
- New page with the switch later on: the answer is `{url}`; the page follows it.
- A tab opened before B deploys keeps the old thank-you, which records nothing.
- Old server, new schema: the old insert still works (`handoff` has a default).
- New server, old table: every sign-up fails 503. So the table is recreated before the first push.

### Live data
`hih-registrations` has 0 rows. Manager step, not the builder, after A is built and before any push (a push builds a preview):
1. `npx wrangler@4.176.2 d1 execute hih-registrations --remote --command "SELECT COUNT(*) FROM registrations"` must say 0. Otherwise stop.
2. Same command with `"DROP TABLE registrations"`.
3. From the A worktree, `... --remote --file db/registrations-schema.sql`.

`CREATE TABLE IF NOT EXISTS` alone would silently keep the old constraints.
Seats sold by hand are NOT in the database and this order does not add them: 30 Dec would report 10 free while the page says last places. Open question 1.
Set `SASHA_INTAKE_URL` / `SASHA_INTAKE_SECRET` on Production only, when her endpoint exists, so a preview sign-up can never message anyone. Set no `WORKSHOP_PAYMENT`.

## File map

### Part A (8 files)
- `db/registrations-schema.sql` - new status, `payme_env` value, `handoff` column, unique index
- `functions/lib/registrations.ts` - `registered` status, seat rule, existing-sign-up lookup, registered insert, hand-off client and fake, set `handoff`, strip direction marks
- `functions/api/workshops/checkout.ts` - switch, new path, `waitUntil`, new env vars
- `functions/workshops-signups.ts` - `handoff` column
- `functions/lib/registrations.test.ts` - existing PayMe cases set `WORKSHOP_PAYMENT: 'payme'`; new red cases below
- `scripts/check-workshop-signup.mjs` - default run is the no-payment path; the old run moves behind `--payme` (implied by `--pay`)
- `.dev.vars.example` - the three new variables, with no values
- `CLAUDE.md` - the "Workshop sign-ups and payment" section: switch, contract, `handoff`, seat rule

`functions/api/workshops/seats.ts` needs no edit. `functions/lib/signups-page.test.ts` should pass unchanged; if it does not, stop and report.

Red cases (written first): switch off saves `registered` / `none` with no PayMe call and no `PAYME_*` set; switch `payme` behaves as before; a repeat adds no row and calls Sasha once; 11th refused with 409; `registered` seats still count with `payme_env` sandbox; past and sold-out dates refused; exact body and header sent; 500, redirect, timeout and thrown fetch each give 200 to the person and `failed`; unset secret or URL gives `skipped` with no call; non-https URL skipped; phone with a U+200F accepted; list shows `handoff`; no personal value in logs.

### Part B (8 files, waits)
Waits for: (1) the form, the sending state, the field errors, the date-full state and the after-sign-up screen drawn in `local/design/workshop-page-v2` through Claude Design and approved; (2) all Hebrew in Alex's voice (`alex-voice`), including the consent line and the privacy section. Font size at least 16px on every field, `touch-action: manipulation`.
- `src/pages/workshops.astro` - both purchase buttons open the form; submit, success only on `registered:true`, `url` followed, errors; `data-track` labels for open, submit, success and failure; the thank-you that says nothing was saved goes away
- `src/styles/home/workshops.css` - ported from the drawing
- `src/pages/privacy-sasha.astro` - what is collected, why, where it is stored, that it goes to Sasha, retention; sections 3 and 4 of both languages checked against this
- `tests/workshops.spec.ts` - the new flow with the API mocked
- `CLAUDE.md` - workshops page section (the button no longer "shows a thank-you")
- `README.md` - route line for checkout, Page structure
- `docs/decisions/DECISIONS.md` - the 22:48 block copied verbatim (repo is public: check for other people's details). Also the README line, deferred from A for the 8-file limit.
- `docs/analytics/site-changes.md` - dated line

## Acceptance criteria

### Part A (from the builder's worktree, after `npm ci`)
1. `npm run test:unit` - exits 0. Fails if a PayMe call happens with the switch off, a hand-off failure changes the person's answer, a repeat adds a row or a second call, an 11th seat is taken, or a `registered` seat stops counting.
2. `npm run build` - exits 0. Fails on a type error in `functions/`.
3. `npm run build && node scripts/check-workshop-signup.mjs` - exits 0 with no person, browser or PayMe. Runs the built site under `wrangler pages dev` with a throwaway D1 and a local stub as Sasha; asserts the row is `registered`, the stub got the exact body and header once, `handoff` becomes `sent`, a repeat changes nothing, a stub answering 500 still gives 200 and records `failed`, seats left drops, and the sign-up past the cap is 409. A second server start without the Sasha variables records `skipped`. Fails on any of these.

### Part B
1. `npm run build` - exits 0. Fails on a type or RTL error.
2. `npx playwright test tests/workshops.spec.ts` - exits 0. Fails if success shows on a 503/404/409, a field is under 16px, or a double press sends twice.
Plus, by the manager: before and after screenshots at phone and desktop width. A passing suite is not proof of the look.

## Out of scope
The Sasha repo (`hand-in-hand-ai-agent`), its endpoint, template and prompt. Submitting anything to Meta. Real payment, choice of payment company, `payme.ts`, `payme-callback.ts`, the refund script. `src/**` in part A. Analytics database, `stats.ts`, `_middleware.ts`. Editing, cancelling or deleting sign-ups from the list. Retrying failed hand-offs. CAPTCHA and rate limiting (question 2). `local/design` (part A). PR 289. Any remote Cloudflare resource (builder).

## Open questions
1. **Hand-sold seats** (30 Dec shows 10 free; 27 Dec is covered by `soldOut`). (a) a per-date `heldByHand` number in `src/data/workshops.ts`, subtracted from the cap; (b) insert rows by hand; (c) leave it: the page shows no live count today, so the only effect is that the server can accept more than the room holds. Lean (a), before B goes live.
2. **Abuse, before B goes live.** With no payment, anyone can fill a date for good, and once Sasha is connected can make her send a template to any Israeli mobile, on Alex's Meta number. Options: a server-side cap on hand-offs per hour (no look change; real people over it show as `skipped`), or Cloudflare Turnstile (stronger; needs a key and a drawn widget). Lean: both eventually, the cap first. Neither is in this order.
3. Repeat sign-up answered as success with no second message (designed in). Accept?
4. Switch name `WORKSHOP_PAYMENT`, header `x-intake-secret`, 5 s timeout, no retry. Accept?
5. Stripping direction marks (designed in). Accept?
6. Sasha side, to carry to her session: privacy section 3 says her line tells people the site no longer links to it. A welcome from that line contradicts this unless her greeting and the privacy text change. Which number sends the welcome was not checked. Her repo also needs its own issue and order.
7. Before the template and endpoint exist, every sign-up is `skipped` and Alex writes by hand. Is B allowed live in that state? The after-sign-up words must then not promise an automatic message.

## Builder rules (part A)
- Worktree `.claude/worktrees/w306`, branch `feat/issue-306-signup-server` off `feat/issue-304-workshop-signup-server`. Verify `pwd`. Commits `feat: ... (#306)`.
- Do not push, do not open a PR, do not touch anything on Cloudflare. The manager writes the PR (base: the 304 branch, `Part of #306`).
- Stop at 150 turns, commit what is done and return what remains.
- The report carries SKIPPED, RISK and a "Not done" line. Known for that line: remote table recreate, Sasha endpoint and template, part B, hand-sold seats, abuse protection.
- Last instruction: look for other places with the same fault or pattern, list each as fixed or left with the reason.

## Rulings (manager, 23 Dec 2026). These override anything above that disagrees. Alternatives are closed.

Source: Alex, 23 Dec 2026, in ~/.claude/decisions/hand-in-hand.md, block "workshop sign-up now with no payment, Sasha's message, payment research later".

1. Switch: `WORKSHOP_PAYMENT=payme` runs the PayMe path; unset means a sign-up is saved as `registered`. Accepted.
2. Contract to Sasha: header `x-intake-secret`, body `{signupId, name, phone, email, workshopDate}`, phone in E.164, 5 s timeout, no retry, secrets on Production only. When the URL or the secret is not set the hand-off is recorded `skipped` and the sign-up succeeds. Accepted.
3. Repeat sign-up (same date, same phone): same success answer, no new row, no second hand-off. Accepted.
4. Pasted numbers: strip invisible direction marks before validating. Accepted.
5. Seats while payment is off: a `registered` row does NOT reduce the public seat count and never closes a date. The public count comes from a per-date `heldByHand` number in the workshop settings (0 where not given; do not invent values). The private list shows every registered row. When `WORKSHOP_PAYMENT=payme` is on, paid rows and heldByHand both count. Reason: with no payment anyone could fill a date for good.
6. Hand-off cap: at most 20 hand-offs to Sasha per rolling hour across the site; past it the hand-off is recorded `skipped` with the reason and the sign-up still succeeds. Reason: a form must not be able to make her message arbitrary numbers without limit.
7. Schema change: goes in its own file under `db/migrations/` following the repo's migration rule; the builder does NOT touch the remote database. The manager applies it to the remote after checking the table holds 0 rows.
8. Part B is not dispatched by this order. Build part A only.

Builder: stop at 150 turns, commit what is done and return what remains. Last instruction: look for other places with the same fault (a path that still assumes payment, or a seat count that still reads rows) and list each as fixed or left with the reason. Report ends with SKIPPED, RISK and a "Not done" line.

## Rulings for PART B (manager, 24 Dec 2026). They override the part B text above. Alternatives are closed.

Source: Alex, 24 Dec 2026, from his phone: "For now build basic design". Earlier the same day: "this page is not published yet, so we can deploy to see it." (~/.claude/decisions/hand-in-hand.md)

B1. Part B is dispatched now WITHOUT a Claude Design drawing, on his word. "Basic" means: the form, its states and the after-sign-up state are built only from classes, tokens, spacing, type sizes and button styles that the workshops page already uses. No new colour, no new typeface, no new illustration, no new layout idea. New CSS is allowed only to lay out the form fields (stack, gap, field border, error text) and must use the page's existing custom properties. It goes where the workshops page keeps its own styles; never into `src/styles/home/app.css` or `src/styles/home/tailwind.css`.
B2. Behaviour: the purchase buttons that today show a thank-you now open the form, in the page (no navigation, no new route), carrying the date that was picked. Fields: full name, mobile phone, email, the date (shown, changeable among open dates), a required consent tick for WhatsApp messages about the workshop. Submit posts to the existing checkout endpoint exactly as the code on main expects. States: sending (button disabled, no double submit), field errors next to the field using the field name the server returns, date-full, network failure with a retry, and success. The phone bar button keeps scrolling to the date list (`workshop-bar-to-dates`), unchanged. With no open date there is still no purchase button.
B3. Success state says only what is true today: the sign-up was received for that date, and Alex will write on WhatsApp with what comes next. It must NOT say paid, reserved, guaranteed, or that a message was already sent. Reuse `WhoAnswersNote.astro` where a WhatsApp note is needed; never retype its text.
B4. Hebrew: short interface text only (labels, errors, button, the success lines). Load the `hebrew-voice` skill for mechanics. Plain, second person as the rest of the page, no sentence about bots or reply times. Put every new string in the workshop data or view file the page already reads its text from, not inline in markup, so the drawing can replace it later. List every new Hebrew string in your report file (see Return), not in your final message.
B5. Touch: every input is at least 16px at phone width, inputs carry the right `type`, `inputmode`, `autocomplete` (name, tel, email) and `dir` (phone and email fields are `dir="ltr"` inside the RTL form), interactive elements carry `touch-action: manipulation`. Never `user-scalable=no` or `maximum-scale`.
B6. Analytics: `data-track` labels for form open, submit, success and each error kind, named like the existing workshop labels. Update `docs/analytics/site-changes.md` with a dated line and the privacy page if a new thing is collected.
B7. Privacy page (`src/pages/privacy-sasha.astro`, both languages): a section saying what the sign-up collects (name, phone, email, date, consent), why, that it is kept in the site's own database, and that the person is written to on WhatsApp about the workshop. Factual, same register as the sections around it.
B8. Tests: extend `tests/workshops.spec.ts` (form opens with the picked date; required fields; a mocked 400 shows the field error; a mocked 200 shows the success state; no double submit). Update README page structure and CLAUDE.md's workshops section in the same change, and record the ruling in `docs/decisions/DECISIONS.md` with his words above.
B9. Server change in the same branch, tests first: the hand-off body to Sasha adds `consent: true` (her route answers 400 without it); nothing else in `functions/` changes.
B10. Not in this order: a request limit on the sign-up address, the Sasha URL variable, payment, the Claude Design drawing.

Builder: stop at 150 turns, commit what is done, return what remains. Last instruction: look for other places with the same fault (a button or link on the site that still promises a purchase or shows the old thank-you) and list each as fixed or left with the reason. Report ends with SKIPPED, RISK and a "Not done" line.

## B11 and B12 (manager, 24 Dec 2026, after the screenshots). They override B2 where they disagree.

B11. On phone width the fixed bottom bar covers the consent tick and the submit button and says "to payment" while the form is open. While the form or the success state is open, the bottom bar is hidden (it returns if the form is closed); nothing else about the bar changes.

B12. No date select in the form. The date is the one picked in the radio list directly above the form; changing the radio changes the date the form submits, and the form shows the picked date as one plain line of text above the name field (same style as the page's existing secondary text). If no date is picked the submit shows the existing required-date message next to that line.

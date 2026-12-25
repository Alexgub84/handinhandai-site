# Publish the workshop facts and let Sasha collect the sign-ups that did not reach her

Issue #319 (part of #313). Alex, 25 Dec 2026: "how can we connect the site to Sasha correctly?" and "Yes, build, of course." Contract: `local/sasha/contract-2026-12-25.md`, sections A and B (settled).
Base: origin/main (935e5f5). Own worktree `.claude/worktrees/w319`, branch `feat/issue-319-sasha-facts`. PR body says `Closes #319`.

**Stop at 150 turns. Report at most 1,500 tokens. In the report, list other places with the same fault** (a workshop fact or wording typed by hand in a second place instead of read from `src/data/workshops.ts`). Known: the page `description` types "עד 10 בקבוצה" beside `seats: 10`. List them, do not fix them.

## Intent
`GET /api/workshops/facts` gives the workshop's facts and process text from the same data file the page reads. Sasha can pull sign-ups whose hand-off did not arrive and acknowledge them. Visitors see no change.

## Design (settled 25 Dec 2026)

### Data moves (words byte for byte)
From `workshops.astro` to `src/data/workshops.ts`:

| Page array | Becomes |
|---|---|
| `included` | `included` |
| `agenda[0..1]` (`{title,text}`) | `before` |
| `agenda[2..6]` | `during` |
| `agenda[7]` | `after` |
| `bring` (with its "read on claude.com" comment) | `bring` |
| `faqs` except `cancel` (`{slug,q,a}`) | `faqs` |
| footer string "סדנת קלוד קוד לבעלי עסקים" | `workshopName` (JSON `name`) |

The page rebuilds `agenda` from the three arrays, adding `tag` ("לפני הסדנה" / "בסדנה" / "אחרי הסדנה" on the first of each group) and `out: true` for before and after. It appends the `cancel` FAQ itself, as today. `takes`, `help`, `fits`, `notFor`, `nav`, `fields`, `facts`, `videos`, `description` and headings stay in the page.

`Evening` gains `prep?: { date: string; startTime: string } | null`. No date gets a value. Optional, so existing test fixtures still compile. The data file keeps zero imports (wrangler and `node --experimental-strip-types` load it directly).

### `functions/api/workshops/facts.ts`
Same shape as `seats.ts`: `import { workshop as settings, included, ... } from '../../../src/data/workshops.ts'`, `handleFacts(deps: { workshop?: Workshop } = {})`, `onRequestGet`, answers through `json()` (no-store). No DB, no env.
- `version: 1`, `name: workshopName`, `pageUrl: 'https://handinhandai.com/workshops/'` (constant, not the request host).
- `workshops`: every evening, past ones included, mapped field by field to `{date,startTime,endTime,soldOut,prep: e.prep ?? null}`. Never spread the object: `heldByHand`, `note`, `label`, `paymentUrl`, `seats` must not appear.
- `faqs`: `{q,a}` only (no `slug`). The cancel question is added only when `cancellation !== null`; the page's "not set yet" placeholder is not a fact.

### `functions/api/workshops/unsent.ts` (`onRequestGet`, `onRequestPost`)
- **Gate, both methods, before any DB read:** 404 (`notFound()` from `private-page.ts`) unless `SASHA_INTAKE_SECRET` is set and non-empty, the URL is https (http only on localhost / 127.0.0.1, as `sashaConfig` allows), and header `x-intake-secret` matches. `SASHA_INTAKE_URL` is not needed.
- **Compare:** SHA-256 both values with `crypto.subtle.digest` and XOR all 32 bytes, no early exit. A helper in `registrations.ts`. (`sameToken` in `private-page.ts` is not exported; exporting it would be a ninth file.) Never log the header or the secret.
- **GET:** `200 {"signups":[{signupId,name,phone,email,workshopDate,consent:true}]}`. Rows: `env = 'live' AND status = 'registered' AND handoff <> 'sent' AND created_at <= now - 2 min AND date_id >= today in Israel`, `ORDER BY created_at LIMIT 20`.
  - "Today" comes from an `israelDay(now)` helper taken out of `openDates`. Do **not** use `openDates`: it drops sold-out dates, whose sign-ups must still be pulled.
  - `// shortcut: 20 rows that always fail hold back newer ones until their date passes; add an attempt count (migration) if that happens.`
- **POST:** body `{signupIds: string[]}`, at most 4 KB, 0 to 20 non-empty strings, else 400. Sets `handoff = 'sent', handoff_reason = 'pulled'` where id is listed, `env='live'`, `status='registered'` and `handoff <> 'sent'`. Answers `200 {"marked": n}`. Unknown or repeated ids mark 0. `updated_at` is not touched. No `Origin` check (server to server).
- The hourly cap query in `handOff` gets `AND handoff_reason IS NOT 'pulled'`, so recovered rows do not use up new sign-ups' slots.
- Any DB failure: 503 and a log with no name, phone or email.

### Race with the push
A row younger than 2 minutes is never pulled, and the push times out at 5 s. If a row is still delivered twice, this is harmless: Sasha is idempotent by `signupId`. If a late push result writes `failed` over `sent`, the row is pulled and acknowledged again. No lock.

### Migration
None. `handoff_reason` is free text and already exists.

### Mixed versions
- **Site first:** old Sasha calls neither route, and the POST hand-off is unchanged.
- **Sasha first:** both routes answer 404 (the site has `404.astro`). She must treat 404, non-JSON or a missing `version: 1` as "nothing": keep today's behaviour and send Alex no alert. A wrong secret also answers 404, so it looks the same.
- Facts are baked in at deploy time. A data change reaches Sasha after the deploy plus her 10-minute cache.
- The secret is on Production only, so previews answer 404 although they share the database.

### Invariants
The built `/workshops` HTML is unchanged. Facts hold no personal data and no group link. Without the secret, `unsent` reads and writes nothing.

## File map (8)
- `src/data/workshops.ts` - `prep`, `workshopName`, `included`, `before`, `during`, `after`, `bring`, `faqs`.
- `src/pages/workshops.astro` - L72, L81-90, L104-113, L404: import the moved values and rebuild `agenda` and `faqs`. No markup or CSS change.
- `functions/api/workshops/facts.ts` - NEW.
- `functions/api/workshops/unsent.ts` - NEW.
- `functions/lib/registrations.ts` - `israelDay`, secret compare, unsent select, mark-sent, the cap clause.
- `functions/lib/sasha-pull.test.ts` - NEW; picked up by `test:unit`; uses `fakeDb()`.
- `README.md` - two rows in the routes table (about L88-90).
- `CLAUDE.md` - "Workshop sign-ups and payment": both routes, envelope, 404 rule, `pulled`, that the pull is outside the 20 per hour cap; "Workshops page": the process text, FAQs, included and bring now live in the data file.

No `db/` file, no `wrangler.toml` or `.dev.vars.example` change (the variable exists).

## Tests first
Write `sasha-pull.test.ts`, see it fail, then build.
1. Facts: exact top-level and per-workshop key sets; a past date is present; `prep`, `venue`, `cancellation` are null; `heldByHand` is absent; no cancel FAQ when null, present when set; `before/during/after` lengths 2/5/1.
2. Gate, GET and POST: no header, wrong secret, unset or empty secret, and `http://handinhandai.com` all give 404 and change no row; localhost http works.
3. GET: includes `none`, `failed`, `skipped` and a sold-out future date; excludes `sent`, preview, `pending`/`paid`, younger than 2 min, past date (today in Israel is included); 21 eligible give 20, oldest first; exact body keys.
4. POST: marks, a second call marks 0, preview row untouched, bad body 400, `updated_at` unchanged.
5. Twenty pulled rows do not make `handOff` skip the next new sign-up.

## Acceptance criteria
Run from the worktree root.

1. `npm run test:unit`
   Exits 0 with the new cases counted. Fails if the gate, a row filter, the facts shape or idempotency is wrong, or an existing sign-up test breaks.

2. `B=$(mktemp -d) && git worktree add --detach "$B/base" origin/main && (cd "$B/base" && npm ci >/dev/null && npm run build >/dev/null) && npm run build >/dev/null && cmp "$B/base/dist/workshops/index.html" dist/workshops/index.html && echo SAME; git worktree remove --force "$B/base"`
   Prints `SAME`. Fails if one byte of the built page differs (a word, order, class, whitespace) or either build or `astro check` fails. Do not bump the package version: it is outside this order.

3. `npm run build && node scripts/check-workshop-signup.mjs --list`
   Exits 0. Fails if wrangler cannot bundle the functions with the changed data file and two new routes, or the existing sign-up and hand-off path regresses. It does not call the new routes; command 1 does.

CI also runs the full Playwright suite on the PR; `tests/workshops.spec.ts` must pass unedited.

## Out of scope
- Any visible change or new Hebrew; moving `takes`, `help`, `takeHome`, `fits` or headings.
- `checkout.ts`, `seats.ts`, `payme-callback.ts`, the POST hand-off body, payment.
- Schema or migrations, `private-page.ts`, the private list page, the privacy page (section 15 already names Sasha).
- Sasha's repo, Cloudflare variables, deploy, writes to the remote database.
- Inventing a `prep`, `venue` or `cancellation` value.

## Rulings on the open points (settled)
1. `prep` stays null for every date until Alex gives a time.
2. Rows skipped by the hourly cap stay in the pull. The cap is on Sasha's side (her intake limit counts pulled rows too).
3. The manager reads the remote rows before her timer goes live.
4. `status='registered'` only, as drafted.
5. Envelopes `{signups:[...]}` and `{marked:n}` are the contract.
6. Add to the facts JSON: `groupSize: number|null` (from `seats`), `priceIncludesVat: true` (from the data, where the page already states it; move the wording's source if it is typed in the page only, otherwise export a constant), `takeHome: [{title,text}]` (existing `takeHome.items`). Leave the "last places" note out.
7. Export `sameToken` from `private-page.ts` and use it instead of writing a second comparison. The file map is 9 files with this one; `private-page.ts` changes by the export only. If it exits early on a length mismatch, hash both sides first.

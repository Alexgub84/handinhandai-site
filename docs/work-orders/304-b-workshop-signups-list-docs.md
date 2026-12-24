# Show workshop sign-ups on a private page, add the refund script and docs (issue #304, order B of 2)

Stacked on order A (`docs/work-orders/304-workshop-signup-server.md`). Start only when A's branch holds `db/registrations-schema.sql` and `functions/lib/registrations.ts`.

## Intent
Alex can open `/workshops-signups` with the same secret as `/stats` and see who signed up per date. A sandbox sale can be refunded from a script. The repo documents the sign-up and test-payment chain. No public page changes.

## Rulings (manager, settled)
1. The list is a Pages Function like `functions/stats.ts`, same auth rule (`ACCESS_AUD` or `STATS_TOKEN`; 404 with neither), `/stats` markup and styles as they are, no new look, noindex.
2. Per date: name, phone, email, status, time. Preview rows hidden unless `?preview=1`.
3. The refund script from the 287 branch comes along. A refund callback (built in A) marks the row refunded and frees the seat.
4. Docs in the same change.

## Design
- `authorised`, `sameToken`, `escape`, `notFound` and the `<style>` block are private inside `functions/stats.ts`. Move them to `functions/lib/private-page.ts` and import them in both pages. No copy. `/stats` output stays byte for byte the same.
- Page: one `<section>` per date (settings dates plus any `date_id` in the rows), a `<table>` in `.scroll`, the `preview rows` toggle preserving `k`. Every value escaped. Name cell `dir="auto"`, phone and email `dir="ltr"`. Time in Asia/Jerusalem. All statuses listed. `Cache-Control: no-store`. No `REGISTRATIONS_DB`: 503 plain text, as `/stats` does. A D1 error never throws.
- Refund script: `git show "${B}:scripts/payme-refund.mjs"` with `B=origin/feat/issue-287-claude-course-page`; unchanged (`PAYME_ENV=sandbox PAYME_SELLER_ID=... node --experimental-strip-types scripts/payme-refund.mjs <sale_id> [agorot]`). A partial refund should leave the row `paid` because A requires status `refunded`; PayMe's partial status was not observed: say so under RISK.
- Docs: CLAUDE.md gets a short "Workshop sign-ups and payment (test mode)" section (endpoints, database, env vars, the create/apply commands from order A, schema before deploy, sandbox only, seat rule, how to run the checks, refund). README `## Routes` lists `/workshops-signups` and the three API routes, and "Deployment & env vars" lists `PAYME_ENV`, `PAYME_SELLER_ID`.
- `docs/decisions/DECISIONS.md`: copy verbatim the last block of `~/.claude/decisions/hand-in-hand.md`, lines 76-80 at drafting time ("## 2026-12-23 (night) ...", holding both 23 Dec entries with their readings). The repo is public: check the copied text holds no personal detail of another person.

### Tests (write red first)
In `functions/lib/signups-page.test.ts`, same `node:sqlite` fake D1 as A (move A's adapter to a shared helper only if importing it from the test file would rerun A's tests): 404 with neither secret; 404 with a wrong token; 200 with the right one; preview rows hidden, shown with `?preview=1`; `<script>` in a name is escaped; Hebrew name appears; noindex meta present; `/stats` still 404 without a secret.

## File map
9 files, one over the limit of 8 (three are docs).
- `functions/workshops-signups.ts` - NEW
- `functions/lib/private-page.ts` - NEW: auth, escape, 404, shared CSS
- `functions/stats.ts` - imports those instead of declaring them; no other change
- `functions/lib/signups-page.test.ts` - NEW
- `scripts/payme-refund.mjs` - NEW (from 287)
- `scripts/check-workshop-signup.mjs` - add `--list` and `--refund`
- `CLAUDE.md`, `README.md`, `docs/decisions/DECISIONS.md` - as above

## Acceptance criteria
Run from `.claude/worktrees/w304b` after `npm ci`.
1. `npm run test:unit` - exits 0. Fails if auth opens without a secret, preview rows leak by default, or a value is unescaped.
2. `npm run build` - exits 0. Fails on a type error left by moving code out of `stats.ts`.
3. `npm run build && PAYME_SELLER_ID=MPLDEMO-MPLDEMO-MPLDEMO-1234567 node scripts/check-workshop-signup.mjs --pay --list --refund` - exits 0. Adds to A's run, with `STATS_TOKEN=x` bound: `/workshops-signups` is 404 without `k` and 200 with `k=x` showing the paid row; `/stats?k=x` still 200 (the analytics schema applied to the same local persist dir); runs the refund script on the paid sale, replays the `refund` callback, sees `refunded` and seats left up by one. Fails on any of those. Needs the manual test-card payment described in A.

## Rollout and mixed versions
No new binding or database. The page needs `STATS_TOKEN`, which is already set for production and preview. Current public pages never link to or call it. It reads only `hih-registrations`.

## Out of scope
Any change to how `/stats` looks or queries. Edit, delete, export or search on the list. Any public page, CSS or Hebrew copy. Sasha and WhatsApp sending. Production PayMe. Privacy text. The course pages and PR 289.

## Open questions
None beyond order A's.

## Proposed (not applied; manager decides)
- `/stats`' auth trusts the mere presence of a `cf-access-jwt-assertion` header when `ACCESS_AUD` is set. Cloudflare Access on `/stats*` would not cover `/workshops-signups`, so a forged header would expose names and phones. `ACCESS_AUD` is not among the Pages secrets today (only `STATS_TOKEN`). Proposal: the list accepts `STATS_TOKEN` only until the JWT is actually verified.

## Builder rules
- Work in a worktree `.claude/worktrees/w304b` on branch feat/issue-304-signups-list off feat/issue-304-workshop-signup-server (stacked; the PR targets that branch and says `Closes #304`).
- Never open the PR. Do not push. Do not create anything on Cloudflare.
- Stop at 150 turns, commit what is done and return what remains.
- The report carries SKIPPED, RISK and a "Not done" line.
- Last instruction: look for other places with the same fault or pattern, list each as fixed or left with the reason.

## Manager rulings (23 Dec 2026, final)
- The private list accepts `STATS_TOKEN` only; `/stats` keeps its own auth unchanged in behaviour.
- 9 files accepted. Base branch: feat/issue-304-workshop-signup-server (stacked on order A). Same worktree, same branch, a second commit.

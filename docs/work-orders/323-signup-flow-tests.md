# Work order: sign-up flow tests (issue #323)

Repo handinhandai-site, issue #323, worktree .claude/worktrees/w323, branch feat/issue-323-signup-flow-tests (from main). Read CLAUDE.md sections "Workshops page" and "Workshop sign-ups and payment".

Goal (Alex, 25 Dec 2026: "we should have on the site tests for different flows, because now we have sign up ... tests for the whole flow"): on every pull request a browser fills in the real form on the built site, with its real functions and a throwaway local D1, and a stand-in for Sasha checks what arrives. Today tests/workshops.spec.ts answers for the server, and scripts/check-workshop-signup.mjs runs the server but no browser and is not in CI.

## Rulings

1. New Playwright spec tests/signup-flow.e2e.spec.ts in its own Playwright project or config, against `wrangler pages dev` serving dist/ with the schema applied to a temporary D1 and a local HTTP stub as Sasha. Move the server start-up, D1 and stub code out of scripts/check-workshop-signup.mjs into one shared helper used by both; the script keeps its command line and behaviour. No new dependency; same pinned wrangler version. Free ports, temporary folders, everything killed and removed at the end, also after a failure.
2. No page.route on /api/workshops/* in this spec.
3. Flows, each checking the screen, the database row and what the stub received:
   - (a) success: fields filled, date picked, consent ticked; body is exactly `{signupId, name, phone (E.164), email, workshopDate, consent:true}` with the secret header; row `sent`; the page claims no payment, seat or sent message
   - (b) the same person and date again: same success, no second row, no second hand-off
   - (c) the same person, another date: second row and hand-off
   - (d) phone typed as 050-1234567, 0501234567 and +972 50 123 4567 gives one E.164 number
   - (e) bad phone, missing name, no consent: error by the field, nothing saved
   - (f) sold-out date cannot be chosen, and a direct post for it is refused
   - (g) Sasha answers 500, then the stub pulls GET /api/workshops/unsent with the secret, gets the same body shape, acknowledges by POST, row becomes sent with reason pulled, the next pull is empty (the pull only offers rows at least 2 minutes old: age the row in the temporary database, do not wait)
   - (h) Sasha silent: the person still sees success and the row is failed
   - (i) the 11th request of the day: general failure, typed values kept, no row
   - (j) a post with a foreign Origin: 403
   - (k) the private list shows the row with the token and 404s without
   - (l) GET /api/workshops/facts has the dates and price the page shows
   One flow also at 390 px width.
4. Dates come from the site's data relative to the clock so the spec does not expire: if the data has no open future date the run uses a fixture date through the smallest existing means, or a frozen clock; say which.
5. The exact body from (a) and one `unsent` answer are written as JSON fixtures under tests/fixtures/sasha/, and the spec fails when the real ones differ in shape. Sasha's repo will carry copies.
6. .github/workflows/test.yml runs it after the existing tests. Keep the existing suite and its config untouched otherwise.
7. No page, copy, style or function behaviour changes. If a flow shows a real fault, do not fix it: keep a test that proves it marked test.fail with the reason, and report it first.

## Browser

This Mac has no Playwright Chromium and none is installed, downloaded or launched. The server half runs locally (script, helper, stub), the browser half in GitHub CI: push, open a DRAFT pull request (`Closes #323`), read the CI log.

Never touch the live site, its database, Sasha or a real phone number: use 0501234567-style numbers and example.com emails. No deploy. Merging is not the builder's.

## Acceptance criteria

1. `npm run test:unit && npm run build && node scripts/check-workshop-signup.mjs --list` locally.
2. CI green on the PR with the new spec listed as run, not skipped, and the total added CI time stated.
3. Proof it can fail: one temporary commit that breaks the hand-off body turns CI red, then reverted.

## Open questions

None.

# Make the workshop's default group size 8

Issue: #332. Runs after `332-d-workshop-page-build.md` (same branch or stacked on it).

## Intent
When no seat count is given, the server holds a workshop date to 8 people instead of 10. Alex, 27 Dec 2026: the group is up to 8 (`docs/decisions/DECISIONS.md`).

## Design (DRAFT - manager decides)
Change `DEFAULT_SEAT_CAP` in `functions/lib/registrations.ts` to 8. `seatCap` still prefers `workshop.seats`, so this has no effect while the data holds a number (live: Sasha's 10). Endpoint shapes unchanged; `facts.groupSize` still reports `workshop.seats`, not the default. It matters only with payment on, or for the seat cap when `seats` is null.

## File map
- functions/lib/registrations.ts:L8 - `DEFAULT_SEAT_CAP = 8`
- functions/lib/registrations.test.ts:L238-245 - test name and value 8: 8 accepted, the 9th refused (change first, see it fail)
- CLAUDE.md - "Workshop sign-ups and payment", "(10 if null)" becomes 8

Explicit `seats: 10` fixtures in the tests are settings, not the default: leave them.

## Acceptance criteria
- `npm run test:unit` - exits 0; fails if the 9th sign-up with `seats: null` is accepted or the constant is not 8.
- `git diff --exit-code main -- src/data/workshop-dates.generated.ts functions/api` - fails if the snapshot or an endpoint changed.
- `! grep -rnE "10 if null|DEFAULT_SEAT_CAP = 10|default cap of 10" functions CLAUDE.md` - fails if an old mention is left.

## Out of scope
The page, the frozen snapshot, the fetch script, Sasha, payment logic.

## Open questions
None. The live seat count is Sasha's and is not changed by this order.

## Run rules
Load `tdd-workflow`. Stop at 150 turns. Last: list other places where 10 still means the group size, each fixed or left with the reason. Close with three lines: SKIPPED, RISK, Not done.

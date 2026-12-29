# 348-a: the frozen workshop snapshot says 8 places, not 10

Issue 348. Base: main.

## His words
Alex, 29 Dec 2026: "I think we decided it's up to 8." Offered the fix ("reply: fix the saved copy"), he answered, 30 Dec 2026: "Merge after it's ready." Group of 8 is also the standing ruling of 27 Dec 2026 in docs/decisions/DECISIONS.md.

## What changes
`src/data/workshop-dates.generated.ts` line 11: `seats` 10 becomes 8. Nothing else in that file changes; it is not refreshed from Sasha. Every test expectation that holds 10 because of this value holds 8.

## What does not change
The live site (it reads the number from Sasha and already says 8). No page code, no CSS, no Hebrew, no other snapshot value. `src/content/articles/publish-app-to-stores.md` is not touched (its 10 is unrelated).

## File map
- src/data/workshop-dates.generated.ts
- tests/workshops.spec.ts (only if an expectation depends on the group size)
- functions/lib/registrations.test.ts (same condition; a 10 that is its own test fixture, not read from the snapshot, stays)
- functions/lib/workshop-dates.test.ts (same condition)
- tests/signup-flow.e2e.spec.ts and tests/fixtures (same condition, only if a run fails on the number)
- CLAUDE.md, only if it states the snapshot's number
- docs/decisions/DECISIONS.md (append the entry below)
- docs/work-orders/348-a-saved-group-size-8.md (this file)

## Order of work
1. Change the value. Run the tests and see which fail because they expected 10: that is the red.
2. Change only those expectations to 8. An assertion is never loosened, removed or skipped. An expectation that fails for another reason: stop and report.

## Acceptance
- `npm run test:unit` exit 0
- `npm run build` exit 0, then `grep -c "עד 10" dist/workshops/index.html` prints 0 and `grep -c "עד 8" dist/workshops/index.html` prints 3 or more
- `npx playwright test --reporter=dot` and `npx playwright test -c playwright.signup.config.ts --reporter=dot` exit 0

## DECISIONS.md entry to append, verbatim

## 2026-12-30 (first), the saved workshop details say 8, like the decision
Alex, 29 Dec 2026, typed, verbatim: "I think we decided it's up to 8.]" Then, 30 Dec 2026, verbatim: "Merge after it's ready."
Context: he saw "up to 10" in two before pictures taken from a local build. The live page says 8 (read from Sasha). He was offered: "If you want it to say 8 as well, so no picture shows 10 again, reply: fix the saved copy."
Reading (manager): fix the frozen snapshot's group size from 10 to 8 and merge when the checks pass. Only that one value; the snapshot is not refreshed.

## Last instruction
Look for other places that state the group size as 10 (docs, fixtures, the drawing folders under local/design, scripts). List each as fixed or left with the reason. Do not widen the change.

Stop at 150 turns. Report at most 1,500 tokens, ending with SKIPPED, RISK, Not done.

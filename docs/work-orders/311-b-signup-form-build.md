# Build the approved sign-up form drawing on /workshops

Issue: #311. Alex, 28 Dec 2026: "Approve" (the drawing, six states, phone and desktop; docs/decisions/DECISIONS.md "2026-12-28 (fifth)", uncommitted in the main checkout). His ruling: built from the drawing, nothing next to it. Base: `origin/main`, own worktree, branch `feat/issue-311-signup-form`.

**Before dispatch:** the manager fills CLOSE_LABEL = `________` (see Open questions). If it is blank, the builder stops and reports a spec gap. It writes no Hebrew of its own.

## Intent
The sign-up form on /workshops looks as drawn and loses three faults: no blue outline on the green box after sending, a long email address can be read whole, and the opened form can be closed. What is sent to the server does not change.

## Design (DRAFT - manager decides)
Drawing: `/Users/alexguberman/Projects/handinhandai-site/local/design/workshop-page-v2/` (`gen-311.py` holds every value; `project/Signup*.dc.html`; `shots-311/`). `local/` is git-ignored, so the worktree does not have it: read it at that absolute path.

Port the drawing's values verbatim into the existing scoped CSS, as the page port did (`src/styles/home/workshops.css:1-4`, "the Claude Design drawing ported (v3)", every rule under `.ws`) and the skill hand-off card did (project CLAUDE.md, "Skill hand-off card v2 (issue #208). Ported verbatim from the approved specimen"). No new colour, spacing or type value. A value the drawing does not give is returned as a spec gap.

### Drawing against the live (v3) page
The form fits. Field, label, error, consent, privacy link, button, disabled and success-box values already match `workshops.css:107-130`. v3 (`workshop-page-v3/gen.py`) has the same colours and a 376px card column, as the 311 frames do.

What differs:
1. **New:** close button. 44x44, `flex: none`, padding 0, `margin-inline-end: -10px`, border 0, radius 10px, transparent, `#12152a`, cursor pointer, icon path `M6 6l12 12M18 6L6 18` at 22px, stroke 2.2. It sits in a title row (`display: flex; align-items: center; justify-content: space-between; gap: 12px`). Disabled while sending, opacity 0.6.
2. **New:** full address under the email field: `dir="ltr"`, block, 16px, line-height 1.45, `#5f6480`, `overflow-wrap: anywhere`, `text-align: left`.
3. **New:** success box `outline: none`.
4. **Drawn input also has** `max-width: 100%; min-width: 0` (global rule; add it, and `min-width: 0` on `.ws-field`).
5. **Card around the form, not drawn, not changed:** the frames use padding 24px and gap 16px; live is `clamp(18px, 2vw, 24px)` and 14px. Same at 1440 for padding; at 390 live is 18px, so fields are 312px wide against 300px drawn.
6. **Card content not drawn, stays:** title, facts, date rows, question button, "included" list. In "date full" the live page also marks the date row full; that stays.

### Behaviour the drawing does not give (manager rules)
- **Close:** hide the form, show the card's purchase button and the phone bar again, set `opened = false`, keep what was typed and any shown error, focus the card's purchase button. If the picked date went full under the open form, move to the next open one (the block at the end of `showPlaces`; with none, `nothingToBuy()`, and then neither button nor bar returns). No close on the success box: none is drawn.
- **When the full address shows:** only when the field cuts it off (`input.scrollWidth > input.clientWidth`), rechecked on `input` and on a `ResizeObserver` of the field (covers first opening and rotation). The drawing's generator used "more than 28 characters", which is a stand-in: it is wrong for narrow letters and wide ones. Lean: overflow. Give it `aria-hidden="true"` so it is not read twice.

### Invariants
Same endpoint, body, success rule and existing `data-track` labels. New label `workshop-signup-close`. Every input at least 16px; `touch-action: manipulation`; nothing wider than its container; right to left; no viewport zoom lock.

No package is needed: a button, a text line and one CSS declaration.

### Mixed versions
Safe. No API, body or database change. Page, script and CSS ship in one Pages deploy; a tab opened before it keeps the old form and posts the same body. The new label and the stats list ship in the same deploy; at worst it shows under "Other presses".

## File map
- src/pages/workshops.astro:262-275 - title row with close button (`type="button"`, `aria-label={signupText.close}`, `data-track="workshop-signup-close"`), address line after the email input
- src/pages/workshops.astro (script, :391-530) - close handler, disable close while sending, address line show/hide
- src/styles/home/workshops.css:107-130 - items 1-4 above; replace the ":114 not drawn yet" comment with the drawing's path
- src/data/workshops.ts - `signupText.close: CLOSE_LABEL`
- functions/lib/workshop-funnel.ts:49 - add `'workshop-signup-close'` to `BUTTONS`
- tests/workshops.spec.ts - three new tests; add the label to the list at :264-285, between `workshop-buy-card-…` and the name field
- docs/analytics/site-changes.md - dated line (new form look, close button, new label)
- CLAUDE.md ("Workshops page") - the sentences "basic design ... the drawing is still owed" now say the form is ported from the drawing, approved 28 Dec

## Tests first
Write all three, run them on the untouched page, show each failing for the stated reason, then build. Never weaken an existing test.
1. **Blue outline** - "after a keyboard send the success box has no outline": mock `DONE`, fill, focus the submit button, press Enter. Expect success focused and computed `outline-style` `none`. Fails today with `auto`. A mouse click may not reproduce it, so use the keyboard.
2. **Long email** - "a long address is shown whole under its field" at 390: fill `dana.levi.studio.design@example-mail.co.il`; the line under the field is visible, has that exact text, `scrollWidth <= clientWidth`. Fill `a@b.co`: line hidden. Fails today: no such element.
3. **No way to close** - "the open form closes and reopens with what was typed" at 390: open, fill, press `[data-track="workshop-signup-close"]`; form hidden, card button visible and focused, `.ws-bar` visible, nothing posted; reopen and the values are there. Fails today: no such button.

Also cover in the same file: close is disabled while sending.

## Acceptance criteria
- `npm run test:unit` - exits 0. Fails if the close label is missing from `BUTTONS` or the list and page disagree.
- `npx playwright test tests/workshops.spec.ts --reporter=line` - exits 0. Fails on any of the three faults, a missing or misplaced label, a target under 44px or font under 16px, sideways scroll, or a changed request body.
- `npm run build && npx playwright test -c playwright.signup.config.ts --reporter=line` - exits 0. Fails on a type or RTL build error, or if a sign-up against the real functions no longer saves and hands off.

## Show step (required)
Build, serve with `npx astro preview --port <free port>`, and stop it by its recorded process id. A throwaway script (not committed) with the repo's headless Playwright Chromium:
- freezes the clock at `2026-12-23T12:00:00` (30.12 is then picked, as drawn), intercepts `/api/workshops/checkout` (never a real post);
- uses the drawing's values (`Dana Levi`, `0501234567`, the long email; errors state `1234`, `050-12`, `dana@`, consent unticked);
- captures the card for six states at 390 and 1440: open, sending (hold the request), errors (mock the 400s or send the values so each field shows), full (409), failed (500 or abort), done. 12 captures.

Put each beside `shots-311/<state>-<width>.png` in one image and save the 12 pairs under `/Users/alexguberman/Projects/handinhandai-site/local/review/311/` (ignored by git, survives removing the worktree). The builder opens and looks at every pair and writes one line per pair: same, or what differs. Expected differences are only items 5 and 6 above. Passing tests with a broken-looking pair is a failure.

## Limits
The builder stops at 150 turns, commits what is done and returns what remains.

## Out of scope
- Every other part of the page: hero, sections, card title, facts, date rows, buttons outside the form, closing, bar.
- The card's padding and gap.
- Endpoint, functions other than the one list line, database, Sasha, payment.
- The drawing folder.
- The scroll effect (#333) and homepage link (#335).
- iOS Safari: the manager checks it afterwards. Chromium at 390 does not prove it.

## Open questions
1. CLOSE_LABEL: `signupText` has no word for "close" and the frames carry a placeholder. The manager needs the word from Alex, or his leave to choose it through the voice pass. Nothing is shown on screen; screen readers say it.

## Last instruction to the builder
List any other place on the site with the same three faults (a browser-blue ring on a box focused by script, a typed value that cannot be read whole in its field, an opened panel or form with no way to close it), each as fixed or left. Do not fix anything outside this order.

## Rulings (manager, 28 Dec 2026) - these replace every lean, blank and PROPOSED mark above
- Alex, 28 Dec 2026: "Approve" (DECISIONS.md, entry 2026-12-28 fifth). The drawn form is approved; the card around it stays as it is live.
- The close button's screen-reader word is `סגירה`. It is a control label read only by a screen reader, not page copy; it goes into `signupText` like every other word of the form and is reported to Alex. The button shows the drawn icon, no visible word.
- The full address line under the email shows only when the field actually cuts the address off (measured), never by a character count.
- Close keeps what was typed and any errors, and brings back the purchase button and the phone bar. It does not clear the form.
- The close control's label is in the `workshop-signup-*` family and is added to the list in functions/lib/workshop-funnel.ts in the same commit.
- The builder does not open the PR. The PR body will say `Closes #311`.

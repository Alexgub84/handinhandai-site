# Port the changed workshop drawing into the live /workshops page

Issue: #346 (order b; order a drew it).

## Intent
An owner who started with Claude Code and got stuck recognises himself on the first screen and in "who it is for", reads that he may bring what he started, sees three guides and the public skills under "who I am", and is told under both purchase buttons that nothing is paid on this page. Promise, price, group, dates, places, seat and button wording, section order and the sign-up form stay.

## Authority (cite, do not rephrase)
- `docs/decisions/DECISIONS.md`: "2026-12-28 (tenth)", "(eleventh)", "2026-12-29 (first)". The last: build "from the Claude Design drawing as it stands (version of 29 Dec), nothing added and nothing changed beyond it"; buttons, dates, places, seats unchanged; the "when set" board is not built.
- Rulings 2, 3, 4, 7 of `docs/work-orders/346-a-workshop-page-drawing.md`.
- `CLAUDE.md`, "Workshops page" and the analytics bullet "The /workshops card (issue #336)".

## Before starting
- Own worktree, branch `feat/issue-346-workshop-page`, from `main`.
- `local/`, the 346 orders and the last DECISIONS entries are untracked or uncommitted and exist only in the main checkout `/Users/alexguberman/Projects/handinhandai-site/`. Read them there by absolute path. Copy `docs/decisions/DECISIONS.md` and the two 346 orders into the worktree and commit them with the PR; do not edit, restore or stash anything in the main checkout.
- Load `tdd-workflow`.

## Design (DRAFT - manager decides)
Same method as #332 (commit `9e41ee9`): words from `local/design/workshop-page-v3/COPY.md` byte for byte, structure and styles from the generated `prev/page.html`, its inline styles moved into `workshops.css` under `.ws`. No hand-chosen value, no CSS `order`, no new Hebrew. No package applies (a port of existing markup).

### String changes (COPY.md line numbers; 17 marked lines)
| COPY line | Where | Change |
|---|---|---|
| 39 | `workshops.astro`, `.ws-lead` | replace the whole line |
| 53, 55, 57, 59 | `#who`, after the intro `<p>` | new `h3` (53) and a ticked list of three (55, 57, 59) |
| 61 | `#who` | new `h3` over today's `fits` list (items unchanged, cross item stays last) |
| 79 | `#about`, after `מערכות שבניתי לעסקים` | new block `.ws-guides` with `h3` |
| 81, 83, 85 | same block | links to `/articles/app-got-tangled/`, `/articles/test-an-ai-built-app/`, `/articles/what-makes-a-test-real/`. The text is COPY's (two titles stop before the long dash), not the frontmatter's |
| 87, 89 | same block | `<p>` then a link to `/install-skill/` |
| 153 | `before[0].text` in `src/data/workshops.ts` | replace the whole string (two sentences added) |
| 213, 269 | under the card's buy button and the closing buy button | one string, `nothingPaidNote` in `workshops.ts` |
| 237, 239 | `faqs[0]` in `workshops.ts` | new entry, `slug: "own-project"`, BEFORE `no-code` |

All five links answered 200 on 29 Dec (the four pages live, plus the skills repo, which the drawing does not link directly).

### The nothing-is-paid line
`buildWorkshopView` returns `nothingPaidNote: string | null`: the string while `paymentUrl` is null, else `null`; the page renders nothing for `null`. The drawing has no payment-link state; with a link the sentence is false. It goes directly under each `Buy`, class `ws-nopay` (not `ws-paynote`, which has another look and another meaning), and follows its button: hidden while the card's form is open, back on close, hidden after success and by `nothingToBuy()`. These are the only script changes.

### CSS, from the drawing
- `ws-nopay`: the style of `note()` in `gen.py`.
- `#who` h3: existing `.ws h3`; the second one takes the drawing's `margin-top: 4px`.
- `.ws-guides`: column, the drawing's gap; its `<p>` takes the drawing's size and `margin-top`.
- `.ws-more`: take the drawing's `more()` values (also used by the examples link).
- Phone portrait: `.ws-hero-visual` 156px to 146px, `.ws-portrait` height 214px to 200px. Desktop rules unchanged.
- Other differences between today's CSS and `prev/page.html` that predate this change (for example the phone bar padding, `.ws-part` flex basis) are listed in the report, not changed.

### Data that also feeds /facts and JSON-LD
- `/api/workshops/facts`: same keys, same `version: 1`, `facts.ts` untouched. `faqs` gains one entry at the front (live: 5 to 6), `before[0].text` grows.
- FAQPage JSON-LD: gains the same question, first. `workshop-schema.ts` untouched. Course JSON-LD unchanged.
- `nothingPaidNote` is not added to facts.

### Analytics
Literal `data-track` values (the funnel test reads literals; do not map over an array): `workshops-guide-app-got-tangled`, `workshops-guide-test-an-ai-built-app`, `workshops-guide-what-makes-a-test-real`, `workshops-skills`. The new question gets `workshops-faq-own-project` from its slug. Add all five to `BUTTONS` in page order. No new section: the additions sit inside `workshop-who` and `workshop-teacher`, so `SECTIONS` is unchanged.

### Mixed versions and live data
- Page and functions deploy from one commit; the checkout body and seats answer do not change, so an already-open old page keeps working.
- Sasha reads `/facts`: shape unchanged, content longer. Her code was NOT found or read; whether she caps the number of questions or keeps her own copy of step 1 is unverified. Report it.
- Live facts on 29 Dec: 8 seats, 890, dates 27.12 (sold out, past), 30.12, 6.1, 13.1, cancellation set. Local, preview and CI use the frozen snapshot (10 seats): do not edit it, type no number. A production build needs Sasha to answer, or nothing deploys.
- `WORKSHOP_PAYMENT=payme` is a server switch the static page cannot see. The new line must be removed or changed before it is turned on; write that into `CLAUDE.md`.

## File map (10 files; over 8 because the pay-line test needs the view model, and CLAUDE.md and README both state facts that change)
- `src/pages/workshops.astro` - lead, two groups, guides block, two pay lines and their hide/show
- `src/data/workshops.ts` - `faqs[0]`, `before[0].text`, `nothingPaidNote`
- `src/lib/workshops-view.ts` - `nothingPaidNote` in the view
- `src/styles/home/workshops.css` - the CSS above
- `functions/lib/workshop-funnel.ts` - five labels
- `tests/workshops.spec.ts` - below
- `functions/lib/sasha-pull.test.ts` - L54 `faqs.length` 4 to 5, L76 5 to 6; add first question and step 1 asserts
- `docs/analytics/site-changes.md` - dated line: new top line, two groups, guide and skills links, new first question, step 1, pay line, smaller phone photo, five new labels
- `README.md` - the `/workshops` row of "Page structure"
- `CLAUDE.md` - "Workshops page": the two groups and guide links are kept in the page; the pay line, when it shows, and the PayMe condition

Unchanged: `tests/structured-data.spec.ts` (only checks `/workshops` breadcrumbs), `functions/lib/workshop-funnel.test.ts` (it goes red by itself until `BUTTONS` matches).

## Tests first (red for the right reason, then green; counts exact, nothing weakened or skipped)
`tests/workshops.spec.ts`, existing assertions that change:
- "course markup": `mainEntity` 5 to 6 (FULL), 4 to 5 (EMPTY).
- "every pressable control": four new labels after `workshops-examples`; `own-project` first in the faq list.
- "one press on a date or a question": the first summary is now `workshops-faq-own-project`.
- "the top and the sections read as drawn": `.ws-lead`; `#who li` (six, in order; `.ws-no` still 1); `#about p` (third paragraph); `summary` list (six).
- "labels, the hero button": `details[open]` 5 to 6.
- "group size and the four steps": step 1 text.

New:
- New question is first on the page, in `FAQPage`, with its answer; in `/facts` (`sasha-pull.test.ts`).
- `#who h3` equals the two headings in order, each followed by its own three items.
- `#about` links: exact hrefs, exact texts, and `request.get` of each is 200.
- View model: `nothingPaidNote` is the string with `paymentUrl: null`, `null` with a URL.
- Page: the line shows once under each purchase button; hidden with the form open, back after close, hidden after success and with every date past.
- Phone portrait box is 146px at 390.

## Acceptance criteria
1. `npm run test:unit && npm run build && npx playwright test tests/workshops.spec.ts tests/structured-data.spec.ts --reporter=dot` - exits 0.
2. `npx playwright test -c playwright.signup.config.ts --reporter=dot` (after 1) - exits 0.
3. After the build, from the worktree root:
```
python3 -I -c 'import re;c=open("/Users/alexguberman/Projects/handinhandai-site/local/design/workshop-page-v3/COPY.md",encoding="utf-8").read();m=" [new 2026-12-29]";L=[l[:-len(m)] for l in c.splitlines() if l.endswith(m) and not l.startswith("Lines marked")];h=re.sub(r"<[^>]+>","\n",open("dist/workshops/index.html",encoding="utf-8").read());miss=[l for l in L if l not in h];print(len(L),miss);raise SystemExit(len(L)!=17 or bool(miss))' && git diff --exit-code main -- src/data/workshop-dates.generated.ts functions/api functions/lib/registrations.ts src/lib/workshop-schema.ts tests/signup-flow.e2e.spec.ts
```
prints `17 []` and exits 0.

### Screenshots (required, not replaced by green tests)
Before the first edit, from the built `main`: first screen and full page at 390x664 and 1440x900. After: the same four. Save to `docs/work-orders/346-shots/` (NEW). Look at each pair and compare by eye with `local/design/workshop-page-v3/shots/{first-screen,page}-{390,1440}.png`. Expected difference: 10 seats instead of 8. At 390 the sign-up button is on the first screen. Report every other difference.

## Out of scope
Button, date, place and seat wording; the "when set" board and `videos`; sign-up form markup, words and behaviour; checkout, seats, facts and unsent code; payment; the snapshot and fetch script; `<title>`, meta description, `public/og/`; homepage and guide links to this page (#335, #337); the scroll effect (#333); the drawing and `gen.py`; Sasha; any comment on dates or "sold out".

## Open questions
1. Pay line with `paymentUrl` set: this order hides it (the drawing shows no such state).
2. Pay line while the form is open: this order hides it with its button (the form drawing has no such line); after success it would repeat "אכתוב לכם בוואטסאפ עם ההמשך".

## Run rules
Stop at 150 turns: save and return what remains. Report at most 1,500 tokens: PR, before/after paths, differences from the drawing, what was not checked (at least iOS Safari, the live page, Sasha's reading of `/facts`), SKIPPED, RISK, Not done.

## Last instruction
Ask where else the same fault (the old wording) lives, search, and list each as fixed or left with the reason. Start from:
- `public/og/workshops/og.jpg` ("בערב אחד"): leave, the sharing drawing is not part of this change.
- `public/llms.txt`: its workshop entry is a bare link; confirm, no change.
- Meta description and Course JSON-LD: leave (346-a ruling 3); they still address only "who wants to build alone".
- `/api/workshops/facts`: question and step 1 fixed by the data; its payload has no lead or "who it is for" text.
- `README.md`, `CLAUDE.md`: fixed. `docs/analytics/site-changes.md` old entries: history, left.
- Sasha's welcome message and any copy of the process text on her side, and the offer reference in `~/Projects/second-brain/knowledge/claude-code-workshop-offer.md`: not edited, report.

## Rulings (manager, 29 Dec 2026)

1. Go-ahead: Alex, 29 Dec 2026, "OK, complete the work you need to complete. I didn't follow up." (DECISIONS.md, 2026-12-29 first). The page is built from the drawing as it stands, nothing added.
2. Payment link set: the nothing-is-paid line is not rendered. Settled.
3. Form open or sign-up succeeded: the line is hidden together with its button. Settled.
4. Ten files accepted. A file outside the map is not touched; if one is truly needed, stop and report.
5. Buttons, dates, places and seat wording: untouched, and never commented on in the report.
6. Hebrew is copied byte for byte from COPY.md. No new Hebrew, no hand-written CSS: styles come from the drawing's generated output only.
7. The PayMe switch note goes into CLAUDE.md as the order says. No code is written for it.
8. Copy the uncommitted docs/decisions/DECISIONS.md and both 346 orders from the main checkout into the worktree and commit them with the work. Never stash, never commit in the main checkout.
9. Tests first: each behaviour shown failing for the right reason, then passing. No test weakened or skipped.
10. Stop at 150 turns: commit what is done, stop, return what remains. Report at most 1,500 tokens, ending with SKIPPED, RISK and Not done lines. Do not open the PR.

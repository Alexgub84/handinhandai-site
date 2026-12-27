# Rebuild /workshops from the approved drawing

Issue: #332. First of two orders; `332-e-workshop-group-size-default.md` follows it.

## Intent
A visitor gets the promise, the audience, who Alex is, what they get, the process, the price card with dates and sign-up, the questions and a closing call, as drawn after the council ruling. The sign-up, the dates and the payment behave as today.

## Before starting (stop and report if either fails)
- `local/design/workshop-page-v3/COPY.md` exists and order 332-c is reported done.
- `local/design/workshop-page-v3/prev/page.html` shows the post-council page: explaining line under the headline, three take-home items, a "not for" line, no video box. (The copy read on 27 Dec 16:31 showed none of these.)

`local/` and the untracked docs exist only in the main checkout: read them by absolute path under `/Users/alexguberman/Projects/handinhandai-site/`.

## Design (settled; see Sources)
Sources: `docs/council/2026-12-27-workshop-page-goals.md` (`## Synthesis`, `## Ruling`), `docs/work-orders/332-b-workshop-page-drawing.md`, the three 2026-12-27 entries of `docs/decisions/DECISIONS.md`, CLAUDE.md "Workshops page" and "Workshop sign-ups and payment".
- Hebrew: only from `COPY.md`, character for character. Write none. A string the page needs and COPY.md lacks stays as it is today and is reported.
- Look and structure: `prev/page.html`, ported into `workshops.css` under `.ws`, not as inline styles.
- Sasha's facts are never typed in, even where the drawing shows them: price, place, cancellation, hours, dates, seat count. They stay on `view` / `workshop`. Every group-size mention (top, card, process step, closing, description) is built from `workshop.seats`; with `null` the phrase is left out.
- Videos: the rule is NOT in `src/lib/workshops-view.ts` (its placeholders cover venue, seats, price, cancellation only). It is the `videos.*.src ? <video> : placeholder` ternary in the page. Render the whole `<figure>` only when `src` is set: `talk` in "who I am", `build` with the process. `workshop.videos` stays in the data, the view file is not touched. The hero link to the video (`workshop-hero-video`) renders only when `talk` is set.
- Phone order: today the `aside#seat` is the FIRST child of `.ws-body`; phone is a flex column in that true DOM order, desktop is `flex-direction: row-reverse` putting the card on the left. No CSS `order` anywhere. Least change: DOM becomes `[content: who, about, get, how] [aside#seat] [content: faq]`, then the closing. Phone stays a flex column. From 900px `.ws-body` is a grid: the two content blocks in one column (rows 1 and 2), the aside in the other spanning both, on the left, `.ws-stick` sticky as today. Still true document order, still no `order`. Desktop section order therefore equals the phone order; if COPY.md lists another desktop order (the current `gen.py` has about before who), keep the phone order and report it.
- `data-track`: every control that stays keeps its label. Nav: get = `workshops-nav-take`, how = `workshops-nav-evening`, faq = `workshops-nav-faq`, "who it is for" = new `workshops-nav-who`. Hero button: `workshop-seat-hero`. Tracked sections: `workshop-` + hero, who, teacher (who I am, id may be `about`), take (`get`), evening (`how`), seat and its sign-up sections, faq, closing. FAQ slugs kept where the question stays (`no-code`, `not-finished`, `running-cost`, `cancel`); the free-videos question gets `videos`.
- Keep the class names and hooks the script, the e2e spec and `scripts/simulate-workshop-places.mjs` read: `#seat`, `#dates`, `.ws-stick`, `.ws-dates`, `.ws-evening*`, `.ws-hours`, `.ws-note`, `.ws-chip*`, `.ws-ask*`, `.ws-bar`, `.ws-paynote`, `data-ws-*`.
- Portrait: `/home/alex-cutout.webp` (byte-identical to the drawing's). No new image.

### Facts answer (`/api/workshops/facts`, read by Sasha)
Shape, key names, `version: 1` and `functions/api/workshops/facts.ts` are unchanged. Only CONTENT changes, through `src/data/workshops.ts`, to COPY.md's words:
- `included` (card list, strings)
- `takeHome` (`{title,text}`; six items become three)
- `before`, `during`, `after` (`{title,text}`): preparation meeting = `before`; the in-person workshop = `during`; one-on-one and the community = `after`
- `faqs` (`{q,a}`; the cancel entry still appended from the data)
- `bring` (strings): change only if COPY.md has replacement lines; the drawing has no "bring" section, the data stays for Sasha
- `name` (`workshopName`), `groupSize`, price, place, cancellation, dates: unchanged
Every array stays non-empty.

### Live data
On `main` the build reads Sasha, where `seats` is 10. With this design the live page says "up to 10" everywhere until Sasha says 8 and the site is rebuilt. Local, preview and CI use the frozen snapshot, also 10. Do not edit the snapshot, do not add an override or a literal 8. Report this; the manager owns the Sasha change.

## File map (8 files)
- `src/pages/workshops.astro` - sections, DOM order, nav, hero, card title and bar title, video conditions, group size from data, delete sections no longer drawn (what, take, why, bring) and their constants
- `src/data/workshops.ts` - `included`, `takeHome`, `before/during/after`, `faqs`, example rows (drawing shows three), per above
- `src/styles/home/workshops.css` - port of the drawing; grid for `.ws-body`; drop rules that lose their markup
- `tests/workshops.spec.ts` - update first (red), see below
- `functions/lib/sasha-pull.test.ts` - L49-53 counts of `before/during/after`, `takeHome`, `included`, `faqs` to the new content; key-set and version assertions untouched
- `README.md` - L112 page-structure row
- `docs/analytics/site-changes.md` - dated line: new order, removed sections, new and retired labels
- `CLAUDE.md` - "Workshops page" bullets that describe the old content and video placeholders; facts only

## Tests first (load `tdd-workflow`)
Rewrite the assertions for the new page, run, show them failing because the page is old, then build. Update, never weaken: each old Hebrew string gets the exact new one; counts stay exact; no `toContain` where there was `toHaveText`; no skip.
- "card comes first" and "below 900 it is card first" become: the exact DOM child order of `.ws-body`, the phone visual order who < about < get < how < card < faq, card left of content at 900 and 1440. The `order` = 0 assertion stays.
- "two videos are drawn placeholders" becomes: no `.ws-video`, no `video`, no "עוד לא צולם" while both are null.
- The group-size test keeps "עד 10 משתתפים" (snapshot) and adds the same number in the top and the closing.
- Sideways scroll, 16px/44px, form, date list, live places and analytics tests stay as they are apart from strings and label lists.

## Acceptance criteria
1. `npm run test:unit && npm run build && npx playwright test tests/workshops.spec.ts --reporter=dot` - fails on a wrong or missing string, wrong order, sideways scroll, a changed facts shape, or a broken form or date list.
2. `npx playwright test -c playwright.signup.config.ts --reporter=dot` (after the build) - fails if sign-up, seats or facts no longer match the page.
3. `git diff --exit-code main -- src/data/workshop-dates.generated.ts functions/api functions/lib/registrations.ts src/lib/workshops-view.ts tests/signup-flow.e2e.spec.ts && ! grep -nE "עד (8|10)|890" src/pages/workshops.astro` - fails if an untouchable file changed or a Sasha fact was typed into the page.

Also deliver before/after screenshots at 390px and 1440px, looked at by the builder, compared with the drawing.

## Out of scope
Sign-up form markup and behaviour, the inline script's logic, date list logic, placeholders for venue/price/cancellation, checkout/seats/facts/unsent code, payment, the frozen snapshot, the fetch script, `public/og/`, the Claude Design drawing, anything in Sasha, the default cap (order 332-e). No comment on dates or "sold out" wording (Alex's ruling).

## Open questions
- `<title>`, meta description and `public/og/workshops/og.jpg` are not in the drawing and still say build a CRM, one meeting / "בערב אחד". Unless COPY.md carries title and description, leave them and report.

## Run rules
Own worktree, branch `feat/issue-332-workshop-page`. Stop at 150 turns: save, and return what remains. Return at most 1,500 tokens.

## Last instruction
List every other place with the same fault (old process text, "10" as group size, "one evening" / "one meeting"), each marked fixed or left with the reason. Start from: `public/og/workshops/og.jpg` ("בערב אחד"), page title and description, `functions/lib/registrations.ts` `DEFAULT_SEAT_CAP` (332-e), the frozen snapshot, Sasha's `seats` and her copies of the process text, `docs/analytics/site-changes.md` history entries (history, left). Close with three lines: SKIPPED, RISK, Not done.

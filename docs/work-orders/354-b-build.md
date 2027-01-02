# Work order 354-b: build the next /plumbing page from the approved drawing

Issue: #354. Base: origin/main. Branch: `feat/issue-354-plumbing-page-v3`. Worktree: `.claude/worktrees/w354b` (create it; check `pwd`; never commit in the main checkout). Model: sonnet. Stop at 150 turns: commit what is done and return what remains.

## Purpose and reader
`/plumbing` is where a Facebook video ad and cold calls send owners of plumbing and installation companies. They read on a phone. The page shows an example of an app we built for a big installation company and asks whether they want one built for their company; every button leads to WhatsApp.

## Decisions this order follows (docs/decisions/DECISIONS.md on branch docs/issue-354-plumbing-page-handover, absolute: /Users/alexguberman/Projects/handinhandai-site/.claude/worktrees/w354/docs/decisions/DECISIONS.md)
Entries 2026-12-30 (fourteenth to sixteenth), 2026-12-31 (first), 2027-01-01 (first), 2027-01-02 (first). Read them before starting.

## The source of truth: the drawing
`/Users/alexguberman/Projects/handinhandai-site/local/design/plumbing-page-v3/` : `page.html` (the whole page, markup and styles), `copy.json` and `COPY.md` (every Hebrew string), `project/` (pictures, posters, both films).
- Port it 1:1: section order, markup structure, styles and every Hebrew string exactly as in the drawing. Write no new Hebrew and no new visual styling of your own; a style comes from `page.html` or from what the site already has. If something in the drawing cannot be ported as is, stop and report it, do not improvise.
- Pictures and films: use the ones the drawing uses, as they are. No new captures. A picture already in `public/plumbing/` with identical bytes is reused, not duplicated. Films stay at `public/videos/orders.mp4` and `public/videos/operations.mp4`.
- The client's recommendation text is never rewritten (fixture `tests/fixtures/plumbing/recommendation-text.txt` must still match).

## Settled design
- Files: `src/pages/plumbing.astro`, `src/data/plumbing.ts`, `src/components/plumbing/*` (add, change or delete components as the drawing's sections need), the page's own styles where they live today, `public/plumbing/*`, `tests/plumbing-page.spec.ts`, `tests/plumbing-film.spec.ts`, `README.md` (Page structure section for /plumbing), `docs/analytics/site-changes.md` (one dated line). Nothing else. Other pages and shared components must render exactly as before.
- The page's `<title>` and meta description keep the search phrase "מערכת ניהול לחברת אינסטלציה" as they carry it today; only the main heading changes to the drawing's. One `h1`.
- Films are real `<video>` previews inside their sections, as in the drawing: poster, `playsinline`, `muted`, `preload="none"` or `metadata`, play on tap, length badge. No autoplay.
- Every WhatsApp button has `WhoAnswersNote` (the existing component, imported, never retyped) next to it. The WhatsApp number and prefilled text stay as today. The floating WhatsApp button does not render on this page.
- Every button and section keeps or gets a `data-track` / `data-track-section` label; keep existing label names where the button still exists, name new ones `plumbing-<what>`. List all labels in your report.
- Nothing on the page may zoom on tap (`touch-action: manipulation` on interactive elements); no horizontal scroll at 390.
- Anonymity: no client name, product name, real domain, store link, price, contract terms or number of weeks in copy, alt text, file names, commit messages or the PR. The names list is `/Users/alexguberman/Projects/handinhandai-site/local/forbidden-names.txt` (git-ignored; never copy it into the worktree).
- Mixed versions and live data: a static page, no server or data shape involved.
- Package search: nothing to take; this is a port of static markup.

## Tests first
Load `tdd-workflow`. First change `tests/plumbing-page.spec.ts` and `tests/plumbing-film.spec.ts` to describe the new page (section order, main heading, button labels, the line under the first button, the fixed who-answers line beside every WhatsApp button, no floating button, a film starts on tap, no horizontal scroll at 390, title still carries the search phrase). Show them failing for the right reason, then build until they pass. Never weaken another test to get green.

## Acceptance (the verifier runs these)
1. `npm run build` exits 0.
2. `npx playwright test tests/plumbing-page.spec.ts tests/plumbing-film.spec.ts tests/page-basics.spec.ts tests/structured-data.spec.ts --reporter=dot` exits 0. Fails if the page's structure, strings or basics differ from the order.
3. `grep -rniFf /Users/alexguberman/Projects/handinhandai-site/local/forbidden-names.txt src/pages/plumbing.astro src/data/plumbing.ts src/components/plumbing public/plumbing tests README.md docs/analytics; git log origin/main..HEAD | grep -iFf /Users/alexguberman/Projects/handinhandai-site/local/forbidden-names.txt` prints nothing.

## Pictures for the owner
Before (origin/main build) and after (this branch), each at 390 and 1280 wide, full page, headless Chromium, saved to `/Users/alexguberman/Projects/handinhandai-site/local/review/354/build/` as `before-390.png`, `before-1280.png`, `after-390.png`, `after-1280.png`, plus `after-first-screen-390.png`. Look at the after pictures yourself beside the drawing's pictures in `local/review/354/drawing/` and list every visible difference.

## Out of scope
New captures or films; any other page; the site-wide footer; the stats page; the sharing picture; opening the PR (the manager opens it).

## Report (at most 1,500 tokens)
Files touched; the three acceptance results; the red-then-green proof in two lines; data-track labels; differences from the drawing; SKIPPED and RISK lines; other places with the same fault (first-person wording, a missing who-answers line, old button wording elsewhere on the site) listed as left, not fixed; a "Not done" line. Start and stop any server inside your own turn, by the process id you recorded.

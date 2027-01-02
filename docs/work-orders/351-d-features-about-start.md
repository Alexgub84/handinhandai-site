# 351-d: /plumbing gets the feature list, the block about Alex and "how a project starts" (issue #351)

Reader: the owner of a plumbing or installation company arriving from a Facebook video ad on his phone.

## Source
Alex, docs/decisions/DECISIONS.md, entries "2026-12-30 (third)" to "(eleventh)". Read them first; (fifth), (seventh), (eleventh) change (third). Background and line numbers: docs/work-orders/351-a-plumbing-page-before-ad.md (untracked in the main checkout, read it there).

## The drawing is the only source of look and Hebrew
Claude Design: https://claude.ai/artifact/XcFh3xKfp7BGaEYYgGBsDn . Its local export is `local/design/plumbing-page-v2/` in the MAIN checkout (ignored by git, read it there): `page.html` (rendered page with its CSS), `COPY.md` (every new Hebrew string), `shots/` (how it must look at 390 and 1440). Port markup, CSS and Hebrew from the drawing verbatim, the way the page was ported before. Write no new Hebrew and invent no colour, size or spacing; a value not in the drawing is a question in your report, not a guess. Scoped component styles, logical properties, RTL.

## Standing rules
- Buttons keep opening Alex's own WhatsApp; no new button; existing `data-track` labels stay.
- Content lives in `src/data/plumbing.ts`, not in components.
- No client name, product name, price, number of weeks or contract term anywhere: page, alt text, file names, comments, branch, commit. `local/forbidden-names.txt` (main checkout) lists the names.
- A tap never zooms; nothing is wider than its container at 390.
- Static page, no server piece, no mixed-version question; it works on the real page as built.
- `tdd-workflow`: the test file is written first and shown failing for the right reason, then passing. Never weaken a test to pass.
- Git: worktree `.claude/worktrees/w351`, branch `feat/issue-351-plumbing-page-before-ad`. Push. Do not open the PR.
- Stop at 150 turns: commit what is done, return what remains. Report at most 1,500 tokens: files touched, acceptance results, SKIPPED, RISK, Not done.
- Last instruction: list other places with the same fault you met (a claim on the page the real thing contradicts, a section with no `data-track-section`), each as fixed or left with the reason. Do not widen the change.

## Change
Create the worktree off `origin/main`. Block order on the page after this order: header, hero, orders chapter, operations chapter, NEW feature list, NEW about Alex, NEW how a project starts, closing.
- Feature list: eleven items in Alex's order. The first six plain, no mark. The last five after them under one small "in development" sub-heading. Exactly as drawn.
- About Alex: the photo `/home/alex-cutout.webp` (already in `public/`) and the two lines from the drawing.
- How a project starts: three steps as drawn. No digit other than the step numbers, no currency sign, no week word.
- Sections carry `data-track-section`: `plumbing-features`, `plumbing-about`, `plumbing-start`; also add `plumbing-hero` and `plumbing-closing` to the two existing sections if they have none (attribute only).

## File map (8)
`src/data/plumbing.ts`, `src/pages/plumbing.astro`, NEW `src/components/plumbing/FeatureList.astro`, NEW `src/components/plumbing/AboutAlex.astro`, NEW `src/components/plumbing/ProjectStart.astro`, NEW `tests/plumbing-page.spec.ts`, `README.md` (page structure row), `docs/analytics/site-changes.md`. Adding the attribute to `Hero.astro` and `ClosingCta.astro` is allowed; nothing else in them.

## Tests (tests/plumbing-page.spec.ts), each with what makes it fail
- DOM order: chapters, features, about, start, closing (fails if a block moves).
- Features: 11 items in data order; items 7 to 11 come after the "in development" sub-heading and items 1 to 6 before it; no element with the old "in use today" words (fails if an unbuilt feature sits above the sub-heading or an item is lost).
- Start block: text has no currency sign and no week word, and no digit outside the step numbers (fails if a price or duration slips in).
- About: the photo loads (`naturalWidth > 0`), exactly two lines.
- Each badge number equals the floor of its film file's duration, read from the file in the test, not typed in (fails if a film is replaced without its badge).
- Every `a[href*="wa.me"]` carries the number from `src/data/site-contact.ts`.
- The five `data-track-section` values each exist once; the old `data-track` labels are still present.
- At 390px, `scrollWidth <= clientWidth`.

## Acceptance
1. `npm run build` exits 0.
2. `npx playwright test tests/plumbing-page.spec.ts tests/plumbing-film.spec.ts tests/page-basics.spec.ts tests/structured-data.spec.ts` all pass.
3. `grep -riEf <main checkout>/local/forbidden-names.txt dist/plumbing src/data/plumbing.ts src/components/plumbing tests/plumbing-page.spec.ts` prints nothing, and `git log origin/main..HEAD --format=%B | grep -iEf <same file>` prints nothing.
Also take screenshots of the built page at 390 and 1440 into `local/review/351/after-d-390.png` and `after-d-1440.png` in the MAIN checkout and LOOK at them against `local/design/plumbing-page-v2/shots/`: say plainly what differs.

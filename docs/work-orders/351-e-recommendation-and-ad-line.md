# 351-e: /plumbing gets the line under the headline and the client recommendation (issue #351)

Reader: the owner of a plumbing or installation company arriving from a Facebook video ad on his phone. Purpose of the recommendation: proof from a real client, shown as he wrote it.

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
Continue on the EXISTING branch `feat/issue-351-plumbing-page-before-ad` in the existing worktree `.claude/worktrees/w351` (order 351-d is already committed there; do not redo it; run `npm ci` if needed).
- Line under the headline: the element right after the h1, the string from the drawing (it contains 40 and 28).
- One recommendation sentence near the top button: after the hero WhatsApp button and its who-answers line, before the scroll-to-film button, with its signature, as drawn. `data-track-section="plumbing-quote-line"` on its wrapper.
- Full recommendation inside the closing block, above the closing WhatsApp button: the picture, the whole text typed under it, then the signature. `data-track-section="plumbing-recommendation"`.
- Picture: copy `local/recommendation/recommendation.jpg` from the MAIN checkout to `public/plumbing/recommendation.jpg` unchanged (name and photo already hidden, metadata already stripped; do not use any other image from that folder or from `~/.claude/uploads`). Give it width and height attributes and lazy loading. Alt text from COPY.md.
- Text: `local/recommendation/recommendation-text.txt` in the MAIN checkout is the client's own text. It goes into `src/data/plumbing.ts` word for word, paragraph breaks and the closing emoji included. Do not correct, shorten or restyle a single character; the usual copy rules of the page do not apply to it. The signature is exactly "יוני צ. בעלים של חברת אינסטלציה".
- JSON-LD on the page: add no Review, no author, nothing about the client.

## File map (7)
`src/data/plumbing.ts`, `src/components/plumbing/Hero.astro`, `src/components/plumbing/ClosingCta.astro`, NEW `src/components/plumbing/Recommendation.astro`, NEW `public/plumbing/recommendation.jpg`, `tests/plumbing-page.spec.ts`, `docs/analytics/site-changes.md` (and the README page structure row if the section list changes).

## Tests added to tests/plumbing-page.spec.ts, each with what makes it fail
- The line under the headline is the element right after the h1 and contains 40 and 28 (fails if moved or changed).
- The quote line sits between the hero WhatsApp button and the first chapter, and its text is a substring of the full recommendation text (fails if reworded or moved).
- The full text on the page equals the text file's content paragraph by paragraph, read from a fixture copy `tests/fixtures/plumbing/recommendation-text.txt` (allowed extra file); the signature equals Alex's string; the image loads with non-empty alt; all of it comes before the closing WhatsApp button in DOM order (fails if a word changes, the image 404s, or it lands below the button).
- The two new `data-track-section` values exist once each.
- At 390px, `scrollWidth <= clientWidth` still holds.

## Acceptance
1. `npm run build` exits 0, then `npx playwright test tests/plumbing-page.spec.ts tests/plumbing-film.spec.ts tests/page-basics.spec.ts tests/structured-data.spec.ts` all pass.
2. `grep -riEf <main checkout>/local/forbidden-names.txt dist/plumbing src/data/plumbing.ts src/components/plumbing tests` prints nothing, and `git log origin/main..HEAD --format=%B | grep -iEf <same file>` prints nothing.
3. `python3 -I -c "from PIL import Image; im=Image.open('public/plumbing/recommendation.jpg'); print(dict(im.getexif()), 'xmp' in im.info)"` prints `{} False`, and the file is under 300000 bytes.
Also take screenshots of the built page at 390 and 1440 into `local/review/351/after-390.png` and `after-1440.png` in the MAIN checkout, and of the LIVE page https://handinhandai.com/plumbing/ into `before-390.png` and `before-1440.png`, and LOOK at the after pair against `local/design/plumbing-page-v2/shots/`: say plainly what differs.

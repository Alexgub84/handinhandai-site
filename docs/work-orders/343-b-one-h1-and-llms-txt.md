# Give /about, /terms and /privacy-sasha one h1, and add /llms.txt (#343, part b)

Ruling: docs/decisions/DECISIONS.md, "2026-12-28 (eighth), fix the true audit findings". Alex, verbatim: "Answer to your question on the audit findings: fix."
Branch from `origin/main`. Touches `about.astro` and `site-changes.md` like part a, so build after a merges or stack on it. Stop at 150 turns.

## Intent
Each of the three legal pages has one main heading, and looks exactly as before. `/llms.txt` answers with a short description of the business and links to the main pages.

## Design (DRAFT - manager decides)
- The second (English) heading becomes `<div role="heading" aria-level="2">` with the SAME class attribute. No CSS is written. Not `<h2>`: the scoped `.policy h2` rule would override the Tailwind size and margins. Not `<p>`: `.policy p` adds a margin. No rule targets `div`, and Tailwind's preflight already strips h1 defaults.
- `public/llms.txt`, static, in English, sentences copied from the English block of `about.astro` (brand, legal name, city, "We build custom AI systems ..."). Links, absolute on https://handinhandai.com: `/`, `/about/`, `/workshops/`, `/plumbing/`, `/articles/`, `/install-skill/`, `/terms/`, `/privacy-sasha/`. Labels are plain English page names. No `/app-publishing` (noindexed on purpose). No prices, dates or new Hebrew.
- Mixed versions and live data: static site, deployed whole; nothing stored, nothing migrated.

## File map
- `src/pages/about.astro:L40` - second h1 to the role="heading" div
- `src/pages/terms.astro:L53` - same
- `src/pages/privacy-sasha.astro:L132` - same
- NEW `public/llms.txt`
- NEW `tests/page-basics.spec.ts` - written first
- `docs/analytics/site-changes.md` - one dated line

README page structure: unchanged.

## Order of work
Write the test first and show it red. Before editing, record the second heading's computed font-size, line-height, weight, colour and margins on the three pages and put those values in the test (they pass before and after; the h1 count and llms cases fail before).

## Acceptance criteria
- `npx playwright test tests/page-basics.spec.ts` - exits 0. Fails if any of the three pages has other than one `h1`, the English heading's computed styles differ from the recorded values at 390 or 1280 wide, `/llms.txt` is not 200, or the path of a link in it does not answer 200 on the local server.
- `npm run build` - exits 0. Fails on a type or check error.
- `npm run test` - exits 0. Fails if an existing page assertion breaks.

Also attach before and after screenshots of the three pages at phone and desktop width to the PR, and open them.

## Out of scope
Any other text on these pages, their "last updated" dates and policy version (no wording changes), splitting the languages into separate pages, `robots.txt`, structured data.

## Open questions
None.

## Last instruction to the builder
List every other page with more than one h1 or none (check all built pages in `dist/`), each marked fixed or left with the reason.

## Rulings (manager, 28 Dec 2026)
1. Built after 343-a, on the same branch `fix/issue-343-audit-markup` (worktree `.claude/worktrees/w343`), as a second commit.
2. The English h1 becomes a `div role="heading" aria-level="2"` with the same classes; no CSS written. The page must look identical: compare screenshots at 390 and 1440 before and after.
3. llms.txt in English from sentences already on the site; nothing invented, no price or date in it.

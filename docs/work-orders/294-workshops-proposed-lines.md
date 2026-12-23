# Work order 294: put every proposed line into the workshop page

Issue: https://github.com/Alexgub84/handinhandai-site/issues/294
Worktree: /Users/alexguberman/Projects/handinhandai-site/.claude/worktrees/w294 , branch fix/issue-294-workshops-hebrew. Work only here.

## His words (23 Dec 2026, verbatim)
"Proposed line to workshop page. You better add what we decided. It's better to add them and we'll review later and remove what's not needed."

## Purpose
The page /workshops is read by a small business owner deciding whether to pay for the workshop. Two reviews proposed better lines: a Hebrew read (24 numbered lines) and a Google read (10 numbered recommendations). Alex wants all of them in the page now; he will read the live page and name what to remove. So every change must be easy to list and easy to revert one by one.

## Sources (the exact old and new lines are in them)
- /Users/alexguberman/Projects/handinhandai-site/local/review/2026-12-23-workshops-hebrew/workshops-hebrew.html : blocks 1 to 24, plus one unnumbered note about "one evening".
- /Users/alexguberman/Projects/handinhandai-site/local/review/2026-12-23-workshops-hebrew/workshops-google.html : recommendations 1 to 10, plus one open question to Alex.

## Rulings (settled)
1. First: commit the uncommitted docs/decisions/DECISIONS.md, then rebase the branch on origin/main (main now carries issue 295: seats 10 and the new meeting lines). On a conflict in DECISIONS.md or site-changes.md keep both sides, older first.
2. Apply every one of the 24 Hebrew proposals and every one of the 10 Google recommendations, with the proposed wording exactly as written on those pages.
3. Where a line was already changed by issue 295 (the included list, the first and last stops, the green "after" block, the two answers in the questions, the seats value), the 295 wording stays; apply a proposal there only for the part 295 did not touch, and list each such case in the report.
4. Where both lists change the same line, take the Google wording. If that Google wording brings back a fault the Hebrew list flagged on that same line, keep the Hebrew wording and report it.
5. The unnumbered "one evening" note and the open question (what it costs to keep the system running) are NOT applied: they wait for Alex. Do not invent an answer.
6. Any fact a proposal adds (for example the Claude subscription price) is applied as written on the Google page with its date kept in a code comment next to it. Add no other fact.
7. Copy only. No CSS, no layout or markup-structure change, no change to dates, price, the sharing picture or the noindex setting. If a longer line breaks the layout at 390 or 1440, do not fix it with CSS: report it.
8. Tests: update tests/workshops.spec.ts for every changed string it asserts. Red first for at least the title and the main headline.
9. Docs: one dated entry in docs/analytics/site-changes.md. Write the complete list of what changed, numbered H1..H24 and G1..G10 with old line and new line, to /Users/alexguberman/Projects/handinhandai-site/local/review/2026-12-23-workshops-hebrew/applied.md (Markdown record; each entry says applied, partly applied or not applied with the reason).
10. Mixed versions and live data: static page, nothing to answer.

## File map
src/pages/workshops.astro, src/data/workshops.ts, src/lib/workshops-view.ts, tests/workshops.spec.ts, docs/analytics/site-changes.md, docs/decisions/DECISIONS.md, docs/work-orders/294-workshops-proposed-lines.md

## Acceptance
1. `npm run build 2>&1 | tail -20` exits 0.
2. `npx playwright test --reporter=dot` passes (whole suite). Would fail if the title or headline assertion still carries the old string.
3. Full-page screenshots of the built page with the repo's Playwright at 390 and 1440, before (origin/main) and after, saved to /Users/alexguberman/Projects/handinhandai-site/local/shots/2026-12-23-workshop-lines/ as before-390.png, before-1440.png, after-390.png, after-1440.png. Look at all four: no overflow, no clipped line, no flipped Hebrew and Latin run.

## Limits
Commit (Conventional Commits, "(#294)") and push. Do NOT open the PR, merge or deploy. Stop at 150 turns, commit what is done and return what remains. Final report at most 1,500 tokens, English only (no Hebrew inline; point to applied.md): counts applied / partly / not applied, each case under rulings 3 and 4, acceptance output, layout problems seen, then SKIPPED and RISK.

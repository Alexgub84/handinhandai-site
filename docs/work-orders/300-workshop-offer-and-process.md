# Work order 300: apply the written lines for the workshop offer and process

Issue: https://github.com/Alexgub84/handinhandai-site/issues/300
Worktree: /Users/alexguberman/Projects/handinhandai-site/.claude/worktrees/w300 , branch feat/issue-300-workshop-offer-and-process, base origin/main. Work only here.

## Purpose
The workshop page must tell a small business owner what the workshop really gives and the whole process around it. Alex's words are in docs/decisions/DECISIONS.md (entry "2026-12-23, what the workshop gives"). All Hebrew is already written: docs/work-orders/300-lines.md, entries L1 to L36 plus notes N1 to N5. You write no Hebrew.

## Rulings (settled)
1. Apply L1 to L36 exactly: each `Old:` string is replaced by its `New:` string character for character; each new item goes where its entry says, in the same object shape as its neighbours.
2. N1 (which video sits where): take the swap. The frame in the section with id `video` shows the talking video (`videos.talk`), and the frame under "who teaches" shows the screen recording (`videos.build`), each with the caption and placeholder text its L entries give. Swap the two data references and their analytics labels only; the frames, classes and order of sections stay as they are.
3. N2: the two new "what you get" items reuse existing icon keys as the lines file proposes. No new icon.
4. N3: the title stays as it is.
5. N5: the sharing picture is not touched in this order.
6. No CSS, no new element type, no class change. If a new item needs markup the page does not already repeat for its list, stop and report.
7. Tests: update tests/workshops.spec.ts for every string it asserts that changed, and add assertions for: the main headline no longer contains the old "one evening" wording; the timeline has one more stop than before and the new stop's title; the included list has the reviewed-specification item; no Latin "Claude" in the page's visible text except inside attributes. There is NO Playwright browser on this Mac right now and you must not install one: write the tests carefully, they will run in CI. Do not claim they passed.
8. Docs in the same commit: a dated entry in docs/analytics/site-changes.md naming what a visitor now reads differently and that one timeline stop and list items were added (section ids unchanged); update the workshops section of CLAUDE.md or README only if a statement there became false.
9. Static page: no mixed-version or live-data question.

## File map
src/pages/workshops.astro, src/data/workshops.ts, src/lib/workshops-view.ts, tests/workshops.spec.ts, docs/analytics/site-changes.md, docs/decisions/DECISIONS.md (already edited, commit it), docs/work-orders/300-lines.md and this file (commit both), CLAUDE.md

## Acceptance
1. `npm run build 2>&1 | tail -20` exits 0 (includes astro check and the right-to-left check).
2. A script check on dist/workshops/index.html, output pasted in the report: every `New:` string of L1 to L36 is present (after HTML entity decoding); no `Old:` string that was replaced is still present; `grep -c "Claude"` on the visible text is 0.
3. `npx tsc --noEmit -p . 2>&1 | tail -5` or the repo's own type check for the spec file shows no error in tests/workshops.spec.ts.

## Limits
Commit (Conventional Commits, "(#300)") and push. Do NOT open the PR, merge or deploy. Stop at 150 turns. Final report at most 1,000 tokens, English only: acceptance output, any L entry that could not be applied exactly and why, then SKIPPED and RISK.

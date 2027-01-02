# 351-b: film badges on /plumbing show the films' real lengths (issue #351)

Source: Alex, docs/decisions/DECISIONS.md entry "2026-12-30 (third)", item 5: "Film badges say 30 and 15 seconds; the files run about 48 and 40."

## Change
- `src/data/plumbing.ts` (about lines 119 and 152): the orders film badge says 48 seconds, the operations film badge says 40 seconds. Keep the existing Hebrew wording, change only the number.
- Any test or fixture that asserts the old numbers is updated in the same commit.
- One dated line in `docs/analytics/site-changes.md`.
Nothing else. No CSS, no markup, no other copy. Films unchanged.

## Rulings
- Whole seconds rounded down: 48 and 40 (measured 48.5 and 40.2 with `ffprobe -v error -show_entries format=duration -of csv=p=0 public/videos/<file>.mp4`).
- Text-only change: exempt from the red-test rule. No server piece, no mixed-version question.
- Client anonymity: no client or product name in branch, commit or PR text.

## Acceptance
1. `ffprobe` on both films, floor of each equals the number in its badge (fails if a badge says anything else).
2. `npm run build` passes.
3. `npm run test` passes (fails if a spec still expects 30 or 15).

## Git
Worktree `.claude/worktrees/w351b`, branch `fix/issue-351-film-badges` off `origin/main`. Commit `fix: plumbing film badges show the real film lengths (#351)`. Push. Do not open the PR.

## Limits
Stop at 150 turns: commit what is done and return what remains. Report at most 1,500 tokens: files touched, the three acceptance results, SKIPPED, RISK, Not done.
Last instruction: list every other place on the site that states a length or count a real asset contradicts, each as fixed or left with the reason. Do not fix them.

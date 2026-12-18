# Work order 285: four new test sections on the rented-GPU guide

Issue: #285. Base: main. Branch: `feat/issue-285-gpu-guide-four-sessions`.

## Purpose and reader

`/articles/hebrew-model-on-rented-gpu` is a running record of Alex's
local-model tests. The reader is an Israeli who builds with AI tools, on a
phone, often returning to see what is new. Each test session is one
self-contained dated section: what was tested, how, what came out, cost and
time. Two criteria from Alex (DECISIONS.md, 2026-12-18): easy to read,
informative.

## His words

Alex, 18 Dec 2026, in the onprem-ai session, verbatim: "Tramsfer all data to
hand in hand ai site process". In this session, pointing at the issue:
"285 issue".

## What to build

Append four dated sections to the guide, in date and run order, after the
PDF-test section, using the `model-test-log-article` skill's per-run template
exactly as the ten existing sections use it:

1. Office mailbox test
2. Questions about one company's documents
3. Email run 1: the model writes the whole agreement (a failed attempt; its
   own section, told as a failure)
4. Email run 2: the model picks the items, a program does the sums

Facts, source reports, usable images, the spend line and the list of what
may and may not be said come from ONE file and nowhere else:
`~/Projects/onprem-ai/docs/handoff/2026-12-18-site-handoff-tests-5-to-7b.md`.
A fact that is not in that file does not go on the page. Its may-not-say
list binds.

Update with the new sections, in the same change: the top summary (count of
runs, latest run, what was tested), the cost total (the hand-off's spend
line is the source; the headline stays a billing-console figure, per the
18 Dec amendment), `lastVerified`, the frontmatter `parts` (one per new
section, same id pattern `run-YYYY-MM-DD-slug`), images with width and
height and Hebrew alt text, and `docs/analytics/site-changes.md` (one dated
line). If the companion skill's version or the README page-structure list
must change under the skill's own rules, do it; if not, leave them.

## Rulings that bind

- Load and follow `model-test-log-article`, `hebrew-article`, `hebrew-voice`.
- Write each section in Hebrew from the facts. Think in Hebrew; do not draft
  in English and render. The existing run sections are the voice to match:
  numbers first, plain verbs, short.
- No internal file paths, test ids, repo names or session names on the page.
- No client, company or person named unless the hand-off file says it may be.
- No em dashes. No closing aphorism per section. No sentence where the text
  talks about itself. One gender for each product name throughout.
- No time estimates anywhere.
- No new visual element and no CSS: existing template elements only.
- Page description stays under 155 characters.
- Add to `docs/decisions/DECISIONS.md`, under a `## 2026-12-18` heading for
  this work: his two quotes above, and this line: Alex, 18 Dec 2026, asked
  whether to run a blind test on the GPU guide or rewrite it now: "One"
  (the blind test first; the winner rewrites the whole guide; issue #284).

## File map

- `src/content/articles/hebrew-model-on-rented-gpu.md`
- images under the folder the existing run images use (copy from the paths
  the hand-off names; optimise as the existing ones are)
- `docs/analytics/site-changes.md`
- `docs/decisions/DECISIONS.md`
- `docs/work-orders/285-gpu-guide-four-sessions.md` (this file, committed)
- only if the skill's rules require: `README.md`, `src/data/skills.ts`

## Acceptance

1. `npm run build` exits 0 (type check, article checks, RTL check).
2. `grep -nE "onprem|docs/handoff|\.jsonl|session_|—" src/content/articles/hebrew-model-on-rented-gpu.md` prints nothing.
3. `npm run test` on CI is green on the PR.

## Out of scope

Rewriting any existing section. The blind test (#284). The skill card. The
zero-reach tracking question on the dated sections. Any design change.

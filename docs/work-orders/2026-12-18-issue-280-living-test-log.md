# Turn the rented-GPU guide into a living, per-run test log, with a skill that fixes its structure

## Intent
`/articles/hebrew-model-on-rented-gpu` currently covers only the 15 Dec run.
It is rewritten so a returning reader sees, at the top, a short always-current
summary (what's been tested, latest result, total spend, last-updated date),
then the experiment description, then the companion skill hand-off, then one
self-contained H2 section per test session, in date order, each with what was
tested, how, what came out, cost/time, and result images where they exist. A
new skill fixes this shape so each future run (still arriving from the
onprem-ai session) gets added the same way, and the two article-writing
skills point to it.

## Design (DRAFT — manager already ruled most of this; carrying it forward)
Round 1 uses only existing article primitives — H2 + `parts` frontmatter,
`lastVerified`, lists, plain-Markdown images — no new CSS/component. **New
runs append at the end (oldest first), not inserted after the description.**
Lean, stated per the manager's "decide and say which": `check-articles.mjs`
only checks that each `parts[].heading` matches an H2 in document order and
ids are unique — it enforces no position. Appending means every future
hand-off from onprem-ai is a pure addition (new H2 + one new `parts[]`
entry at the end) with zero risk of disturbing `handoffAfter` (anchored by
id, not index) or any earlier section. "What's new" is answered by the
top summary stating the latest run's date/result, not by section order.
Invariant: every fact on the page traces to a dated onprem-ai file (named in
the PR body); no platform/test fact from recall.

**Runs to render, oldest first (sourced from `onprem-ai/docs/reports/2026-12-17-all-runs-report.html` and `2026-12-18-test4-pdf.html`, costs/times verbatim from those reports — do not re-derive):**
1. 2026-12-15 — First live run — $1.44 ($1.11 machine + $0.33 OpenRouter judge) — ~50 min active
2. 2026-12-16 — Night run — $1.01 — ~61 min active
3. 2026-12-16 — Test 3 (Stage 1) — $0.81 — ~48 min active
4. 2026-12-16 — Whisper comparison (ivrit.ai vs current) — $0 — ran on the Mac, no GPU rental
5. 2026-12-17 (night) — Image test 1 — $0.58 — ~35 min active
6. 2026-12-17 — Xpand replay diagnosis — $0.41 — ~25 min active
7. 2026-12-17 (afternoon) — Image test 2 — $0.43 — ~26 min active
8. 2026-12-17 to 18 — Image run 3 (attempt 1: network fault, 0 images, $1.46, ~1h28m; attempt 2: torchsde fix, 36/36 images, $0.95, 56m54s) — combined $2.41
9. 2026-12-18 — Test 4: PDF creation/reading/editing — $0.75 — ~45 min active (0.7531h)

Sourced total across these 9 sections is **$7.84**, not the "$6.70 / seven
runs" figure given in the task brief — see Open questions; do not silently
pick one, the summary-box number must trace to a file, not a recollection.

**No internal paths/test ids/repo names from onprem-ai, no portrait edits** —
already-shipped original article has none of these; keep it that way across
every new section.

**Per-run section template (put this verbatim into the new skill's SKILL.md — it is also the hand-off shape the onprem-ai session will fill in for every future run):**
```
---
# one entry appended to the article's frontmatter `parts:` list
- id: "run-YYYY-MM-DD-short-slug"
  heading: "<Hebrew H2 text, e.g. 'הרצה: בדיקת PDF, 18 בדצמבר'>"
---

## <same Hebrew H2 text as heading above>

**מה נבדק:** <one or two sentences, in plain Hebrew, no test ids>

**איך:** <method/setup in plain language — no file paths, no repo names>

**מה יצא:** <result in numbers a reader can use — no internal jargon>

**עלות וזמן:** <$X.XX> בזמן מכונה, כ-<N> דקות פעילות

<optional, only if a result image exists for this run:>
![<Hebrew alt text>](/articles/hebrew-model-on-rented-gpu/<file>.png)
> <Hebrew caption: מה התבקש והאם זה הצליח>
```

## File map
- `src/content/articles/hebrew-model-on-rented-gpu.md` - full rewrite: new
  top summary paragraph, `parts` frontmatter grows to one entry per run
  above (plus the existing `what-we-did`/`why-this-shape`/`the-steps` kept
  as the fixed "description" portion ahead of the per-run sections),
  `description` cut under 155 bytes, `lastVerified: 2026-12-18`.
- `public/articles/hebrew-model-on-rented-gpu/` (NEW folder) - any result
  images copied in for runs that have them (image test 1/2, image run 3,
  test 4's cover), named descriptively, never the onprem-ai original names
  if those leak a test id.
- `~/.claude/skills/model-test-log-article/SKILL.md` (NEW) - the structure
  ruling above plus the per-run template verbatim.
- `~/.claude/skills/hebrew-article/SKILL.md` - one pointer line to the new
  skill, added near its existing cross-references.
- `~/.claude/skills/article-with-skill/SKILL.md` - same, one pointer line.
- `docs/decisions/DECISIONS.md` - carry forward the uncommitted local edits
  (see exact text below) before adding anything new for this PR.
- `docs/analytics/campaigns.md` - carry forward the uncommitted local edits
  (see exact text below).

**Uncommitted text to carry into this branch (origin/main has neither — these are in the main checkout's working tree only, and a fresh worktree branched from origin/main will not have them unless copied by hand):**

In `DECISIONS.md`, under the existing `## 2026-12-17: an article on the rented-GPU Hebrew model...` section, append these 5 lines verbatim (Facebook post/reply-thread rulings, unrelated to #280 but must not be lost):
```
Alex, 17 Dec 2026, with the link https://www.facebook.com/share/p/1ABEej5jmK/ : "Review this post, check comments for people who ask how I did it, write some you can read here, and publish it with the link." Reading: his Facebook post about the rented-GPU model; find the commenters who asked how he did it; draft replies in his voice that he can read in the terminal; post them as comments with the guide's link https://handinhandai.com/articles/hebrew-model-on-rented-gpu/.
Alex, 17 Dec 2026, after three Hebrew reply drafts were pasted inside an English terminal message: "update rules: i can't read hebrew and english combination in one sentcance, you need to create it on page and do it rtl." Ruling, binding everywhere: any Hebrew text he is asked to read or approve (a reply draft, a post, copy, a message) goes on a local HTML page, right-to-left, in its own block, never inline inside an English sentence or message; the terminal message says what the page holds and ends with its link.
Alex, 17 Dec 2026: "peope who asked how we need to publish an article". Reading: the replies go only to the commenters who asked how he did it, and each reply carries the guide's link.
Alex, 17 Dec 2026, on the three Hebrew replies page: "good replay". Ruling: post the three replies as written (with any edit he saved on the page).
Alex, 17 Dec 2026, after the three replies went up: "We need to continue to answer the post as we comment to answer different comments." Reading: the post stays open as a campaign; new comments are re-read on a schedule (the fb-post-replies 30-minute re-check, through the extension in Brave), new askers get a reply with the guide's link, and the other kinds of comments get drafts he reads on the RTL page before anything goes out.
Alex, 17 Dec 2026, after a half-hourly re-read was scheduled: "No, I didn't ask you to set up a reread every half hour. I asked you to report a node cron job. I asked you to comment now for relevant questions about how I did this." Ruling: the schedule is cancelled; no recurring re-read without his word. The job is one pass, now: read the comments, answer the ones asking how he did it, with the guide's link. The earlier reading of "continue to answer the post" as a standing campaign is withdrawn.
```
Then **replace** the old heading+body `## 2026-12-18: update the site page and its skill with the latest findings` (the two-quote version, now stale) with the already-drafted `## 2026-12-18: the rented-GPU guide becomes a living page of the local-model tests, with a skill that fixes its structure` section — run `git -C /Users/alexguberman/Projects/handinhandai-site diff origin/main -- docs/decisions/DECISIONS.md` in the main checkout to copy its exact current text; this section already records the issue #280 decision, carry it verbatim, do not redraft it.

In `campaigns.md`, append these 3 lines verbatim at end of file:
```
- 2026-12-10: Meta verification skill post (comment-or-DM, no link, picture) submitted to קלוד קוד ישראל - וייב קודינג (27.6k), pending admin approval. Campaign ledger ~/.claude/fb-group-posts/meta-skill-2026-12/.
- 2026-12-10: same post live in פיתוח אפליקציות (7.3k), no approval needed. Alex overrode the one-group-a-day pacing after being told.
- 2026-12-11: same post in מפרגנים כחול-לבן (11.6k, live), Claude Code IL (13.9k, pending admins), קלוד ישראל (29.8k, pending admins). בינה להשכיר allows promotion only in its Wednesday thread, not posted. Alex overrode pacing again ("post it in more groups").
```

## Acceptance criteria
- `npm run build` - exits 0 (astro check, `scripts/check-articles.mjs` parts/heading sync, `scripts/check-rtl.mjs`, astro build all pass on the rewritten article).
- `grep -riE "onprem-ai|run-log|REPORT\.md|syn_[0-9]+|gold_[0-9]+|/Users/|results/2026-12" dist/articles/hebrew-model-on-rented-gpu/index.html` - prints nothing (no onprem-ai path, test id or repo name leaked onto the built page).
- `node -e "const m=require('fs').readFileSync('src/content/articles/hebrew-model-on-rented-gpu.md','utf8').match(/^description: \"(.*)\"\$/m); console.log(Buffer.byteLength(m[1],'utf8'))"` - prints a number under 155.

Static page, no live data: the summary box's numbers are baked at build time
from this article's own frontmatter/body, not fetched — "last updated" means
`lastVerified`, not a live timestamp. Mixed-version risk: none — this is one
Astro content file plus static images, no client JS added, nothing to get
out of sync between a cached page and a new deploy beyond Astro's normal
rebuild-on-deploy.

## Out of scope
- Any CSS file, any new component, any "latest" badge or summary card as a
  visual element — Round 1 is existing primitives only.
- The homepage, `/stats`, any other article.
- Publishing `model-test-log-article` to the public claude-skills repo or
  bumping `src/data/skills.ts` — it is an authoring tool for this repo's own
  sessions, not a public companion skill like `self-hosted-llm-setup`.
- `self-hosted-llm-setup`'s own SKILL.md content (separate skill, not touched
  by this order).
- Alex's own face / portrait images in any run's result images.
- Re-deriving run costs/times from raw JSON — use the two HTML reports named
  above; if a run here is missing a fact, say so rather than computing it
  from `timings-index.json` by hand.

## Open questions
- The task brief says "seven runs, total about $6.70." The two onprem-ai
  reports read directly give 9 dated sections totalling $7.84 (or 7 report
  headers totalling $7.09 if Night-run+Test-3 count as one and Image-run-3's
  two attempts count as one, matching the all-runs-report's own grouping).
  Manager should confirm which grouping/total the summary box states —
  do not let the builder silently pick one.
- Whether the ivrit.ai Whisper comparison (ran on the Mac, $0, no GPU) gets
  its own section or a one-line mention inside another section — it is not
  a rented-GPU run, so it sits oddly in a page about rented-GPU tests.

## Rulings (manager, 2026-12-18, settle the open questions; the alternatives above are withdrawn)

1. Grouping: one section per dated attempt, as Alex said ("specific
   sections that broke down sessions for each attempt"). Nine attempts
   are nine sections; Night-run and Test-3 are two sections, the two
   Image-run-3 attempts are two sections. The summary's total is the sum
   of the nine per-section costs as read from the two reports, written
   to the cent. The page today says about 6.70 USD; the PR body states
   the old figure, the new figure and why they differ (sections the old
   page folded together). The verifier re-adds the nine figures.
2. The ivrit.ai Whisper comparison (Mac, 0 USD, no GPU) gets no section
   of its own. One short paragraph inside the section of the run it was
   compared against, saying it ran on the Mac at no cost. The page's
   subject stays the rented GPU.
3. Order of sections: append at the end, oldest first, as drafted. The
   summary at the top names the latest run's date and result.

## Rulings amended (manager, 2026-12-18, after the onprem-ai session corrected the facts; these replace rulings 1 and 2 above)

1. Total cost: the headline total is the billing console figure, not a
   sum of per-attempt estimates. Write "כ-8 דולר" (7.95 USD: 6.84 billed
   on the current machine since the night of 15 Dec including hibernated
   hours, plus 1.11 on the earlier machine for the first run), plus about
   0.33 USD of cloud judge calls on the first run, stated separately. One
   clause says the total is the console figure and includes the hours the
   machine spent hibernated. Each attempt keeps its own estimate (active
   minutes at 1 USD an hour): first run 1.11, night run 1.01, test 3 0.81,
   image test 1 0.58, app-replay diagnosis (17 Dec morning) 0.41, image
   test 2 0.43, image run 3 attempt 1 1.46 (zero images), attempt 2 0.95,
   PDF test 0.75. The 6.70 on the page today is wrong; the PR body says
   so. The verifier checks the nine estimates against the two reports and
   the total against this ruling.
2. Attempts: nine machine attempts as listed; the app-replay diagnosis is
   its own attempt, not part of image test 1.
3. Whisper: its own dated entry (16 Dec), in the same list, in date order,
   marked as the one test that did not use the rented card: the ivrit.ai
   fine-tune against stock Whisper on three Hebrew recordings, on the Mac
   (CPU/MPS, on purpose), 0 USD. Not a paragraph inside a GPU run. Ten
   sections in all.

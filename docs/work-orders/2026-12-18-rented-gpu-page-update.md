# Update the rented-GPU article and its companion skill with the 16-18 Dec findings and images

## Intent
`hebrew-model-on-rented-gpu` (published 17 Dec, after run 1 only) is rewritten
in place with everything that happened since: test-3's speed/concurrency/
quality/injection numbers, the ivrit.ai Whisper comparison, and both image
runs (success and failure cases), with real result images copied into the
repo. The companion public skill `self-hosted-llm-setup` in
`Alexgub84/claude-skills` gets the same lessons folded into its SKILL.md and
a version bump/release. No preview to Alex first (his 18 Dec amendment): the
skill drafts it, a spelling/structure review pass runs once, then it ships.

## Design (ruled by the manager, 18 Dec 2026)
Follow `article-with-skill` + `hebrew-article` end to end, same shape as the
17 Dec original (confirmed in `docs/decisions/DECISIONS.md`, "2026-12-17: an
article on the rented-GPU Hebrew model"): this is an update, not a new
subject, so skip the demand-brief step (§2) and the publishability gates
(§3) — both already passed for this article. Keep the existing `parts`
shape (5 ids) and add one new part, `images`, for the image-generation
findings, placed after `what-went-wrong` and before `the-numbers`; it is a
new H2 heading only, not a new component, so it carries no visual-change
weight of its own.

**Content plan, by part, facts sourced per line (onprem-ai repo paths):**
- `what-we-did` / `why-this-shape`: unchanged, still accurate.
- `the-steps`: unchanged.
- `what-went-wrong`: add the 16 Dec test-3 failures — doc-8k/16k-Hebrew fail
  at every concurrency (16384-token context limit,
  `results/2026-12-16-test3/summary.md`), injection 2/24 obeyed
  (`tool_en_1`, `mixed_he_en_6`), xpand-replay timed out. Add the large
  object-swap failure (pegboard->shelving, 4 rewordings, none applied —
  `results/2026-12-17-image-test-2/REPORT.md`, `results/2026-12-17-image-run-3/REPORT.md`)
  and the Hebrew-text-in-images failure (stylised glyphs, no real word,
  repeated across three runs — same two files, `o6-hebrew-sign.png`).
- `images` (NEW part): what the image model can and cannot do. Generation
  reliable (6/6 coherent), small/local object swaps apply reliably
  (wrench->pipe cutter, pipe->drill), large/structural swaps never apply,
  Hebrew text never renders as real words, portrait edits reorient source
  images to landscape (noted, not explained). Source:
  `results/2026-12-17-image-test-2/REPORT.md`,
  `results/2026-12-17-image-run-3/REPORT.md` (o1/o2/o3/o4/o5/o6 numbers),
  `docs/run-log/2026-12-18-alex-photo-attempt-2.md` (Part 1, Alex's own
  photo — see the open question below before any of these ship).
- `the-numbers`: replace run-1-only numbers with test-3's reconciled set —
  speed ~25-31 tok/s Hebrew, TTFT ~2-8.5s at concurrency 1/4/16
  (`results/2026-12-16-test3/summary.md`); quality 24/30 (80%) against the
  cloud reference (`google/gemini-4-argon`, 12/12 on the same cases); cost
  ~$1/hour L40, total spend to date ~$5.95 across six runs plus one failed
  image attempt (`docs/decisions/DECISIONS.md`, `docs/reports/2026-12-17-all-runs-report.html`
  line 98); add the ivrit.ai Whisper finding (4.1x-5.7x faster, equal-or-better
  readability on 3 real Hebrew recordings, no WER computed — no reference
  transcript exists — `results/2026-12-16-ivrit-eval/REPORT.md`) as a short
  aside, honestly flagging the no-WER caveat, not stated as a clean win.

**Images: copy into the repo, never hot-link.** Destination convention is
new (no article has shipped an image yet) — propose
`public/articles/hebrew-model-on-rented-gpu/<file>.png`, referenced as
`/articles/hebrew-model-on-rented-gpu/<file>.png` in plain Markdown
`![alt](path)`, with a caption via the existing `> blockquote` aside
pattern underneath (no new Markdown shape). Candidate list (captions in
Hebrew, written at draft time, not here) — all from `onprem-ai`, no
hot-link, no chart drawn (none needed, these are photos not data):
- `results/2026-12-17-image-test-2/workshop-a.png` — generation example.
- `results/2026-12-17-image-test-2/lawoffice-b.png` — generation example,
  shows the repeatable "AI" text-artifact quirk.
- `results/2026-12-17-image-test-2/objswap-v2.png` — small object swap,
  applied (paired with workshop-a.png as before/after).
- `results/2026-12-17-image-run-3/o5-reword1.png` (or any one of the four
  `o5-reword*` large-swap attempts — pick one, name it as representative of
  all four failing) — large object swap, did not apply.
- `results/2026-12-17-image-run-3/o6-hebrew-sign.png` — Hebrew text
  request, garbled glyphs, labelled as a known failure.
All are result images from the image model shown as results, labelled as
such — none is a picture that carries words built for the page itself (the
house rule on HTML-built text images does not apply to these; it would
apply if the page needed a labelled diagram, and none is proposed here).

**Open fork, manager rules:** Alex's photo edits
(`results/2026-12-17-alex-photo/`, `docs/run-log/2026-12-18-alex-photo-attempt-2.md`
Part 1). His 17 Dec consent ("his own portrait may be used on the rented
card for this test") covers running the test, not publishing his face on
the public site. Lean: ship none of his own photo edits; the no-face image
list above already demonstrates both the success and failure cases. If the
manager wants one shown (e.g. `f5` vector-style, least literal), that is a
second, explicit yes to get from Alex before it goes in the PR — not
inferred from the 17 Dec test consent.

**Second fork, manager rules — image styling:** project CLAUDE.md requires
a Claude Design specimen before any visual change, but this page has never
carried an image before, so there is no existing styled primitive to reuse,
and Alex's 18-Dec instruction says explicitly not to preview the page.

Styling: ruled below in Open questions, no CSS at all.

**Companion skill (`~/Projects/claude-skills/skills/self-hosted-llm-setup/SKILL.md`):**
fold in the lessons that change the procedure, sourced from
`onprem-ai/docs/RUNBOOK-first-hour.md` and
`~/.claude/skills/onprem-model-setup/SKILL.md`: the 16384-token context
ceiling on long documents, hibernation not persisting `/ephemeral` (image
workflows must reinstall ComfyUI/venv/checkpoints every wake), the
torch/comfy-kitchen pinned-triple-last install fix, and the Tailscale-then-
floating-IP fallback sequence. Run `publish-public-skill`'s "new version of
a skill already public" path: bump `metadata.version` in the skill's own
frontmatter (currently `1.0.0`), run Gates 1-4, cut a new tag in
`Alexgub84/claude-skills`, and bump `VERSION` in
`src/data/skills.ts` (currently `"2.5.0"`) to match — that constant is what
the site's download links resolve against.

**Review pass, as its own step:** after the draft, before the PR —
`hebrew-voice` and `writing-voice` read the Hebrew and the structure (same
procedure Alex asked for on 17 Dec: "review this with other agent for
hebrew and structure"), findings recorded in the PR body, no round shown to
Alex first per his 18 Dec amendment.

**Invariant:** every number on the page traces to a dated file in
`onprem-ai`, named in the PR body — no platform/test fact comes from
recall.

## File map
- `src/content/articles/hebrew-model-on-rented-gpu.md` - rewrite per the
  content plan above: new `images` part, updated `what-went-wrong` and
  `the-numbers`, `lastVerified` bumped to 2026-12-18.
- `public/articles/hebrew-model-on-rented-gpu/` (NEW folder) - the five (or
  fewer) copied PNG files, renamed descriptively if the originals'
  onprem-ai names are not reader-facing.
- `docs/decisions/DECISIONS.md` (this repo) - append Alex's 18 Dec
  instruction and its amendment, verbatim, dated.
- `~/Projects/claude-skills/skills/self-hosted-llm-setup/SKILL.md` -
  fold in the lessons, bump `metadata.version`.
- `src/data/skills.ts` - bump `VERSION` to match the new claude-skills tag.

## Acceptance criteria
- `npm run build` (handinhandai-site root) - exits 0 (astro check, the
  article-shape check, astro build, the RTL check all pass on the edited
  article).
- `grep -oE '/articles/hebrew-model-on-rented-gpu/[^)"[:space:]]+\.(png|jpg)' src/content/articles/hebrew-model-on-rented-gpu.md | sort -u | while read -r p; do test -f "public$p" || echo "MISSING: $p"; done` -
  prints nothing (every referenced image file exists under `public/`).
- `node ~/.claude/skills/link-preview/check.mjs https://handinhandai.com/articles/hebrew-model-on-rented-gpu/` -
  run once deployed; passes the existing title/description/OG-image check
  unchanged (this update does not touch SEOHead or OG generation).

## Out of scope
- Any other article, the homepage, `/stats`, any CSS file outside
  `src/styles/home/article.css`.
- Test 4 and anything from it (not finished yet, per the task brief).
- The process-diagram (`diagramSteps`) frontmatter and the hinge
  (`handoffAfter`) — unchanged, not part of this update.
- Any CSS change, any new component
- Any of Alex's own face-edit images, unless the manager gets his explicit
  second yes (see the photo fork above).
- Deleting or renaming the existing `diagramSteps`/process content from the
  17 Dec version.

## Open questions
None. Rulings by the manager, 18 Dec 2026:
- Styling: NO CSS change at all. `src/styles/home/article.css` is out of the
  file map. The site's Tailwind preflight already sets
  `img,video{max-width:100%;height:auto}` globally and `.art-body` already
  spaces `figure` like a paragraph, so a plain `<figure><img ...><figcaption>`
  (or markdown image plus a caption paragraph, whichever the article shape
  check accepts) fits the column at both widths with nothing new written.
  The builder photographs the page at 390 and 1280 px (show-me) after the
  build; if an image or caption looks broken at either width, it STOPS and
  reports with the screenshots rather than writing a style rule. A Claude
  Design pass is not reachable from this session today (the API refuses:
  design projects moved into claude.ai), which is one more reason no CSS is
  written by hand.
- Alex's own face: none of the portrait edits from
  `results/2026-12-17-alex-photo/` go on the public page. His 17 Dec word
  covered using the photo in the test, not publishing his face. The page
  shows only the faceless results (generation, the workshop edits, the
  options comparison, the failed Hebrew sign as a failure example). The
  manager asks him separately whether to add his portrait edits later.
- Every image gets `loading="lazy"`, a Hebrew alt text and a caption that
  says what was asked and whether it worked; a model-made image is labelled
  as a result of the test, never as an illustration.

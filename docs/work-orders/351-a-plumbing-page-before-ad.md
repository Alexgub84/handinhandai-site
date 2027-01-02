# Update /plumbing before the Facebook video ad points to it (issue #351)

Alex's words: `docs/decisions/DECISIONS.md`, entries "2026-12-30 (third)" (the order) and
"2026-12-30 (fourth)" (what may be used to check the "in development" list). Cite those; do not
restate his rule from anywhere else.

## Intent

A visitor arriving from the ad sees the ad's promise under the headline, a client's
recommendation, who Alex is, how a project starts, and a feature list marked "in use today" or
"in development". The film badges tell the real length. Every button still opens Alex's WhatsApp.

## Design (DRAFT - manager decides)

### Split (more than 8 files)

- **Order 1, drawing and copy.** Claude Design specimen of the new blocks on the existing page at
  phone and desktop width; Hebrew through `~/Projects/second-brain/knowledge/alex-voice/`
  (VOICE.md, the language file, corrections.md) then `hebrew-voice`. No repo source changes.
  Blocked on: the two recommendation files, open question 2.
- **Order 2, build** from the approved specimen. The badge fix alone needs no drawing (number
  change only) and could go out first.

### Block order (proposed)

1. PageHeader (unchanged)
2. Hero: h1 / NEW ad line under the headline / WhatsApp button + who-answers line /
   NEW one strong recommendation line / scroll-to-film button
3. Chapter orders (unchanged)
4. Chapter operations (unchanged)
5. NEW feature list, strongest first
6. NEW about Alex
7. NEW how a project starts
8. Closing: closing line / NEW full recommendation (covered screenshot, full text typed under it,
   attribution) / WhatsApp button + who-answers line

Alex fixed: the line near the top button, the whole recommendation above the closing button,
about and "how a project starts" above the closing block, the line under the headline. He did not
place the feature list. Lean: after both films, so the screenshots stay the first thing below the
hero (`landing-page` skill, section 1: nothing between chapters). Fork: recommendation inside the
closing section (literal "above the closing button", lean) or as its own section before it.

### Data, not components

In `src/data/plumbing.ts`: `adLine`, `recommendation { line, fullText, attribution, image, alt }`,
`about { photo, alt, lines: [string, string] }`, `projectStart { heading, steps }`,
`features: { text: string; status: "in-use" | "in-development" }[]` in Alex's order, and the two
status labels. The recommendation text is pasted as the client wrote it (entry third): no voice
pass, and the skill's "no `!`, no `%`" rule does not apply to it.

### Photo and two lines

The workshop page has no component to reuse; it is inline markup:
`src/pages/workshops.astro:146` (`/home/alex-cutout.webp`), `:149` (one-line byline),
`:174-177` (section "about": paragraph and vision line). Lean: reuse the same image file and put
the two lines in `plumbing.ts`; do not refactor the workshop page in this order. If the manager
wants one shared component, `workshops.astro` enters the file map and `tests/workshops.spec.ts`
enters the checks. Also available: `public/home/alex-byline-240.webp` (smaller cut of the same
photo, used by `/app-publishing`). "The two lines": lean is `:149` plus the vision line `:177`,
shown in the specimen for him to see.

### Film badges

Text only, in `src/data/plumbing.ts:119` and `:152`; rendered by
`src/components/plumbing/PhoneVideo.astro` (`.pv-badge`). Films unchanged. Lean: whole seconds
rounded down, 48 and 40 (matches what a player shows).

| File | Length | Badge today |
|---|---|---|
| `public/videos/orders.mp4` | 48.5 s | 30 |
| `public/videos/operations.mp4` | 40.2 s | 15 |

`ffprobe -v error -show_entries format=duration -of csv=p=0 public/videos/orders.mp4`
(same for `operations.mp4`). Both 1080x1920, video stream only, no audio.

### Analytics

No new button, so no new click label; `plumbing-hero-whatsapp`, `plumbing-closing-whatsapp` and
`plumbing-film-play-*` stay. New `data-track-section` values: `plumbing-ad-line` (only if the
manager wants it counted apart), `plumbing-quote-line`, `plumbing-features`, `plumbing-about`,
`plumbing-start`, `plumbing-recommendation`. Hero and closing have no id today and are not
counted: add `plumbing-hero`, `plumbing-closing`. If the picture can be tapped to enlarge, label
it `plumbing-recommendation-open`.

**Fork (manager).** Collection needs no change. But `/stats` has no plumbing card: sections and
clicks show only in site-wide top-20 lists (`functions/stats.ts:501`, `:510`), where the new
rows may never appear. The issue's "counted on the stats page" is then true in the database only.
(a) a small plumbing card like `functions/lib/workshop-funnel.ts` with its test (lean; read-only
dashboard code, a third small order); (b) accept the global lists.

### Server and mixed versions

Static page, one Pages deploy. No schema, no endpoint, no migration. No old/new client problem:
HTML and assets ship together, and the new image has a new file name. Only option (a) above
touches a Pages Function.

### Recommendation picture

Before it enters the repo (public; a commit is permanent): look at it at full size and confirm
name and photo are covered by an opaque fill (phone markup "highlighter" is see-through and can be
reversed); re-encode to strip all metadata; export under 300 KB; neutral file name
(`public/plumbing/recommendation.jpg`); check no other private content is in frame. Never use the
two uncovered screenshots in `~/.claude/uploads`.

## File map

Existing:
- `src/data/plumbing.ts:47` (hero), `:119`, `:152` (badges), `:163` (closing) - new data blocks
- `src/pages/plumbing.astro:47-54` - block order
- `src/components/plumbing/Hero.astro` - ad line, quote line, section id
- `src/components/plumbing/ClosingCta.astro` - full recommendation above the button, section id
- `src/components/plumbing/Chapter.astro` - no change expected
- `src/components/plumbing/PhoneVideo.astro` - no change (badge is a prop)
- `tests/plumbing-film.spec.ts` - unchanged, must stay green
- `tests/page-basics.spec.ts:56`, `tests/structured-data.spec.ts:57` - already list /plumbing; run
- `README.md:110` - page structure row
- `docs/analytics/site-changes.md` - dated entry
- `docs/analytics/campaigns.md` - the ad and its link, when it is published

NEW:
- `src/components/plumbing/FeatureList.astro`
- `src/components/plumbing/AboutAlex.astro`
- `src/components/plumbing/ProjectStart.astro`
- `src/components/plumbing/Recommendation.astro`
- `public/plumbing/recommendation.jpg`
- `tests/plumbing-page.spec.ts`
- option (a) only: `functions/lib/plumbing-funnel.ts`, its test, edit in `functions/stats.ts`

Films, do not edit: `public/videos/{orders,operations}.mp4` and `-poster.jpg`.

### Design drawing

- Claude Design project "Hebrew plumbing landing page":
  https://claude.ai/design/p/fa0b0e02-3d59-406d-8a17-b483f913f8d0 (recorded in
  `~/Projects/plumbing-videos/docs/issue-238-comment-2026-12-03.md:69-74`, with the note "moving
  2026-12-14"; the live project was not opened, so its current state is unverified).
- Exports, in `~/Projects/plumbing-videos/docs/claude-design/`:
  `plumbing-landing-2026-12-04.dc.html` (untracked there) and
  `plumbing-landing-2026-12-06-film-block.dc.html`.
- A specimen for the page exists, but it is behind the live page (headline, closing line and
  who-answers line changed afterwards). Order 1 first brings it level with `src/data/plumbing.ts`.
- Nothing for /plumbing in this repo's `local/design`.

### The ad plan

**Not found.** Searched `~/Projects/plumbing-videos` with its worktrees, `~/Projects/second-brain`,
`~/.claude/decisions`, `~/.claude/fb-group-posts`, `~/.claude/plans` and recent session records.
No document holds an ad plan or an ad opening caption.

Closest text on disk, NOT established as the ad's caption: the burned-in caption of the orders
film on the page, `הוזמנו 40. בתעודה 28.`, at
`local/film/captions.he.orders-v5.json:93` (again `:210`), in the film worktree
`.claude/worktrees/chore/demo-film` of the ordering repo (full path in the drafting report).
The 14 second cuts (`plumbing-videos`, worktree `w-short-14s`, `films/short-14s/build-short.mjs:60`)
carry other captions and no 40/28.

### "In development" list checked against the agreement (entry fourth)

| Feature as Alex listed it | In the agreement | Description |
|---|---|---|
| Contractor accounts drafted from approved checklist items, warning before double billing | yes | accurate. "Accounts" means periodic bills, not user logins; the double-billing warning warns and does not block |
| WhatsApp agent turning a voice message into a task | yes | accurate |
| Worker attendance by location and tomorrow's schedule | yes | accurate. It is not an hours clock |
| Cost and profit per project on one screen | yes | accurate. Part of the figures are typed in by the office, so do not promise it is automatic |
| Tenants' warranty calls in one list | yes | accurate |

### Anonymity rules and leak points

Rules: `CLAUDE.md`, "Client anonymity" (under Homepage); `docs/handoff/case-01-construction-qc.md`
"Anonymity rules (hard)"; `case-02-construction-ordering.md` "Anonymity rules"; the
`landing-page` skill section 6; entry third ("Keep the client's name, prices and contract terms
off the page"). The signature Alex gave for the recommendation is his order and is used as given;
nothing else identifies anyone.

Check for leaks in:
- the recommendation picture (pixels, see above) and the typed text (it may name a product or
  firm; if it does, stop and ask, do not edit the client's words silently)
- image alt text and `aria-label`
- file names, branch name
- image metadata: the six page screenshots and two posters were read and carry at most pixel
  dimensions; films carry only encoder tags. The new image must be stripped
- JSON-LD (`src/pages/plumbing.astro`, `serviceLd`): add no `Review`, no `author`, no client
- meta title and description, OG image
- commit messages, PR body, this order, review pages committed to the repo
- **`docs/decisions/DECISIONS.md` has an uncommitted change in the main checkout: entry fourth
  writes the agreement's file name, which contains the client's product name. The repo is public.
  Redact the file name and path there before that entry is committed.** (Older tracked docs under
  `docs/council/` and `docs/seo/` already match those names; left for later.)

## Acceptance criteria

Order 1: the specimen link opens with every new block at phone and desktop width; Alex says yes in
words. Not verifiable by command.

Order 2 (before the first run, `local/forbidden-names.txt`, untracked, one name per line: the
client firms, products, domains and people):

- `npm run build` - exits 0
- `npx playwright test tests/plumbing-page.spec.ts tests/plumbing-film.spec.ts tests/page-basics.spec.ts tests/structured-data.spec.ts` - all pass
- `grep -riEf local/forbidden-names.txt dist/plumbing src/data/plumbing.ts src/components/plumbing tests/plumbing-page.spec.ts` - no output
- `git log main..HEAD --format=%B | grep -iEf local/forbidden-names.txt` - no output
- `python3 -I -c "from PIL import Image; im=Image.open('public/plumbing/recommendation.jpg'); print(dict(im.getexif()), 'xmp' in im.info)"` - `{} False`
- `test $(stat -f%z public/plumbing/recommendation.jpg) -lt 300000` - exits 0
- Screenshots before and after at 390 and 1440, looked at; iOS Safari (simulator or his phone)

`tests/plumbing-page.spec.ts`, written first and seen failing:

| Asserts | Fails when |
|---|---|
| each badge number equals `floor` of the duration read from the film file's `mvhd` box with node `fs` (not typed into the test) | badge stale, or a film replaced without updating it (red today: 30 vs 48, 15 vs 40) |
| the ad line is the element right after the h1 and contains 40 and 28 | removed, moved, numbers changed |
| quote line sits between the hero WhatsApp button and the first chapter | moved far from the top button or dropped |
| full text equals the data string; attribution equals Alex's string from entry third; image loads (`naturalWidth > 0`) with non-empty alt; all before the closing button in DOM order | text reworded, image 404, placed below the button |
| DOM order: chapters, features, about, start, closing | block reordered |
| features: 11 items in data order, first 6 marked in use, last 5 in development, each with a visible label | an unbuilt feature shown as in use, or an item lost |
| "how a project starts" block has no digit, currency sign or week word | a price or duration slips in |
| about photo loads; exactly two lines | broken path |
| every `a[href*="wa.me"]` has the number and prefill from `src/data/site-contact.ts` / `waMessage` | a button points elsewhere |
| the listed `data-track-section` values each exist once; old `data-track` labels still present | measurement lost |
| at 390px, `scrollWidth <= clientWidth` | the picture or list overflows |

## Out of scope

- The films and posters, their on-screen text, the six screenshots
- Project price and number of weeks
- `/workshops`, the homepage, case cards, `src/styles/home/app.css` and `tailwind.css`
- Changing any existing Hebrew line, the WhatsApp prefill, or existing `data-track` labels
- Fixing the items in the next list other than the two badges

### Same fault elsewhere (a claim the real asset may contradict) - for later

1. The two badges above (in scope).
2. Under both films, "הדגמה. כל מה שמוצג קיים במערכת." (`src/data/plumbing.ts`, `film.caption`).
   `plumbing-videos/briefs/wo-landing-page-v6-rebuild.md` (fact-check in its Design section)
   records that both films were made from mock-up rigs, not the live apps. Not re-verified
   screen by screen.
3. Third orders screenshot: label, caption and alt say the approved order was sent to the
   supplier. The picture (`public/plumbing/order-whatsapp.jpg`) shows a message sent to a party
   labelled "order recipient", and its timeline step "sent to supplier" is not yet ticked.

No other stated media length was found in `src` (the workshop video note "a few minutes" does not
render; that video is not set).

## Open questions

1. Where did you save `recommendation-whatsapp.png` and `recommendation-text.txt`?
   Recommended: the Downloads folder (not on the Desktop or there under those names when checked).
2. The ad plan is not written anywhere on the Mac. What is the ad's opening caption, word for
   word? Recommended: the film's `הוזמנו 40. בתעודה 28.`, so ad, page and film say one thing.
   The record of 23 Dec still shows his OK as owed for naming him or showing the screens
   (`second-brain/journal/2026-12-23-plumbing-companies-list.md:23`). Recommended: get his yes in
   writing before the ad goes out.
4. "Works on site without reception, iPhone and Android": the repo's records describe that for the
   site-checks app; ordering is a separate web system. Recommended: attach the line to the site
   work only.
5. The line under the films says everything shown exists in the system, and the films were built
   from mock-ups. Recommended: before paid traffic arrives, check the films against the live apps
   or soften that line.

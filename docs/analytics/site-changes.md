# Site changes log — what could move the numbers, and when

Why this file is in the repo: analytics collection started 2026-11-04, and a
usage review reading the numbers needs to know what changed on the live site
underneath them, at what date, so it can split its comparison windows at that
date instead of reading a step change as organic growth or decline. Alex,
1 December 2026: "save the point where we changed the number ... maybe we'll
have some file with different site updates so we can analyze what happened."

**The rule:** any PR that changes a page a visitor sees, a CTA, a label, or
the collector gets a line here, added in the *same* PR. Not every merged PR —
pure docs, CI, dependency-bump and internal-dashboard-only PRs stay out. If
you are not sure whether a change qualifies, ask: would a usage review need
to know this happened before trusting a number either side of this date? If
yes, it goes here.

**What belongs here:** a new page going live, a CTA or its label changing, a
redirect changing, copy a visitor reads changing, and any change to the
collector itself (schema, event logic, what counts as live vs preview,
what's fixed vs broken in the counting). All of it is read against
`docs/analytics/campaigns.md`, which records *why* traffic moved (an
announcement); this file records *what on the site* could have moved it
instead, or alongside it.

**What never belongs here:** target research, editorial drafts still in
`draft: true` (not visible to a visitor until the PR that flips them live),
and test-infrastructure or CI-only changes that touch no production code
path. A guide created as an unpublished draft gets no line here — the line
belongs to the PR that actually publishes it.

Newest first. Dates are UTC merge times, read from `gh pr list --json
mergedAt`.

---

## 2027-01-02: /plumbing rebuilt from the new drawing: new heading and button wording, film previews, no floating button (#354)

Sections in order: `plumbing-hero`, `plumbing-quote-line`, `plumbing-day`,
`orders`, `operations`, `plumbing-crew`, `plumbing-recommendation`,
`plumbing-example`, `plumbing-about`, `plumbing-start`, `plumbing-faq`,
`plumbing-closing`. `plumbing-features` is gone and `floating-whatsapp` can no
longer be pressed here. New labels: `plumbing-see-it`,
`plumbing-recommendation-more`. Put the merge date in this heading when it
merges.

**Numbers it should move:** presses of the WhatsApp buttons and film plays;
scroll depth and section reach for this page start again at this date.

## 2026-12-30 — /plumbing: feature list, about Alex, how a project starts, a client recommendation (#351)

Three new blocks between the two chapters and the closing block, so the closing
WhatsApp button now sits further down the page. New analytics sections:
`plumbing-hero`, `plumbing-features`, `plumbing-about`, `plumbing-start`,
`plumbing-closing`. No button or `data-track` label changed. Put the merge date
in this heading when it merges.

Also a new line right under the headline, one sentence of a client's
recommendation under the top WhatsApp button (`plumbing-quote-line`), and the
whole recommendation, picture and text, above the closing button
(`plumbing-recommendation`).

**Numbers it should move:** scroll depth on `/plumbing` reads lower for the same
reading, presses of the two WhatsApp buttons may change, and section reach for this page starts at this date.

## 2026-12-30: the two film badges on /plumbing say 48 and 40 seconds, the films' lengths, instead of 30 and 15 (#351)

## 2026-12-29: /workshops speaks to the owner who started and got stuck (#346)

New top line. "Who it is for" has two headed groups, the first for someone who
already started. "Who I am" links three guides and the public skills. A new
first question (also in the FAQ markup and the facts feed), a longer step 1, a
"nothing is paid on this page" line under both purchase buttons, and a smaller
photo on a phone. Five new labels: `workshops-guide-app-got-tangled`,
`workshops-guide-test-an-ai-built-app`, `workshops-guide-what-makes-a-test-real`,
`workshops-skills`, `workshops-faq-own-project`.

**Numbers it should move:** scroll depth and section reach on `/workshops` (the
page is longer), presses of the purchase buttons, and arrivals on the three
guides and `/install-skill` from this page.

## 2026-12-28: one main heading on the legal pages, and /llms.txt (#343)

On `/about`, `/terms` and `/privacy-sasha` the English heading is no longer a
second h1; the pages look the same. `/llms.txt` is new.

**Numbers it should move:** none expected.

## 2026-12-28: structured data for profiles, site name and breadcrumbs (#343)

The business and person markup name Alex's Facebook, X and GitHub profiles, the
homepage names the site, and inner pages carry a BreadcrumbList. Structured data
only; nothing visible changed.

**Numbers it should move:** none expected.

## 2026-12-28: the /workshops sign-up form takes its drawn look (#311)

The open form now has a close button (new label `workshop-signup-close`), a long
email is shown whole under its field, and the success box has no blue outline.
What is sent to the server did not change.

**Numbers it should move:** none expected; `workshop-signup-close` counts from
this date.

## 2026-12-28 — /workshops title, description and structured data (#336)

The title now says "קורס קלוד קוד פרונטלי", the description says "סדנת קלוד קוד
לעסקים (Claude Code)", and the page serves Course and FAQPage markup. Nothing
visible on the page changed.

**Numbers it should move:** search arrivals on `/workshops/`, if any; not
measured before this change.

## 2026-12-27: /workshops rebuilt from the approved drawing (#332)

New headline, title and description. New order: who it is for, who I am, what
you get, how it works, price card, questions, closing; on a phone the price card
moved from the top to after "how it works". Removed: the example-CRM headline
section, takeaways, "why come and not watch videos", who teaches, what to bring,
and both video placeholders. New labels: `workshop-seat-hero`,
`workshops-nav-who`, `workshops-faq-videos`. Retired: `workshop-hero-video`
(until the talk video is set), `workshops-nav-teacher`,
`workshops-faq-claude-code`, `-real-customers`, `-ready-made`, and the tracked
sections `workshop-what`, `-video`, `-why`, `-bring`.

**Numbers it should move:** purchase presses and `workshop-seat-hero`; reach of
`workshop-seat` on phones will drop, since the card is lower.

Same change, wording: the group line at the top and in the closing says
"סדנת בוטיק", and the community step's heading no longer says "exclusive".

## 2026-12-25: /workshops shows each date's real places, and refuses a full date (#327)

A date now reads "last places" or full (not pickable) from Sasha's live count of
sign-ups, and the hand-written "last places" note is out of the committed dates.
A sign-up to a full date, saved until now, is refused with the full-date line.

## 2026-12-25: /workshops reads its date details from Sasha (#325)

No visible change on the day it ships. From then on the dates, hours, price,
seats, place, cancellation terms and online meetings on `/workshops` come from
Sasha at each production build, so they can change with no PR and no line here:
check Sasha's records before reading a step in the workshop numbers.

## 2026-12-25: homepage shows the registered legal name under the top bar (#321)

One small text line under the navigation on the homepage: the registered legal
name and sole proprietor number, the same wording as the footer. Added for
Meta business verification, on Alex's word that it is temporary and will be
restyled. On desktop the headline sits slightly lower.

**Numbers it should move:** none expected.

## 2026-12-24: /workshops takes sign-ups (#306)

The purchase buttons open a sign-up form instead of the thank-you that saved
nothing. A submitted sign-up is stored (no payment). The privacy page says so.

**Numbers it should move:** `workshop-buy-*` now means "form opened". New:
clicks `workshop-signup-submit-*`, `-retry-*`, `-field-*`, `-privacy`;
sections `workshop-signup-success` and `workshop-signup-error-*`.

## 2026-12-23 — /workshops new question about running costs (#302)

One question added, before the cancellation one: what it costs to keep the
system running after the workshop (paid monthly to the providers, not part of
the price, no amount stated). New click label: `workshops-faq-running-cost`.

## 2026-12-23 — /workshops says what the workshop gives and the whole process (#300)

Copy a visitor reads changed: the headline now says one meeting instead of one
evening, the hero button now says to get to know Alex, and Claude is written in
Hebrew letters. The video under the hero button is now the one where Alex talks,
and the screen recording moved under "who teaches" (both still placeholders; the
`workshops-video-*` labels moved with their videos). One timeline stop was added
(the written specification) and list items were added: two under "what you get",
one under "included", one in the "why come" block, two under take-home. Section
ids are unchanged.

## 2026-12-23 — /workshops opened to Google; its click labels completed (#298)

`noindex` removed and `/workshops/` added to the sitemap. No visible change.

New click labels: `workshops-nav-take`, `workshops-nav-evening`,
`workshops-nav-teacher`, `workshops-nav-faq`, `workshops-date-<ISO date>`,
`workshops-examples`, `workshops-faq-no-code`, `workshops-faq-claude-code`,
`workshops-faq-not-finished`, `workshops-faq-real-customers`,
`workshops-faq-ready-made`, `workshops-faq-cancel`, and
`workshops-video-build` / `workshops-video-talk` (on the video players, which
do not exist until the videos are set). Kept as they were: `workshop-*`.

Reading them: the questions start open, so a `workshops-faq-*` press is as
likely a close as an open. Clicks on the header nav before this date were
recorded under the link's Hebrew text.

**Numbers it should move:** Google referrals to `/workshops` can start from
this date.

## 2026-12-23 — /workshops copy rewritten from the Hebrew and Google reads (#294)

The title, description, main headline, the line above it, both purchase buttons,
the WhatsApp button and its prefilled message, and many body lines changed
wording. Two questions were added ("what is Claude Code", "why not buy a ready
system") and the Claude subscription line now states a monthly price. The page
stays noindex and unlisted. Click labels are unchanged.

## 2026-12-23 — /workshops says the group size and both meetings' terms (#295)

The sign-up card shows up to 10 participants instead of the "not set" mark. The
online preparation meeting now reads one hour and mandatory, and the follow-up
reads one hour one on one, online, in every place the page mentions it.

**Numbers it should move:** none expected (the page is unlisted); split any
workshop click comparison at this date.

## 2026-12-23 — /workshops: price shown, take-home block added (#292)

The card and the phone bar show the price (890 shekels, VAT included), and the
"why come" section has a new block on what participants take home. No new
section id and no new click label.

## 2026-12-23 — /workshops: new layout, purchase button, list of dates (#292)

Still unlisted and noindex, not deployed by this change. One-page course layout
with a sign-up card, a list of dates to pick from, and a purchase button in
two places (card, closing block) and a phone bar button that goes to the dates. No payment link is set, so a
press shows a thank-you and charges nothing.

New click labels: `workshop-buy-card-<date>`, `workshop-buy-closing-<date>`
(`<date>` is the picked `YYYY-MM-DD`, `none` when no date is open),
`workshop-bar-to-dates` (the phone bar button: scrolls to the dates, not a
purchase press), `workshop-ask-card`, `workshop-ask-closing`,
`workshop-ask-thanks` (the card's WhatsApp button after a press),
`workshop-hero-video`. `workshop-seat-header` stays. Gone:
`workshop-seat-hero`, `workshop-seat-card`, `workshop-step-1` to
`workshop-step-6`.

**Numbers it should move:** none until the address is shared.

## 2026-12-22 09:47 UTC — /workshops rebuilt: one evening, build a CRM (#288)

Still unlisted and noindex, not deployed by this change. One in-person evening
replaces the several-workshops chooser and its form. Two WhatsApp seat buttons.
New click labels: `workshop-seat-header`, `workshop-seat-hero`,
`workshop-seat-card`, `workshop-step-1` to `workshop-step-6`.

**Numbers it should move:** none until the address is shared.

## 2026-12-18 — the rented-GPU guide gains four dated test sections: office mailbox, company documents, and two email attempts (#285)

**What changed:** `/articles/hebrew-model-on-rented-gpu` grows from ten to
fourteen run sections, appended in date order, with two new sample images
(one wrong agreement, one correct). The top summary, the headline cost (about
11 USD) and the description move with them. No CSS or component change.

One existing section also changes: the PDF-test section (18 Dec) stated the
cause of four failed answers as a server decoding setting, "not yet handled";
it now states the corrected cause, the allowed answer length, with the four
answers fixed once the limit was raised. Only that sentence changed.

**Numbers it should move:** four new part ids, so per-part reach on this
guide has four new rows from this date; reach on the last of them shows how
far returning readers scroll.

---

## 2026-12-18 — the rented-GPU guide becomes a living test log: ten dated run sections, a summary at the top, the cost total corrected (#280)

**What changed:** `/articles/hebrew-model-on-rented-gpu` is restructured as a
page a reader can come back to: an always-current summary first (what was
tested so far, the latest run, the total), the setup description and the
skill hand-off as before, then one H2 per test session in date order, nine
on the rented card and one Whisper comparison on the Mac. The headline cost
moves from the page's earlier "about 6.70 USD" (a per-run estimate) to the
billing console's figure, about 8 USD including hibernated hours, with each
run's estimate kept beside it. The page description is shortened to 139
bytes for link previews. No CSS or component change.

**Numbers it should move:** per-part reach on this guide (new part ids, one
per run, replace the earlier part set, so per-part rows restart at this
date); dwell on the page should rise if returning readers use it as a log.

---

## 2026-12-17 — new guide `/articles/hebrew-model-on-rented-gpu` goes live, carrying the fifth skill `self-hosted-llm-setup`; `VERSION` moves to `v2.5.0` (#275)

Alex, 17 December 2026: "I need you to use this data and the skills we have
to create an article that explains what we did ... just like we did for
other articles." On the article's purpose: "it's not to advertise this ...
it's just to describe what I did for people who are interested to learn
how to set it up" — the page is a first-person account with no pitch.

A new Hebrew guide publishes with `draft: false`: a first-hand account of
running `DictaLM 3.0 24B` on a rented GPU with `vLLM`, in a new cluster,
`model-infra`. `VERSION` in `src/data/skills.ts` goes 2.4.0 to 2.5.0, which
moves the download button on all five skill-carrying guides and every row
on `/install-skill` in one build — the same kind of change as the
2026-12-08 entry below. `Alexgub84/claude-skills` tagged `v2.5.0` and
`self-hosted-llm-setup.zip` was confirmed with `curl -sIL` returning HTTP
200 before this PR flips the article live, per issue #275, Ruling 9.

**Numbers it should move:** a new entry in `/stats`'s "Per guide" card for
this path, with its own 5 declared parts; the GitHub download count for
`self-hosted-llm-setup.zip` starts from zero on this guide and is shared
with no other guide (the first skill with no sibling, same shape as
`test-strategy`'s own entry).

## 2026-12-08 — every skill download link moves to `v2.4.0`, carrying `test-strategy` 1.1.0 (no issue, ordered directly)

Alex: *"update the skill to be complete and upload it to the site."*

`VERSION` in `src/data/skills.ts` goes 2.3.0 to 2.4.0, which moves the
download button on all four skill-carrying guides and every row on
`/install-skill` in one build. The skill itself gained the corrections a
third codebase forced on it, all of which had been producing a confident
zero rather than an error: a product with no screen now gets the loop
spelled for it, the import matcher accepts both quote styles and
`require()`, test helpers stop counting as product modules, the orphan check
reads a repository's own folder-named convention, and the scenario sweep
counts inbound handlers.

The tag is `v2.4.0` rather than `v2.3.0` because `v2.3.0` was cut earlier
the same morning for the Meta guide's stuck-in-review section and this work
is not in it. Releases are immutable, so the next number is the only correct
one.

**Numbers it should move:** none on the page side — no copy, CTA, label or
page structure changed, only the version inside the four download URLs. On
the GitHub side every asset's download count restarts at zero under the new
tag, which is why the dashboard sums `download_count` across all releases
rather than reading the latest one. A drop in a per-guide download figure on
this date is the tag moving, not readers losing interest.

## 2026-12-08 — `get-verified-for-whatsapp-cloud-api` gets a new part on the stuck-in-review route; skills VERSION to 2.3.0 (#269)

Alex ordered it directly on the work order for this issue: *"Yes, of course,
add this."* (8 Dec 2026). A visitor-facing section, "מה עושים כשהבדיקה נתקעת
מעבר לזמן הסביר," added to the guide between the procedure and Cloud-API
parts — the AI business assistant route versus the automated support form,
one question per message, asking for a specialist transfer, and never
resubmitting while a review is in progress. The guide's `parts` list grew by
one (`stalled-review`), so a usage review reading its per-part funnel sees a
new row start from zero on this date, same as every other part. The
hand-off card's download link moved to `v2.3.0` (`meta-whatsapp-cloud-api`
2.3.0 on the public skills repo, which now carries the same route) — no
`data-track` label or asset filename changed, only the version in the URL.

## 2026-12-07 — `what-makes-a-test-real` published, rewritten to teach, and moved onto its own skill `test-strategy`; skills VERSION to 2.2.0 (no issue, ordered directly)

Alex ordered it directly: *"first, update this skill on the skill article and
update the article; we have a skill for this as well."*, and then *"close the
article and publish it, and update the text so it will teach a person."*

Four visitor-facing changes in one PR:

1. **The guide goes live.** `draft: true` to `draft: false` on
   `what-makes-a-test-real` — it existed in the repo since 2026-12-06 but was
   never served. This is the first day it is reachable or indexable at all.
2. **The body was rewritten to teach rather than define.** Three new parts: the
   four holes a screen never shows, why an AI agent writes a thousand
   overlapping tests and how to stop it, and the one question to ask about every
   outside connection. Two old parts folded in (`the-time-bill`,
   `when-a-mock-lies`), one demoted to an H3 (`how-tests-divide`). The declared
   `parts` list therefore changed completely, and so did the matching `parts`
   array in `functions/stats.ts` — **every per-part number for this guide starts
   from zero on this date**, and the old part ids (`what-is-a-scenario`,
   `the-time-bill`, `when-a-mock-lies`) will never be reached again.
3. **The hand-off card now offers a different skill.** `test-strategy` instead of
   `test-an-ai-built-app`, so the download `data-track` label changed from
   `skill-handoff-download-test-an-ai-built-app` to
   `skill-handoff-download-test-strategy`, and the guide's GitHub asset in
   `functions/stats.ts` changed from `test-an-ai-built-app.zip` to
   `test-strategy.zip`. This guide no longer shares an asset with
   `test-an-ai-built-app`, so from today its downloads line reads as its own
   count instead of a shared one — and the shared count on the
   `test-an-ai-built-app` guide stops being shared too.
4. **Every skill download link on the site moved to `v2.2.0`**, the tag that
   first carries four assets. All four were republished under it, so no link
   anywhere still points at `v2.1.0`.

**Numbers it should move:** a new path appears in the per-page table from this
date (`/articles/what-makes-a-test-real`) with no history before it. The
`test-strategy.zip` download count starts at zero on 2026-12-07 and is the
cleanest single-guide download figure the site has, since no second guide
shares it. Expect the `test-an-ai-built-app.zip` count to grow more slowly from
today, because one of the two guides feeding it stopped feeding it. Do not read
either as a trend before a full week has passed.

## 2026-12-07 — meta-whatsapp-cloud-api guide: preflight step added, skills VERSION to 2.1.0 (no issue, ordered directly)

`/articles/get-verified-for-whatsapp-cloud-api`'s process diagram and its
"מה קורה מרגע שנכנסים ל-Security Center" numbered list both gained a new
first step: the skill now checks the business website itself with a
preflight script before the Meta wizard opens, instead of only guiding the
reader through the wizard. `lastVerified` moved to 2026-12-07. `confirm
domain verification needs no document` line added to the channel-choice
step (step 5), matching the skill's corrected five-channel list.
`src/data/skills.ts`'s `VERSION` moved to `2.1.0` for the skill's own v2.1.0
(the preflight script, five confirmation channels, corrected 14-business-day
timing) — **not yet confirmed live**: no `v2.1.0` release exists in
`claude-skills` as of this change (see the code comment on `VERSION`), so
the three download links point at a release that 404s until that tag is cut
separately. Ordered by Alex directly, 7 Dec 2026 — "the skill is not
specific about my issue and my site... Not allowed [to only] guide, [it
must] do it by itself"; no GitHub issue, per his own rule on approving
tickets.

**Numbers it should move:** none expected beyond the per-part funnel for
this guide's `procedure` part, which now wraps one additional sentence at
the top — reach/dwell on that part should be unaffected since the section's
`id` and heading did not change.

## 2026-12-06 — new guide `what-makes-a-test-real`, second guide on the `test-an-ai-built-app` skill, skills VERSION to 2.0.0 (issue #261, issue #248)

A sixth guide, `/articles/what-makes-a-test-real` ("what a test is and what
it proves, how tests divide, what a scenario is, the sabotage check, run-time
cost, when a mock lies"), ships **as `draft: true`** — no line here yet
changes a visitor's view, since a draft renders nowhere in production; this
line exists so the PR that later flips it live needs no further site-changes
entry of its own, only a note that the flip happened. It shares the
`test-an-ai-built-app` skill and release asset with the existing guide of
that name, so `functions/stats.ts`'s per-guide "downloads from GitHub" line
for both guides will read as shared once both are live, the same shape the
two store-publishing guides already have. `src/data/skills.ts`'s `VERSION`
moved to `2.0.0` for the skill's own v2 (thirteen steps, up from eleven) —
**not yet confirmed live**: no `v2.0.0` release exists in `claude-skills` as
of this change (see the code comment on `VERSION`), so the three download
links point at a release that 404s until that tag is cut separately. The
existing `test-an-ai-built-app` guide's body gained one sentence naming a
real login/session as part of what a real end-to-end test includes, matching
the v2 skill's new explicit login step.

---

## 2026-12-06 — /plumbing headline and meta description rewritten (#259)

The `<h1>` (`hero.whatWeDo`) and `meta.description` both changed, in two
steps. First, `meta.description` was rewritten off the retired v4
eight-step story ("שמונה שלבים... ביד") to describe the current two-chapter
page. Then a second reader caught a "label: explanation" colon skeleton
repeated on both the h1 and the description — both rewritten again as
single flowing sentences, no colon, still opening with the search phrase
"מערכת ניהול לחברת אינסטלציה" (issue #238 — the page's findability depends
on this phrase in both). Final h1: "מערכת ניהול לחברת אינסטלציה שמראה מה
הזמנת ומה באמת הגיע, מה הצוות התקין ומה כבר נבדק." Final description:
"מערכת ניהול לחברת אינסטלציה עם צילומי מסך אמיתיים מניהול הזמנות ובקרת
התקנות באתר, ושני סרטונים קצרים שמדגימים איך זה עובד." No CTA, button, or
section changed — text only.

## 2026-12-06 — /plumbing film blocks read as videos: heading, play button, duration badge, bigger frame (#257)

Both `/plumbing` film blocks (orders, operations) changed shape: a heading
with a film icon now sits above each iPhone-style frame (`הסרטון: <chapter
name>`), the frame itself is now as wide as the screenshots' content column
on phone and ~420px on desktop (previously a small 240px mock), and until a
visitor presses play the frame shows a centred play button plus a duration
badge (`סרטון · 30 שנ׳` / `סרטון · 15 שנ׳`) with no native video controls —
controls appear, and a subtle accent ring marks the frame, only once
playback actually starts. Alex, 6 Dec 2026 (issue #257): "the video isn't;
I think it could be more visible... the video should be more clear that
this is the video." Play buttons carry
`data-track="plumbing-film-play-orders"` / `-operations` so the dashboard
can count plays.

## 2026-12-05 — WhatsApp CTA copy changed site-wide: one short line instead of the who-answers disclosure (#255)

Every WhatsApp CTA's accompanying note (`WhoAnswersNote.astro`), the floating
button tooltip, the contact-card badge, and the `/plumbing` closing heading
changed. The longer "Alex answers personally, not an automatic helper" style
disclosure is gone; CTAs now carry the single short line `דברו ישירות עם
אלכס`, and the `/plumbing` closing heading changed from a "write to us"
question to `רוצים לראות איך זה יכול לשפר את העבודה אצלכם בחברה?`. Alex,
5 Dec 2026 (issue #255): "you don't need to write that I'm answering and not
automatic something... something simple, talk to Alex."

**Numbers it should move:** none expected in volume — same CTAs, same
destinations, shorter copy next to them. If click-through on any WhatsApp CTA
or the `/plumbing` closing button shifts after this date, this is the change
to check against.

## 2026-12-05 — homepage footer states the registered business name and phone as text (no issue, ordered directly)

The footer's bottom line now reads "... גוברמן אלכס (אלכס גוברמן), עוסק פטור
323227199 · טלפון 054-634-0926" instead of stopping at the osek number.
Reason: Meta business verification was rejected because it could not match
handinhandai.com to the registered business name "גוברמן אלכס" (surname
first, matched as a literal string), and offered the phone route instead,
which needs the number visible as plain text on the site. Ordered by Alex
through another session on 2026-12-05 for that verification; no GitHub
issue, per his own rule on approving tickets.

**Numbers it should move:** none expected on visitor-facing metrics — text
added to an already-present footer line, no layout, CTA, or link changed.

## 2026-12-04 — /plumbing rebuilt as two product chapters with real screenshots (#250)

The page a visitor sees changed substantially: the eight-chapter "by hand
today" story (chapter letters, the evidence-numbers band, the first-week
steps) is gone. In its place, ported from an approved Claude Design
specimen: a hero with a new secondary button that scrolls to the first
chapter's film, two chapters (ordering/supply chain, construction-site
checklist control) each showing three real product screenshots with a
label and caption, then the chapter's existing phone-framed demo film, and
a shorter closing block. The hero's WhatsApp prefill text and the closing
CTA's text also changed to match the specimen. Expect any funnel comparison
spanning this date to split here — `data-track` labels on the WhatsApp CTAs
are unchanged (`plumbing-hero-whatsapp`, `plumbing-closing-whatsapp`), but
the per-chapter content and the page's scroll depth shape are new.

## 2026-12-03 19:58 UTC — /plumbing becomes findable for its winnable query (#242)

The page a visitor sees did not change — no layout, chapter, or video
content moved. What search engines and assistants read did: `<title>`,
the meta description, the Service JSON-LD `name`, and the hero's
one-sentence thesis (now the page's first `<h1>` — the page previously had
none) all changed wording to carry the primary query the page's keyword
brief found winnable, מערכת ניהול לחברת אינסטלציה. The evidence section
also gained one real outbound link (to
`/articles/custom-vs-off-the-shelf-construction/`), and that article's
`pillar` link now points at `/plumbing` instead of the generic `/#services`
hub. See `docs/seo/2026-12-03-findability-plumbing.md`.

## 2026-11-30 02:50 UTC — WhatsApp goes to Alex's personal number (#236)

Every WhatsApp button on the site now opens Alex's personal number,
054-634-0926, answered by him directly — not the old business number
answered first by Sasha, the AI assistant. The prefilled greeting changed
from a diagnostic-call ask to a plain "היי אלכס, הגעתי מהאתר". The on-page
line that told a reader an assistant answers first was replaced. And eight
WhatsApp buttons that previously had no `data-track` label at all got one
in this same change — so **per-label click counts from before this date are
incomplete for those eight buttons**: clicks happened, but `/stats` could
only ever fall back to visible text or `aria-label` for them, not a stable
label, before 2026-11-30.

**Numbers it should move:** WhatsApp click-through rate (same button, new
destination and greeting, may change completion), the mix of per-label
click counts for the eight newly-labelled buttons (reads as a jump from
zero, not new behaviour), and any reading of "who answers" funnel data that
assumed Sasha was first in the chain.

---

## 2026-11-27 14:59 UTC — every guide gets somewhere to go next (#235)

`GuideHandoffClosing.astro` and `SkillHandoff.astro` changed, and the
closing of every one of the 9 then-live guides was edited so no guide ends
without a next step.

**Numbers it should move:** hand-off-section reach, related-article
click-through, and time-to-exit on guides' closing sections.

## 2026-11-26 19:40 UTC — guide published: testing an AI-built app (#234)

`/articles/test-an-ai-built-app` goes live; added to the `/stats` per-guide
funnel.

**Numbers it should move:** a new landing page starts collecting from zero;
`/articles/` listing gains an entry.

## 2026-11-26 10:17 UTC — guide published: does my app expose data (#233)

`/articles/does-my-app-have-holes` goes live.

**Numbers it should move:** same as above, for this guide.

## 2026-11-25 01:20 UTC — guide published: terms of use and privacy cost (#230)

`/articles/terms-of-use-privacy-cost` goes live.

**Numbers it should move:** same pattern — new landing page from zero.

## 2026-11-25 00:34 UTC — guide published: making money from an AI-built app (#229)

`/articles/sell-an-ai-built-app` goes live.

**Numbers it should move:** same pattern.

## 2026-11-25 00:09 UTC — guide published: an AI-built app that got tangled (#228)

`/articles/app-got-tangled` goes live.

**Numbers it should move:** same pattern.

## 2026-11-24 23:09 UTC — guide published: do you need a Mac to publish (#227)

`/articles/do-you-need-a-mac` goes live.

**Numbers it should move:** same pattern.

## 2026-11-24 07:50 UTC — trailing-slash /contact/ links redirect correctly (#226)

`/contact/` and `/en/contact/` (with the trailing slash) now 302 to
`/#contact` instead of landing on a dead page.

**Numbers it should move:** fewer dead-end sessions on those exact paths,
more landing on the homepage contact section.

## 2026-11-23 17:10 UTC — guide landing structure, service offer, sign-off (#225)

`ServiceOffer.astro` and `SkillPromise.astro` added; the closing of
`publish-app-to-stores` and `web-app-to-store-shell` restructured around a
service offer and a sign-off.

**Numbers it should move:** per-part reach/dwell on those two guides'
closing parts, hand-off-section reach.

## 2026-11-18 09:11 UTC — store-publishing guide's gaps closed (#222)

Content fixes to `publish-app-to-stores` and `web-app-to-store-shell`
before they were promoted wider.

**Numbers it should move:** none sharply expected, but scroll-depth or
dwell read against the pre-fix text on either guide, before this date, is
against different wording than after it.

## 2026-11-17 08:51 UTC — skill download pointed at v1.3.0 (#221)

`publish-app-to-stores`'s skill download moved to release v1.3.0; one
hand-off sentence corrected.

**Numbers it should move:** GitHub's `download_count` for the new release
asset starts from zero for this version; it is release-wide, not
guide-wide, per `functions/lib/github-releases.mjs`.

## 2026-11-15 11:20 UTC — guide published: turning a website into a store app (#213)

`/articles/web-app-to-store-shell` goes live — the 8th guide, published
directly (not through the 2026-11-10 batch flip).

**Numbers it should move:** new landing page from zero; `/articles/`
listing gains an entry.

## 2026-11-15 10:36 UTC — Hebrew rewritten across the homepage and 5 guides (#217)

Wording across `AiAnswersNote`, `CaseStudies`, `Contact`, `Hero`,
`Services`, `WhyAlex`, `WhyToggle`, and five live guides' content rewritten
to remove lines that read as translated English. No layout change.

**Numbers it should move:** none directly, but any scroll-depth or engaged
time read across this date is against materially different wording on the
homepage and those five guides.

## 2026-11-13 20:22 UTC — /install-skill sentence corrected (#215)

One broken Hebrew sentence on `/install-skill` fixed.

**Numbers it should move:** negligible.

## 2026-11-12 20:46 UTC — skill hand-off card v2 (#209)

Every guide's hand-off card gained a reassurance line, 3 numbered install
steps, a WhatsApp route button, and two copy-to-clipboard command rows.

**Numbers it should move:** the hand-off section's own click labels split
into new ones that did not exist before this date
(`skill-handoff-whatsapp-*`, `skill-handoff-copy-plugin-*`,
`skill-handoff-copy-npx-*`) — a per-label count of zero before this date
means the label didn't exist, not that nobody clicked.

## 2026-11-12 06:03 UTC — skill download pointed at v1.2.0 (#203)

`publish-app-to-stores`'s skill download moved to v1.2.0; text updated to
state browser mode.

**Numbers it should move:** GitHub `download_count` for that release asset
starts from zero.

## 2026-11-11 17:08 UTC — skill download pointed at v1.1.1 (#201)

`get-verified-for-whatsapp-cloud-api`'s skill download moved to v1.1.1;
text updated to state browser mode.

**Numbers it should move:** GitHub `download_count` for that release asset
starts from zero.

## 2026-11-11 14:52 UTC — skill download pointed at v1.0.1 (#199)

First version bump after the 2026-11-10 publish.

**Numbers it should move:** GitHub `download_count` for that release asset
starts from zero.

## 2026-11-11 10:47 UTC — hand-off card moved to the decide/do hinge (#197)

The skill hand-off card moved from the end of a guide to partway through
the body on guides that set `handoffAfter`; a static process diagram added
above the body on the two guides that declare `diagramSteps`.

**Numbers it should move:** hand-off-section reach and click-through should
rise on the guides this applied to — the card is now seen before a reader
might have already left.

## 2026-11-11 08:31 UTC — editorial pass 2: app-or-website (#193)

## 2026-11-11 08:15 UTC — editorial pass 2: publish-app-to-stores (#192)

## 2026-11-11 08:00 UTC — editorial pass 2: off-the-ai-builder (#189)

## 2026-11-11 08:00 UTC — editorial pass 2: site-app-without-signal (#191)

## 2026-11-11 08:00 UTC — freelancer-or-agency: Apple/Play mixup fixed, light pass (#188)

## 2026-11-11 07:59 UTC — editorial pass 2: get-verified-for-whatsapp-cloud-api (#187)

## 2026-11-11 07:51 UTC — editorial pass 2: custom-vs-off-the-shelf-construction (#186)

Six wording-only passes on six of the 7 just-published guides, same day.

**Numbers it should move:** none expected; any per-part dwell or scroll
number from before these edits is against slightly different text on the
same URL and same labels.

## 2026-11-11 06:32 UTC — a part's dwell clock stopped resetting mid-view (#177)

Fixed `Analytics.astro` double-counting bug where a section's dwell timer
reset while the reader was still inside it.

**Numbers it should move:** this is a direct fix to the per-part dwell
numbers themselves — dwell times recorded before this date are
systematically different (shorter, from the reset) than after it.

## 2026-11-11 06:06 UTC — per-part reach and dwell tracking added (#175)

Guides with declared `parts` get wrapped in tracked sections; a per-part
funnel appears on `/stats` (issue #174). No visible change to a reader.

**Numbers it should move:** per-part reach/dwell numbers exist from this
date onward — there is no prior data to compare against for any guide.

## 2026-11-11 05:02 UTC — guides-list link reworded (#173)

The link on `/articles/` changed from "to read the guide" to "open the case
file".

**Numbers it should move:** click-through on that link; the `data-track`
label is unchanged, so the count itself stays comparable — only the visible
wording differs.

## 2026-11-10 12:20 UTC — /articles/ redesigned to the case-file look (#141)

The articles listing page rebuilt in the "case-file" visual design, with
new links connecting it to each guide (issue #124).

**Numbers it should move:** listing-page engagement, click-through from the
listing into individual guides.

## 2026-11-10 11:34 UTC — download-first hand-off card, /install-skill added (#165)

The hand-off card on the two then-live guides changed to a download-first
design; `/install-skill` published as a new page (issue #155).

**Numbers it should move:** new page traffic on `/install-skill`; hand-off
click-through pattern changes on both guides.

## 2026-11-10 09:17 UTC — live vs preview tagging, per-guide funnel, download count (#164)

Every analytics row starts carrying `env` (`live`/`preview`); D1 schema
migration applied; per-guide funnel and GitHub download count added to
`/stats` (issue #149). No visible change to a reader.

**Numbers it should move:** this is the date from which live and preview
traffic can be told apart at all. Rows from before this date carry
`env = NULL` ("unknown" in `/stats`), not `preview` — do not read them as
hidden preview traffic.

## 2026-11-10 07:42 UTC — the 7 guides publish (#163)

7 guides flip from `draft: true` to `draft: false` and become publicly
reachable for the first time: `app-or-website`,
`custom-vs-off-the-shelf-construction`, `freelancer-or-agency`,
`get-verified-for-whatsapp-cloud-api`, `off-the-ai-builder`,
`publish-app-to-stores`, `site-app-without-signal`.

**Numbers it should move:** the single biggest discontinuity in this log.
`/articles/` stops being empty; almost every per-article and per-guide
number is meaningless before this date and starts from zero at it.

## 2026-11-10 06:56 UTC — /articles/ no longer contradicts itself to crawlers (#161)

Fixed `/articles/` being excluded from search indexing while still listed
in the sitemap — the exact contradiction Google flagged (issue #160). No
visible change to a reader.

**Numbers it should move:** organic/search arrivals on `/articles/*` pages,
once re-indexed; this is a crawler-facing fix, not a visitor-facing one.

## 2026-11-10 06:01 UTC — old /contact links redirect to the homepage (#159)

`/contact` links now redirect to the homepage's `#contact` section instead
of a dead page (issue #158).

**Numbers it should move:** fewer dead-end sessions on `/contact`, more
landing on the homepage contact section.

## 2026-11-10 05:57 UTC — article-list sections render right to left (#157)

The article-section listing — already live on `/app-publishing` — now
renders right-to-left correctly (issue #156).

**Numbers it should move:** negligible; a rendering-correctness fix on an
already-live page.

## 2026-11-08 21:33 UTC — collector fails closed without ANALYTICS_SALT (#150)

The collector now writes nothing rather than hashing visitors with a
public fallback salt when `ANALYTICS_SALT` is unset (issue #138). No
visible change to a reader.

**Numbers it should move:** critical for reading any gap in the counters —
after this date, a missing secret means zero rows written (and a logged
warning), not rows written with a salt anyone could read in this public
repo's history.

## 2026-11-08 21:33 UTC — a guides band added to the homepage (#126)

A guides band and its own nav entry added to the homepage; the page no
longer links to a guide with no content yet (issue #124).

**Numbers it should move:** homepage-to-guide click-through, clicks on the
new nav entry.

## 2026-11-07 19:09 UTC — /privacy-sasha connector naming corrected (#92)

The privacy page's description of the WhatsApp connector corrected to name
the Meta WhatsApp Cloud API, dropping a stale "Green API" reference.

**Numbers it should move:** negligible; legal-page wording only.

## 2026-11-07 14:00 UTC — legal business name added to the footer (#135)

The homepage footer gained the registered business name.

**Numbers it should move:** negligible; footer wording only.

## 2026-11-04 10:45 UTC — analytics D1 binding committed to wrangler.toml (#116)

The `ANALYTICS_DB` binding moved from the Cloudflare dashboard (where a
merge could silently wipe it) into `wrangler.toml`, committed (issue #115).
No visible change to a reader.

**Numbers it should move:** collection reliability — before this fix, a
deploy could silently stop analytics writes with nothing in the repo
showing why.

## 2026-11-04 07:52 UTC — /app-publishing landing page launched (#91)

`/app-publishing` published for the first time (issue #82).

**Numbers it should move:** a new landing page starts collecting from
zero.

## 2026-11-04 06:16 UTC — plain Markdown articles get the article design (#112)

Articles authored in plain Markdown now render with the article page's
visual design instead of unstyled HTML (issue #111).

**Numbers it should move:** none yet — no article was live at this date —
but it governs how every article renders once one is.

## 2026-11-04 05:42 UTC — article reading page rebuilt to the design system (#110)

`ArticleLayout` rebuilt (issue #107).

**Numbers it should move:** none yet, for the same reason as above.

## 2026-11-04 03:59 UTC — draft articles hidden; empty guides nav link hidden (#99)

Draft articles excluded from production and from the sitemap; the "guides"
nav link hidden while zero guides are published (issue #98).

**Numbers it should move:** zero guide-related numbers expected before any
guide actually publishes — this PR is why.

## 2026-11-04 03:41 UTC — /articles section added (#97)

The `/articles` section, its layout and author identity added to the site
for the first time (issue #95). No article is published yet.

**Numbers it should move:** none yet — the section exists structurally,
with nothing in it.

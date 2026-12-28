# Make /workshops say course, Claude Code and in-person to Google and AI assistants

Issue #336, order A. Base: `origin/main` (9e41ee9), in its own worktree. PR body says
"Part of #336" (PROPOSED: not "Closes", the issue has items outside both orders).

Cite: `docs/decisions/DECISIONS.md`, "2026-12-28 (fourth)". Alex: "I allow you to implement
changes that will find us discoverable." Ruling (1): every change that makes the workshop page
easier to find is allowed without asking again, the word for course included. The workshop
stays named סדנה / סדנת בוטיק. (The entry is uncommitted in the main checkout on the day this
was written; a worktree from origin/main may not hold it.)

## Intent
A searcher, a person given the shared link and an AI assistant see a title and description that
still say סדנה and also say קורס, קלוד קוד, Claude Code, פרונטלי and the group size. Machines
also get the dates, price, teacher and questions as structured data. Nothing on the visible page
changes: no body Hebrew, no CSS, colour, spacing or layout, no share picture.

Target phrases (research: `local/research/336-workshops-findability-brief.md`): primary
"קורס קלוד קוד פרונטלי", secondary "סדנת קלוד קוד", "קלוד קוד לעסקים".

## Design (DRAFT - manager decides)

### Head
The strings live in `src/pages/workshops.astro`: the `title=` literal on `HomeDocumentShell` and
the `description` const. The shell (`HomeDocumentShell.astro`) copies them into og:title,
og:description, twitter:title, twitter:description and og:image:alt. Change the two strings only.

Load the `alex-voice` and `hebrew-voice` skills BEFORE writing any Hebrew. Start from his words,
not from a blank page. Raw material from the brief (not in his voice, do not paste as is):

1. Title `לבנות מערכת וסוכן AI לעסק | קורס קלוד קוד פרונטלי`
   Description `קורס קלוד קוד פרונטלי בתל אביב, עד 8 משתתפים, בלי ידע בתכנות. 890 שקלים כולל מע״מ.`
2. Title `סדנת קלוד קוד לבעלי עסקים: בונים מערכת וסוכן AI`
   Description: the live one, `אני מלמד אתכם לבנות מערכת וסוכן AI לעסק שלכם. סדנת קלוד קוד פנים אל פנים בתל אביב, עד 8 משתתפים, לבעלי עסקים שרוצים לבנות בעצמם.`

Neither candidate carries every word. Required across title plus description: the primary phrase
whole, סדנת, "Claude Code" once in Latin letters, "לעסקים", and the group size.
PROPOSED: title holds the primary phrase; description holds סדנת, Claude Code and the group.
PROPOSED: the builder picks the pair after the voice skills' check, without a round with Alex,
and returns old and new strings for him to read.

The group size stays `workshop.seats` (Sasha's number), never a typed 8. Null: the phrase is left
out, as today. The committed snapshot says 10, the live build says 8. Price, if used, comes from
`workshop.priceIls`; null drops the sentence.

### Structured data
New pure module `src/lib/workshop-schema.ts`: takes the `Workshop`, the site origin, the
description and `today` (ISO date in Asia/Jerusalem), returns the Course and FAQPage objects.
`workshops.astro` passes `jsonLd={[organization, course, faq]}` (the shell accepts an array).

PROPOSED: `Course` with one `CourseInstance` per date, not `Event`.
Reason: it is one offer with several dates and matches what people search (קורס); four Events
would read as four different things. Neither is claimed to earn a Google rich result (not
checked against Google's current documentation).

- Course: `name` = `workshopName`; PROPOSED `alternateName` with the primary phrase; `description`;
  `inLanguage: "he"`; `provider` = `{ "@id": <organization> }`.
- Instance (one per date >= `today`): `courseMode: "Onsite"` (PROPOSED), `startDate` and `endDate`
  with the Israel offset for that date (no `endTime`: no `endDate`), `instructor` = the Person from
  `buildPersonSchema` (`/about#person`), `location` from `venue`, `maximumAttendeeCapacity` from
  `seats`, `offers` with `price`, `priceCurrency: "ILS"`, VAT included flag from
  `priceIncludesVat`, `availability` SoldOut or InStock from `soldOut`, `url` = the canonical.
- A null fact is omitted. Nothing is invented; "Tel Aviv" is not typed in if `venue` is null.
- FAQPage: `faqs` from `workshops.ts`, plus `cancelQuestion` only when `cancellation` is set.
  The same text the page shows.

FAQPage reverses the council's "skip" (`docs/council/2026-11-04-content-architecture-discoverability.md`,
repeated in `page-findability`: changing it is a question for Alex). PROPOSED: ruling (1) of
"28 (fourth)" is that yes. The manager confirms or cuts FAQPage.

Known limits to mark `shortcut:`: dates and SoldOut are as of the last production build; the live
full count from `/api/workshops/seats` does not reach the markup.

### Facts endpoint and sitemap
Nothing changes. `/api/workshops/facts` is Sasha's contract (name, dates, price, texts) and holds
no head strings. `/workshops/` is already in the sitemap, which has no per-page fields to update.

### Campaign rule
In `docs/analytics/campaigns.md`, rewrite "How reach is measured": keep the 12 Nov reading as
history, remove "No campaign tags are needed and none are added" and "Do not propose tagged links
for these posts again", and state that Alex's words of 28 Dec 2026 (DECISIONS, "2026-12-28") ask
for one tagged link per channel. Shape:
`https://handinhandai.com/workshops/?utm_source=<place>&utm_medium=<how>&utm_campaign=workshops`
with `facebook` wall / comment / group, `instagram` bio / story / dm, `whatsapp` dm / status /
group. PROPOSED: a single group is told apart by a neutral code, `workshops-g01`; the list of
groups stays off the repo. No links are created or recorded as published: he is not publishing yet.

## File map
- src/pages/workshops.astro - `title` literal, `description` const, `jsonLd` array
- src/lib/workshop-schema.ts - NEW, builds Course and FAQPage
- tests/workshops.spec.ts - new head and JSON-LD cases; the title/description case at L143 updated
- docs/analytics/campaigns.md - the tag rule rewritten
- docs/analytics/site-changes.md - dated line: head strings and structured data of /workshops
- CLAUDE.md - "Workshops page": structured data is built from `workshops.ts`; head carries the search words

## Tests first
Load `tdd-workflow`. Write, run and show failing before the source changes:
- "title and description carry the search words": fails today because קורס, פרונטלי and
  Claude Code are absent. The L143 case gets the new exact strings; that is the requirement
  changing, not a test weakened.
- "course markup is built from the data" (pure function): fails because the module does not exist.
  Cases: a full workshop; `venue`, `seats`, `priceIls`, `cancellation` null (keys absent, four
  FAQ entries); a past date (no instance); a sold-out date (SoldOut); no `endTime`.
- "the page serves one Course and one FAQPage whose questions equal the visible summaries".
The existing case "Claude is written in Hebrew letters in everything a visitor reads" reads the
body and must stay untouched and green.

## Acceptance criteria
- `npm run build` - exits 0. Fails on a type error in the schema module or an RTL check error.
- `npx playwright test tests/workshops.spec.ts` - all pass. Fails if a search word is missing
  from the head, a null fact appears in JSON-LD, FAQ text differs from the page, or visible text moved.
- `git diff --quiet origin/main -- src/styles src/data functions public` - exits 0. Fails if the
  change spilled into CSS, page copy data, the functions or the share picture.

## Mixed versions and live data
No function, endpoint or database changes, so new page with old functions and the reverse behave
as today. No D1 is read or written. The live build takes dates, seats, price and venue from Sasha;
check the served JSON-LD after deploy, since the committed snapshot differs (seats 10, venue null).

## Out of scope
Visible Hebrew and layout (comes from the Claude Design drawing). CSS. The share picture and its
alt wording beyond following the title (design). `/api/workshops/facts`. Links into the page
(issue 335; ruling (3), guides, is its own issue). Editing `page-findability`. Search Console
recrawl (Google still shows the old title and "up to 10"; needs his signed-in browser).

## Open questions
- "Claude Code" in Latin in the head meets his 23 Dec rule (product names in Hebrew letters,
  as little Latin as possible). The head is also what a WhatsApp or Facebook preview shows.
  PROPOSED: keep it in the description only, once, under ruling (1) of 28 Dec.
- FAQPage against the council's refusal (above).

## Builder rules
Builder stops at 150 turns, commits what is done and returns what remains.

Last instruction, the same-fault question: what other pages have this fault? Report each as fixed
or left, fixing nothing outside the file map. Known from the brief:
- `/terms`, `/privacy-sasha`: no page-specific structured data. Left: legal pages.
- 16 guides, `/about`, `/plumbing`, `/install-skill`, `/terms`, `/articles/`: generic share
  picture. Left: design work.
- 15 of 16 guides: descriptions of 265 to 446 characters. Left: separate copy work.
- `/plumbing`, `/about`, guides: whether their titles carry the searched words was not checked.
  Left: the `page-findability` run per page.
- `/app-publishing`: noindex on purpose. Left.

## Rulings (manager, 28 Dec 2026) - these replace every PROPOSED mark above
- FAQPage is included. Alex, 28 Dec (fourth): "I allow you to implement changes that will find us discoverable ... every improvement we can make." That is newer than the council note of 2026-11-04.
- "Claude Code" in Latin letters appears once, in the meta description only. Title stays in Hebrew letters.
- `Course` with one instance per date, `alternateName` with the primary phrase, `courseMode: "Onsite"`. Accepted.
- The builder picks the Hebrew title and description after the `alex-voice` and `hebrew-voice` checks and returns the old and new strings in its report.
- The PR body says "Part of #336". The builder does not open the PR.
- Decisions record: in the worktree, append to docs/decisions/DECISIONS.md every entry headed "## 2026-12-28" that the main checkout's copy (/Users/alexguberman/Projects/handinhandai-site/docs/decisions/DECISIONS.md) has and the worktree's lacks, text copied exactly. Append only; never copy the whole file over. Also add this order file and 336-b-workshop-measurement.md to the commit.
- Group size is read from the data, never typed.

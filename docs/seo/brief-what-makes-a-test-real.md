# Gate 1 — keyword brief: what makes a test real

Work order: issue #261 (`article-with-skill` + `hebrew-article` +
`hebrew-voice` + `writing-voice`, all loaded and binding). Alex ordered it
directly on 2026-12-06: "create article about tests, explanation, what the
test, how it should be divided, like from what we know here, and then to add
a skill, and I'll send it to Razi."

Slug: `what-makes-a-test-real`. `cluster: "decision"`, `skill:
"test-an-ai-built-app"` (the same skill `test-an-ai-built-app` already
carries — this is the second guide sharing it, same pattern as the two
store-publishing guides), `handoffAfter: "the-sabotage-check"`, `offerService:
false` (default), 6 declared `parts`.

## The subject, as ordered — and what it is NOT

**Not** the procedure guide. `test-an-ai-built-app` is "how to run the
skill" — the command, the seam, the fake, the database. This guide is "what
a test is and what it proves" — the explanation a reader needs before the
procedure means anything to them. The two guides link to each other in both
directions and neither repeats the other's content.

The reader is the same person as the companion guide's: someone with a
working app, built with AI or not, with zero tests today, who wants to
understand the idea before (or instead of) running a command.

## Dates read, and who read them

**A live Hebrew Google read was made in this session, 2026-12-06, in Alex's
own Brave with the Claude extension attached (one connected browser,
`b0369329-3065-4c91-8d38-8583fa52ee05`) — no sign-in, logged out, `hl=he&gl=il`
on every query.** Four queries, as the work order named them:

1. **`איך כותבים טסטים`** — CROWDED, developer/QA register. Results: a
   Cypress tutorial blog, several YouTube walkthroughs (Cypress from
   scratch, "writing tests with pleasure" podcast episodes, NestJS testing),
   a QA test-case-writing guide (HackerU), a LinkedIn post on NestJS testing.
   The page's AI Overview was still "thinking" when read and did not resolve
   in time to capture its text or citations. No narrative framing found —
   every result teaches syntax or process to someone who already knows they
   want to write tests.
2. **`בדיקות תוכנה סוגים`** — CROWDED, QA-course register. Wikipedia's own
   "בדיקות תוכנה" article ranks #3; the rest of page 1 is QA bootcamp SEO
   (HackerU, John Bryce, SVCollege, QAExperts, nextcollege, webforalls,
   VeriSoft, Tesnet). Google's "אנשים חיפשו גם" box: `סוגי בדיקות qa`,
   `בודק תוכנה שכר`, `בדיקות תוכנה מושגים`, `קורס בדיקות תוכנה`, `מה זה בודק
   תוכנה`, `בדיקת תוכנה qa` — every one of those is "become a QA tester" or
   "QA course," not "I built an app and want to understand testing." This
   query's intent is a career/course search, not our reader's.
3. **`unit test integration test הבדל`** — CROWDED, mixed Hebrew/English
   developer register: Stack Overflow (two different closed/duplicate
   threads), Reddit (`r/learnrust`, `r/laravel`), a translated CircleCI blog
   post, John Bryce, several YouTube explainer videos (some English-only).
   No Hebrew-native narrative source; the Hebrew-language pages that do
   exist (johnbryce.co.il, qatest.co.il) are course-adjacent, not
   explanatory for a non-developer reader.
4. **`בדיקות לאפליקציה שנבנתה עם AI`** (closest to the subject in Alex's own
   words) — Google silently broadened the query ("כולל תוצאות עבור בדיקות
   אפליקציה שנבנה עם AI") and returned almost entirely **security**-testing
   content: ESET's "מישהו 'דיבר' עם AI ובנה לכם אפליקציה. איך בודקים שהיא לא
   תיפרץ", and four more Hebrew posts on checking an AI-built app for
   exposed API keys, missing database row-level security, leaked `.env`
   files (Melogix, compa.co.il, mvn.co.il, SLAtech, eladamrani.ai — "27
   בדיקות אבטחה" is one title verbatim). **Our own existing guide,
   `test-an-ai-built-app`, already ranks on page 1 (organic position 2,
   dated 26 בנוב׳ 2026)** — the only Hebrew result on this page answering
   "does my app still work after a change" rather than "can someone break
   into it."

## What those reads support, and what they do not

**Supported.** Every literal phrasing a non-developer owner might type for
this subject is CROWDED — by one of two audiences that are not this
reader: QA-career/course seekers (queries 1-3) or security-audit seekers
(query 4). This is the same misclassification pattern this programme has
already documented on other slugs (`app-publishing-costs`,
`off-the-ai-builder`): a real, specific intent with no clean door in the
literal search terms. This guide's own existing sibling already occupies
the one slot that does answer the regression-testing intent for query 4,
which is itself evidence that the room for a correctness-not-security
explainer page exists and is winnable one click deep, even if the entry
query is crowded.

**Not supported, and stated as such.** No CROWDED/OPEN verdict can be made
in the usual sense, because there is no query in this set whose top-10 a
non-QA, non-security explainer actually competes for today. Nothing here
suggests a realistic path to ranking #1 on any of the four queries as
phrased.

**Verdict: PROVISIONAL, written for the room and for the companion skill,
not for the results page.** Same acceptance the programme already applies
to several other guides in this cluster: most readers arrive from the
sibling guide, the hand-off card, or being sent the link directly by Alex
— not from a cold search.

## The frontmatter fields, and where each came from

- `primaryQuery: "בדיקות לאפליקציה שנבנתה עם AI"` — query 4, the one closest
  to the actual subject and the one where our own prior guide already has a
  foothold. Read live, 2026-12-06.
- `secondaryQueries` — the other three queries read live, verbatim as typed:
  `איך כותבים טסטים`, `בדיקות תוכנה סוגים`, `unit test integration test
  הבדל`.
- `answersQuestions` — the five questions the body actually answers, phrased
  the way a reader would ask them, reasoned from the body's own six parts
  rather than lifted from a "אנשים שאלו גם" box (none of the four reads
  surfaced one relevant to this reader).

## Agreement with the companion guide and the v2 skill

This guide does not teach a procedure, so it has no step-for-step mapping to
`test-an-ai-built-app`'s `SKILL.md` the way the companion guide's own brief
does. It does cite the skill's own shape rules (database never faked, exactly
one thing faked) and sends the reader to the companion guide for the actual
command, in both directions.

## Deliberate deviations from the article template

- **No `diagramSteps`.** This guide explains ideas, not a procedure with
  actors, waits or fees — the two existing skill guides' diagrams don't fit
  content that has no steps a person performs in order. `diagramSteps` is
  optional in the schema for exactly this reason.
- **`description` (the answer box) runs to the sibling guides' own length,
  not the "under 155 characters" a generic SEO convention would ask for.**
  `ArticleLayout.astro` renders `article.description` as the page's visible
  answer-box paragraph AND passes it straight into `SEOHead`'s meta/OG/
  Twitter description tags with no truncation (confirmed by reading both
  files) — every published sibling guide's `description` already runs
  500-700+ characters for exactly this reason. Writing a literal
  under-155-character answer box here would make this guide's first screen
  thinner than every guide beside it for no benefit, since the field is not
  actually capped anywhere in the render path. Noted as a deviation from
  the work order's literal instruction, not silently dropped.
- **Title kept under 60 characters** (`איך יודעים שבדיקה לא משקרת לכם`, 31
  characters) — this one followed the work order's literal instruction,
  unlike `description` above; nothing in the schema or layout caps title
  length, so there was no structural reason to deviate.

## What could not be established

- Whether `בדיקות` or `טסטים` is the register people actually type for this
  guide's specific angle (what a test is, conceptually) — both appear across
  the four reads, neither cleanly.
- Any number for how often each of the four queries is actually searched —
  no search-volume tool was used, per this programme's standing rule
  (Google itself, not a keyword tool's guess).

---

## Addendum, 2026-12-07 — the skill this guide hands over changed

Alex, in conversation on 7 December 2026: *"first, update this skill on the
skill article and update the article; we have a skill for this as well."* —
and, the same day, his ruling on its scope: *the skill is useful for writing
tests as well as for reviewing them; present both.*

**`skill` moved from `test-an-ai-built-app` to `test-strategy`**, a new public
skill released beside it (not a new version of it). The reason, in one line:
this guide and that skill answer different questions. `test-an-ai-built-app`
is a thirteen-step procedure for a project with **no tests at all** — it pins
a runner, stands up a disposable database, opens a seam and ends with one
command. This guide is about **which tests are worth having and whether the
ones you have prove anything**, which is `test-strategy`'s whole subject:
scenario derivation, the layer each scenario belongs at, the per-service
decision about touching a real provider, the overlap check, and the
read-only review of a suite that already has far too many tests. A reader of
this guide who already has hundreds of AI-written tests has no use for steps
1 to 13 of building the first one.

The companion guide `test-an-ai-built-app` keeps `test-an-ai-built-app`, which
is the right skill for it. The two guides still link to each other in both
directions, and now hand over two different files.

**`handoffAfter` moved** from `the-sabotage-check` to a new part,
`what-the-rules-caught`, so the hand-off card arrives immediately after the
reader has been shown the measured record of what these rules caught and
missed — the strongest possible place to be offered the file that carries
them.

**The keyword brief itself is unchanged and was NOT re-read.** The subject,
the primary query and the OPEN/CROWDED verdicts above all still hold; nothing
about the search landscape changed because the attached skill changed. The
live Google read of 2026-12-06 above stands as the brief for this slug.

### What was added to the body

One new part, `what-the-rules-caught` ("מה הכללים האלה תפסו באמת, ומה לא"),
carrying the measured evidence, so a reader is told what the rules are worth
before being handed the file:

- 30 production bugs that reached real people, checked one by one against the
  rules; 16 caught, and 11 of 25 once the five bugs the rules were written
  from are removed. All 30 shipped while the suite was green, and 9 of them
  had an existing test over that very area that passed anyway.
- All 16 catches come from four rules; everything else in the file caught
  nothing, because it is about cost and duplication rather than bugs.
- The largest single class of miss, 4 of 14, is one fixture shape where
  production holds several.
- On a project built and maintained by professional developers the rules
  changed nothing measurable, in five blind paired jobs — because that project
  already enforces the same rules itself.
- On a dashboard for running a gym built by someone who is not a developer, in
  3 of 5 of the same paired jobs the side holding the rules named a hole the
  other side never mentioned.

That project is named in the body by shape only: "לוח בקרה לניהול מכון כושר
שבנה מי שאינו מפתח". No name, no domain, no link, no screenshot — Alex's own
instruction of 7 Dec 2026.

Also added: a `diagramSteps` process picture (6 steps, drawn from this
guide's own body text), a sixth `answersQuestions` entry for the reader whose
AI already wrote hundreds of tests, and `lastVerified: 2026-12-07`.

### Scrub

`docs/seo/allowlist-what-makes-a-test-real.txt` is new — this article had no
allowlist before, which meant §7's deny-by-default check could not run on it
at full strength at all. `scrub-check.sh --hebrew` against that allowlist now
exits 0.

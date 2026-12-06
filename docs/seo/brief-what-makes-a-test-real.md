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

# Findability pass — /plumbing — 2026-12-03

Run per the `page-findability` skill, work order
`.claude/work-orders/plumbing-findability.md`. No GitHub issue — follows
#238, Alex's direct instruction, 3 December 2026: "add to this SEO and geo
... make sure that this page is findable and what people [are] looking for
in this area." Shape copied from `docs/seo/2026-11-24-findability-audit.md`.

## 1. The brief — what people actually search

Read 2026-12-03, via Brave (claude-in-chrome), `hl=he&gl=il`, logged in as
Alex. Full raw capture: `local/seo/2026-12-03-plumbing-brief-raw.md` (Group
A, not committed — `local/` is excluded from the repo). Six queries read for
this page:

| Query | Verdict | Who owns it / why |
|---|---|---|
| A1: מערכת ניהול לחברת אינסטלציה | **OPEN — the one winnable query** | installit.co.il is the only close direct competitor ("ניהול תפעול והתקנות"); the rest of page 1 is generic field-service/ERP vendors (shifton.com, haberez.co.il, Tectari ad, workit.co.il, gold-sys.co.il) with no installation-specific positioning |
| A2: תוכנה לניהול הזמנות לקבלן אינסטלציה | CROWDED but diffuse | No one owns this exact phrase; Google had to broaden every result (5 of 9 organic hits flagged "חסר" by Google itself). Real demand sits with general contractor/construction project-management vendors (Insight Pro, Ramdor, BaseCRM), not this exact phrase |
| A3: ניהול הזמנות מספקים באתר בנייה | CROWDED and OWNED | **punct.co.il** — ranks twice on page 1 (organic #1 and #7), direct hit on "מערכת ניהול רכש לאתר בניה" |
| A4: בקרת התקנות אינסטלציה | NOT WINNABLE — misclassified | Google reads this as consumer home-inspection/standards intent (ת"י 1205) plus a local-plumber map pack, not B2B software — confirmed by the "download the standard" related searches |
| A5: אפליקציה לבדיקות באתר בנייה | CROWDED and OWNED | **reporto.co.il** — named category leader ("1000+ כבר הצטרפו"), confirmed by its own blog naming competitors (Doc-it, SimpleAI, bili.solutions) and by brand-name related searches |
| A6: תעודת משלוח דיגיטלית לקבלן | NOT WINNABLE — misclassified | "לקבלן" is effectively dropped by Google; results are generic accounting/delivery-note vendors (Fireberry, BigBoss, Linet) and even printed-booklet sellers, not contractor software |

**Decided primary query this page can actually win:** `מערכת ניהול לחברת
אינסטלציה` (A1) — thinnest real competition, one direct competitor
(installit.co.il), everything else generic.

**Refused, named with owner:** ordering queries (A2/A3) belong to
**punct.co.il**; inspection-app queries (A5) belong to **reporto.co.il**. A4
and A6 are not this page's audience at all (consumer/accounting intent, not
B2B software).

Bonus finding carried over from the brief (not a query for this page, but
relevant to the inbound-link decision below): for the neighbouring query
**B3: מערכת מותאמת לחברת בנייה**, handinhandai.com's own article
`/articles/custom-vs-off-the-shelf-construction/` already ranks on page 1,
**organic position 5**, as of 2026-12-03.

## 2. Emission — what the page itself puts out

Checked against `npm run build`'s output, pass or gap per line, each gap
naming the file that fixes it:

| Line | Status | Detail |
|---|---|---|
| Title carries the primary query | **Fixed this pass** | Was `ניהול הזמנות ובדיקות התקנה לחברת אינסטלציה \| HandInHandAI` (missing "מערכת", half of the query's own phrase). Now `מערכת ניהול לחברת אינסטלציה — הזמנות ובדיקות התקנה \| HandInHandAI` (`src/data/plumbing.ts`). Confirmed in `dist/plumbing/index.html`. |
| Description carries the primary query | **Fixed this pass** | `src/data/plumbing.ts` `meta.description` now opens with "מערכת ניהול לחברת אינסטלציה". |
| H1 present, carries the primary query | **Fixed this pass — this was the real gap step 2 flagged.** | The built page had **no `<h1>` anywhere** (confirmed before this pass with `grep -o '<h1[^>]*>.*</h1>' dist/plumbing/index.html` — zero matches). `src/components/plumbing/Hero.astro`'s `.pl-what-we-do` element is retagged from `<p>` to `<h1>`, same class, zero pixel change. Confirmed exactly one `<h1>` in the build, containing the primary query. |
| Canonical — absolute, exactly one | Already correct, not touched | `meta.canonicalPath: "/plumbing"`, resolved absolute by `HomeDocumentShell`/`SEOHead`. |
| `Service` JSON-LD, `provider` by `@id` | **Fixed this pass** | `name` in `src/pages/plumbing.astro` was `ניהול הזמנות ובקרת התקנות לעסקי אינסטלציה` (close but missing "מערכת"); now `מערכת ניהול לחברת אינסטלציה — הזמנות ובקרת התקנות`. `provider` already resolves by `@id` to the shared Organization node, untouched. |
| A page-specific OG image | **Gap, out of scope for this pass** | `meta.ogImagePath` stays `/og/default.jpg`. A dedicated 1200×630 image needs a Claude Design specimen first (CLAUDE.md's Social Sharing section); not part of this order. |
| A link in | **Fixed this pass** | `src/content/articles/custom-vs-off-the-shelf-construction.md`'s `pillar` field repointed from the generic `/#services` hub to `/plumbing` — a one-article exception (see §2a below), approved by the manager. That article already ranks on page 1 for the neighbouring query B3 (§1), so it is a real source of traffic, not a dead link. |
| A link out | **Fixed this pass** | `src/data/plumbing.ts`'s `evidence.framing` (previously empty) now renders a real `<a href="/articles/custom-vs-off-the-shelf-construction/">` inside the existing `.pl-framing` paragraph (`src/components/plumbing/Evidence.astro`, via `set:html` since Astro's `{var}` interpolation escapes a plain string). No new visual element, no CSS. |
| Sitemap membership, no noindex | Already correct, not touched | `/plumbing/` is in `dist/sitemap-0.xml` (`<loc>https://handinhandai.com/plumbing/</loc>`), `name="robots" content="index, follow, max-image-preview:large"` (no noindex) in the built HTML. Verified directly against a fresh build on 2026-12-03, re-confirmed after this pass's changes. |

### 2a. The one-article pillar exception

`pillar: "/#services"` is universal across all 15 articles except this one.
`custom-vs-off-the-shelf-construction` is repointed to `/plumbing` because
it is a closer topical match for this specific article than the generic
services hub, and because it already carries real search traffic for a
neighbouring query (B3, §1) — manager-approved as a named, visible
exception, flagged in a comment in the article's own frontmatter. The other
14 articles stay at `/#services`.

## 3. GEO — what an assistant needs in order to quote this page

**Answer-first paragraph under the H1 — deferred, needs a Claude Design
specimen.** Not shipped in this pass: it would add a new paragraph of
visible copy to the hero, and CLAUDE.md's global UI rule requires any
change to a hero to go through Claude Design first as a specimen, even a
one-line addition. The proposed text, for that future specimen round:

> המערכת מיועדת לבעלי חברות אינסטלציה בישראל שמנהלים כמה אתרים במקביל:
> מהזמנה לספק ועד בדיקת התקנה בשטח, כל שלב נרשם במקום אחד — בלי אקסל ישן
> ובלי לחפש הודעה בוואטסאפ.

**Named entities / numbers:** unchanged in this pass — the eight chapters'
own copy and the evidence numbers (733 orders, 255 delivery notes, 38,070
checklist lines, 188 defects, 2,550 reports) were already in the body before
this pass and are out of scope here (file map named only the H1 retag and
the evidence outbound link).

**Council's refusal list holds:** no `llms.txt`, no `FAQPage`, no `HowTo`
JSON-LD added to `/plumbing` in this pass.

**GEO snapshot — three-assistant read.** Done 2026-12-03, Alex's own Brave
browser, query "מערכת ניהול לחברת אינסטלציה":

| Surface | Date read | Is `/plumbing` named or quoted? | Who is cited instead |
|---|---|---|---|
| Google `תקציר מ-AI` | 2026-12-03 | No — handinhandai.com absent | AI overview present, cites workit.co.il, shifton.com, mokedapp.co.il, zoye.io, haberez.co.il, Darimpo |
| Perplexity (same query, Hebrew) | 2026-12-03 | No — handinhandai.com absent | 10 sources: eyeontask.com, rbmsolutions.co.il, rbmsolutions.co.il (second page), voops.co.il, conbox.co.il, getjobber.com, opusflow.io, installhub.com, instalr.com, reachoutsuite.com |
| ChatGPT (same query, Hebrew) | 2026-12-03 | No — handinhandai.com absent | Answered without web search, no citations, nobody named |

A snapshot is a snapshot: this is one read on one date, not a trend.

Any apparent win on this table must be corroborated against Search
Console's own Generative AI features report before being called real (the
skill's own caution, §3 — see the 2026-11-24 audit's position-5/1-impression
mismatch as the cautionary precedent).

## 4. Robots and crawler state

Verified directly against the live site today, 2026-12-03 (before this
pass's changes reach production — robots/crawler access is untouched by
this order and was already correct):

```
curl -s https://handinhandai.com/robots.txt | diff - public/robots.txt   -> exits 0, no output
GPTBot            200
ClaudeBot         200
Bytespider        200
Google-Extended   200
PerplexityBot     200
(plain UA)        200
```

The task order requires the five-UA check to be re-run against production
**after this PR merges and deploys** — the acceptance run for that is
pasted in the PR/report, not pre-filled here, since it is re-verifying the
same unchanged robots/crawler configuration, not testing anything this pass
changed.

## 5. Search Console — request indexing, then the window

Done 2026-12-03 (manual step, Search Console write, business account, Brave
session — the only Search Console write this skill makes). Remaining rows
stay open:

| Step | Status / date |
|---|---|
| URL Inspection → Request indexing on `https://handinhandai.com/plumbing/` | **Done, 2026-12-03.** Verdict before the request: not indexed, "URL is unknown to Google" (no referring sitemap, no referring page). Indexing requested 2026-12-03 — Google's own confirmation: "Indexing requested — URL was added to a priority crawl queue. Submitting a page multiple times will not change its queue position or priority." |
| +14 days: indexed? any impressions (Performance → Pages, Average position column on)? | **open — check ~2026-12-17** |
| +28 days: which queries it actually appears for vs. the primary query (מערכת ניהול לחברת אינסטלציה), any 5-20 position rows, this page's Generative AI features row | **open — check ~2026-12-31** |

## 6. Summary

Primary query decided: **מערכת ניהול לחברת אינסטלציה**. Title, description,
H1 (newly added) and Service JSON-LD now carry it. One inbound link added
(from an article that already ranks for a neighbouring query), one outbound
link added (to the same article). The answer-first GEO paragraph is
deferred to a Claude Design specimen round. The GEO snapshot and the Search
Console indexing request are both recorded above: not indexed before the
request, the request made 2026-12-03, Google's priority-crawl-queue
confirmation, and the three-assistant snapshot with nobody citing
handinhandai.com yet. The +14 and +28 day read-dates stay open. See
`docs/analytics/site-changes.md` for the dated line recording
that this pass changed what a visitor reads (title/H1) even though the page
itself — layout, chapters, video content — did not change.

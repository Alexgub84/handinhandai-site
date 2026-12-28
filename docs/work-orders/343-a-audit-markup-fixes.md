# Add sameAs, WebSite and BreadcrumbList markup, and escape JSON-LD (#343, part a)

Order a of two. Part b (one h1, llms.txt): `343-b-one-h1-and-llms-txt.md`.
Ruling: docs/decisions/DECISIONS.md, "2026-12-28 (eighth), fix the true audit findings". Alex, verbatim: "Answer to your question on the audit findings: fix."
That entry was uncommitted in the main checkout when this was written, so a fresh worktree may not have it.

Branch from `origin/main` (the main checkout was 4 commits behind). Stop at 150 turns.

## Intent
Nothing visible changes. Search engines can read which social profiles are Alex's, the site's name and address, and where each inner page sits. Data text can no longer close a JSON-LD script tag.

## Design (DRAFT - manager decides)
- Add three helpers to `src/data/organization-schema.ts` (keep its imports free of `@/` aliases, `workshop-schema.ts` imports it by relative path): `SOCIAL_PROFILES`, `buildBreadcrumb(siteOrigin, pageUrl, title)`, `serializeJsonLd(value)`. Plus `buildWebSite(siteOrigin)`.
- `SOCIAL_PROFILES`, exactly these, nothing guessed:
  - `https://www.facebook.com/alex.guberman.1` (second-brain `knowledge/facebook-groups-registry.md:83`, taken from a post permalink)
  - `https://x.com/AlexGuberman` (`~/.claude/skills/x-social/SKILL.md:47,93`)
  - `https://github.com/Alexgub84` (owner of this repo and of claude-skills; answered 200)
  - Not found: LinkedIn, Instagram, YouTube, and the address of his Facebook business Page (the Page is mentioned in `docs/council/2026-11-11-facebook-comment-replies.md:15`, with no URL).
- `sameAs: SOCIAL_PROFILES` on both the ProfessionalService and the Person builders (lean; see Open questions).
- WebSite: `HomeDocumentShell` emits it when `canonicalPath === "/"`, AFTER the page's own blocks. Fields: `@type`, `@id` `<origin>/#website`, `name` "HandInHandAI" (the existing og:site_name), `url` `<origin>/`, `publisher` by `@id`.
- BreadcrumbList: emitted by the two places every inner page passes through, so no page file changes: `SEOHead` (about, terms, privacy, guides, install-skill) and `HomeDocumentShell` (workshops, plumbing, app-publishing, articles index). Skip `/` and `/404`. Names are existing strings only: "HandInHandAI" for home, "כל המדריכים" for the `/articles/` middle level (guides only), and for the page itself its title cut before " | ". Item URLs equal the page's canonical. No visible breadcrumb.
- Escaping: IN. The workshop helper cannot be reused: it is a local closure in `src/lib/workshop-schema.ts` that swaps `<` for a look-alike character, which changes the data. `serializeJsonLd` is `JSON.stringify(value).replace(/</g, "\\u003c")`, which parses back to the identical value. Use it at all four sinks. Leave the workshop closure as it is.
- Invariants: the homepage's first JSON-LD block stays ProfessionalService (`tests/home.spec.ts:196`); `/workshops` blocks become ProfessionalService, Course, FAQPage, BreadcrumbList, so the exact-list assertion at `tests/workshops.spec.ts:244` must gain that one entry (the only existing test edit allowed; say so in the PR). The three document heads keep the same favicon and manifest links; do not touch those lines.
- Mixed versions and live data: static site, built and deployed whole. No migration, no stored data, no API shape change. Markup is fixed at build time.
- Package: none taken; `schema-dts` gives types only and the change is a few object literals.

## File map
- `src/data/organization-schema.ts:L7-46` - SOCIAL_PROFILES, sameAs, buildWebSite, buildBreadcrumb, serializeJsonLd; replace the "sameAs is intentionally omitted" comment
- `src/data/person-schema.ts:L4-27` - sameAs; fix the same comment
- `src/components/home/HomeDocumentShell.astro:L61,L109-111` - append BreadcrumbList or WebSite, serialize with the helper
- `src/components/SEOHead.astro:L40-83` - BreadcrumbList, serialize with the helper
- `src/layouts/ArticleLayout.astro:L163` - serialize with the helper
- `src/pages/about.astro:L17` - serialize with the helper
- NEW `tests/structured-data.spec.ts` - written first
- `docs/analytics/site-changes.md` - one dated line: structured data only, nothing visible
- (plus the one-line assertion in `tests/workshops.spec.ts:244`, nine files touched in all)

README page structure: unchanged, no section changes.

## Order of work
Write `tests/structured-data.spec.ts` first, run it, show each case failing for the missing behaviour, then implement. Cases:
1. `/` and `/about` ProfessionalService, and `/about` Person, carry exactly the three profiles.
2. `/` has one WebSite with name and url, and no BreadcrumbList.
3. `/about/`, `/terms/`, `/workshops/`, `/plumbing/`, `/app-publishing/`, `/install-skill/`, `/privacy-sasha/`, `/articles/` and one published guide each have exactly one BreadcrumbList; positions run 1..n; the last item equals the canonical; a guide has 3 levels.
4. `/404` has no BreadcrumbList.
5. `serializeJsonLd({a: "</script>"})` output holds no `<` and `JSON.parse` returns the input.

## Acceptance criteria
- `npx playwright test tests/structured-data.spec.ts` - exits 0. Fails if a profile is missing or extra, WebSite is absent, any listed page has zero or two BreadcrumbLists, or the serializer emits a raw `<`.
- `npm run build` - exits 0. Fails on a type error or a broken guide or RTL check.
- `npm run test` - exits 0. Fails if any existing assertion on JSON-LD order or content breaks.

## Out of scope
Any visible change, CSS or visible breadcrumb. h1 tags and llms.txt (part b). Adding the business entity to pages that do not emit it (`/plumbing`, `/app-publishing`, `/articles/`). Issue 343's other items (priceRange, address, telephone, image; long descriptions; titles). The accessibility statement. Favicon and manifest lines.

## Open questions
- Decision: do personal profiles also go on the business entity (lean: yes, the brand is him, and it is the entity most pages emit), or on the Person only?
- LinkedIn, Instagram, YouTube and the Facebook Page addresses were not found in the records searched.

## Last instruction to the builder
List every other place with the same fault (JSON-LD written unescaped, a page missing markup that its siblings have, a `sameAs` comment now out of date), each marked fixed or left with the reason.

## Rulings (manager, 28 Dec 2026) - these replace every lean, blank and proposal above
1. `sameAs` goes on BOTH the business entity and the person entity, with exactly these three addresses and no other: `https://www.facebook.com/alex.guberman.1`, `https://x.com/AlexGuberman`, `https://github.com/Alexgub84`. LinkedIn, Instagram, YouTube and the Facebook Page are left out (not found in the records); do not add or guess any.
2. Escaping is IN, with the small serializer that writes `\u003c`. The workshop module's own helper is left as it is; list it under same-fault as "left".
3. Nine files is accepted (the one changed assertion in tests/workshops.spec.ts).
4. Adding the business entity to /plumbing, /app-publishing and /articles/ is OUT of scope; list it as left.
5. Branch `fix/issue-343-audit-markup` from `origin/main`, worktree `.claude/worktrees/w343`. Do not touch docs/decisions/DECISIONS.md. Commit the two order files (343-a, 343-b) into the branch, copied from the main checkout.
6. No visible change on any page. If any fix would change what a person sees, stop and report.

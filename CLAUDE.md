# handinhandai-site

Astro 5 marketing site for Hand in Hand AI. Deployed to Cloudflare Workers.

## Setup

```bash
npm install        # no auth needed — no private registries
npm run dev        # http://localhost:4321
npm run build      # astro check + build
```

## No private registries (tokenless installs)

The site has **no GitHub Packages / private npm dependencies**, so `npm ci`
needs no token in local, GitHub Actions, or Cloudflare. There is no `.npmrc`
and no `GITHUB_TOKEN`/`NPM_TOKEN` requirement. If you ever re-add a private
dependency, restore `.npmrc` + the CI secret + the Cloudflare build env var.

## Short-link redirects (`/wa/*`)

Two paths depending on whether the shortlink needs a branded social-media preview (Instagram DM, WhatsApp link card, etc.):

**With OG preview — Cloudflare Pages Function (`functions/wa/[slug].ts`).** Slug → `{ whatsappUrl, title, description, image }` registry inside the function. Bot UAs (WhatsApp, facebookexternalhit, Twitterbot, Slackbot, LinkedInBot, TelegramBot, Discordbot, etc.) get HTML with Open Graph + Twitter Card meta tags. Human UAs get `Response.redirect(whatsappUrl, 302)` — no flash. New slug needing a preview = add entry to `SHORTLINKS` + drop a 1200×630 JPEG at `public/og/wa/<slug>.jpg`. Do **not** also add the slug to `_redirects` — the function matches first and the duplicate line is noise.

**Without OG preview — `public/_redirects` line.** Edge 302 with no preview HTML. Use only when you're sure no platform recipient will benefit from a custom link card. Format: `/wa/<segment>  <wa.me URL with percent-encoded ?text=...>  302`. Astro copies `_redirects` verbatim into `dist/`. **Never** use an Astro page with `<meta http-equiv="refresh">` — static-mode HTML redirects produce a visible blank-page flash.

`npm run preview` honors neither path (static server). Verify in a Cloudflare Pages preview deploy. To test the UA-sniff behavior, curl with `-H "User-Agent: WhatsApp/2.23"` (expect 200 + HTML) vs default UA (expect 302 to wa.me).

## Cloudflare Pages — Linux native binaries

The lockfile is generated on macOS-arm64, which means npm only resolves darwin-arm64 binary packages. CF Pages runs Linux-x64-gnu and `npm ci` will skip optional binaries that aren't in the lockfile's `packages` section — silently failing at build time with `Cannot find module '../lightningcss.linux-x64-gnu.node'` (or the rollup / oxide variant).

Fix: pin Linux x64 GNU binaries explicitly in `package.json` → `optionalDependencies`. macOS installs ignore them (platform mismatch); Linux CI installs them; lockfile carries the full `node_modules/...` entry. Currently pinned:

- `@rollup/rollup-linux-x64-gnu`
- `@tailwindcss/oxide-linux-x64-gnu`
- `lightningcss-linux-x64-gnu`

If any of these packages get bumped (Astro/Vite/Tailwind/Rollup upgrade), bump the matching Linux binary version in `optionalDependencies` to match and regenerate the lockfile.

## `canvas` is deliberately not a dependency (issue #139)

`scripts/generate-og-canvas.mjs` draws OG images with the `canvas` package, a
native graphics library (it bundles Cairo/pixman and compiles from source
whenever no matching prebuilt binary exists for the runner's Node/OS/arch).
Nothing else imports it, and CI never runs this script — yet while it sat in
`devDependencies`, every `npm ci` on GitHub Actions had to resolve and build
it, so a documentation-only PR could fail CI on a native-build error with no
code changed (the runner image moved and the prebuilt Linux binary stopped
matching). `canvas` is not in `package.json` or `package-lock.json`: install
it by hand, once, only when you need to regenerate an OG image —
`npm install --no-save canvas@3.2.3` — then run the script and let `npm
install` drop it again on the next `npm ci`. If the import is missing, the
script prints that exact command and exits non-zero instead of throwing a raw
module-not-found error.

## AI crawler access (Cloudflare) — deliberately open

Decided 2026-11-04: this site wants to be the page an AI assistant quotes, so
it is open to AI crawlers. Do not re-block them without asking Alex first.

- Cloudflare dashboard → zone `handinhandai.com` → Security → Settings → "AI
  Crawler and Agent access policies": **Training** set to **Allow (do not
  block)** (was "Disallow", which 403'd `GPTBot`, `ClaudeBot`, `Bytespider`
  and others at the edge). `Search` and `Agents` were already Allow.
- Same dialog, **"Enable Bot Preference Sync" turned OFF** and must stay off.
  [Reason: when on, it prepends a Cloudflare-managed `robots.txt` that
  overrides `public/robots.txt` — it was serving a `Content-Signal:
  ai-train=no` header and `Disallow: /` for `Google-Extended` and other
  crawlers, invisibly to anyone reading the repo file.] `curl
  https://handinhandai.com/robots.txt` must keep matching the repo's
  `public/robots.txt` verbatim — if it doesn't, Bot Preference Sync got
  re-enabled somewhere.
- AI Crawl Control → Security also has a per-crawler block list (Amazonbot,
  ClaudeBot, GPTBot, CCBot, Bytespider, Claude-User, etc. were individually
  toggled "Block" on top of the policy above). All toggles are off. A new
  crawler Cloudflare adds to that list in future ships with blocking off by
  default, so this needs no maintenance — just don't flip one back on.
- **Bot Fight Mode stays OFF.** [Reason: it cannot be scoped by path on the
  Free plan, challenges unverified bots indiscriminately, and would risk
  `functions/wa/[slug].ts`'s link-preview fetchers (WhatsApp, Telegram,
  Slack, Discord are not reliably on Cloudflare's verified-bot list) going
  dark with nobody noticing.]
- Scanner noise (`.php`, `/.git`, `/.env`, `wp-*`, `xmlrpc` probes) is not
  handled by blocking bots — this site has none of those paths to protect —
  it is background internet noise that shows up in zone analytics and is
  ignored, not defended against with a bot control.
- Verify after any Cloudflare change: `curl -A "GPTBot"
  https://handinhandai.com/` (and `ClaudeBot`, `Bytespider`,
  `Google-Extended`, `PerplexityBot`) must return `200`; a `/wa/<slug>` link
  must still return preview HTML to `curl -A "WhatsApp/2.23"` and a `302` to
  a plain `curl`.

## Tech stack

- **Framework**: Astro 5 (file-based routing, `src/pages/`)
- **Styles**: Homepage uses the frozen prototype CSS in `src/styles/home/`; legal pages use Tailwind 4 via `src/styles/global.css`
- **React**: `@astrojs/react` integration is installed but currently unused (no React islands on any page)
- **i18n**: `src/i18n/ui.ts` (Hebrew default, English secondary) — Hebrew-only routing, no language-prefixed routes

## Homepage (v3, personal-brand "Alex" site)

`/` (`src/pages/index.astro`) renders directly via
`src/components/home/HomeDocumentShell.astro` — the shared `<html>` chrome
for every page in this design system (issue #82). It is the thin caller of
the shell that every other page in this system also uses (`page -> shell`);
there is no separate `HomeDocument.astro` anymore (inlined into `index.astro`
in issue #82 round 2). The homepage content was ported 1:1 from the
designer's prototype in `docs/specs/homepage-v3/alex-site-light.html` (see
that folder's README for the spec review). Rules:

- `src/styles/home/app.css` is the prototype CSS **verbatim** and
  `src/styles/home/tailwind.css` is the prototype's compiled Tailwind 3 utilities,
  frozen. Put any local tweaks in `src/styles/home/overrides.css`, never in those two,
  so they can be re-synced from the HTML file.
- No React on the homepage: each component carries a small vanilla-TS `<script>` that
  reproduces the prototype's React state (rotating word, היום/אפשרי switch, count-ups,
  sticky case-study stack, contact form). `prefers-reduced-motion` disables motion.
- **Fillable content lives in data files, not components:** case studies in
  `src/data/case-studies.ts` (`logo`/`image`/`href` optional; a metric `value` animates as a
  count-up when it contains a digit, thousands separators included), name / years / WhatsApp greeting in
  `src/data/home-profile.ts`, phone + email in `src/data/site-contact.ts`.
- Homepage form opens WhatsApp / `mailto:` with the composed message; it does **not**
  post to Make.com (only `/contact` does).
- Icons: Lucide paths in `src/components/home/icons.ts` rendered by `LucideIcon.astro`.
- Hero layout is a 3-area grid (`.ah-head`, `.ah-visual`, `.ah-actions`) defined in
  `overrides.css`: phone order is headline → portrait → buttons, desktop keeps the text
  column beside the portrait. The portrait shrinks with the viewport but never below
  250px; under 720px tall the floating chips are hidden so they don't cover it.
- **One short line next to every WhatsApp CTA, never a disclosure sentence**
  (Alex, 5 Dec 2026, issue #255: "you don't need to write that I'm answering
  and not automatic something... something simple, talk to Alex" — this
  reverses the earlier "WhatsApp is answered by Alex himself" rule).
  `WhoAnswersNote.astro` renders exactly `דברו ישירות עם אלכס` next to every
  place someone is about to write (hero CTA, contact card, contact form,
  floating button tooltip). Never expand it back into a sentence about bots,
  automation, being busy, or reply times if you touch the WhatsApp copy.
- A case card whose product ships as a mobile app sets `stores` in the data file and
  gets App Store / Google Play badges (`StoreBadges.astro`, drawn inline — no store
  assets are downloaded). Card copy is **Hebrew first**: technical names live in the
  stack chips, not in running sentences.
- `CaseStudies.astro` is mounted on the homepage itself (`/`) since
  2026-10-16, with the "דוגמה" nav link and the "דוגמאות" footer link. The private
  review page `/examples` is gone; `public/_redirects` 301s it to `/#example`.
- The section renders one card per
  entry in `src/data/case-studies.ts` (three today). The
  section subtitle switches between singular and plural on the entry count. Adding an entry
  needs no component change.
- **Client anonymity:** the construction QC client ships the product under their own
  developer account, so the product name identifies the client. Never put the product name,
  its real domain or a store link in copy, alt text, file names or commit messages; keep
  `client` generic and keep the invented hostname in `url`. Source of truth:
  `docs/handoff/case-01-construction-qc.md`. The ordering/AI-verification client
  (card 2) is likewise anonymous. Card 3 (Chillist) is a named
  product on the `02` track. **No card carries metric tiles** since the 2026-10-16
  review: a figure a reader cannot verify costs more trust than it buys. The
  `results` rendering stays for a case whose client agrees to publish numbers.
  **Store badges only for a product a reader can find by name** — Chillist has
  them; the anonymous construction app does not, because its name never appears
  here and a failed search reads as a bluff.

## Workshops page (`/workshops`)

The Claude Code workshop for business owners (issues #288, #292). Open to
Google and in the sitemap since 23 Dec 2026 (#298); still linked from nowhere
on the site. Its own header and footer.

- **The title and description carry the search words** (#336): the title in
  `workshops.astro` holds "קורס קלוד קוד פרונטלי", the description holds סדנת,
  לעסקים, the group size and "Claude Code" once. The Course and FAQPage JSON-LD
  is built by `src/lib/workshop-schema.ts` from `workshops.ts`; its dates and
  sold-out state are as of the last production build.
- **The process text (before, during, after), the questions, what is included,
  what to bring, the takeaways and the workshop's name** are in
  `src/data/workshops.ts`, shared by the page and `/api/workshops/facts`.
  `fits`, `parts`, the headings and the top stay in the page. The page adds the
  group size to the workshop step's title; no `seats`, no number anywhere.
  `bring` is no longer shown on the page, only in the facts answer.
- **Kept in the page, not in the data** (#346): the two groups under "who it is
  for" (started and got stuck, not started yet) and the links to three guides
  and `/install-skill` under "who I am".
- **The nothing-is-paid line** (`nothingPaidNote` in `workshops.ts`) sits under
  both purchase buttons only while `paymentUrl` is null, and is hidden with its
  button. It says nothing is paid on this page, so **remove or change it before
  `WORKSHOP_PAYMENT=payme` is turned on**: the static page cannot see that
  server switch.
- Section order, in the document and on screen (#332): who it is for, who I am,
  what you get, how it works, the price card, questions, closing. From 900px the
  card is a second column beside them. No CSS `order`.
- **Dates, hours, price, place, seats, cancellation terms and online meetings
  are kept in Sasha (issue #325), not here.** `scripts/fetch-workshop-dates.mjs`,
  the first step of `npm run build`, acts only when `CF_PAGES_BRANCH` is
  `main`: it reads `WORKSHOP_DATES_URL` (the full address, https) and rewrites
  `src/data/workshop-dates.generated.ts`, which `workshops.ts` reads. A missing
  variable or a bad answer fails the build, so the live page stays, **and no
  change of any kind deploys until Sasha answers.** Upcoming dates must agree on
  price, VAT, place, cancellation terms and seats, and a price must include VAT,
  or the build fails. A change in Sasha shows only after a rebuild.
- **The committed `workshop-dates.generated.ts` is a frozen snapshot** for
  local, CI and preview builds and for the tests; never refresh it.
- Videos and the payment link are set in `src/data/workshops.ts`. A video block
  (and the hero's link to the talk video) renders only when its video is set. A
  `null` venue, seats, price or cancellation shows a marked placeholder
  (`src/lib/workshops-view.ts`); never invent a value.
- A past date drops off by itself, on the visitor's clock. With no open date
  left there is no purchase button and WhatsApp is the main one.
- Until `paymentUrl` is set, the purchase buttons open a sign-up form in the
  card (#306): name, mobile, email, WhatsApp consent, and the date picked in
  the radio list above (the form names it in one line; the phone bar hides
  while the form or success is up), posted to
  `/api/workshops/checkout`. Success shows only on `registered: true` (a `url`
  answer is followed); anything else keeps what was typed and says so. The
  success text claims no payment, no reserved seat and no sent message. The
  press that opens the form keeps the `workshop-buy-*` label; the rest are
  `workshop-signup-*` (submit, retry, fields, and `success` / `error-*`
  sections). Once `paymentUrl` is set, the card and closing buttons link to it
  and there is no form.
- The form and its states are ported from the Claude Design drawing
  (`local/design/workshop-page-v2`, `gen-311.py`), approved 28 Dec 2026 (#311).
  The close button (`workshop-signup-close`) keeps what was typed. A long email
  is repeated whole under its field only when the field cuts it off. Its words
  are `signupText` in `src/data/workshops.ts`.
- The phone bar button is not a purchase press: it only scrolls to the date
  list (`workshop-bar-to-dates`).
- **The Hebrew comes from the Claude Design drawing**
  (`local/design/workshop-page-v3`, strings in its `COPY.md`). Change the drawing first; write no new
  Hebrew straight into the page.

## Workshop sign-ups and payment (test mode)

Issues #304, #306. **Payment is off by default, and when on it is test mode
only: PayMe sandbox. Production PayMe is refused in code**
(`functions/lib/payme.ts` throws unless `PAYME_ENV=sandbox`). The form on
`/workshops` calls checkout.

- **Switch:** `WORKSHOP_PAYMENT=payme` takes a PayMe payment. Unset or anything
  else saves the sign-up as `registered` with no payment, answers
  `{registered:true}` (or "full", when Sasha says so) and needs no `PAYME_*`
  variable.
- **Sasha is asked before the answer** (payment off, issue #327): the row is
  saved, then `POST SASHA_INTAKE_URL` with headers `x-intake-secret:
  SASHA_INTAKE_SECRET` and `x-signup-answer: 1`, and body
  `{signupId, name, phone, email, workshopDate, consent: true}`, phone in E.164.
  2xx is `sent`. **409 with `result:"full"`** is the only refusal: a row this
  request added is deleted (an older row stays as it was) and checkout answers
  409 "this date is full". Anything else (a redirect, 4 s of silence, either
  variable unset, a URL that is not https with localhost excepted, or more than
  20 attempts in the past hour) is `failed` or `skipped`: the person is
  registered and Sasha pulls the row. A repeat (same date and phone) adds no row
  and is sent again with the stored `signupId`; unanswered, its row gets a new id
  and is offered to the pull again. Sasha must treat a repeated `signupId` as
  done. **Anything but `sent` means write by hand.** Set the two variables on
  Production only. Logs carry the sign-up id and HTTP status only.
- **Endpoints:** `POST /api/workshops/checkout` (name, mobile phone, email,
  date, WhatsApp consent; saves the sign-up, or with payment on holds a seat and
  returns the PayMe sale url),
  `GET /api/workshops/seats`, `POST /api/payme-callback` (every notification is
  confirmed with PayMe before a row changes).
- **Who may sign up (issue #313):** checkout takes a post only when its `Origin`
  header is present and names the request's own host, else 403. Then each source
  gets `SIGNUPS_PER_DAY` (10) valid requests per UTC day, repeats included, else
  429, with no row and no hand-off; the page shows its general failure. A source
  is a hash of the IP alone (IPv6 cut to /64), `ANALYTICS_SALT` and the day, kept
  24 h in `signup_attempts`; no IP is stored. With no salt, no IP, or a failing
  `signup_attempts` read or write, the sign-up is accepted unlimited and one
  error is logged per isolate. A sender with many
  addresses is not stopped.
- **Facts for Sasha (issue #319):** `GET /api/workshops/facts`, public, no
  personal data: `{version:1, name, pageUrl, priceIls, priceIncludesVat,
  groupSize, venue, cancellation, workshops:[{date, startTime, endTime,
  soldOut, prep}], included, takeHome, before, during, after, bring, faqs}`.
  Past dates stay; `null` means not decided. Baked in at deploy.
- **Pull (issue #319):** `GET /api/workshops/unsent` answers `{signups:[...]}`
  in the hand-off's body shape: live `registered` rows not `sent`, at least 2
  minutes old, date today (Israel) or later, sold out included, oldest first,
  at most 20. `POST` `{signupIds:[...]}` (at most 20) marks them `sent` with
  reason `pulled` and answers `{marked:n}`; a repeat marks 0. Both take header
  `x-intake-secret` (`SASHA_INTAKE_SECRET`) over https (http on localhost) and
  answer **404** without it, so a wrong secret looks like a missing route.
  The pull is outside the 20 per hour hand-off cap, and `pulled` rows do not
  count against it.
- **Private list:** `/workshops-signups?k=<STATS_TOKEN>`. It takes
  `STATS_TOKEN` only, never a Cloudflare Access header (`/stats` does, and
  nothing verifies that JWT). Without the token it answers 404. Preview rows are
  hidden unless `&preview=1`. Lock, escaping and look are shared with `/stats`
  in `functions/lib/private-page.ts`.
- **Database:** D1 `hih-registrations`, binding `REGISTRATIONS_DB` (production
  and preview, `wrangler.toml`), separate from the analytics one. **Schema
  before deploy**, and pushing a branch already builds a preview:
  `npx wrangler d1 execute hih-registrations --remote --file db/registrations-schema.sql`
  for a fresh database. A table made before #306 takes
  `db/migrations/0002-registrations-without-payment.sql` once instead. A
  database made before #313 also takes `db/migrations/0003-signup-attempts.sql`;
  until then sign-ups are accepted with no limit.
- **Variables** (`.dev.vars.example` locally): `WORKSHOP_PAYMENT`,
  `SASHA_INTAKE_URL`, `SASHA_INTAKE_SECRET`, and for payment `PAYME_ENV=sandbox`
  and `PAYME_SELLER_ID`; with payment on and those unset, checkout answers 503
  "payment not open yet".
- **Seats, payment off (issue #327):** Sasha counts. `GET /api/workshops/seats`
  answers `{dates:[{dateId, cap, left, state}]}` with `left` and `state`
  (`open`, `last`, `full`) read from `/api/public/workshop-places` on the origin
  of `SASHA_INTAKE_URL` (no secret sent, 2 s, good answers kept 30 s;
  `functions/lib/sasha-places.ts`). With no good answer, or a date she does not
  list, it is `left:null, state:"open"`. The page asks after load: `last` adds
  the note, `full` closes the date. A date stays picked, marked, once the form
  was opened. `registered` rows never take a seat here.
- **Seats, payment on:** `workshop.seats` (8 if null) minus `heldByHand`, paid
  rows and pending rows younger than 20 minutes, per `env` (live / preview) and
  per `payme_env`; no `state`. Settings are baked into the functions, so a
  change needs a redeploy.
- **Checks:** `npm run test:unit`;
  `npm run build && node scripts/check-workshop-signup.mjs --list` (no payment);
  add `--payme` with `PAYME_SELLER_ID=<sandbox seller>` for the PayMe path.
  `--pay` waits for a test-card payment made by hand; `--pay --refund` also
  refunds it. The browser flows against the real functions are
  `tests/signup-flow.e2e.spec.ts` (`npm run build`, then
  `npx playwright test -c playwright.signup.config.ts`; runs on every PR). The
  body Sasha gets is fixed by `tests/fixtures/sasha/`; her repo carries copies.
  **Filling a date against a real local Sasha** (issue #327):
  `DATABASE_URL=postgresql://bot:bot@127.0.0.1:<port>/bot node scripts/simulate-workshop-places.mjs --sasha-dir <her checkout> [--shots <dir>]`,
  with a throwaway Postgres and her checkout installed and its `@hih/db` and
  `@hih/business-config` packages built. It builds the site with fixture dates,
  prints page, form, rows and notices at each step and exits 1 on the first
  wrong cell. Her WhatsApp and model are fakes, and a cancellation calls her
  roster directly. Not run by CI.
- **Refund (sandbox):**
  `PAYME_ENV=sandbox PAYME_SELLER_ID=... node --experimental-strip-types scripts/payme-refund.mjs <sale_id> [agorot]`.
- **Known limits:** a partial chargeback and a reversed chargeback are not
  handled; the callback signature is not checked (each change relies on asking
  PayMe); the sign-up limit is per source only, with no site-wide cap; places sold
  by hand are not in the database or the private list.

## Articles (`/articles`)

Long-form Hebrew guides, collection schema in `src/content.config.ts`, layout in
`src/layouts/ArticleLayout.astro`, plan and gates in
`docs/seo/content-programme-2026-11.md`. Six standing rules, enforced by the
build (issue #108), not just remembered:

- **Hebrew is right-to-left, always.** Every Hebrew page is `lang="he"` and
  `dir="rtl"` on `<html>`, layout uses logical properties
  (`margin-inline`/`padding-inline`/`border-inline-start`), and only an isolated
  Latin run (a term, a code span, a URL) may be `direction: ltr`, with
  `unicode-bidi: isolate` so it can't flip the sentence around it. `npm run build`
  checks this against the built HTML under `dist/articles/` (`scripts/check-rtl.mjs`).
- **Every article carries a keyword brief, written before the article.** No
  article is drafted from a model's guess about what people search. The brief's
  `primaryQuery`, `secondaryQueries` (2+) and `answersQuestions` live in the
  article's frontmatter (`src/content.config.ts`) — required on any non-draft
  article, enforced by `scripts/check-articles.mjs`, same pattern as
  `lastVerified`. Audit material only: never rendered on the page, never emitted
  as a meta keywords tag.
- **A guide may declare `parts` to track engagement inside the body (issue
  #174).** An ordered `{ id, heading }[]` in frontmatter: `id` a short English
  slug, `heading` the exact H2 text that starts that part, 4-6 body parts.
  `scripts/check-articles.mjs` fails the build when a declared `heading` isn't
  an H2 in the body, or when two parts share an `id`. Each declared part gets
  wrapped in a tracked `<section data-track-section="<id>">` at build time
  (`src/lib/rehype-article-devices.mjs`'s `rehypeArticleParts`). `parts` is
  optional — a guide that declares none still tracks exactly 3 fixed parts
  (`answer`, `closing`, `related`) plus `skill-handoff` when it carries a
  skill, never zero.
- **A guide may declare `handoffAfter` to move the skill hand-off card mid-body,
  to the decide/do hinge (issue #185, Ruling 1).** The id of one of the
  article's own `parts[].id` — the card renders right after that part
  instead of at the end of the body. `scripts/check-articles.mjs` fails the
  build when `handoffAfter` doesn't match a declared part, or when it's set
  on an article with no `skill` (nothing to place). The move happens in
  TRUE document order, never CSS `order` (an accessibility ruling, not a
  style choice): `rehypeArticleHandoffMarker`
  (`src/lib/rehype-article-devices.mjs`) emits a `<div data-handoff-slot
  hidden>` marker right after the hinge part's `</section>`;
  `ArticleLayout.astro` splits the article's rendered body HTML string
  (`entry.rendered.html` — proven to carry the full rehype pipeline output)
  at that marker and mounts `<SkillHandoff>` between the two halves.
  `handoffAfter` is optional — absent, the card stays at the end of the
  body exactly as before this field existed, and the build output for that
  guide is unchanged.
- **A guide may declare `diagramSteps` for a per-guide process diagram (issue
  #185, Ruling 3).** An ordered `{ label, actor, wait?, fee? }[]` in
  frontmatter, rendered by `src/components/ProcessDiagram.astro` as static
  HTML right after the pillar link and before the body — no image, no
  client JS, no animation. `wait`/`fee` are shown only on the step that has
  one; an optional `diagramNote` string renders as a footnote for a figure
  that's conditional rather than a flat guarantee (both of today's two
  diagrams need one). `diagramSteps` is optional and empty by default — a
  guide that declares none renders no diagram, unchanged from before this
  field existed.
- **The brief comes from the real Google page.** Read it off Google itself in a
  browser, in Hebrew — autocomplete, "אנשים שאלו גם", related searches, who
  actually ranks, whether an AI overview appears and whom it cites — never from
  memory or a keyword tool's guess, and record the date it was read. See
  `docs/seo/content-programme-2026-11.md` for the required step.

**The sitemap must never list a noindexed page — Google flagged exactly this
contradiction on 2026-11-09 (issue #160).** `/articles/` sets
`<meta name="robots" content="noindex">` in `src/pages/articles/index.astro`
when the collection has no published (non-draft) article — a real state right
after an article programme starts, and again any time every article is pulled
back to draft. `astro.config.mjs`'s sitemap `filter` excludes that same URL
under the identical condition, read from `src/lib/articles-index-noindex.mjs`
(`isArticlesIndexNoindexed`) — the one function both the page and the config
call, so they cannot drift apart the way they did on 2026-11-09. The config
can't call `getCollection()` (it runs outside the content-collections
runtime), so it reads each article's `draft` flag off disk with `gray-matter`
instead and passes that array into the same shared function. **Never
hardcode `/articles/` into the filter's exclusion list** — the day a guide is
published this condition must flip the sitemap back on with no further edit,
and a hardcoded path would silently stop doing that.

**Skill hand-off (issue #155, second half).** An article whose frontmatter
sets `skill` (a key into the registry at `src/data/skills.ts`) gets
`SkillHandoff.astro` rendered right after its body — a download button for
that skill's release ZIP, a link to `/install-skill` (the one dated page
that teaches the three browser clicks every skill-carrying guide links to
instead of narrating them itself), and the developer command line as the
secondary route. The registry is the only place the release-asset URL shape
is encoded; a hand-typed asset URL anywhere else is drift the council's
decision record (`docs/council/2026-11-09-skill-distribution.md`) already
refused. The card's `data-track` label is always computed from the prop —
`skill-handoff-download-${skillKey}` — never hand-typed per guide, so a
future third skill gets it for free; its root element also carries
`data-track-section="skill-handoff"` so the analytics dashboard can tell a
reader *reached* the card from a reader who clicked the download. A shell
command or a repo path never goes inside `.art-term` (it has no
`overflow-x` and no `direction` on its own container, so a run that long
pushes the page past the viewport at 390px) — use the
`.skill-cmd-row`/`.skill-cmd` (and `.skill-repo-row`/`.skill-repo`)
primitives in `src/styles/home/article.css` instead.

**Skill hand-off card v2 (issue #208).** Ported verbatim from the approved
specimen at `local/design/skill-handoff-v2/components/skill-handoff.html`
(the "הצעה" block). Under the download button, the card now carries a
reassurance line, the 3 install steps as a numbered list (the old single
text link is gone), the `/install-skill` detail link, a WhatsApp route
(button + the reused `WhoAnswersNote` disclosure — never re-typed, always
imported), and the two developer command lines as copy rows with their own
copy button. Three new `data-track` labels join the existing download
one, all computed from `skillKey`, never hand-typed per guide:
`skill-handoff-whatsapp-${skillKey}`, `skill-handoff-copy-plugin-${skillKey}`,
`skill-handoff-copy-npx-${skillKey}`. The copy script never throws — a
denied or failing clipboard write flips the button's label to "לא הועתק"
instead of silently claiming success.

## Routes

| Path | File | Notes |
|---|---|---|
| `/` | `src/pages/index.astro` → `components/home/HomeDocumentShell.astro` | Homepage v3 (see section above) |

## Page structure docs

The README has a `## Page structure` section listing every page's sections in render order. **Each time a page is created, deleted, or has sections added/removed/reordered, update that section of the README in the same change.** Section list is purpose-only (one line per section) — copy/translation details stay out.

## CI

GitHub Actions workflow at `.github/workflows/test.yml` runs on every PR to `main`:
1. Install deps (`npm ci`) — no token needed (no private registries)
2. Build (`npm run build`)
3. Install Playwright browsers (Chromium only)
4. Run tests (`npm run test` → `playwright test`; specs in `tests/`: homepage, CSS integrity, style smoke)

**Scripts:**
- `npm run test` — Playwright E2E
- `npm run test:ui` — Playwright UI mode
- `npm run test:headed` — headed browser

**Local/concurrent-session port (issue #104, widened in #194).**
`playwright.config.ts` derives its own dev-server port per git worktree (a
hash of `git rev-parse --show-toplevel` into 4400-5399 — widened from the
original 100-slot 4400-4499 range after two worktrees collided on the same
port in production use — passed to `astro dev --port` and threaded into
`webServer.url`/`use.baseURL` from one value) instead of the fixed 4321
`npm run dev` uses. `npm run dev` still serves plain 4321, unchanged. Nothing
in the suite may hardcode 4321 again.

The suite never reuses a server: `reuseExistingServer` is `false`, so a run
only ever talks to the server it just started, never one left running by
another worktree or a stale process. If the derived port is already taken,
Playwright refuses to start and the run fails immediately, naming the busy
port, with zero tests executed — that failure means another worktree's
server probably holds the port, not that the suite is broken. Do not set
this back to `true` and do not add a fallback that silently retries on
another port; either one re-opens the exact hazard #104 and #194 were
written to remove: a run quietly asserting against the wrong worktree's
code and reporting a false result.

## Retired pages

`/fitness-studio` and `/fitness-chain` (plus their non-default-language variants) were removed on 2026-10-13 along with `FitnessLayout`, the vendored WhatsApp chat mock and `src/styles/fitness.css`. `public/_redirects` 301s those paths to `/`. Do not recreate them without a new spec.

## Favicon / app icons

Every icon in `public/` is generated from `docs/brand/logo-master.png` (the 1.1 MB
brand master, deliberately outside `public/` so it is never shipped) by
`scripts/generate-icons.py` (needs Pillow). Regenerate with
`python3 scripts/generate-icons.py` after any logo change, never by hand:

| File | Size | Used by |
|---|---|---|
| `favicon.ico` | 16/32/48 | legacy browsers, default `/favicon.ico` fetch |
| `favicon-32.png` | 32 | `<link rel="icon">` in both heads |
| `apple-touch-icon.png` | 180, flattened on white | iOS home screen (transparency renders black there) |
| `icon-192.png` | 192 | manifest, `Header.astro` logo |
| `icon-512.png` | 512 | manifest, JSON-LD `logo` |

Three document heads must link the same four files plus `/site.webmanifest`:
`src/layouts/Layout.astro` (legal pages), `src/layouts/ArticleLayout.astro`
(articles), and, for every page in the homepage design system (`/`,
`/app-publishing`, …), `src/components/home/HomeDocumentShell.astro` — the
shared `<html>` chrome extracted in issue #82 so a page in that system no
longer has its own copy of this head. `index.astro` and `app-publishing.astro`
are thin callers of the shell (`page -> shell`, the only calling pattern in
this system since `HomeDocument.astro` was inlined into `index.astro` in issue
#82 round 2) and carry no favicon/manifest markup of their own. Keep the three heads in sync —
they are separate documents.
## Visitor analytics (first party, no third-party script)

Nothing on the page talks to anyone but this domain. The chain is
`src/components/Analytics.astro` (client) -> `functions/api/e.ts` (collector)
-> Cloudflare D1 -> `functions/stats.ts` (`/stats` dashboard).

- **No cookies.** Session id lives in `sessionStorage`; the visitor id is
  `sha256(ip + ua + ANALYTICS_SALT + UTC day)` computed in the collector, so it
  rotates daily and no IP is ever written. `DNT=1` disables collection entirely.
- **Fails closed without `ANALYTICS_SALT` (issue #138).** There is no
  generated or repo-committed fallback salt. If the secret is missing, the
  collector (`functions/api/e.ts`) returns its normal silent 204 to the
  browser's beacon but writes nothing to D1 — a visitor hashed with a salt
  anyone could read in this public repo's history is worse than not counting
  them at all. The absence is logged once per isolate lifetime (a module-scope
  flag; Cloudflare can evict and respawn an isolate, so this is "once per
  isolate", not "once ever") as `[ANALYTICS_COLLECTOR] ANALYTICS_SALT is not
  set — collection is paused`. The 180-day retention prune still runs on its
  usual ~1% chance even while collection is paused, so old rows keep getting
  deleted — it no longer depends on a write having happened first.
- **Events:** `view`, `section` (IntersectionObserver, first reach + dwell),
  `depth` (max scroll %), `click`, `end` (engaged ms). Batched and sent with
  `navigator.sendBeacon` on tab hide; depth and engaged time are cumulative, so
  queries take `MAX(value)` per session, never a sum.
- **Labelling a CTA:** add `data-track="some-label"` to the element. Without it
  the label falls back to `aria-label`, then the trimmed text. Sections are read
  from `section[id]` or `data-track-section`.
- **Schema:** `db/analytics-schema.sql`. Apply with
  `npx wrangler d1 execute hih-analytics --remote --file db/analytics-schema.sql`.
  Rows older than 180 days are pruned lazily inside the collector (~1% of
  requests) because Pages Functions have no cron handler. Any later,
  non-idempotent change to the table (a new column, a new index that isn't
  `CREATE INDEX IF NOT EXISTS`) goes in its own file under
  `db/migrations/NNNN-description.sql`, applied to the remote database by
  hand once — never folded into the re-runnable `CREATE TABLE IF NOT EXISTS`
  above, which only has to match what a fresh local/dev bootstrap produces.
- **Environment tagging (issue #149).** Every row carries `env`: `'live'`
  when the request's Host header is `handinhandai.com`
  (`PRODUCTION_HOSTNAME`, exported from `functions/lib/environment.mjs`'s
  `classifyEnvironment(host)`), `'preview'` otherwise (the pages.dev preview
  alias, a branch preview, local `wrangler pages dev`), and `NULL` on any row
  written before this column existed — read by `/stats` as "unknown", never
  silently reclassified as either. `functions/_middleware.ts` keeps its own
  copy of the same hostname literal for an unrelated purpose (the noindex
  guard); import `PRODUCTION_HOSTNAME` from `functions/lib/environment.mjs`
  instead of adding a third copy. **Migration-before-deploy, always:** the
  collector's `INSERT` names its columns explicitly, so a collector that
  writes `env` deployed before `db/migrations/0001-add-env-column.sql` is
  applied to the remote database fails every write with a D1 error that its
  own catch-all swallows silently — collection looks fine from outside while
  nothing is being recorded. Apply the migration (`npx wrangler d1 execute
  hih-analytics --remote --file db/migrations/0001-add-env-column.sql`)
  first, deploy the collector second, every time.
- **Preview rows are hidden by default.** `/stats` shows a row when `env` is
  `'live'`, `NULL` ("unknown"), or when `?preview=1` is on the URL (a toggle
  next to the day-range tabs, preserving `k`/`days`) — `'preview'` rows are
  the only thing ever hidden by default, and a note next to the toggle says
  once that unknown-environment rows are shown, not hidden.
- **Per-guide funnel.** A "Per guide" section on `/stats` shows, per entry in
  `functions/stats.ts`'s hardcoded `GUIDES` array (no access to Astro's
  content collection from a standalone edge function — one line to extend
  by hand when a third guide ships): arrived, reached the hand-off section
  (`data-track-section="skill-handoff"`, owned by `SkillHandoff.astro` —
  issue 155-2 — not duplicated here), clicked through to GitHub, the top
  referrer, and the GitHub release's total download count for that guide's
  asset. Each guide's `clickLabels` matches **both** the plain-Markdown
  hand-off link's visible text (today) and the `data-track` label
  `SkillHandoff.astro` sets once it ships, so this needs no follow-up query
  change the moment that component replaces the Markdown paragraph.
- **Per-part funnel (issue #174).** Under that same per-guide card, a row per
  declared body part: reach as a count and as % of arrived, median dwell in
  seconds where dwell was recorded. Filtered by the guide's own path, so two
  guides reusing a part id (`procedure` appears on both skill guides today)
  never merge into one number. This is a single query grouped by `(path,
  section)`, with a window function ranking each group's dwell values for the
  median — **not** a `UNION ALL` branch per (guide, part) pair: that was the
  first implementation, and D1 (confirmed locally) refuses a compound
  `SELECT` past 5 terms, which 2 guides × 6 parts already exceeds. Do not go
  back to one branch per part as the guide/part count grows; extend the
  single grouped query instead.
- **GitHub download count.** `functions/lib/github-releases.mjs` sums
  `download_count` for a named asset across *every* release returned by
  `GET https://api.github.com/repos/Alexgub84/claude-skills/releases` (a
  filename's count resets to 0 on a new release carrying a same-named asset,
  so only a release-wide sum is accurate). The actual `fetch()` — with a
  required `User-Agent` header (GitHub 403s an unauthenticated request
  without one) and a 5-minute module-scope cache, same "resets on isolate
  eviction" pattern as `loggedMissingSalt` above — lives inline in
  `functions/stats.ts`, to stay under GitHub's 60 req/hour unauthenticated
  limit. On any fetch failure, non-200, or no matching asset, the dashboard
  renders a dash and a short note instead of blocking the rest of the page —
  same fail-soft contract as a D1 query failure.
- **The /workshops card (issue #336).** "Workshops funnel" on `/stats`: arrived
  and sources, reach and median dwell per section in page order, scroll depth,
  sign-up (opened the form, pressed send, sent, errors) and presses per button,
  zero included, date endings removed. The lists are hand-kept in
  `functions/lib/workshop-funnel.ts`: **a new section or button on the page goes
  there**, or `workshop-funnel.test.ts` fails. A label not in the list shows
  under "Other presses"; a section not in it is not counted.
- **Bindings:** the D1 binding `ANALYTICS_DB` is committed in `wrangler.toml`
  (top-level for production, `[env.preview.d1_databases]` for preview) — that
  file is the source of truth, Cloudflare rebuilds the dashboard's binding
  config from it on every deploy, so a binding added only in the dashboard is
  silently wiped on the next merge to `main`. Secrets stay out of the file and
  stay dashboard-only (Production *and* Preview): `ANALYTICS_SALT`, and either
  `ACCESS_AUD` (Cloudflare Access on `/stats*`) or `STATS_TOKEN`
  (`/stats?k=...`). With neither auth secret set, `/stats` answers 404 — it
  never opens by accident. Confirmed against the Cloudflare Pages API
  (issue #117): the top-level `[[d1_databases]]` block **does** apply to the
  Production environment on its own — no `[[env.production.d1_databases]]`
  block is needed. A fresh deploy can take a short time (single-digit
  minutes) to roll the new binding out across the whole edge network; a
  write tested in the first minute or two after a deploy finishes can still
  fail even though the binding is correctly configured and will work shortly
  after. That propagation lag, not a config mistake, was the actual cause
  behind #117.
- **Staleness signal:** `/stats` shows "last event …m/h/d ago" in the header,
  in red once the most recent row is more than 12 hours old (or if there are
  no rows at all) — so a dead counter is visible without running a query.
  This reads `MAX(ts)` only; it changes nothing about what is collected.
- **Salt-missing signal:** when `ANALYTICS_SALT` is not set on this
  environment, `/stats` shows a second red line next to the staleness pulse —
  "ANALYTICS_SALT is not set — collection is paused" — so the dashboard says
  why it's quiet instead of just looking quiet. This is a plain env check
  (`!env.ANALYTICS_SALT`), no DB query.
- **Headless browsers are invisible on purpose.** The collector
  (`functions/api/e.ts`) deliberately drops any request whose User-Agent
  contains `headless`, and still answers the browser's beacon with its normal
  silent 204 — so a headless-browser walk of the site records nothing while
  looking completely successful from the browser's side. This is correct
  behaviour and must stay: a headless visit is a bot, not a visitor.
  **Collection can only be verified end to end with a headed browser** — a
  headless walk proves nothing about the funnel. [Reason: on 2026-11-10 a
  session lost an hour checking the funnel with a headless browser and seeing
  nothing recorded.]
- **Verifying locally:** `npm run build`, then
  `npx wrangler pages dev --binding STATS_TOKEN=x ANALYTICS_SALT=y`. The real
  `ANALYTICS_DB` binding above already covers local D1 access — don't add a
  second, throwaway `[[d1_databases]]` block for a local run; if `wrangler
  pages dev` ever needs a block distinct from the real binding (e.g. to point
  at a separate local-only database), delete it before committing.
- **Where traffic was asked for: `docs/analytics/campaigns.md`.** Every
  announcement Alex publishes off-site (Facebook groups today) is recorded
  there with its date, its surface and the tagged link that was handed out, so
  a spike in the numbers has an explanation sitting next to the numbers.
  Update it in the same change as any new campaign. The target research behind
  it — which groups, their link tolerance — deliberately stays off this public
  repo, on his Mac at `~/.claude/fb-group-posts/`.
- **What on the site could explain it: `docs/analytics/site-changes.md`.**
  Every PR that changes a page a visitor sees, a CTA, a label, or the
  collector gets a dated line there, added in the same PR — a new guide
  going live, a redirect, a CTA's destination or label, a collector schema
  or event change. A usage review reads this file to split its comparison
  windows at each such date instead of reading a step change in the
  numbers as organic growth or decline.
- The privacy page (`src/pages/privacy-sasha.astro`, section 13, both languages)
  describes exactly what is collected. **Keep it in sync** with any change here.

## Social Sharing / OG Images

All Open Graph images (WhatsApp previews, Facebook, Twitter/X, LinkedIn) live in `public/og/`.

| Route | Image | Notes |
|---|---|---|
| Site default | `public/og/default.jpg` | Used by `Layout.astro`/`SEOHead.astro` when no `ogImage` is passed (legal pages), and explicitly by `/app-publishing`. Built from the homepage hero look (off-white ground, the deep-orange circle, the cut-out portrait) by `local/og-generator/generate.mjs` — regenerate with that script, never hand-edit the JPEG. |
| Homepage (`/`) | `public/og/home/og.jpg` | Same image/bytes as the site default, kept at its own path since `index.astro` passes its own `ogImagePath`. The generator writes both paths in one run. |
| `/workshops` | `public/og/workshops/og.jpg` | The workshop's own card, copied byte for byte from its Claude Design share drawing. Never re-encode or hand-edit it. |

### Image requirements

- **Size:** 1200 × 630 px (2:1 ratio)
- **Format:** JPEG preferred for photos; PNG only for graphics with hard-edged logos/text
- **File size:** under 300 KB — WhatsApp silently drops previews for larger files
- **Safe zone:** keep important content within the central 960 × 504 px

### Per-route configuration

Pass `ogImage` and `description` props to any layout to customise what appears in social previews:

```astro
<Layout
  lang={lang}
  title="אודות — HandInHandAI"
  description="מי עומד מאחורי HandInHandAI"
  ogImage="/og/about/og.jpg"
/>
```

`Layout.astro` accepts the three props: `title`, `description`, `ogImage`. If omitted they fall back to sensible defaults.

### Adding an OG image for a new route

1. Create a subfolder `public/og/<slug>/`
2. Save the image as `og.png` inside it (1200 × 630 px)
3. Pass `ogImage="/og/<slug>/og.png"` to the layout in the page file
4. Update the table above
5. See `public/og/README.md` for the full specification

# Hand in Hand AI

Hebrew-only marketing site for Hand in Hand AI, built with Astro 5.

**Live site:** https://handinhandai.com

---

## How to run locally

### Requirements

- **Node.js 20+**
- A **GitHub personal access token** with the `read:packages` scope. The dependency `@alexgub84/whatsapp-chat-mock` is installed from GitHub Packages (see `.npmrc`).

### Setup

1. **Clone the repo** and enter the project directory.

2. **Expose the token** so npm can authenticate (example for zsh/bash):

   ```bash
   export GITHUB_TOKEN=ghp_your_token_here
   ```

   Add the same export to your shell profile if you install often. For **Cloudflare Pages** builds, add `GITHUB_TOKEN` under **Settings → Environment variables** so `npm ci` succeeds.

3. **Install dependencies:**

   ```bash
   npm install
   ```

4. **Environment file for the contact form** — copy the example and set your Make.com webhook (never commit real URLs):

   ```bash
   cp .env.example .env
   ```

   Edit `.env`:

   ```
   PUBLIC_WEBHOOK_URL=https://hook.eu1.make.com/your-webhook-id
   ```

5. **Start the dev server:**

   ```bash
   npm run dev
   ```

   Open **http://localhost:4321**.

### Commands

| Command | Purpose |
|---------|---------|
| `npm run dev` | Dev server (default port 4321) |
| `npm run build` | Typecheck (`astro check`) + production build → `dist/` |
| `npm run preview` | Serve `dist/` locally |
| `npm run check` | Astro/TS diagnostics only |
| `npm test` | Playwright E2E (contact form; webhook is mocked) |
| `npm run test:ui` | Playwright with UI |
| `npm run test:headed` | Playwright in a visible browser |

---

## Where to change things

| What | Where |
|------|--------|
| Copy / translations (UI strings) | `src/i18n/ui.ts` |
| Main site chrome (nav, footer, meta) | `src/layouts/Layout.astro`, `src/components/Header.astro`, `src/components/Footer.astro` |
| Contact form + webhook wiring | `src/components/ContactForm.astro` |


---

## Routes

| URL | Notes |
|-----|--------|
| `/` | `src/pages/index.astro` → `src/components/home/HomeDocumentShell.astro` (self-contained doc, `src/styles/home/*`, Heebo + JetBrains Mono via Google Fonts) | Hero (top nav + headline with rotating word + portrait) · Services (two tracks: business systems / startup CTO) · WhyAlex (4 value cards) · About (photo + word-reveal story + years counter) · CaseStudies (sticky stack of client cards) · WhyToggle (dark "היום / אפשרי" switch) · Contact (methods + WhatsApp/mail form) · Footer (dark, legal links) · FloatingWhatsApp. Hebrew-only, RTL, spec in `docs/specs/homepage-v3/`. |
| `/app-publishing` | **On hold** (`.claude/work-orders/82-hold-page.md`) — `noindex, nofollow`, excluded from the sitemap, no footer link; reachable only by direct URL until the rewrite in `.claude/work-orders/82-article.md` ships. `src/pages/app-publishing.astro` → homepage design system via `src/components/home/HomeDocumentShell.astro` (same frozen prototype CSS/head as `/`, `src/components/app-publishing/*` sections). Sells app-store publishing (Google Play from HIH's org account, App Store from the client's own), as a content-led page: renders `sections` (`src/data/app-publishing.ts`) in order, dispatching on each entry's `kind` — the page lists no section component by hand. Article + Service + FAQPage JSON-LD. Hebrew-only, RTL, copy from `docs/specs/app-publishing/offer.md`, `docs/specs/app-publishing/landing-best-practices.md` and `docs/seo/app-publishing-queries.md`. |
| `/workshops` | `src/pages/workshops.astro` → `HomeDocumentShell` (site footer and floating button hidden). Open to Google and in the sitemap (#298), linked from nowhere on the site (#288, #292). Sections under Page structure. |
| `/about`, `/terms`, `/privacy-sasha` | Legal pages |
| `/workshops-signups` | `functions/workshops-signups.ts`: private list of workshop sign-ups, `?k=<STATS_TOKEN>`, 404 without it |
| `POST /api/workshops/checkout` | Workshop sign-up, posted by the form on `/workshops`: saves it, or a PayMe sandbox sale when `WORKSHOP_PAYMENT=payme` |
| `GET /api/workshops/seats` | Seats left per open workshop date |
| `POST /api/payme-callback` | PayMe's payment notifications |
| `GET /api/workshops/facts` | Public workshop facts and process text from `src/data/workshops.ts` (dates, price, seats, place and terms from `workshop-dates.generated.ts`, fetched from Sasha on a production build), read by Sasha |
| `GET`, `POST /api/workshops/unsent` | Sasha pulls sign-ups that did not reach her and acknowledges them; 404 without the intake secret |

---

## Page structure

Each page's sections in render order. Update this table whenever a page is created, deleted, or has sections added/removed/reordered.

|| Page | File | Sections (in order) |
|------|------|---------------------|
| `/` | `src/pages/index.astro` → `src/components/home/HomeDocumentShell.astro` | Hero (top nav + rotating headline + portrait + benefit chips) · Services (two tracks) · WhyAlex (value cards) · About (photo + story + years counter) · CaseStudies (sticky stack of client cards) · Guides (up to 3 guide cards, gated on a published or, off `main`, draft article existing — #124) · WhyToggle (dark "היום / אפשרי" switch) · Contact (methods + WhatsApp/mail form) · Footer · FloatingWhatsApp. Hebrew-only, RTL, spec in `docs/specs/homepage-v3/`. |
| `/about` | `src/pages/about.astro` | Legal-identity page (brand → legal entity + full contact block incl. address) · Hebrew section · English section |
| `/terms` | `src/pages/terms.astro` | Terms of use (identity · service description · WhatsApp terms · acceptable use · IP · liability · governing law · changes) · Hebrew section · English section |
| `/privacy-sasha` | `src/pages/privacy-sasha.astro` | General privacy policy (website + Sasha assistant + client WhatsApp lines) · Hebrew section · English section |
| `/articles` | `src/pages/articles/index.astro` → `HomeDocumentShell.astro` | מדריכים index, the "dossier" case-list design (work order `guides-flow`, owner-chosen of 3 variants — `local/guides-list/README.md`): tag (open-guide count) · H1 + tagline · intro · a vertical list of docket rows (numbered seal alternating brand green / deep orange, cluster tab, publish-date stamp, draft badge, title, full description, computed "זמן עיון" review-time, "לקריאת המדריך" link) connected by a dashed spine. Renders through the homepage design system (`PageHeader` + `Footer` + `FloatingWhatsApp`), not the generic Tailwind `Layout.astro`. Content is every non-fixture entry from `getGuidesIndex()` (`src/data/articles.ts`) — same draft gate as the homepage band (#101): on the production branch, non-draft entries only; on any other build, drafts are included too. `noindex`ed via the shared `isArticlesIndexNoindexed()` check (#160) while zero entries are actually published. |
| `/articles/<slug>` | `src/pages/articles/[slug].astro` → `ArticleLayout.astro` | Homepage-design-system document (header + reading column), in order: sticky header (logo + WhatsApp CTA) · an unconditional "כל המדריכים" link back to `/articles` · H1 · byline (published/verified dates, or a single draft badge in place of the whole dates row) · answer box · one contextual link to the article's pillar service page · optional service-offer aside (`ServiceOffer.astro`, when the article's frontmatter sets `offerService: true` — today `publish-app-to-stores` and `web-app-to-store-shell` only; work order `guide-service-and-route`) · optional process diagram (`ProcessDiagram.astro`, when the article's frontmatter sets a non-empty `diagramSteps` — issue #185) · body — when the article's frontmatter sets `handoffAfter`, split in true document order right after that `parts[].id` and the skill hand-off card (`SkillHandoff.astro`) mounted at that hinge instead of at the end (issue #185); otherwise the body renders whole, with the card after it (issue #155) when `skill` is set · table slot · first-hand-note slot · one closing WhatsApp CTA + who-answers disclosure · on every non-draft article, a sign-off block introducing Alex (`GuideHandoffClosing.astro`) — compact (no WhatsApp button, no who-answers disclosure) when the article carries a skill hand-off card above it, full (with both) otherwise; work order `guide-service-and-route`, with a plain link back to `/` beside the existing examples link (work order `guide-funnel-fix`, 2026-11-27) · 2–6 sibling-article cards, every published guide's `relatedArticles` now closed so a link into a guide also links back out of it (or, with none resolved, a link to `/articles`). Design: `docs/specs/article-page-design.md` (#107), guides-flow work order for the back-link and pillar link. A draft page is built everywhere except the production branch, always `noindex`ed (#101). `do-you-need-a-mac` (#85) is the first entry to combine a process diagram and a mid-body skill hand-off hinge with **no** service-offer aside, so that slot renders empty between the pillar link and the diagram — the one visible section-order difference from the two guides above it. `app-got-tangled` (group-guides batch 1) is the first entry to carry a process diagram with **no `skill` at all**, so the body renders whole with no hand-off card anywhere in it and the diagram is the only device between the pillar link and the body; `sell-an-ai-built-app` (same batch, guide 2), `terms-of-use-privacy-cost` (same batch, guide 3) and `does-my-app-have-holes` (group guide 4, Alex's order 2026-11-26) render through that identical combination and introduce no new section or ordering. `test-an-ai-built-app` (group guide 5, same order) renders through `do-you-need-a-mac`'s combination instead — process diagram plus a mid-body skill hand-off hinge, no service-offer aside — and is the first entry to declare **7** body `parts` rather than 6 (the hinge sits after the second, `what-goes-in`, so the hand-off card lands earlier in the body than on any other guide) and the first to carry the third public skill, `test-an-ai-built-app`; no new section or ordering. `what-makes-a-test-real` (issue #261, `draft: true` until Alex reads it) is the first entry to carry **no process diagram at all** (`diagramSteps` empty — it explains ideas, not a procedure with steps a person performs in order), renders the mid-body skill hand-off hinge same as `test-an-ai-built-app` above, and is the **second** guide to carry `skill: "test-an-ai-built-app"` — the first case of two guides sharing that particular skill's release asset (same shape the two store-publishing guides already have); no new section or ordering. `hebrew-model-on-rented-gpu` (issue #275) is the first entry in a new cluster, `model-infra`, and carries the fifth public skill, `self-hosted-llm-setup`; it renders the same process-diagram-plus-mid-body-hinge combination as the guides above, with 5 body `parts` and 6 `diagramSteps`; no new section or ordering. |
| `/install-skill` | `src/pages/install-skill.astro` → `ArticleLayout.astro` | The one dated page every skill-carrying guide links to instead of narrating the click-path itself (issue #155). Hand-builds its own `ArticleData` (not a collection entry) and renders through the unmodified layout, in order: byline/date row (doubling as "route last tested") · answer box ("what is a skill") · body — three browser steps to upload a skill with no terminal · one download button per `src/data/skills.ts` registry entry · the two developer command lines (plugin marketplace / `npx skills add`) · three standing disclosures (no self-update, no hidden capability, what the date means) · a report-a-changed-screen link · the layout's own closing WhatsApp CTA + who-answers disclosure · sibling cards back to the two guides. |
| `/404` | `src/pages/404.astro` | Not-found page (Hebrew copy, `noindex`, link back to `/`). Astro builds this to `dist/404.html`, served by Cloudflare Pages for any unmatched route. |
| `/plumbing` | `src/pages/plumbing.astro` → `HomeDocumentShell.astro` | Two-chapter product page for a plumbing company's management system (work order `wo-landing-page-v6-build.md`, issue #250), ported from an approved Claude Design specimen: PageHeader (logo + WhatsApp CTA) · Hero (H1 + a line under it + primary WhatsApp CTA with who-answers disclosure + one sentence of a client's recommendation + secondary button scrolling to the first chapter's film) · Chapter "ניהול הזמנות ואימות אספקה" (heading, three real screenshots each with a label + caption, phone-framed film) · Chapter "בקרת התקנות באתרי בנייה" (same shape) · FeatureList (what the system has, then what is in development) · AboutAlex (photo and two lines) · ProjectStart (how a project starts, three steps) · ClosingCta (closing line + the client's full recommendation, picture and text + WhatsApp CTA + who-answers disclosure) · Footer · FloatingWhatsApp. Hebrew-only, RTL. |
| `/app-publishing` | `src/pages/app-publishing.astro` | **On hold, `noindex, nofollow`, not in the sitemap or footer** (`.claude/work-orders/82-hold-page.md`) — PageHeader (logo + WhatsApp CTA, not the homepage nav) · Hero (H1 + byline + soft link down the page) · Google explainer (the 12-testers/14-days rule) · Apple explainer (why you open your own account) · Rejection (what a rejection looks like, and what we do) · WhatWeDo (the process, a diagram, and this page's first WhatsApp CTA) · WhoForNot (who it fits, who it doesn't) · Ownership (ownership/agreement terms) · About (about-Alex, reused homepage copy, background-free portrait cutout, the one dark band on the page) · Pricing (table ≥768px / cards <768px, add-ons, exclusions, a WhatsApp CTA) · Faq (accordion) · ClosingCta (the final WhatsApp CTA) · Footer · FloatingWhatsApp. Content-led ("advertorial") order settled in `docs/specs/app-publishing/landing-best-practices.md`; render order comes entirely from the `sections` array in `src/data/app-publishing.ts`, not from this file's import list. Hebrew-only, RTL. |
| `/workshops` | `src/pages/workshops.astro` → `HomeDocumentShell.astro` | Own header (section links + seat button) · Hero (group line, headline, portrait, seat button) · Who it is for (already started, not started yet) · Who I am (+ talk video when set, guides and public skills) · What you get (three parts, example client screen, what lets you keep building) · How it works (four steps, + build video when set) · Sign-up card (facts, dates, purchase button that opens the sign-up form (name, phone, email, date, consent) and its success state, nothing-is-paid line under each purchase button while there is no payment link, WhatsApp, what is included; beside the content on desktop, after How it works on a phone) · Questions · Closing call · Own footer · Phone bottom bar. Hebrew-only, RTL. |

---

## Project layout (essentials)

```
src/
├── components/       # Header, Footer, LegalFooter, SEOHead, home/ (homepage v3)
├── data/
│   ├── site-contact.ts   # Shared phone + email + WhatsApp greeting
│   ├── case-studies.ts   # Homepage case studies (one entry per card)
│   └── home-profile.ts   # Name, years in field
├── i18n/             # ui.ts (strings), utils.ts
├── layouts/          # Layout.astro (legal pages); homepage is a standalone document
├── pages/
│   ├── index.astro
│   ├── contact.astro
│   └── about.astro, terms.astro, privacy-sasha.astro
├── styles/           # global.css, home/ (homepage v3)
functions/api/        # Cloudflare Pages Functions (e.g. error logging)
public/               # Static assets
```

There is also a **`hand-in-hand-agents-design-system/`** folder with reference HTML/CSS/JSX — not imported by the Astro app at runtime.

---

## Tech stack

| Piece | Role |
|-------|------|
| Astro 5 | Static pages, islands |
| React | Interactive pieces (e.g. WhatsApp mock) via `@astrojs/react` |
| Tailwind CSS 4 | Main marketing pages |
| TypeScript | Strict typing |
| Playwright | E2E tests |
| Make.com | Contact form webhook (`PUBLIC_WEBHOOK_URL`) |
| Cloudflare Pages | Hosting (see below) |

---

## Deployment & env vars

**Hosting:** The production site is deployed with **Cloudflare Pages connected to this Git repository**. Pushes to the connected branch trigger a build on Cloudflare — you do **not** deploy via a separate GitHub Actions deploy workflow.

Configure in **Cloudflare → Pages → Project → Settings → Environment variables** (per environment):

- `PUBLIC_WEBHOOK_URL` — Make.com custom webhook URL for the contact form
- `GITHUB_TOKEN` — PAT with `read:packages` so the build can install `@alexgub84/*`
- `PAYME_ENV` — `sandbox` only (anything else is refused); unset means workshop checkout answers "payment not open yet"
- `PAYME_SELLER_ID` — PayMe sandbox seller id
- `WORKSHOP_PAYMENT`, `SASHA_INTAKE_URL`, `SASHA_INTAKE_SECRET` — see "Workshop sign-ups and payment" in `CLAUDE.md`

---

## CI (GitHub Actions)

Pull requests against `main` run **`.github/workflows/test.yml`**: install → build → Playwright. If `npm ci` fails on private packages, ensure the workflow has access to a token with package read permissions (same idea as local `GITHUB_TOKEN`).

---

## Before you push (team convention)

Bump the patch version so deployed HTML can be traced to a release:

```bash
npm version patch --no-git-tag-version
```

Commit the updated `package.json` with your changes.

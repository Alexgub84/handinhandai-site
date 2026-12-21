# Feature Registry — handinhandai-site

Source of truth for what this site ships today. One entry per shipped page/capability.
Mutable (describes current state, not history). Update in the same task that ships, changes, or removes a capability.

---

### Homepage (`/`)

- **Route:** `/` (Hebrew default) and `/en/` both → the shared `src/components/home/HomeDocument.astro` (via `src/pages/index.astro` and `src/pages/[lang]/index.astro`). `/en` is an identical Hebrew page that canonicalises to `/`.
- **Purpose:** Personal-brand pitch for Alex — management systems, AI agents and automations for businesses, and fractional CTO for startups. Port of the v3 prototype in `docs/specs/homepage-v3/`.
- **Triggers / activation:** Static page load; the prototype's CSS (`src/styles/home/app.css`, copied verbatim) drives the animations; small vanilla-TS `<script>` blocks per component handle the rotating hero word, pointer glow, scroll reveals, the היום/אפשרי switch (auto-flips ~2s after it scrolls into view), the word-by-word story reveal, the years and metric count-ups, the sticky case-study stack, the contact form and the floating WhatsApp button. Respects `prefers-reduced-motion`.
- **Surface:** Hero (nav + headline + portrait) · Services (two tracks) · WhyAlex · About  · (CaseStudies renders only on `/examples`, the private review copy) · WhyToggle (dark) · Contact · Footer · FloatingWhatsApp. Components in `src/components/home/`.
- **Dependencies:** `src/styles/home/{tailwind,theme,app,overrides}.css` (frozen compiled Tailwind 3 utilities + prototype CSS), Heebo + JetBrains Mono via Google Fonts, `public/home/alex-hero.webp`, `public/home/alex-about.webp`, OG `public/og/home/og.jpg`. Copy lives in the components; **case studies** in `src/data/case-studies.ts` (one real card today; client must stay anonymous, see `docs/handoff/case-01-construction-qc.md`); name/years in `src/data/home-profile.ts`; contact details and the WhatsApp greeting from `src/data/site-contact.ts`. No React on this page.
- **Contact flow:** The homepage form composes a message and opens WhatsApp (or `mailto:`); nothing is posted to a server. Every WhatsApp entry point carries a `WhoAnswersNote` disclosure saying Alex answers WhatsApp himself.
- **i18n:** Hebrew-only content; `/en` serves the same page.
- **SEO:** `ProfessionalService` JSON-LD, canonical, OG/Twitter, full server-rendered static HTML.
- **Status:** `active`.
- **Last updated:** `2026-10-07`.

### Retired: Fitness Studio / Fitness Chain landings

- **Routes:** `/fitness-studio`, `/fitness-chain` and their `/en`, `/he` variants — **removed 2026-10-13** together with `FitnessLayout`, the vendored WhatsApp chat mock and the fitness OG images.
- **Redirects:** `public/_redirects` sends all six paths to `/` with a 301 so old shared links keep working.
- **Status:** `retired`.

### Contact (`/contact`)

- **Route:** `/contact` → `Layout` + `ContactForm.astro`
- **Purpose:** Lead capture.
- **Surface:** Hero · Contact form, submits to a Make.com webhook (`hook.eu1.make.com`); field values sent in Hebrew.
- **Dependencies:** `PUBLIC_WEBHOOK_URL`.
- **Status:** `active`.
- **Last updated:** `2026-05-24`.

### Sasha WhatsApp privacy policy (`/privacy-sasha`)

- **Route:** `/privacy-sasha` → `Layout`
- **Purpose:** Static privacy policy page for the Sasha WhatsApp product.
- **Status:** `active`.
- **Last updated:** `2026-05-24`.

### Short-link redirects (`/wa/*`)

- **Surface:** Two paths — Cloudflare Pages Function `functions/wa/[slug].ts` (UA-sniff: bots get OG-preview HTML, humans get a 302 to `wa.me`) for branded previews; `public/_redirects` lines for plain edge 302s.
- **Dependencies:** `SHORTLINKS` registry in the function; per-slug OG JPEG at `public/og/wa/<slug>.jpg`.
- **Status:** `active`.
- **Last updated:** `2026-05-24`.

### Claude course landing (`/claude-course`)

- **Route:** `/claude-course` → `HomeDocumentShell` (`src/pages/claude-course.astro`).
- **Purpose:** Placeholder landing page for Alex's upcoming Claude / Claude Code course: hero, who it is for, what you will learn, format and price, join CTA, FAQ. Placeholder copy only. Issue #287.
- **Dependencies:** `checkoutHref` const plus `data-payment-hook="course-checkout"` on each join link; the payment order (part 2) replaces them.
- **Status:** `placeholder, noindex` (robots meta, excluded from the sitemap in `astro.config.mjs`; no robots.txt Disallow, no nav or footer link). Launch = drop `noindex` and the sitemap filter line.
- **Last updated:** `2026-12-21`.

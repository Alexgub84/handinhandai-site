# Add a noindex placeholder landing page for the Claude course (/claude-course)

Issue #287, part 1 of 2. Base: origin/main, built in a worktree (`git worktree add .claude/worktrees/w287 -b feat/issue-287-course-page origin/main`). Part 2 (payment wiring) needs its own order.

## Intent
Alex's upcoming course on working with Claude / Claude Code gets a Hebrew, RTL placeholder page at `/claude-course`. It has a hero, who it is for, what you will learn, format and price, a buy/join call to action, and an FAQ, all with placeholder copy. The page is hidden from search engines until launch. Pasting its link into WhatsApp or Slack shows a proper preview card.

## Design (DRAFT - manager decides)
Mirror `src/pages/fitness-studio.astro` (FitnessLayout plus `fs-*` classes from `src/styles/fitness.css`). Note: there is NO app-publishing page in this repo; the only service-page archetypes are fitness-studio and fitness-chain, so the closest is fitness-studio. Section to existing piece:
- Hero: `fs-hero` / `fs-hero-copy`, `fs-eyebrow`, `fs-h1`, `fs-lede`, `fs-btn fs-btn-primary`. Skip the `fs-hero-image` background and the phone mock (no course image exists).
- Who it is for: `fs-section-band` with `fs-cap-grid` / `fs-cap-card` (3 cards).
- What you will learn: `fs-section` with the `fs-step-list` ordered list.
- Format and price: `fs-section` with one `fs-cap-card` pair, placeholder text only.
- CTA: `fs-section-dark` with `fs-btn fs-btn-primary` (same as fitness-studio's final CTA).
- FAQ: `fs-faq` / `fs-faq-item` plus the existing inline toggle script copied from the page.
- Topbar and footer: reuse `fs-topbar` and `fs-footer`.
Copy is inlined Hebrew in the page, not new i18n keys (fitness-studio already mixes inline Hebrew; avoids touching the 500-line ui.ts). Icons: emoji in `fs-cap-icon`, as the mirror does; no new SVG.
Payment hook, lean: one `const checkoutHref = '#join'` in the page frontmatter, used by every buy/join link, which also carry `data-payment-hook="course-checkout"`. The payment order replaces that one const and the attribute. Alternative: a new `CourseCheckoutButton.astro` component (one more file, more indirection; not worth it for a placeholder).
noindex: add an optional `noindex?: boolean` prop to FitnessLayout, passed through to SEOHead, which emits `<meta name="robots" content="noindex, nofollow">` when true. This is logic only, no CSS. Also exclude the page from the sitemap with the `filter` option of the existing `sitemap()` call. Do NOT add a robots.txt Disallow (it would stop crawlers from reading the noindex tag). Launch = remove the prop and the filter line.
OG: pass `ogImage="/og/default.jpg"` (the repo's default, 1200x630, same fallback SEOHead uses). SEOHead already emits og:title, og:description, og:image, width/height 1200x630 and twitter tags, so no new tag work. A course-specific card is a later Claude Design task.
Invariants: zero changes to any `.css` file; no new classes, colours, fonts or inline style values beyond the `style="margin..."` snippets the mirror page already uses; fitness pages' HTML unchanged (noindex defaults false).

## File map
- src/pages/claude-course.astro - NEW. Single Hebrew page (like `src/pages/fitness-studio.astro`, no `[lang]` twin), placeholder copy, `checkoutHref` const, FAQ toggle script, `noindex` and `ogImage="/og/default.jpg"` passed to the layout.
- src/layouts/FitnessLayout.astro:L7 (Props) and L25 (SEOHead call) - add and forward `noindex` prop.
- src/components/SEOHead.astro:L4 (Props) and the `<!-- Primary meta -->` block - accept `noindex`, emit the robots meta when true.
- astro.config.mjs:L18 - add `filter: (page) => !page.includes('/claude-course')` to `sitemap({...})`.
- docs/specs/registry.md - add a `/claude-course` entry, status `placeholder, noindex`.
Pieces I know do not exist and are dropped: a course hero image, a testimonials or instructor section (the mirror's `fs-about` uses the fitness hero photo, and `/alex.jpg` would be a new visual use), a price table, a video embed. Add to the list if wanted, but each needs Claude Design first.

## Acceptance criteria
- `npm run build` - exits 0 (runs `astro check` then `astro build`)
- `grep -c 'name="robots" content="noindex' dist/claude-course/index.html && grep -c 'property="og:image" content="https://handinhandai.com/og/default.jpg"' dist/claude-course/index.html && ! grep -q claude-course dist/sitemap-0.xml` - prints 1, 1, exits 0 (noindex present, og:image present, page not in sitemap)
- `git diff --stat origin/main -- '*.css' | wc -l` - prints 0 (no CSS touched)

## Out of scope
- Payment, checkout, Stripe or WhatsApp wiring (part 2, separate order).
- Any new CSS, class, colour, font, image, or edit to `fitness.css`, `hiha-tokens.css`, `global.css`.
- English twin at `/en/claude-course`, i18n keys, navigation or footer links to the page, homepage mention.
- The real course name, promise, syllabus, price and FAQ answers (placeholders only).
- Refactoring the fitness pages or deduplicating the FAQ script.
- A custom OG card.

## Open questions
- Slug: I propose `/claude-course`. Alternatives: `/claude`, `/courses/claude`. Confirm.
- SEOHead emits hreflang for `/en/claude-course`, which will 404 because there is no English twin. Harmless while noindex; fix at launch or when English is added. OK to leave?
- The "app-publishing page" named in the request does not exist in this repo; fitness-studio was used. Confirm it is the right archetype.
- `fs-*` styling is the fitness look (dark/bold variants exist via `is-bold`); the course will look like a fitness page. Accepted under the no-new-design constraint, but Alex should see it before launch.
- Packages check: nothing to add, this is static markup.
- #287 was not verified in Linear/GitHub; I worked from the request text.

## Rulings (manager, 2026-12-21)
- Slug: /claude-course.
- Payment hook: the single `checkoutHref` const plus `data-payment-hook="course-checkout"`. No new component.
- Archetype: fitness-studio and the fs-* classes. Placeholder only; Alex sees it before launch.
- hreflang to /en/claude-course stays until launch (page is noindex).
- Also add Alex's 2026-12-21 instruction to docs/decisions/DECISIONS.md (create it), copied verbatim from ~/.claude/decisions/hand-in-hand.md, section "2026-12-21: Claude course landing page and payments".
- Helper stops at 150 turns.

## Revised ruling (manager, 2026-12-21, supersedes Design and File map above)
The architect read a stale checkout. On origin/main:
- Mirror src/pages/app-publishing.astro: its layout (Layout.astro), its classes and section components. No new CSS, no CSS file touched.
- noindex: use the existing SEOHead/Layout `noindex` prop. Add one `!page.includes('/claude-course')` to the existing sitemap filter in astro.config.mjs.
- File map: src/pages/claude-course.astro (new), astro.config.mjs, docs/specs/registry.md, docs/decisions/DECISIONS.md (append the entry, the file exists), docs/specs/wo-287-course-page.md (this order).
- Sections, payment hook, slug, acceptance commands: unchanged.

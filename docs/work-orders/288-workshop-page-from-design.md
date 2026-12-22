# Work order: /workshops rebuilt from the new design (issue #288)

Replaces 288-workshops-signup-page.md. Branch `feat/issue-288-workshops-signup-page`, worktree `.claude/worktrees/w288` (exists, level with main). Stop at 150 turns: commit, push, report what remains.

## Goal
A business owner who does not program lands here from a post, sees Alex, sees what they will build, taps through how, and writes to Alex on WhatsApp for a seat. Alex, 22 Dec 2026, on the previous version: "take example from different landing pages and take inspiration and build like this because it's very lame what you build here", then "build the workshop page."

## Source of truth for the look and the words
`/Users/alexguberman/Projects/handinhandai-site/local/design/workshop-page-v1/project/Main.dc.html` (checked 22 Dec: identical to the live Claude Design). Port it 1:1: colours, sizes, spacing, order, Hebrew copy word for word. `prev/page.html` is a plain render of step 1. Do not invent a look, a section or a sentence. If something is impossible to port, report it.

## File map
1. `src/data/workshops.ts` - rewrite. One workshop: `date`, `startTime`, `endTime`, `venue`, `seats`, `priceIls`, `cancellation`, `paymentUrl`, all `null`. Remove the old provisional dates, 590, Ramat Gan, tracks. Example clients and the six steps also live here.
2. `src/lib/workshops-view.ts` - rewrite. Null fact -> `טרם נקבע` flagged as placeholder; filled fact -> formatted text. Null cancellation -> `תנאי הביטול טרם נקבעו`. Keep the Hebrew date formatting. The seat button links to `paymentUrl` when set, otherwise WhatsApp.
3. `src/pages/workshops.astro` - rewrite, still through `HomeDocumentShell`.
4. `src/components/workshops/Steps.astro` - new; delete `Chooser.astro` (nothing else may import it).
5. `src/styles/home/workshops.css` - new, all rules scoped under one page class. Never touch `app.css` or `tailwind.css`.
6. `tests/workshops.spec.ts` - rewrite for this page.
7. `README.md` page structure, `docs/analytics/site-changes.md` (dated line), same commit as the page.

## Rulings (settled)
- Sections in order: header with seat button; green opening with portrait (`/home/alex-cutout.webp`); example CRM card overlapping it; six steps; navy band before / evening / after; fits / does not fit; green sign-up card "first group"; questions; footer. The page uses the design's own header and footer, not the site's. No business address anywhere.
- Steps: six real `<button type="button">` with `aria-pressed`; one screen visible at a time, step 1 without JavaScript. All six screens are server-rendered. On a phone the screen is ABOVE the button list in true document order, never CSS `order`. Changing step must not make the page jump: reserve the height of the tallest screen.
- Small vanilla TypeScript script, no React, no package.
- Header button goes to `#seat`. Both seat buttons open WhatsApp with a short greeting naming the workshop, built from the site's existing phone data and helper. Beside each one, the existing `WhoAnswersNote`, imported, never retyped.
- "7 שנים" reads `yearsInField` from `src/data/home-profile.ts`.
- `data-track`: `workshop-seat-header`, `workshop-seat-hero`, `workshop-seat-card`, `workshop-step-1`..`6`. `data-track-section` on every section.
- Title: `סדנת Claude Code לבעלי עסקים: בונים CRM בערב אחד | HandInHandAI`. Description: `ערב עבודה אחד לבעלי עסקים: מגיעים עם לפטופ ובונים עם Claude Code מערכת שמראה למי חוזרים היום. לא צריך לדעת לתכנת.`
- Sharing image path `/og/workshops/og.jpg`. The manager supplies the file separately; do not make one.
- Stays noindex, out of the sitemap, linked from nowhere.
- `dir="rtl"`, logical properties, `touch-action: manipulation` on interactive elements, visible focus, `prefers-reduced-motion` respected, touch targets at least 44px, no sideways scroll at 390px. No `user-scalable=no` or `maximum-scale`.
- Mixed versions / live data: static page, no stored data, no server call; nothing to migrate.

## Tests (red first)
View rules: every null fact shows the placeholder; each filled fact shows its value and drops the placeholder; paymentUrl switches the button. Page: noindex; six buttons, tap N shows only screen N and moves `aria-pressed`; at 390px the screen precedes the list and there is no sideways scroll; seat buttons point to wa.me; no text `590` or `רמת גן`; touch-action.

## Browser
No Playwright browser is installed and none may be installed or downloaded. Run the tests with the Brave already on this Mac: an UNCOMMITTED `playwright.local.config.ts` in the worktree that extends the repo config with `launchOptions.executablePath: '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser'`, headless, temporary profile only. Delete it before finishing. Never touch Alex's Brave profile or windows. If that will not run, report it and stop trying.

## Acceptance
1. `npm ci && npm run build`
2. `npx playwright test --config playwright.local.config.ts tests/workshops.spec.ts --reporter=dot`, then the full suite the same way (report failures that also fail on main as such)
3. Full-page screenshots of the BUILT page at 390 and 1440, plus each of the six steps at 390 and the page BEFORE this change at both widths, saved in `/Users/alexguberman/Projects/handinhandai-site/local/qa/2026-12-22-workshop-page/`. Open them, compare with the design rendered at the same width, fix differences.

## Out of scope
Deploy, merge, PR, payment, the course page, the homepage, other pages' styles.

## Return
At most 1,500 tokens: files touched, acceptance results, differences from the design, SKIPPED, RISK.

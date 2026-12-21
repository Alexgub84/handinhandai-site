# Work order 288: sign-up page for the Claude Code workshops (`/workshops`)

Issue: #288. Base: `origin/main`. Branch: `feat/issue-288-workshops-signup-page`. Worktree: `.claude/worktrees/w288`.

## Purpose and reader

A Hebrew, right-to-left, phone-first page where a business owner, freelancer or manager who uses ChatGPT or Claude in chat decides to attend a 3-hour face-to-face Claude Code workshop, picks a date and edition, and asks for a seat. The page is not launched: it is built for Alex to look at in a local preview. It sells a seat; it does not explain Claude Code.

## His words (they bind)

Quoted in full in `docs/decisions/DECISIONS.md`, section "2026-12-21, sign-up page for the Claude Code workshops (issue #288)". Read that section before starting. Short form, Alex, 21 Dec 2026: "One page that offers several workshops so people can choose: dates set in advance, evening and morning editions, a beginners track and an advanced track. For now advanced shows only as a labelled option, not open for sign-up." And: "Not decided yet. Keep these as easy-to-change settings and do not invent them." And: "Stop before deploying live, connecting real payment or spending money, and show me the preview."

## Rules for the builder

- Stop at 150 turns: commit what is done and return what remains.
- Smallest complete change. Nothing nobody asked for. No new dependency (package check below).
- Red test first for the settings rules (`tdd-workflow`): write `tests/workshops.spec.ts` view-model cases, watch them fail, then write the code.
- Conventional commits referencing the issue, e.g. `feat: workshops sign-up page (#288)`. Never `--no-verify`.
- Never open the PR. Return to the manager.
- New Hebrew copy (not in the draft below) is written under the `hebrew-voice` skill, no em dashes, and listed in the closing report as "new copy for Alex to correct".
- Closing report ends with two lines: `SKIPPED:` (what was not done and why) and `RISK:` (what could be wrong).

## Intent

A new unlisted page `/workshops` shows the Claude Code workshop, lets a visitor pick one of the listed editions (beginners evening, beginners morning), and opens a seat request to Alex on WhatsApp, or a payment link when one is set for that workshop. The advanced track shows as a labelled card with no sign-up. Dates, venue, price, early price, seats, payment links and business details live in one settings file; a setting left empty hides its line, so nothing appears that Alex has not set. The page is `noindex`, out of the sitemap and linked from nowhere.

## Design (DRAFT, rulings already made by the manager; do not reopen)

1. The page renders through `HomeDocumentShell.astro` and uses only elements that already exist in the design system (reuse table below). No new look, no new CSS beyond layout glue of the kind in `overrides.css` and component-local `<style>` blocks.
2. Section order: hero, what you build, who it is for and not for, syllabus placeholder, workshop list (the chooser), who teaches, price, what to bring, participants' WhatsApp group, FAQ, footer line.
3. One typed settings file `src/data/workshops.ts`: workshops (id, track `beginners | advanced`, edition `evening | morning`, date, start and end time, `open`, `paymentUrl: string | null`); venue (`area` text, `address: string | null`); `price: number | null`; `earlyPrice: number | null` with `earlySeats: number | null`; `seatsPerWorkshop: number | null`; `syllabusPlaceholder: boolean`; business details for the footer (each `null` by default). Provisional values, each with a comment saying "provisional, not booked": beginners evening Wed 6 Jan 2027 18:00-21:00, beginners morning Thu 7 Jan 2027 9:30-12:30, price 590, venue area "רמת גן / תל אביב", address null. One advanced entry, `open: false`, date null. Dates are stored as ISO `YYYY-MM-DD` and formatted to Hebrew at build time with `Intl.DateTimeFormat("he-IL", { timeZone: "UTC" })`.
4. RULE: a setting that is `null` hides its line or block; no bracket text ever renders. That logic lives in one pure function `buildWorkshopsView(settings)` in `src/lib/workshops-view.ts` (relative imports only, no `@/` alias, so Playwright can import it in a test with variant settings). It returns: the card list (each with `action`: `{ kind: "link", href }` when `open` and `paymentUrl` set, `{ kind: "form" }` when `open` and `paymentUrl` null, `{ kind: "none" }` when not open), and the booleans or strings for each conditional line (venue, address, seats, price, early price, payment line, footer fields). The page and Chooser only render what the view says.
5. Chooser: one card per workshop with track, edition, date and time, and a sign-up button. Not-open card shows a "not yet open" label and NO button. A `form` button reveals one short form below the cards (name, phone, workshop select pre-selected to the card's workshop, focus moved to the name field). A `link` button is a plain anchor to `paymentUrl`. Submitting the form opens `waLink(<composed Hebrew message>)` from `src/data/site-contact.ts` via `window.open(..., "_blank", "noopener")`, the same mechanism and the same validation as `Contact.astro`'s form. No network call, no payment code. Do NOT refactor `Contact.astro`; the roughly 15 lines of name and phone validation are repeated in the new component (report it under RISK).
6. Conditional lines: card or Bit payment line only when at least one open workshop has `paymentUrl`; early-price line only when `earlyPrice` is set (seat count from `earlySeats`, line also hidden if `earlySeats` is null); "up to N participants" only when `seatsPerWorkshop` is set, number from settings; price line only when `price` set; venue area line only when set; exact address only when set; footer line shows only the set business fields and disappears when all are null.
7. Phone rules: every input, select and textarea is at least 16px at touch widths (the `ct-input` class already is); interactive elements carry `touch-action: manipulation` through ONE page-scoped `<style is:global>` block under a `.ws-page` wrapper class in the page (a behaviour rule, not a look; do not edit `overrides.css` or `app.css`). No `user-scalable=no`, no `maximum-scale` (the shell's viewport meta already has neither; do not touch it).
8. Head: `noindex` (shell prop). Title and description new copy, description under 155 characters. Proposed (new copy, mark for Alex): title `סדנת Claude Code: בונים סוכן AI אישי בערב אחד | HandInHandAI` (60 chars); description `סדנה פרונטלית של 3 שעות, בלי צורך לדעת לתכנת: מתקינים Claude Code ובונים סוכן AI אישי שעובד אצלכם ועונה בוואטסאפ.` (113 chars). `ogImagePath` is `/og/default.jpg` with a comment "temporary, sharing image comes through Claude Design later" (the shell requires the prop). `jsonLd` is `buildOrganizationSchema(...)` only, as `plumbing.astro` does; no Event or Offer schema, because dates and price are not booked.
9. No link to `/workshops` from any other page, the nav, the footer or the sitemap. The sitemap exclusion is a line in the `filter` in `astro.config.mjs` (`!page.includes('/workshops')`), commented like the `/app-publishing` one. `PageHeader` links back to `/` only, which is fine.
10. Invariant: a setting left null never produces an empty heading, an empty list or a stray punctuation mark; a section whose every line is hidden is not rendered at all.

## Reuse table (section -> existing element -> where it lives)

Component-scoped `<style>` classes (`ap-*`, `pl-*` inside `.astro` files) cannot be applied from another page; only global classes and whole components can be reused. The table respects that.

| Section | Reuse | File |
|---|---|---|
| Shell, head, footer, floating WhatsApp | `HomeDocumentShell.astro` with `noindex` | `src/components/home/HomeDocumentShell.astro` |
| Sticky header | `PageHeader.astro` (logo to `/`, WhatsApp CTA with a workshop prefill) | `src/components/home/PageHeader.astro` |
| Hero (headline, sub-headline) | `app-publishing/Hero.astro` fed an object shaped as `HeroSectionData` (soft-link CTA to `#workshops-list`). See Needs a ruling 1 | `src/components/app-publishing/Hero.astro` |
| Hero button | `ah-btn ah-btn-primary` (global class) placed right under the hero inside a `pg-wrap` | `src/styles/home/app.css` (L147) |
| What you build; who it is for; who it is not for; who teaches; price; what to bring; WhatsApp group | `app-publishing/ArticleSection.astro` fed `ArticleSectionData` (heading + `bullets` or `paragraphs`, `cta: { kind: "none" }`, `readingWidth: true`), built from the view model so hidden lines never reach it | `src/components/app-publishing/ArticleSection.astro`, type in `src/data/app-publishing.ts` (L214) |
| Syllabus placeholder | `ArticleSection.astro` with `image: { kind: "placeholder", ... }` (dashed box, `ImagePlaceholder.astro`). See Needs a ruling 2 | `src/components/app-publishing/ImagePlaceholder.astro` |
| Workshop cards | `.ap-price-card` (header with title and a short value, `dl` rows), `import "@styles/home/app-publishing.css"` on the page as `app-publishing.astro` does; card grid is layout glue in the Chooser's own `<style>` | `src/styles/home/app-publishing.css` (L126) |
| Card button | `ah-btn ah-btn-primary` | `src/styles/home/app.css` |
| Not-open label | Text in the card's price slot (`.ap-price-card-price`). No badge element exists. See Needs a ruling 3 | `src/styles/home/app-publishing.css` (L147) |
| Sign-up form | `ct-form-wrap`, `ct-form`, `ct-form-body`, `ct-field`, `ct-input` (16px), `ct-err`, `ct-done`, `ct-submit`, `WhatsAppIcon`, `WhoAnswersNote` | `src/styles/home/app.css` (L3629-3850), pattern in `src/components/home/Contact.astro` |
| FAQ | `FaqList.astro` inside `pg-section`, `pg-wrap pg-wrap--reading`, `pg-h2` | `src/components/home/FaqList.astro`, `src/styles/home/page.css` |
| Footer line | Plain muted paragraph in a `pg-section` / `pg-wrap`. See Needs a ruling 4 | none exists |

## File map (8 files)

- `src/data/workshops.ts` - NEW. The settings file described in Design 3. Typed, provisional values commented.
- `src/lib/workshops-view.ts` - NEW. Pure `buildWorkshopsView(settings)`; all hide/show and button-action rules.
- `src/components/workshops/Chooser.astro` - NEW. Cards, the reveal form, the `<script>` that opens WhatsApp via `waLink`. Layout glue only in its `<style>`.
- `src/pages/workshops.astro` - NEW. The page: shell with `noindex`, section order from Design 2, the page-scoped touch-action block, the hero button.
- `tests/workshops.spec.ts` - NEW. Playwright: view-model cases (import `buildWorkshopsView`) plus page checks on `/workshops`.
- `astro.config.mjs` - CHANGED. One sitemap `filter` line for `/workshops`.
- `README.md` - CHANGED. One row in the "Page structure" table (required by CLAUDE.md "Page structure docs"), saying `noindex`, unlinked, not in the sitemap.
- `docs/work-orders/288-workshops-signup-page.md` - this file, committed.

## The Hebrew page text (Alex's draft, VERBATIM)

Square brackets mark values Alex has not set. They are replaced by settings and never rendered. Lines marked with a bracket in the draft come from the settings file; if the setting is null the line is not rendered.

```
כותרת
בונים סוכן AI אישי בערב אחד. עם Claude Code, בלי לדעת לתכנת.
כותרת משנה
סדנה פרונטלית של 3 שעות ברמת גן. מגיעים עם לפטופ, יוצאים עם סוכן שעובד אצלכם על המחשב ועונה לכם בוואטסאפ.
כפתור
אני רוצה מקום
מה בונים בסדנה
- מתקינים ומגדירים את Claude Code על המחשב שלכם, צעד אחרי צעד.
- בונים סוכן אישי שמכיר אתכם ואת העסק שלכם: מה אתם עושים, איך אתם כותבים ומה חשוב לכם.
- מחברים אותו לוואטסאפ, כך שאפשר לכתוב לו מהטלפון ולקבל תשובה.
- לומדים איך ממשיכים לבד: איך נותנים לו משימות חדשות ואיך בודקים את מה שהוא עשה.
למי זה מתאים
- בעלי עסקים, עצמאים ומנהלים שרוצים שה-AI יעשה עבודה ולא רק יענה על שאלות.
- מי שעובד עם ChatGPT או Claude בצ'אט ומרגיש שאפשר לקבל מזה הרבה יותר.
- לא צריך רקע טכני ולא צריך לדעת קוד.
למי זה לא מתאים
מפתחים שכבר עובדים עם Claude Code כל יום. הסדנה מתחילה מההתחלה.
מי מעביר
אני אלכס, מפתח ויזם. שבע שנים אני בונה מערכות, אפליקציות וסוכני AI לעסקים, ואני עובד עם Claude Code כל יום. בסדנה אני לא מרצה מול מצגת. אני עובר ביניכם עד שלכל אחד יש סוכן שעובד.
מתי ואיפה
- סדנת ערב: יום [יום], [תאריך], 18:00 עד 21:00.
- סדנת בוקר: יום [יום], [תאריך], 9:30 עד 12:30.
- רמת גן, אזור הבורסה. [הכתובת המדויקת אחרי סגירת החדר]
- עד 20 משתתפים בכל סדנה.
מחיר
- [590] ש"ח למשתתף. המחיר סופי.
- [490] ש"ח ל-10 הנרשמים הראשונים בכל סדנה.
- תשלום מאובטח בכרטיס אשראי או בביט. קבלה נשלחת למייל.
מה להביא
- מחשב נייד, Mac או Windows, ומטען.
- מנוי Claude בתשלום, מסלול Pro, בערך 20 דולר לחודש. בלי מנוי אי אפשר לעבוד עם Claude Code. מדריך הכנה קצר נשלח אליכם לפני הסדנה.
- טלפון עם וואטסאפ.
שאלות נפוצות
אין לי רקע טכני. אצליח?כן. מתקדמים יחד, שלב אחרי שלב, ואני לידכם כשמשהו נתקע.
מה אם לא אוכל להגיע?אפשר לבטל עד יומיים לפני הסדנה ולקבל החזר, בניכוי דמי ביטול לפי החוק. אפשר גם להעביר את המקום למישהו אחר. [לאשר את הנוסח]
מה אם הסדנה לא תתקיים?אם לא ייפתח מחזור, תקבלו החזר מלא או מקום במועד הבא, לפי בחירתכם.
יהיה כיבוד?קפה, מים ומשהו קטן לאכול.
תחתית העמוד
Hand In Hand AI, אלכס גוברמן. [מספר עוסק] [כתובת העסק] [טלפון] [מייל]. תקנון וביטולים. מדיניות פרטיות.
```

How the draft maps to the settings (the rules the builder applies):

- "מתי ואיפה" becomes the chooser section's heading and intro; the evening and morning lines become the cards (day name and date from settings, times from settings). Under the cards: venue area line, exact address line (only when set), seats line (only when `seatsPerWorkshop` is set).
- "מחיר": line 1 only when `price` set (no brackets, number from settings); line 2 only when `earlyPrice` and `earlySeats` set; line 3 (card or Bit, receipt by email) only when an open workshop has `paymentUrl`.
- Hero sub-headline, "מי מעביר", FAQ and the other fixed text render as written. Brackets are never rendered: the `[לאשר את הנוסח]` marker is stripped (see Needs a ruling 5).
- Footer line: "Hand In Hand AI, אלכס גוברמן." followed by only the business fields that are set. The words "תקנון וביטולים" and "מדיניות פרטיות" are NOT rendered as text or links here, because those pages are out of scope; the shared shell footer already links `/terms` and `/privacy-sasha` and is not touched.
- New copy the builder writes (list it in the report): the section heading for the syllabus block, the one or two Hebrew sentences for the participants' WhatsApp group (participants get a WhatsApp group for help after the workshop), the "not yet open" label on the advanced card and the card titles (for example "מתחילים, ערב"), the composed WhatsApp message ("היי אלכס, אני רוצה להירשם לסדנה" + workshop + name + phone), the form labels and error lines (reuse the homepage form's wording where it fits), the hero eyebrow, the title and description in Design 8.

## Package check

Does any feature here need an npm package? No. Dates use `Intl`, the form and reveal use native HTML and a small script like `Contact.astro`, WhatsApp uses the existing `waLink`. Payment is out of scope (#287). Add no dependency and do not touch `package.json` or the lockfile.

## Acceptance criteria

Run from the worktree, in the foreground.

- `npm run build` - exits 0 (astro check, article checks, build, RTL check).
- `npx playwright test tests/workshops.spec.ts --reporter=dot` - exits 0. The file must contain these cases, each seen red first: "null price hides the price lines", "null early price hides the early-price line", "null seats hides the participants line", "payment line shows only when an open workshop has paymentUrl", "advanced card has no button", "paymentUrl switches the button to a link to that URL", "no bracket character renders anywhere in main", "page is noindex", "inputs are at least 16px at 390px width", "interactive elements have touch-action manipulation", "viewport meta has no user-scalable or maximum-scale", "form submit opens wa.me with the workshop named" (popup URL starts with `https://wa.me/972546340926`).
- `test -s dist/sitemap-0.xml && ! grep -rn "/workshops" dist/sitemap-0.xml dist/index.html src/components/home src/components/Header.astro src/components/Footer.astro` - exits 0 (the sitemap exists and no existing page, nav or footer mentions the route; run after the build).

The visual result is judged by Alex in the local preview; the builder reports the preview URL (`npm run dev`, port in the Playwright config) and attaches phone-width and desktop-width screenshots in the report, taken in his Brave only. Passing tests are not proof the page looks right; open it and look.

## Mixed versions and live data

- Mixed versions (new page against an old server and the reverse): not applicable. The page is static HTML built with its script and settings in one bundle, with no server call, so there is no version pair that can disagree.
- Live data: none. Settings are read at build time, so a changed date or price needs a rebuild and deploy, and there is no live seats-left count (the plan's "true seats-left number" is not in this order).

## Needs a ruling

1. Hero. No existing hero has headline, sub-headline and a primary button that scrolls. `app-publishing/Hero.astro` is closest but carries an eyebrow, a byline ("אלכס · 7 שנים בתחום", from `homeProfile`) and a soft text link, not a button; the plumbing hero's styles are component-scoped and cannot be reused. Order as written: use `app-publishing/Hero.astro` as is (soft link) and put an `ah-btn ah-btn-primary` "אני רוצה מקום" right under it. Needs a yes, or a Claude Design specimen for a hero with a button.
2. Syllabus "visibly marked" block. The closest existing element is the dashed `ImagePlaceholder` box, whose fixed inner label reads "תמונה בהמתנה" (image pending), not "syllabus pending". Order as written: its caption carries "placeholder, content to come". Needs a yes or a specimen.
3. Not-open label on the advanced card. No badge element exists; order as written uses plain text in the card's price slot.
4. Footer line. No existing element for a small business-details line; order as written uses a plain muted paragraph. Also: `legal` in `src/data/site-contact.ts` already holds the osek number, address and business phone; the ruled default is `null` for each, so nothing prefills. Say if the settings should read from `legal` instead.
5. Cancellation FAQ answer carries `[לאשר את הנוסח]`, meaning Alex has not confirmed the legal wording. The rule "no bracket renders" strips the marker but the unconfirmed refund promise would still show. Lean: add one boolean to the settings (`cancellationTextConfirmed`, false) that hides that Q&A until Alex confirms. Not in the ruled settings list, so not built without a yes.
6. Hero sub-headline says "ברמת גן" and "3 שעות" as fixed text, while venue and times are settings (provisional area "רמת גן / תל אביב"). Order as written: keep the draft verbatim. The plan itself marks three claims as unverified: the WhatsApp-in-3-hours promise, "seven years", and the cancellation answer; the builder lists these in the report.

## Out of scope

Deploy. Any payment provider or payment code (#287). Meta pixel and tagged links. Thank-you page. Terms and cancellation page, privacy page. Sharing image (goes through Claude Design later; the page uses the default OG image for now). The real syllabus. Any link to `/workshops` from another page, the nav, the footer or the sitemap. Any change to an existing page, to `Contact.astro`, or to a shared CSS file (`app.css`, `overrides.css`, `page.css`, `app-publishing.css`, `theme.css`) that alters how an existing page looks. Version bump. `docs/analytics/site-changes.md`: the line belongs to the PR that makes the page live, not this one (the page is unlinked and `noindex`). Adding `/workshops` to `tests/css-integrity.spec.ts`.

## Open questions

- Rulings 1 to 6 under "Needs a ruling".
- Which of the two provisional dates is the evening and which the morning is the manager's placement, not Alex's (DECISIONS.md); the comments in the settings file say so.

## Rulings (manager, 2026-12-21) — these settle every item under "Needs a ruling"; nothing in this order is open

1. Hero: reuse `src/components/app-publishing/Hero.astro` with an `ah-btn ah-btn-primary` button under it that scrolls to the workshop list. If the component cannot take this page's text through its existing props, add optional props to it; its output on the app-publishing page must stay byte-identical (this is the one extra file allowed in the file map). No new hero CSS.
2. Syllabus placeholder: `ArticleSection` with the dashed `ImagePlaceholder`, caption carrying the placeholder text. Accepted.
3. Advanced card "not yet open" label: plain text in the card's price slot, no button. Accepted.
4. Footer business line: a plain muted paragraph that reads the business number, address, phone and email from the existing `legal` and contact entries in `src/data/site-contact.ts`. Drop the business-detail fields from `src/data/workshops.ts`. A value missing there is omitted, never bracketed.
5. Cancellation FAQ: no extra flag. The question and answer render from the draft with the `[לאשר את הנוסח]` marker removed. It is listed in the builder's report as unconfirmed copy; the page is not live and Alex confirms it on the preview.
6. Hero sub-headline: verbatim from the draft. The three unverified claims (WhatsApp inside 3 hours, seven years, the cancellation answer) are listed in the builder's report.
7. Sharing image: `/og/default.jpg` for now. Out of scope stays as written.

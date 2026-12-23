# Issue 300: the exact lines for /workshops

Written by the writer for the builder. Apply mechanically: every `Old:` string is copied
character for character from the file named in the entry, every `New:` string is final.
The builder writes no Hebrew. Strings are between backticks; the backticks are not part
of the string.

Files: `src/pages/workshops.astro` (called "page") and `src/data/workshops.ts` (called "data").

Words used, so the builder can check consistency: the event is "הסדנה" wherever the page
used "הערב" as its name; "in one evening" is "במפגש אחד"; Claude and Claude Code are in
Hebrew letters ("קלוד", "קלוד קוד") everywhere; CRM stays Latin. The date chips
("ערב" / "בוקר" in `src/lib/workshops-view.ts`) do not change.

Not changed on purpose: the page title (it has no "evening"; see note N3), price, dates,
the "not set" facts, the purchase and WhatsApp mechanics, the placeholder text
`סרטון · עוד לא צולם` (still true), every line not listed here.

---

## A. Head, hero, sign-up card, bottom bar, footer

**L1.** page, `const whatsapp = waLink(...)`, the prefilled WhatsApp message.
Old: `היי אלכס, יש לי שאלה על סדנת Claude Code לבעלי עסקים`
New: `היי אלכס, יש לי שאלה על סדנת קלוד קוד לבעלי עסקים`

**L2.** page, `const description` (meta description AND the hero paragraph). New length 154.
Old: `סדנת AI פרונטלית לבעלי עסקים קטנים. אתם מסבירים לקלוד קוד מה העסק צריך, הוא בונה לכם אפליקציה לניהול לקוחות בלי שתכתבו קוד, ואני איתכם בחדר עד שזה עובד.`
New: `סדנת AI פרונטלית לבעלי עסקים קטנים, עד 10 בקבוצה. אתם מסבירים לקלוד קוד מה העסק צריך, הוא בונה לכם אפליקציה לניהול לקוחות בלי שתכתבו קוד, ואני איתכם בחדר.`

**L3.** page, hero `<h1>`.
Old: `בונים CRM לניהול הלקוחות שלכם בערב אחד`
New: `בונים CRM לניהול הלקוחות שלכם במפגש אחד`

**L4.** page, hero button, the `<a href="#video" class="ws-see" ...>` text after the icon.
Old: `לראות איך זה נראה`
New: `להכיר את אלכס`

**L5.** page, sign-up card, `<span class="ws-card-title">`.
Old: `ערב אחד, פרונטלי`
New: `מפגש אחד, פרונטלי`

**L6.** page, bottom bar, `<div class="ws-bar">`, inside `<b>`. Same string as L5, second occurrence.
Old: `ערב אחד, פרונטלי`
New: `מפגש אחד, פרונטלי`

**L7.** page, footer, `<footer class="ws-footer">`, second `<span>`.
Old: `סדנת Claude Code לבעלי עסקים`
New: `סדנת קלוד קוד לבעלי עסקים`

## B. Sign-up card, "included in the price" (`const included`)

**L8.** page, `included`, item 2.
Old: `הערב עצמו`
New: `הסדנה עצמה`

**L9.** page, `included`, NEW item. It goes after item 1 (`מפגש הכנה אונליין, שעה (חובה)`) and before the item changed in L8.
Old: (new item)
New: `אפיון למערכת שלכם, שאני עובר עליו`

The full array after L8 and L9:
`["מפגש הכנה אונליין, שעה (חובה)", "אפיון למערכת שלכם, שאני עובר עליו", "הסדנה עצמה", "ההוראות לכל שלב", "שעה איתי אחד על אחד, אונליין", "קבוצת וואטסאפ של המשתתפים, ואני עונה שם"]`

## C. First section heading

**L10.** page, `<section id="what">`, the `<h2>`.
Old: `בסוף הערב יש לכם מערכת שעובדת`
New: `בסוף הסדנה יש לכם מערכת שעובדת`

## D. The videos

After this change the video a visitor reaches from the hero button (section `#video`) is
Alex speaking to the visitor, and the screen recording sits in the "who teaches" section,
right under the sentence that says he shows how he works. See note N1 for how to place it.

**L11.** page, `<section id="video">`, the `<h2>`.
Old: `ככה זה נראה`
New: `נעים להכיר, אני אלכס`

**L12.** page, `<section id="video">`, the `<p>` under that heading.
Old: `אני בונה CRM מההתחלה, בלי לכתוב שורת קוד. זה מה שתעשו בערב.`
New: `אני מספר מה אתם מקבלים ממני בסדנה, ולמי היא מתאימה.`

**L13.** page, `const videos`, the `talk` object, `note`. Its `label` (`אלכס מספר על הסדנה`) does not change.
Old: `בדקה אחת, למי הסדנה ומה עושים בה`
New: `בקצרה, מי אני ואיך הסדנה עובדת`

**L14.** page, `const videos`, the `build` object, `note`. Its `label` (`בונים CRM מאפס`) does not change.
Old: `כמה דקות מהמסך שלי. בלי קול, אפשר להגדיל למסך מלא`
New: `כמה דקות מהמסך שלי, ואני לא כותב שורת קוד. בלי קול, אפשר להגדיל למסך מלא`

## E. "What you get" (`const takes`, section `#take`)

Six items after the change: items 1, 2 and the last one stay as they are, item 3 is
replaced, two items are added after it. Icons are a design choice and not the writer's:
the keys below are existing ones so the build passes; see note N2.

**L15.** page, `takes`, item 3, `title`.
Old: `ההוראות שאני עובד איתן`
New: `מה שכבר עובד אצלי`

**L16.** page, `takes`, item 3, `text`.
Old: `לכל שלב יש הוראות מוכנות ל-Claude, והן נשארות אצלכם`
New: `הסקילים, שיטות העבודה, הקוד ההתחלתי, ההגדרות והשירותים שאני ממליץ עליהם. הכול בדוק בעבודה שלי, ונשאר אצלכם`

**L17.** page, `takes`, NEW item, goes after item 3 (the one changed in L15, L16).
Old: (new item)
New: `{ icon: icons.screen, title: "גם מה שמסביב לקלוד קוד", text: "איך לעבוד עם קלוד קוד אפשר ללמוד בכל מקום. אצלי לומדים גם איך מעלים מערכת לאוויר, ואיך עובדים עם סקילים שעוזרים לו לבנות" },`

**L18.** page, `takes`, NEW item, goes after the item added in L17 and before `יודעים לבנות גם את הדבר הבא`.
Old: (new item)
New: `{ icon: icons.check, title: "עזרה ובדיקה מקצועית", text: "אני עובר על האפיון שלכם לפני הסדנה, עוזר לכם בזמן הבנייה ועובר איתכם על המערכת אחריה" },`

## F. "How it works" (`const agenda`, section `#evening`)

Nine stops after the change. Order: prep meeting, NEW specification stop, the five
workshop stops, the hour one on one.

**L19.** page, `agenda`, stop 1, `tag`.
Old: `לפני הערב`
New: `לפני הסדנה`

**L20.** page, `agenda`, stop 1, `text`.
Old: `המפגש הזה חובה. מתקינים הכול ביחד ובודקים שזה עובד אצלכם. ככה בערב מתחילים ישר לבנות`
New: `המפגש הזה חובה. נרשמים ביחד לשירותים הבסיסיים, מתקינים הכול ובודקים שזה עובד אצלכם. ככה בסדנה מתחילים ישר לבנות`

**L21.** page, `agenda`, NEW stop, goes after stop 1 (`מפגש הכנה אונליין, שעה`) and before the stop titled in L23. No `tag` (it continues under "לפני הסדנה", the way the workshop stops continue under theirs); `out: true` like the other stops outside the workshop.
Old: (new item)
New: `{ title: "כותבים אפיון, ואני עובר עליו", text: "אני נותן הוראות איך לכתוב אפיון, מסמך שמתאר מה המערכת שלכם צריכה לעשות. אתם כותבים ושולחים לי, ואני מחזיר עם שאלות או עם תיקונים, כדי שההוראות שתתנו לקלוד קוד בסדנה יהיו מדויקות", out: true },`

**L22.** page, `agenda`, the stop `מספרים ל-Claude על העסק`, `tag`.
Old: `{ tag: "בערב", title:`
New: `{ tag: "בסדנה", title:`

**L23.** page, `agenda`, same stop, `title`.
Old: `מספרים ל-Claude על העסק`
New: `מספרים לקלוד על העסק`

**L24.** page, `agenda`, the stop `בונים`, `text`.
Old: `Claude כותב את הקוד, ואתם רואים את המערכת נבנית על המסך שלכם`
New: `קלוד כותב את הקוד, ואתם רואים את המערכת נבנית על המסך שלכם`

**L25.** page, `agenda`, last stop, `tag`.
Old: `אחרי הערב`
New: `אחרי הסדנה`

**L26.** page, `agenda`, last stop, `text`. (The WhatsApp group becomes the end of the process.)
Old: `עוברים ביחד על המערכת שלכם, סוגרים מה שנשאר ומכניסים לקוחות אמיתיים`
New: `עוברים ביחד על המערכת שלכם, סוגרים מה שנשאר ומכניסים לקוחות אמיתיים. ובקבוצת הוואטסאפ של המשתתפים אני ממשיך לענות ולשלוח עוד מידע`

## G. The green "why come" block (`const help`, and `takeHome` in data)

**L27.** page, `help`, NEW item, goes first, before the item changed in L28.
Old: (new item)
New: `{ title: "לפני", text: "אני עובר על האפיון שלכם ומחזיר אותו עם שאלות או מתוקן" },`

**L28.** page, `help`, the item whose text is `אני מדריך אתכם שלב שלב, על הלפטופ שלכם ועל העסק שלכם`, `title`.
Old: `{ title: "בערב", text: "אני מדריך`
New: `{ title: "בסדנה", text: "אני מדריך`

**L29.** page, `help`, the item `בקבוצת וואטסאפ`, `text`.
Old: `יש שאלה, כותבים בקבוצה של המשתתפים ואני עונה`
New: `יש שאלה, כותבים בקבוצה של המשתתפים ואני עונה. שם אני גם שולח עוד מידע שעוזר להמשיך`

**L30.** data, `takeHome.items`, NEW item, goes after `סטרטר מוכן` and before `איך בונים אפליקציה`.
Old: (new item)
New: `{ title: "שיטות העבודה שלי", text: "איך אני עובד מול קלוד קוד בפועל, מהאפיון ועד הבדיקות" },`

**L31.** data, `takeHome.items`, NEW item, goes after the item added in L30 and before `איך בונים אפליקציה`.
Old: (new item)
New: `{ title: "השירותים שאני ממליץ עליהם", text: "שירותים שאני עובד איתם בעצמי. לבסיסיים נרשמים ביחד במפגש ההכנה" },`

## H. "Who is it for" (`const fit`, `const notFor`)

**L32.** page, `fit`, the item `באתם לעבוד`, `text`.
Old: `זה ערב של עבודה, כל אחד על המערכת שלו`
New: `בסדנה עובדים, כל אחד על המערכת שלו`

**L33.** page, `notFor`, item 1.
Old: `אתם כבר עובדים עם Claude Code כל יום`
New: `אתם כבר עובדים עם קלוד קוד כל יום`

## I. Questions (`const faq`)

**L34.** page, `faq`, slug `no-code`, the answer `a`. Only the name changes.
Old: `את הקוד כותב Claude Code.`
New: `את הקוד כותב קלוד קוד.`

**L35.** page, `faq`, slug `not-finished`, the question `q`. The slug does not change.
Old: `מה אם לא אספיק לסיים בערב?`
New: `מה אם לא אספיק לסיים בסדנה?`

**L36.** page, `faq`, slug `real-customers`, the answer `a`, first sentence.
Old: `בערב עובדים עם לקוחות לדוגמה.`
New: `בסדנה עובדים עם לקוחות לדוגמה.`

---

## Notes for the builder and the manager (no Hebrew to write in any of them)

**N1. Where each video sits.** Today the markup shows `videos.build` in `<section id="video">`
and `videos.talk` in the "who teaches" section. The copy above assumes the opposite:
`videos.talk` (Alex speaking, L13) in `#video`, `videos.build` (the screen recording, L14)
in the "who teaches" section. Apply it by swapping the two references in the markup: in
the `#video` figure every `videos.build` becomes `videos.talk` and `data-track="workshops-video-build"`
becomes `data-track="workshops-video-talk"`; in the "who teaches" figure the reverse. Keys,
labels and analytics names then still describe their own video. This touches markup, not
only strings, so it needs the manager's yes. If the answer is no: leave the markup alone and
instead put the `talk` label and note (after L13) on the `build` object and the `build` label
and note (after L14) on the `talk` object. The visitor sees the same page either way.

**N2. Icons on the two new "what you get" items** (L17 `icons.screen`, L18 `icons.check`)
reuse keys that exist in the page's `icons` object; `icons.screen` then appears twice in
that grid. Which picture each item carries is a design decision.

**N3. The title** `בונים מערכת ניהול לקוחות לעסק קטן בסדנת קלוד קוד | HandInHandAI` is 63
characters today, over the 60 in the ruling. It was not touched (no "evening" in it). It is
48 without the ` | HandInHandAI` suffix.

**N4. Tests that assert changed strings** (`tests/workshops.spec.ts`): the `<h1>` (L3), the
prefilled WhatsApp text (L1), the first stop's text (L20). Counts of stops, of "what you
get" items, of included items and of the green block's items change too (L9, L17, L18, L21,
L27, L30, L31).

**N5. The sharing picture** `public/og/workshops/og.jpg` was not read. If it carries the
old headline with "in one evening", it now disagrees with the page; that is a design change.

**N6. Layout to look at, both widths:** the "what you get" grid goes from 4 to 6 cards and
item 3's text is the longest in it (L16); the timeline gains a stop; the first row of the
green block goes from 3 to 4 columns (L27), the take-home row from 4 to 6 (L30, L31).

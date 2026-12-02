/**
 * All copy and content for /plumbing — the landing page for the two plumbing
 * services (work order: briefs/wo-landing-page-v2-hebrew.md in
 * ~/Projects/plumbing-videos, Alex 2026-12-02 — "fill hebrew text", replacing
 * the v1 thin drafts). Every Hebrew string on the page lives here, nothing
 * inline in the .astro components, per the work order's Design section.
 *
 * Chapter order and content follow ~/Projects/plumbing-videos/docs/landing-page.md
 * exactly ("scenes, not features" — Alex, 2026-12-01). The two service names
 * below, and the lines marked verbatim, are the exact strings fixed by
 * briefs/rulings-2026-12-01.md — never reworded.
 *
 * EVERY HEBREW LINE HERE IS STILL A DRAFT — none has been read by Alex yet.
 * See the work order's Report section: the builder pastes every line, by
 * chapter, for his review.
 */
import { waLink as buildWaLink } from "./site-contact";

export const SERVICE_A_NAME = "ניהול הזמנות ואימות אספקה";
export const SERVICE_B_NAME = "בקרת התקנות באתרי בנייה";

/** Single WhatsApp prefill text reused by every CTA on the page — "one
 * action on the page", per the work order's Design section. */
export const waMessage = "היי אלכס, הגעתי מהעמוד על ניהול ההזמנות ובקרת ההתקנות.";
export const waLink = buildWaLink(waMessage);

export const meta = {
  title: "ניהול הזמנות ובקרת התקנות לעסק אינסטלציה | HandInHandAI",
  description:
    "שתי מערכות בשימוש יומיומי בעסקי אינסטלציה ובנייה: אחת עוקבת אחרי מה שהוזמן ומה שהגיע, אחת בודקת את ההתקנה באתר ומפיקה את הדוח.",
  canonicalPath: "/plumbing",
  // No dedicated OG asset exists yet for this page — falls back to the site
  // default, same pattern /app-publishing uses while it has none of its own
  // (src/pages/app-publishing.astro).
  ogImagePath: "/og/default.jpg",
};

/** Chapter 1 — his morning, not our product. Manager ruling (2026-12-01,
 * after landing-390.png): no photo slot — the scene text and the two
 * phone-framed films carry the page's visuals, nothing else. */
export const hero = {
  sceneLines: [
    "07:10 בבוקר. אתה בדרך לעבודה הראשונה, הטלפון על הברך.",
    "שלוש עבודות היום — וזאת שתעלה לך כסף היא זאת שאף אחד לא כתב.",
  ],
  whatWeDo: "שתי מערכות: אחת עוקבת אחרי מה שהוזמן ומה שהגיע, אחת בודקת מה שנבנה באתר.",
  ctaLabel: "אפשר לראות איך זה עובד אצלי?",
};

/** Chapter 2 — the two days you already know. No product, no CTA, no photo
 * (manager ruling, same as hero above). */
export const twoDays = {
  sceneA: "הזמנת 40 יחידות. מהמשאית ירדו 28. אף אחד לא עצר לספור, והפתק נשאר במגירה של הרכב. גילית את זה רק שלושה שבועות אחר כך, כשהחשבונית לא תאמה לעבודה.",
  sceneB: "ההתקנה נגמרה. התמונה שמוכיחה את זה נמצאת בטלפון של מישהו מהצוות. הרשימה של מה שעוד צריך לתקן נמצאת בראש שלך, לא על הנייר. הלקוח מבקש דוח עד יום חמישי.",
};

export interface ServiceChapterData {
  id: string;
  name: string;
  /** Claude Design's two-chapter dot colour (orange for the orders chapter,
   * teal/cyan for the installs chapter) — maps to the --accent / --cyan
   * tokens in theme.css. Field added for the v3 Claude Design pass
   * (briefs/wo-landing-page-v3-claude-design.md); no Hebrew string involved. */
  dot: "accent" | "cyan";
  sceneLines: [string, string, string];
  video: {
    src: string;
    poster: string;
    caption: string;
  };
}

/** Chapter 3 — service A: what you ordered, and what actually arrived.
 * Manager ruling (2026-12-01): no abilities bullet list — the scene lines
 * and the film carry the chapter, the plan forbids feature lists. */
export const serviceA: ServiceChapterData = {
  id: "service-a",
  name: SERVICE_A_NAME,
  dot: "accent",
  sceneLines: [
    "העובד מצלם את תעודת המשלוח בדלת.",
    "המערכת קוראת אותה שורה־שורה מול ההזמנה.",
    "הבעלים יודע שזה 28 מתוך 40 בוואטסאפ, כשהמשאית עדיין בחוץ.",
  ],
  video: {
    src: "/videos/orders.mp4",
    poster: "/videos/orders-poster.jpg",
    caption: "הדגמה. כל מה שמוצג קיים במערכת.",
  },
};

/** Chapter 4 — service B: the site check, and the report at the end of it.
 * Manager ruling (2026-12-01): no abilities bullet list, same as above. */
export const serviceB: ServiceChapterData = {
  id: "service-b",
  name: SERVICE_B_NAME,
  dot: "cyan",
  sceneLines: [
    "האיש בדירה מסמן את הסעיף בטלפון ומצלם אותו.",
    "כל דבר שלא תקין הופך לליקוי, עם התמונה מצורפת.",
    "הדוח יוצא כ־PDF שאפשר לשלוח ללקוח.",
  ],
  video: {
    src: "/videos/operations.mp4",
    poster: "/videos/operations-poster.jpg",
    caption: "הדגמה. כל מה שמוצג קיים במערכת.",
  },
};

export const serviceChapters: ServiceChapterData[] = [serviceA, serviceB];

/** Chapter 5 — how we know this works. Type only, no visuals. */
export const evidence = {
  numbers: [
    "בשימוש יומיומי על אתרים אמיתיים, מאוקטובר.",
    "3,760 שורות צ׳ק ליסט שסומנו מהטלפון, בשבועיים.",
    "367 דוחות שהופקו.",
    "115 ליקויים שנפתחו, עם מעקב עד שהם נסגרים.",
    "1,529 פריטים בקטלוג, משמונה מחירוני ספקים.",
  ],
  framing: "המספרים האלה הם שלנו, מהעסקים שמריצים את זה. לא הדגמה.",
};

/** Chapter 6 — what it does not do. */
export const notDoing = {
  text:
    "בלי חשבוניות, בלי שכר, בלי סידור עבודה או שעון נוכחות, בלי מצב מלאי בזמן אמת, בלי צ׳אט עם הספק. המערכת מזמינה חלקים, בודקת מה הגיע, בודקת את העבודה ומוציאה את הדוח.",
};

/** Chapter 7 — what the first week looks like. */
export const firstWeek = {
  steps: [
    "אתם שולחים לנו תעודת משלוח אחת, ועבודה אחת שסיימתם בשבוע האחרון.",
    "אנחנו מכניסים את החלקים שלכם ואת צ׳ק הליסט שלכם למערכת.",
    "למחרת בבוקר, העובד שלכם עובד מהטלפון, ואתם מקבלים את הדוח הראשון.",
  ],
};

/** Chapter 8 — close. Line drafted from the orders film's own approved end
 * card (briefs/rulings-2026-12-01.md, ruling 12), adapted for this page's
 * own placement — still a draft here, new context. */
export const closing = {
  line: "שלחו לנו תמונה של תעודת משלוח אחת, ונחזיר לכם מה המערכת הייתה תופסת בה.",
  // Verbatim — the orders film's own approved end card (rulings-2026-12-01.md, ruling 12).
  ctaLabel: "רוצים שנראה לכם את זה על תעודות המשלוח שלכם? כתבו לנו.",
};

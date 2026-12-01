/**
 * All copy and content for /plumbing — the landing page for the two plumbing
 * services (work order: briefs/wo-landing-page-v1.md in ~/Projects/plumbing-videos,
 * Alex 2026-12-01). Every Hebrew string on the page lives here, nothing
 * inline in the .astro components, per the work order's Design section.
 *
 * Chapter order and content follow ~/Projects/plumbing-videos/docs/landing-page.md
 * exactly ("scenes, not features" — Alex, 2026-12-01). The two service names
 * below are the manager's ruling from briefs/rulings-2026-12-01.md: no
 * invented umbrella name, each service named by what it does.
 *
 * EVERY HEBREW LINE HERE IS A DRAFT — none has been read by Alex yet. See
 * the work order's Report section: the builder lists every line, in page
 * order, marked DRAFT.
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
    "שתי מערכות אמיתיות, בשימוש יומיומי: אחת שעוקבת אחרי מה שהוזמן ומה שהגיע, אחת שבודקת את ההתקנה באתר ומפיקה את הדוח.",
  canonicalPath: "/plumbing",
  // No dedicated OG asset exists yet for this page (chapter 1's own photo
  // isn't generated either — see hero.photo below) — falls back to the
  // site default, same pattern /app-publishing uses while it has none of
  // its own (src/pages/app-publishing.astro).
  ogImagePath: "/og/default.jpg",
};

/** Chapter 1 — his morning, not our product. */
export const hero = {
  sceneLines: [
    "7:10 בבוקר. אתה בדרך לעבודה הראשונה, הטלפון על הברך.",
    "שלוש עבודות היום — וזאת שתעלה לך כסף היא זאת שאף אחד לא כתב.",
  ],
  whatWeDo: "שתי מערכות: אחת עוקבת אחרי מה שהוזמן ומה שהגיע, אחת בודקת מה שנבנה באתר.",
  photo: {
    alt: "דלת ואן פתוחה בבוקר מוקדם, טלפון ביד עובדת, רחוב",
    caption: "תמונה אמיתית — ואן, בוקר מוקדם, טלפון ביד. ממתינה לצילום (לא נוצרה על ידי מודל).",
  },
  ctaLabel: "אפשר לראות איך זה עובד אצלי?",
};

/** Chapter 2 — the two days you already know. No product, no CTA. */
export const twoDays = {
  sceneA: "הזמנת 40. ירדו מהמשאית 28. אף אחד לא ספר, הפתק נכנס למגירה, וגילית שלושה שבועות אחר כך שהחשבונית לא תואמת לעבודה.",
  photoA: {
    alt: "תעודת משלוח מקומטת על מושב הואן",
    caption: "תעודת משלוח מקומטת על מושב הואן. ממתינה לצילום.",
  },
  sceneB: "ההתקנה נגמרה. התמונה שמוכיחה את זה נמצאת בטלפון של מישהו. הרשימה של מה שעוד צריך לתקן נמצאת בראש שלך. הלקוח מבקש דוח עד יום חמישי.",
  photoB: {
    alt: "קו צנרת בדירה לא גמורה, בלי אף אחד בפריים",
    caption: "קו צנרת בדירה לא גמורה. ממתינה לצילום.",
  },
};

export interface ServiceChapterData {
  id: string;
  name: string;
  sceneLines: [string, string, string];
  video: {
    src: string;
    poster: string;
    caption: string;
  };
  abilities: string[];
  images: { alt: string; caption: string }[];
}

/** Chapter 3 — service A: what you ordered, and what actually arrived. */
export const serviceA: ServiceChapterData = {
  id: "service-a",
  name: SERVICE_A_NAME,
  sceneLines: [
    "העובד מצלם את תעודת המשלוח בדלת.",
    "המערכת קוראת אותה שורה־שורה מול ההזמנה.",
    "הבעלים יודע שזה 28 מתוך 40 בוואטסאפ, כשהמשאית עדיין בחוץ.",
  ],
  video: {
    src: "/videos/orders.mp4",
    poster: "/videos/orders-poster.jpg",
    caption: "מסך אמיתי, שם העסק הוחלף.",
  },
  abilities: [
    "קטלוג של כ-1,529 פריטים משמונה מחירוני ספקים.",
    "הזמנה שנבנית שלב אחר שלב בטלפון, עם שמירה אוטומטית.",
    "שלושה אישורים לפני שההזמנה יוצאת: העובד באתר, הרכש, הבעלים.",
    "PDF ממותג נשלח לספק בוואטסאפ.",
    "תמונת תעודת המשלוח נבדקת שורה־שורה מול ההזמנה.",
  ],
  images: [
    { alt: "מסך בניית הזמנה בטלפון", caption: "בניית ההזמנה, שלב אחר שלב בטלפון. ממתין לצילום מסך אמיתי." },
    { alt: "מסך תוצאת בדיקת תעודת משלוח, עם חוסר", caption: "תוצאת הבדיקה מול תעודת המשלוח, עם חוסר שמופיע. ממתין לצילום מסך אמיתי." },
  ],
};

/** Chapter 4 — service B: the site check, and the report at the end of it. */
export const serviceB: ServiceChapterData = {
  id: "service-b",
  name: SERVICE_B_NAME,
  sceneLines: [
    "האיש בדירה מסמן את הסעיף בטלפון ומצלם אותו.",
    "כל דבר שלא תקין הופך לליקוי, עם התמונה מצורפת.",
    "הדוח יוצא כ-PDF שאפשר לשלוח ללקוח.",
  ],
  video: {
    src: "/videos/operations.mp4",
    poster: "/videos/operations-poster.jpg",
    caption: "מסך אמיתי, שם העסק הוחלף.",
  },
  abilities: [
    "צ'ק ליסט לכל דירה, על הטלפון.",
    "תמונה שמצורפת ישירות לסעיף.",
    "ליקוי שנפתח עם התמונה שלו.",
    "דוח PDF בלחיצה אחת.",
    "כניסה נפרדת לקבלן, שרואה רק את הפריטים שלו.",
  ],
  images: [
    { alt: "טלפון ביד בתוך דירה, סעיף אחד מסומן", caption: "סימון סעיף בטלפון, בתוך הדירה. ממתין לצילום מסך אמיתי." },
    { alt: "רשימת ליקויים פתוחים על מסך אחד", caption: "רשימת הליקויים הפתוחים, מסך אחד. ממתין לצילום מסך אמיתי." },
  ],
};

export const serviceChapters: ServiceChapterData[] = [serviceA, serviceB];

/** Chapter 5 — how we know this works. Type only, no visuals. */
export const evidence = {
  numbers: [
    "בשימוש יומיומי על אתרים אמיתיים, מאוקטובר.",
    "3,760 שורות צ'ק ליסט שסומנו מהטלפון, בשבועיים.",
    "367 דוחות שהופקו.",
    "115 ליקויים שנפתחו ונמעקבו.",
    "1,529 פריטים ממוחרגים משמונה מחירוני ספקים.",
  ],
  framing: "המספרים האלה הם שלנו, מהעסקים שמריצים את זה. לא הדגמה.",
};

/** Chapter 6 — what it does not do. */
export const notDoing = {
  text:
    "בלי חשבוניות, בלי שכר, בלי סידור עבודה או שעון נוכחות, בלי מצב מלאי בזמן אמת, בלי צ'אט עם הספק. המערכת מזמינה חלקים, בודקת מה הגיע, בודקת את העבודה ומוציאה את הדוח.",
};

/** Chapter 7 — what the first week looks like. */
export const firstWeek = {
  steps: [
    "שולחים לנו תעודת משלוח אחת ועבודה אחת שסיימתם השבוע שעבר.",
    "אנחנו מכניסים את החלקים שלכם ואת צ'ק הליסט שלכם.",
    "בבוקר שאחרי, העובד שלכם עובד מהטלפון, ואתם מקבלים את הדוח הראשון.",
  ],
};

/** Chapter 8 — close. Line drafted from the orders film's own approved end
 * card (briefs/rulings-2026-12-01.md, ruling 12), adapted for this page's
 * own placement — still a draft here, new context. */
export const closing = {
  line: "שלחו לנו תמונה של תעודת משלוח אחת, ונחזיר לכם מה המערכת הייתה תופסת.",
  ctaLabel: "רוצים שנראה לכם את זה על תעודת המשלוח שלכם? כתבו לנו.",
};

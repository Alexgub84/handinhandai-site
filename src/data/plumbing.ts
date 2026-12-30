/**
 * All copy and content for /plumbing — the two-chapter product page (v6).
 * Work order: briefs/wo-landing-page-v6-build.md in ~/Projects/plumbing-videos,
 * issue #250. Ported verbatim from the approved Claude Design specimen at
 * ~/Projects/plumbing-videos/docs/claude-design/plumbing-landing-2026-12-04.dc.html
 * — every Hebrew string here is copied from that file; the specimen wins over
 * anything this file used to say.
 *
 * Replaces the v4 eight-chapter story (story-plan.md) entirely: Alex, 4 Dec
 * 2026, "three images for each site... practical, not story... then the
 * video and maybe a button scroll to video." The "by hand today" / chapter
 * letter / evidence-band shape from v4 is gone — two chapters, three real
 * screenshots plus one film each, a closing block.
 *
 * writing-voice pass, 6 Dec 2026 (issue #259): every string here was run
 * against the writing-voice/hebrew-voice kill-lists. `meta.description` was
 * first rewritten the same day because it still described the retired v4
 * eight-step story ("שמונה שלבים") instead of today's two-chapter, two-film
 * page — a content-accuracy fix, not a kill-list failure. A second reader
 * then caught a real tell the first pass missed: both `hero.whatWeDo` and
 * `meta.description` used the same "label: explanation" colon skeleton —
 * rewritten again, same day, as one flowing sentence each, no colon,
 * keeping the search phrase "מערכת ניהול לחברת אינסטלציה" (issue #238) at
 * the start of both. Before/after record:
 * ~/Projects/plumbing-videos/local/review/plumbing-copy-voice-2026-12-06.md
 */
import { waLink as buildWaLink } from "./site-contact";

/** Single WhatsApp prefill text reused by every CTA on the page — specimen's
 * `renderVals()`, verbatim. */
export const waMessage = "היי, הגעתי מהעמוד על ניהול ההזמנות ובקרת ההתקנות.";
export const waLink = buildWaLink(waMessage);

export const meta = {
  title:
    "מערכת ניהול לחברת אינסטלציה — הזמנות ובדיקות התקנה | HandInHandAI",
  description:
    "מערכת ניהול לחברת אינסטלציה עם צילומי מסך אמיתיים מניהול הזמנות ובקרת התקנות באתר, ושני סרטונים קצרים שמדגימים איך זה עובד.",
  canonicalPath: "/plumbing",
  ogImagePath: "/og/default.jpg",
};

/** First screen — specimen section "1 First screen". `whatWeDo` is the
 * page's `<h1>` (findability pass, 2026-12-03): carries the primary query
 * "מערכת ניהול לחברת אינסטלציה". `scrollToFilm` is the secondary button's
 * label; it scrolls to the first chapter's film (`#film-orders`). */
export const hero = {
  /** Drawn right under the headline; matches the video ad's opening caption. */
  underHeadline: "הזמנת 40 ובתעודת המשלוח כתוב 28",
  whatWeDo:
    "מערכת ניהול לחברת אינסטלציה שמראה מה הזמנת ומה באמת הגיע, מה הצוות התקין ומה כבר נבדק.",
  ctaLabel: "נראה איך זה עובד אצלך",
  scrollToFilm: "רואים את זה בפעולה",
};

export interface ChapterShot {
  image: string;
  alt: string;
  label: string;
  caption: string;
}

export interface ChapterFilm {
  /** DOM id the film's wrapping <figure> carries — the hero's secondary
   * button scrolls to the first chapter's id (`film-orders`). */
  id: string;
  src: string;
  poster: string;
  /** Heading rendered above the frame with the film icon (issue #257).
   * Kept literal per chapter, not computed by concatenation, so it reads as
   * exactly what the specimen wrote — do not re-derive this from `label`. */
  heading: string;
  /** Pill badge shown on the poster until played, e.g. "סרטון · 48 שנ׳"
   * (issue #257). */
  badge: string;
  caption: string;
  /** Second, lighter caption line under `caption` (issue #257). */
  note: string;
}

export interface ChapterData {
  id: string;
  label: string;
  shots: ChapterShot[];
  film: ChapterFilm;
}

/** The two chapters, in order — specimen sections "2 Orders" and "3 Site
 * control". Every heading/caption/alt string below is copied verbatim from
 * the specimen. */
export const chapters: ChapterData[] = [
  {
    id: "orders",
    label: "ניהול הזמנות ואימות אספקה",
    shots: [
      {
        image: "/plumbing/orders-list.jpg",
        alt: "מסך רשימת ההזמנות: ארבע הזמנות, כל אחת עם סטטוס",
        label: "רשימת ההזמנות",
        caption:
          "סטטוס אחד לכל הזמנה: ממתינה לאישור, אושרה או נשלחה לספק.",
      },
      {
        image: "/plumbing/catalog.jpg",
        alt: "מסך הקטלוג: פריטים עם שדה כמות וכפתור הוספה",
        label: "קטלוג",
        caption: "בוחרים פריטים וכמויות מרשימה קבועה, בלי להקליד מאפס.",
      },
      {
        image: "/plumbing/order-whatsapp.jpg",
        alt: "מסך הזמנה מאושרת: אישור שהודעת וואטסאפ נשלחה לספק",
        label: "אישור בוואטסאפ",
        caption: "ההזמנה המאושרת נשלחת לספק בוואטסאפ, מוכנה לאישור שלו.",
      },
    ],
    film: {
      id: "film-orders",
      src: "/videos/orders.mp4",
      poster: "/videos/orders-poster.jpg",
      heading: "הסרטון: ניהול הזמנות ואימות אספקה",
      badge: "סרטון · 48 שנ׳",
      caption: "הדגמה. כל מה שמוצג קיים במערכת.",
      note: "בלי קול. אפשר להגדיל למסך מלא.",
    },
  },
  {
    id: "operations",
    label: "בקרת התקנות באתרי בנייה",
    shots: [
      {
        image: "/plumbing/site-checklists.jpg",
        alt: "מסך צ׳ק ליסט של חדר בדירה: שורות מסומנות תקין, שורה אחת פתוחה ושורה אחת עם ליקוי",
        label: "צ׳ק ליסט לדירה",
        caption: "בניין חדש נפתח, וכל דירה מקבלת צ׳ק ליסט משלה.",
      },
      {
        image: "/plumbing/defect-check.jpg",
        alt: "מסך ליקוי פתוח: תמונה של נזילה מתחת לכיור והיסטוריית טיפול",
        label: "בדיקת ליקוי",
        caption: "שורה שמסומנת ״לא תקין״ פותחת ליקוי עם תמונה.",
      },
      {
        image: "/plumbing/progress.jpg",
        alt: "מסך התקדמות הפרויקט: מטריצת דירות לפי קומה, עם מצב לכל דירה",
        label: "התקדמות",
        caption: "במשרד רואים איפה כל דירה עומדת, בזמן אמת.",
      },
    ],
    film: {
      id: "film-operations",
      src: "/videos/operations.mp4",
      poster: "/videos/operations-poster.jpg",
      heading: "הסרטון: בקרת התקנות באתרי בנייה",
      badge: "סרטון · 40 שנ׳",
      caption: "הדגמה. כל מה שמוצג קיים במערכת.",
      note: "בלי קול. אפשר להגדיל למסך מלא.",
    },
  },
];

/** The three blocks between the chapters and the closing (issue #351). Every
 * Hebrew string is copied from the Claude Design drawing
 * (local/design/plumbing-page-v2/COPY.md); change the drawing first. */
export const features = {
  heading: "מה יש במערכת",
  now: [
    "בדיקת אספקה שמראה באותה דקה מה חסר",
    "הזמנות מקטלוג קבוע, אישור בשני שלבים ושליחה לספק בוואטסאפ",
    "צ׳ק ליסט לכל דירה והתקדמות קומה אחרי קומה",
    "ליקוי נפתח עם תמונה והתיקון נשלח לאישור",
    "כל קבלן רואה רק את הקומות והליקויים שלו",
    "עובד באתר גם בלי קליטה, באייפון ובאנדרואיד",
  ],
  inDevelopmentLabel: "בפיתוח",
  inDevelopment: [
    "טיוטת חשבון לקבלן מתוך הסעיפים שאושרו בצ׳ק ליסט, עם אזהרה לפני חיוב כפול",
    "סוכן בוואטסאפ שהופך הודעה קולית למשימה",
    "נוכחות עובדים לפי מיקום וסידור עבודה למחר",
    "עלות ורווח של כל פרויקט במסך אחד",
    "קריאות אחריות של דיירים ברשימה אחת",
  ],
};

export const about = {
  photo: "/home/alex-cutout.webp",
  alt: "אלכס",
  /** The first line is drawn bold. */
  lines: [
    "אני אלכס, מהנדס תוכנה ובעל בית תוכנה",
    "החזון שלי הוא לתת לבעלי עסקים את הכלים לנהל את העבודה שלהם",
  ],
} as const;

export const projectStart = {
  heading: "איך מתחילים",
  steps: [
    "שיחה קצרה",
    "אני עובר איתך על ההזמנות ועל הבדיקות באתר",
    "אתה מקבל את המערכת מותאמת אליך",
  ],
};

/** A client's recommendation (issue #351). `text` is the client's own words,
 * exactly as written: the page's copy rules do not apply to it, never edit a
 * character. `quote` is one of its sentences, shown near the top button. */
export const recommendation = {
  quote:
    "אלכס הגיע אלינו עם ראש פתוח, הקשבה אמיתית ורצון להבין את הצרכים שלנו, את קו המחשבה שלנו, את אופי העסק ואת הדרך שבה אנחנו רוצים להתפתח.",
  signature: "יוני צ. בעלים של חברת אינסטלציה",
  image: "/plumbing/recommendation.jpg",
  alt: "הודעת המלצה בוואטסאפ מלקוח שהוא בעל חברת אינסטלציה, השם מוסתר",
  text: `כבעל עסק, אני מבין שאנחנו נמצאים בעיצומה של מהפכה טכנולוגית, ממש כפי שחווינו בשנות ה-90 עם כניסת האינטרנט לחיינו. היום, הבינה המלאכותית משנה את חוקי המשחק, את שיטות העבודה ואת הדרך שבה עסקים חושבים, מתפתחים וצומחים.

כבעלי עסקים, אנחנו צריכים לדעת להיחשף למהפכה הזאת בלי לחשוש, לגלות סקרנות ולהיות פתוחים לשינויים. כי הסיכון האמיתי הוא לא באימוץ טכנולוגיה חדשה, אלא בלהישאר מאחור כשהעולם ממשיך להתקדם.

כשאתה מחליט שאתה מוכן לשלב הבא ורוצה לאמץ כלים חדשים להצלחה, חשוב לדעת למי לפנות ובידי מי להפקיד את המפתח לפתיחת הדלתות הבאות.

וכאן נכנס לתמונה אלכס גוברמן.

אלכס הגיע אלינו עם ראש פתוח, הקשבה אמיתית ורצון להבין את הצרכים שלנו, את קו המחשבה שלנו, את אופי העסק ואת הדרך שבה אנחנו רוצים להתפתח.

הגדולה בעיניי היא לא רק להכיר את עולם ה-AI, אלא לדעת להנגיש אותו, להתאים את הכלים הנכונים לעסק ולהפוך טכנולוגיה מתקדמת לחלק פרקטי, נוח וטבעי משגרת העבודה.

אלכס הצליח לפתוח בפנינו אופקים חדשים, להציג דרכי עבודה אחרות, לעורר סקרנות ובעיקר להשאיר אותנו עם רצון להמשיך ללמוד, לחקור ולהתפתח.

החוכמה היא לא רק לזהות שהעולם משתנה, אלא לדעת להפוך את השינוי להזדמנות לצמיחה.

תודה אלכס על המקצועיות, ההקשבה, הסבלנות והיכולת לפתוח בפנינו עולם שלם של אפשרויות חדשות. 🚀`,
};

/** Closing block — specimen section "4 Closing", deviates from the specimen
 * since Alex's 5 Dec 2026 instruction (issue #255): the closing line is now
 * a plain "want to see how this could help your business" question instead
 * of the specimen's "write to us" ask. */
export const closing = {
  line: "רוצים לראות איך זה יכול לשפר את העבודה אצלכם בחברה?",
  ctaLabel: "נראה איך זה עובד אצלך",
};

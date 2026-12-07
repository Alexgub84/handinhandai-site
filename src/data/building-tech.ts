/**
 * All copy and content for /building-tech — the building-companies service
 * page (issue #245, angle B: "we become your IT department, not your
 * vendor"). Alex, 5 Dec 2026: "Build" on the approved Claude Design
 * artboards (`local/design/building-tech/desktop-1280.jpg`,
 * `phone-390.jpg`).
 *
 * Every Hebrew string below is copied verbatim from
 * `local/research/building-tech/copy-v1.md` — do not reword. Rulings (no
 * price, never claim we sit in the office daily, anonymity of the two
 * construction cases) are in `local/research/building-tech/brief.md`.
 * Sources for the three `gap.facts` sentences are carried inline in each
 * sentence (as the copy itself states them) and traced in
 * `local/research/building-tech/2026-12-05-research.md`.
 */
import { waLink as buildWaLink } from "./site-contact";

/** Single WhatsApp prefill text reused by every CTA on the page. */
export const waMessage = "היי אלכס, הגעתי מהעמוד על צוות ההייטק לחברות בנייה.";
export const waLink = buildWaLink(waMessage);

export const meta = {
  title: "פיתוח תוכנה לחברות בנייה — צוות הייטק מבפנים | HandInHandAI",
  description:
    "צוות הייטק שנכנס לחברת בנייה, לומד את העבודה בשטח ובמשרד, ומוציא ממנה פרויקטי AI וטכנולוגיה — בלי מכירה מהיום הראשון.",
  canonicalPath: "/building-tech",
  // Issue #245 expansion, Ruling 8: the hero photo (below) is also the
  // page's first dedicated OG crop — it no longer inherits the generic
  // site default.
  ogImagePath: "/og/building-tech/og.jpg",
};

/**
 * The hero photo Alex supplied 2026-12-07 (issue #245 expansion, Ruling 1):
 * the lead visual of the page, full width inside the hero frame. Source
 * `local/research/building-tech/hero-source-2026-12-07.jpeg` (1376×768),
 * cropped/resized with `sips` per the work order's asset-pipeline section —
 * no new dependency. Same crop/bytes also serve as the OG image
 * (`meta.ogImagePath` above), per the approved Claude Design specimen
 * (`local/design/building-tech-v2/specimen.html`).
 */
export const heroPhoto = {
  src: "/building-tech/hero.jpg",
  width: 1376,
  height: 768,
  alt: "הצוות שלנו יושב עם מנהלי עבודה בשטח, ליד בניין בבנייה, עם תוכניות ומחשבים ניידים",
};

/**
 * The 39-second film "אלכס מתכנת בניין", re-encoded to match the spec of
 * /plumbing's own committed films (`public/videos/orders.mp4`,
 * `public/videos/operations.mp4`: H.264, 1080×1920, yuv420p, 30fps, 2–3 MB)
 * — same resolution, same codec, similar video bitrate, full 39s length, no
 * cuts. Landed at 2.95 MB. Unlike plumbing's silent product-demo clips this
 * one carries Alex's own narration, so AAC audio was kept (muted by default
 * via the `muted` attribute, same as every other video on the site — DESIGN.md).
 * Committed at `public/videos/building-tech-film.mp4`, alongside plumbing's.
 */
export const filmSrc = "/videos/building-tech-film.mp4";
export const filmPoster = "/building-tech/frame-05s.jpg";

export const hero = {
  headline: "צוות הייטק שחברת בנייה מביאה פנימה",
  body: `זה לא ספק שמוכר לכם מערכת ועוזב. זה כמו לגייס צוות הייטק משלכם — אנחנו לומדים את העבודה שלכם מקרוב, ומפתחים בשבילכם בדיוק את מה שחוסך הכי הרבה זמן.`,
};

/**
 * Issue #245 expansion — Alex's skeleton beat 1/2 ("you already know it" /
 * "a developer is not the answer"), ported verbatim from the approved
 * Claude Design specimen (Ruling 8). New copy, written under hebrew-voice +
 * writing-voice from the beats in `landing-page-and-videos-guide.md`
 * (Ruling 5) — the guide's English phrasing is the brief, not a
 * translation source.
 */
export const theThought = {
  headline: "המחשבה שכבר חשבתם עליה",
  quotes: [
    `"אני צריך מפתח במשרד."`,
    `"אני צריך שמישהו ילמד את האנשים שלי להשתמש ב-AI."`,
    `"אני צריך שיבנו לי מערכת."`,
  ],
  turn: `מפתח בונה מה שאומרים לו. מישהו צריך להבין את העסק שלכם ולהחליט מה בכלל כדאי לבנות — זה התפקיד שחסר, לא עוד זוג ידיים שכותבות קוד.`,
};

/**
 * Issue #245 expansion — Alex's skeleton beat 5 (examples-only list), ported
 * verbatim from the approved Claude Design specimen (Ruling 8). Explicit
 * "examples only" framing in both the lead sentence and the closing line —
 * never a fixed service menu.
 */
export const examples = {
  headline: "דוגמאות למה שזה יכול להיות אצלכם",
  lead: `זו לא רשימת שירותים קבועה — רק כמה דוגמאות למה שעולה כשאנחנו נכנסים לחברה.`,
  items: [
    "הערכת כמויות ועלויות מתוך תוכניות.",
    "מעקב התקדמות של בניין מול לוח הזמנים.",
    "הזמנת חומרים ומעקב אחריהם.",
    "הדרכת מהנדסים ואנשי משרד להשתמש ב-AI.",
  ],
  ways: `ומה שבאמת נדרש משתנה: לפעמים זה להדריך את האנשים שלכם איך להשתמש ב-AI, לפעמים זה לבנות מערכת מהתחלה, ולפעמים זה להתקין כלי קיים ולגרום לו לעבוד בשבילכם.`,
};

export const gap = {
  headline: "עבודה שדורשת דיוק, המון חישוב וניהול — עם כלים מיושנים",
  facts: [
    `הבנייה בעולם נמנית עם הענפים הפחות ממוחשבים שיש, והפרודוקטיביות בה ירדה 8% בין 2020 ל-2022 (McKinsey, 2024).`,
    `בישראל הבנייה היא כ-10% מהתמ"ג, והיא עדיין מתנהלת ברובה בשיטות עבודה מסורתיות (TheMarker, ConTech).`,
    `68% מהחברות בעולם מגדירות טכנולוגיה ונתונים כקריטיים, אבל השימוש בבינה מלאכותית נשאר ברובו בשלב פיילוט (KPMG Global Construction Survey, 2025/2026).`,
  ],
};

export const howItWorks = {
  headline: "איך זה עובד בפועל",
  body: `קודם אנחנו לומדים את הבעיות שלכם מקרוב — לא מציעים כלום לפני שאנחנו מבינים איך עובד היום. אחר כך אנחנו מאתרים את ההזדמנויות: איפה זמן ואנשים מתבזבזים על משהו שאפשר לעשות אחרת. ואז אנחנו הופכים את מה שצריך להפוך לפרויקט AI וטכנולוגיה אמיתי, עם האנשים שלכם בפנים, לא במקומם.`,
  quote: `"אני רוצה מפתח שישב לי במשרד," אמר לנו לקוח פוטנציאלי. התשובה שלנו היא לא "כן" ולא "לא" — היא צוות שלומד את העבודה אצלכם ומפתח בשבילכם, בלי שצריך לשבת שם כל יום.`,
};

export interface ProofCase {
  heading: string;
  body: string;
  stack: string[];
}

/**
 * Issue #245 expansion, Rulings 2/3 — restructured from a flat two-case
 * grid into three labelled tiers (בנוי / בפיתוח / פרוטוטייפ). Ported
 * verbatim from the approved Claude Design specimen (Ruling 8). Tier 1
 * ("built") keeps the two existing case cards word for word (Ruling 3) and
 * adds the plumbing ordering film already hosted for /plumbing —
 * referencing its existing asset path, not a copy of the file (Ruling 2) —
 * plus one link to /plumbing for the full story. Tiers 2 and 3 are text
 * cards only, no film.
 */
export const proof = {
  headline: "לא רק מבטיחים — זה כבר קרה",
  tier1: {
    label: "בנוי",
    intro: "המערכת הזו כבר עובדת אצל קבלן אינסטלציה.",
    filmSrc: "/videos/orders.mp4",
    filmPoster: "/videos/orders-poster.jpg",
    filmCaption: "מערכת ההזמנות של קבלן האינסטלציה",
    linkHref: "/plumbing",
    linkLabel: "קראו את הסיפור המלא על המערכת",
    cases: [
      {
        heading: "יזם בנייה למגורים",
        body: `באתר עם מאות דירות אי אפשר היה לדעת מה הותקן, מה נבדק ומה נפתח מחדש — הדיווחים התפזרו בין דפים, וואטסאפ וטלפונים שונים. נכנסנו ולמדנו את התהליך מול מנהלי העבודה בשטח, ובנינו מערכת שבה לכל דירה יש צ'קליסט, מעקב ליקויים ודוח מסודר. היום בשטח יש אפליקציה שעובדת גם בלי רשת, ובמשרד מסך אחד שמראה איפה כל דירה עומדת.`,
        stack: ["Flutter", "iOS + Android", "React", "Fastify", "PostgreSQL", "AWS"],
      },
      {
        heading: "קבלן ביצוע",
        body: `קבלן בתחום הבנייה טבע בניירת: תעודות משלוח הלכו לאיבוד, ומעקב אחרי חוסרים נעשה ביד. למדנו את התהליך מול הרכש והספקים, והקמנו מערכת הזמנות שמריצה אישור רכש ושליחה לספק בוואטסאפ, עם מודל AI שקורא את תעודת המשלוח המצולמת ומשווה אותה שורה-שורה להזמנה. הפערים מתגלים הרבה יותר מהר, והבדיקה חוסכת זמן גם למנהל, גם לספקים וגם להנהלת החשבונות.`,
        stack: ["Remix", "PostgreSQL", "Gemini Vision", "WhatsApp API", "PWA"],
      },
    ] satisfies ProofCase[],
  },
  tier2: {
    label: "בפיתוח",
    heading: "פיקוח ומעקב התקדמות",
    body: `דמו שבנינו עם מהנדס בניין: תיעוד התקדמות בשטח מול לוח הזמנים, בלי לחכות לדיווח שמגיע בסוף השבוע.`,
  },
  tier3: {
    label: "פרוטוטייפ",
    heading: "הערכת עלויות מתוכניות",
    body: `פרוטוטייפ שהצגנו לחברת בנייה גדולה: מעלים תוכנית, והמערכת מוציאה הערכת כמויות ועלויות ראשונית, במקום שעות עבודה ביד.`,
  },
};

export interface Objection {
  quote: string;
  body: string;
}

export const objections = {
  headline: "לפני שאתם כותבים לנו, שלוש שאלות שבטח יש לכם",
  items: [
    {
      quote: `"זה יקר, וזה יפריע לעבודה השוטפת."`,
      body: `אנחנו לא מתחילים בהחלפת מערכת לכל החברה — בוחרים איתכם את אחד הדברים שעולים לכם הכי הרבה זמן, ומתחילים שם. כך רואים תוצאה לפני שמחליטים אם להמשיך.`,
    },
    {
      quote: `"מנהל העבודה שלי לא ישתמש בזה."`,
      body: `בדיוק בשביל זה אנחנו יושבים עם מנהלי העבודה ולא רק עם ההנהלה — מערכת שנבנית בלי מי שעובד איתה בשטח, בשמש ובכפפות, לא שורדת שבוע. אנחנו בודקים אצלכם, על הטלפונים שלכם, לפני שמשהו עולה לאוויר.`,
    },
    {
      quote: `"ניסינו תוכנה בעבר וזה לא תפס."`,
      body: `זה קורה הרבה, ולרוב לא בגלל התוכנה עצמה — אלא בגלל שהיא נבחרה בלי מי שבאמת ישתמש בה, ונעזבה אחרי ההדרכה הראשונה. אנחנו נשארים גם בחודש השני, כשרואים מי בפועל ממשיך להשתמש ומי לא.`,
    },
  ] satisfies Objection[],
};

export const closing = {
  headline: "כתבו לנו מה אצלכם לוקח יותר זמן ממה שצריך",
  body: `אין כאן הצעת מחיר ואין שיחת מכירה — רק שאלה אחת: איזה חלק בעבודה אצלכם היום הכי מבזבז זמן? משם מתחילים.`,
  ctaLabel: "נדבר על מה שלוקח לכם יותר זמן",
};

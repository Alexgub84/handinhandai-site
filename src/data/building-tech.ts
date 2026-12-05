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
  ogImagePath: "/og/default.jpg",
};

/**
 * TODO(#245): the real 39-second film "אלכס מתכנת בניין" (source file:
 * `/Users/alexguberman/Downloads/אלכס גוברמן/1/אלכס מתכנת בניין.mp4`,
 * ~40 MB, 1080×1920) is not committed here — the repo's own precedent
 * (`public/videos/orders.mp4`, `public/videos/operations.mp4` on /plumbing)
 * is 2–3 MB each; this file is more than ten times that. Host it externally
 * (Cloudflare Stream, R2 + a public bucket URL, or similar) or trim/
 * re-encode it under a few MB and commit it the same way `/plumbing` does,
 * then replace this empty string with the resulting URL. Until then the
 * poster frame below renders with the play affordance but no playable
 * source.
 */
export const filmSrc = "";
export const filmPoster = "/building-tech/frame-05s.jpg";

export const hero = {
  headline: "צוות הייטק שחברת בנייה מביאה פנימה",
  body: `זה לא ספק שמוכר לכם מערכת ועוזב. זה כמו לגייס צוות הייטק משלכם — אנחנו לומדים את העבודה שלכם מקרוב, ומפתחים בשבילכם בדיוק את מה שחוסך הכי הרבה זמן.`,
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

export const proof = {
  headline: "לא רק מבטיחים — זה כבר קרה",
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

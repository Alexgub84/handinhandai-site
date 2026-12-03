/**
 * All copy and content for /plumbing — the eight-chapter process story (v4).
 * Work order: briefs/wo-landing-page-v4-chapters.md in ~/Projects/plumbing-videos,
 * Alex 2026-12-03, "Build." Chapters follow docs/story-plan.md (v3) exactly —
 * built on ruling 22 (briefs/rulings-2026-12-01.md): each chapter is one step
 * in the process the owner already runs by hand, answered by what the system
 * does, never a tour of a caveat or an edge case.
 *
 * EVERY HEBREW LINE HERE IS STILL A DRAFT — none has been read by Alex yet.
 * See the work order's Report section: the builder pastes every line for his
 * review.
 *
 * The hero (recognition hook) and first-week onboarding steps are unchanged
 * from v3 — the work order's Build section does not touch them. The old
 * "chapter 5/6/8" data (evidence / notDoing / closing) is repointed to carry
 * story-plan.md section 4's close (boundaries, scale counts, WhatsApp line)
 * instead of the retired two-service framing — same components
 * (Evidence.astro / WhatItDoesNot.astro / ClosingCta.astro), new content.
 */
import { waLink as buildWaLink } from "./site-contact";

/** Single WhatsApp prefill text reused by every CTA on the page. */
export const waMessage = "היי אלכס, הגעתי מהעמוד על ניהול ההזמנות ובקרת ההתקנות.";
export const waLink = buildWaLink(waMessage);

export const meta = {
  title: "ניהול הזמנות ובקרת התקנות לעסק אינסטלציה | HandInHandAI",
  description:
    "שמונה שלבים בתהליך שבעל עסק עם כמה אתרים כבר מריץ ביד: מה שקיים היום, ומה שהמערכת כבר עושה.",
  canonicalPath: "/plumbing",
  ogImagePath: "/og/default.jpg",
};

/** Hero — unchanged from v3, kept verbatim (not in this work order's scope). */
export const hero = {
  sceneLines: [
    "07:10 בבוקר. אתה בדרך לאתר הראשון, הטלפון על הברך.",
    "שלושה אתרים רצים היום. מה שיעלה לך כסף זה מה שאף אחד לא רשם.",
  ],
  whatWeDo:
    "שתי מערכות: ניהול הזמנות ואימות אספקה — מה הזמנת ומה הגיע. בקרת התקנות באתרי בנייה — מה הותקן ומה נבדק.",
  ctaLabel: "איך זה עובד אצלי בחברה?",
};

export type ChapterPicture =
  | { kind: "real"; src: string; alt: string; aspect: string }
  | { kind: "diagram"; diagram: "orderChain" | "messageChain" }
  | { kind: "film"; src: string; poster: string; caption: string }
  | null;

export interface ChapterData {
  id: string;
  letter: string;
  title: string;
  byHandToday: string;
  recognition: string;
  inSystem: string;
  picture: ChapterPicture;
  /** A second picture, used only by chapter (h) — story-plan.md's capture
   * list gives it two real screens (the matrix and the report excerpt). */
  extraPicture?: ChapterPicture;
  realDetail: string;
}

/** The eight chapters, in order — story-plan.md section 3. */
export const chapters: ChapterData[] = [
  {
    id: "catalog",
    letter: "א",
    title: "הזמנה מקטלוג או מהזמנה קודמת, בלי להקליד כלום",
    byHandToday:
      "במשרד פותחים אקסל ישן, או מקלידים מחדש רשימה שמישהו זרק בוואטסאפ, ושוב מחפשים איך קוראים לפריט. רוצה להזמין כמו אתמול? קודם צריך למצוא את ההזמנה של אתמול.",
    recognition:
      "הרשימה כבר קיימת אצלך. באקסל, בוואטסאפ, או בראש של מי שהזמין בפעם הקודמת.",
    inSystem:
      "אתה פותח הזמנה מתוך קטלוג היצרן, או משכפל הזמנה קודמת. בוחר פריטים וכמויות מרשימה, בלי להקליד מאפס.",
    picture: {
      kind: "real",
      src: "/plumbing/catalog.jpg",
      alt: "מסך הזמנה חדשה מהקטלוג, עם שמות פריטים אמיתיים וכמויות — בלי שם אתר, ספק או מספר הזמנה",
      aspect: "780 / 1456",
    },
    realDetail:
      "2,165 מתוך 2,270 שורות הזמנה נלקחו ישר מהקטלוג. רק 105 הוקלדו כטקסט חופשי. ברך 110/45 מעלות לבדה יושבת על 77 הזמנות נפרדות.",
  },
  {
    id: "approval",
    letter: "ב",
    title: "לאיזה אתר, מאיזה ספק ומי מאשר — הכול על ההזמנה",
    byHandToday:
      "אתה אומר בטלפון לאיזה אתר ההזמנה הזאת ומאיזה ספק היא יוצאת. ומי אישר אותה? זה יושב לך בראש, או אצל מי שבמקרה ענה לטלפון.",
    recognition: "כל הזמנה, שוב טלפון למי שצריך לאשר.",
    inSystem:
      "האתר והספק הם שדות על ההזמנה עצמה. בלי אישור אחד היא לא זזה לשום מקום.",
    picture: { kind: "diagram", diagram: "orderChain" },
    realDetail:
      "כל אישור רכש עובר דרך אדם אחד שאתה בוחר. 281 אישורים נרשמו כך.",
  },
  {
    id: "whatsapp-send",
    letter: "ג",
    title: "ההזמנה יוצאת לספק בוואטסאפ לבד",
    byHandToday:
      "אתה מתקשר לספק, או מקליד את ההזמנה ושולח בוואטסאפ. מכאן זה עליך: לזכור לחזור אליו אם הוא משתתק, ולהרים עוד טלפון לפני מועד האספקה רק כדי לוודא.",
    recognition: "שלחת לספק. עכשיו צריך גם לרדוף אחריו.",
    inSystem:
      "אחרי האישור, המערכת שולחת לספק בוואטסאפ את ההזמנה כקובץ PDF ממותג. תשובה פשוטה נקראת לבד. לפני מועד האספקה יוצאת תזכורת, ואם המועד עבר והסחורה לא הגיעה יוצאת התראה. אף אחד לא מקליד את ההודעות האלה.",
    picture: { kind: "diagram", diagram: "messageChain" },
    realDetail: "74 תשובות של ספקים היו ״כן״ פשוט. המערכת קראה אותן ורשמה בדיוק 74 אישורים אוטומטיים.",
  },
  {
    id: "delivery-check",
    letter: "ד",
    title: "כל שורה בתעודת המשלוח נבדקת, והחוסר כבר מוכן כהזמנה",
    byHandToday:
      "המשאית פורקת ונוסעת. בסוף היום אתה יושב עם תעודת המשלוח מול ההזמנה, שורה מול שורה, בדיוק בשעה שבה הכי קל לפספס חוסר. ואם חסר משהו, אתה רושם מהזיכרון הזמנה חדשה או עוד שורה באקסל.",
    recognition: "בהזמנה ארוכה, לך תתפוס כל חוסר בעין.",
    inSystem:
      "מי שמקבל את הסחורה מצלם את תעודת המשלוח וסופר על אותו מסך. המערכת קוראת כל שורה ומשווה להזמנה. פריט שלא הגיע, או שהגיע בכמות קטנה יותר, נכנס הצידה כהזמנה חדשה לאותו ספק, בדיוק בכמות שחסרה, מוכנה לשליחה.",
    picture: {
      kind: "film",
      src: "/videos/orders.mp4",
      poster: "/videos/orders-poster.jpg",
      caption: "הדגמה. כל מה שמוצג קיים במערכת.",
    },
    realDetail:
      "255 תעודות משלוח נקראו ונבדקו כך, שורה מול שורה. מתוך החוסרים הוכנו 48 הזמנות המשך.",
  },
  {
    id: "site-template",
    letter: "ה",
    title: "אתר קם מתבנית, לכל דירה צ׳ק ליסט משלה",
    byHandToday:
      "אתר חדש מתחיל אצלך בהעתקות. אותה תבנית אקסל, בניין אחרי בניין, דירה אחרי דירה, הכול ביד.",
    recognition: "התבנית כבר שמורה אצלך. ואתה עדיין מעתיק אותה ידנית, יחידה אחרי יחידה.",
    inSystem:
      "את ספריית הצ׳ק ליסטים בונים פעם אחת. אתה מזין את המבנה האמיתי של האתר החדש ומשייך צ׳ק ליסטים עד לכל יחידה, בכמה הקשות. לפני האישור המסך מראה בדיוק כמה יחידות יקבלו אותו. מהאישור והלאה, לכל דירה יש עותק נפרד משלה.",
    picture: {
      kind: "real",
      src: "/plumbing/site-templates.jpg",
      alt: "ספריית תבניות צ׳ק ליסט, לפי שלב — ללא שם אתר אמיתי",
      aspect: "760 / 300",
    },
    realDetail:
      "16 תבניות צ׳ק ליסט על פני 4 שלבים. מהן הונפקו 25,182 עותקים ליחידות בשטח.",
  },
  {
    id: "offline-mark",
    letter: "ו",
    title: "הסימון בטלפון, עם תמונה, גם בלי קליטה",
    byHandToday:
      "העובד מסמן על דף, או זורק תמונה ושורת טקסט בוואטסאפ. במרתף אין קליטה, ושום דבר לא מגיע למשרד עד שהוא ייזכר לשלוח. אם ייזכר.",
    recognition: "הוא בדק, אבל שכח להעביר. מבחינתך, כאילו לא בדק.",
    inSystem:
      "העובד מסמן כל שורה בטלפון: תקין, לא תקין, לא רלוונטי או חלק חסר. בשורות מסוימות אי אפשר להתקדם בלי תמונה, הערה או חתימה. הטלפון עובד גם בלי קליטה ושומר כל סימון ברגע שהוא נעשה. כשהקליטה חוזרת, נתוני הצ׳ק ליסט הקטנים עולים ראשונים ומהר, והתמונות והסרטונים הכבדים עולים אחריהם ברקע.",
    picture: {
      kind: "film",
      src: "/videos/operations.mp4",
      poster: "/videos/operations-poster.jpg",
      caption: "הדגמה. כל מה שמוצג קיים במערכת.",
    },
    realDetail:
      "שורת צ׳ק ליסט אחת — ״אסלה תלויה, מרכז 43, גובה ברגים 32±0.5 ס״מ״ — סומנה 801 פעמים.",
  },
  {
    id: "defect-contractor",
    letter: "ז",
    title: "נפתח ליקוי. הקבלן האחראי כבר רשום.",
    byHandToday:
      "משהו נכשל בבדיקה, ואתה מתחיל להרים טלפונים כדי לברר מי אמור לתקן. כל פעם מאותה התחלה, ובלי שורה אחת כתובה למי הודעת.",
    recognition: "בסוף אתה זה שמודיע לקבלן. בטלפון או בוואטסאפ.",
    inSystem:
      "סימון שורה כ״לא תקין״ פותח ליקוי עם הנוסח של שורת הצ׳ק ליסט עצמה. הליקוי נרשם על הקבלן שהמשרד קבע לאותו תחום באותה קומה. קובעים פעם אחת, וזה חל על כל ליקוי שנפתח מכאן והלאה.",
    picture: {
      kind: "real",
      src: "/plumbing/defect-contractor.jpg",
      alt: "כרטיס ליקוי עם קבלן ושלב ממולאים מראש",
      aspect: "375 / 335",
    },
    realDetail: "188 מהליקויים שנרשמו מגיעים כבר עם קבלן רשום עליהם, לפי הגדרה שהמשרד קבע פעם אחת.",
  },
  {
    id: "office-report",
    letter: "ח",
    title: "המשרד רואה כל אתר, ומוציא את הדוח",
    byHandToday:
      "כשלקוח או קבלן מבקש הוכחה שהבניין מוכן, מישהו אצלך במשרד חוזר לצ׳אט בוואטסאפ, דג משם תמונות והודעות, ומדביק אותן למסמך. ביד.",
    recognition: "את הדוח הזה כבר הרכבת פעם מהודעות בוואטסאפ.",
    inSystem:
      "במשרד נפתחת מטריצה חיה: כל בניין, קומה ודירה כתא צבוע שמתעדכן לבד. משם מפיקים דוח PDF עם מצב הצ׳ק ליסט כפי שהוא עומד — סימונים, תמונות וסטטוס ליקויים, בכל היקף שמבקשים, ישר ממה שכבר נרשם.",
    picture: {
      kind: "real",
      src: "/plumbing/progress-matrix.jpg",
      alt: "מבט מגדלים — מטריצת התקדמות לפי בניין וקומה, תוויות מגדל כלליות",
      aspect: "370 / 535",
    },
    extraPicture: {
      kind: "real",
      src: "/plumbing/report-excerpt.jpg",
      alt: "קטע מדוח PDF — סיכום עבודת קבלן",
      aspect: "540 / 180",
    },
    realDetail:
      "4,572 מעותקי הצ׳ק ליסט שהונפקו נפתחו או סומנו לפחות פעם אחת. 15 אנשים שונים הפיקו 2,550 דוחות.",
  },
];

/** The close (not a chapter) — story-plan.md section 4. Repoints the v3
 * "evidence / notDoing / closing" data onto the same three existing
 * components (Evidence.astro / WhatItDoesNot.astro / ClosingCta.astro). */
export const evidence = {
  numbers: [
    "733 הזמנות טופלו.",
    "255 תעודות משלוח נבדקו שורה מול שורה.",
    "38,070 שורות צ׳ק ליסט סומנו.",
    "188 ליקויים עם קבלן רשום. 91 בלי.",
    "2,550 דוחות הופקו.",
  ],
  framing: "כל מספר כאן כבר הופיע בפרק שלו למעלה. כאן הם רק מצטברים יחד.",
};

export const notDoing = {
  text:
    "אין כאן חשבוניות, שכר, סידור עבודה, שעוני נוכחות, ספירת מלאי בזמן אמת או צ׳אט מובנה עם ספק. גם מסד הנתונים לא משותף: אלה שתי מערכות נפרדות, לא פלטפורמה אחת משולבת.",
};

export const closing = {
  // Verbatim — story-plan.md section 4, "WhatsApp line".
  line: "כתבו לי איך אצלכם עוברת הזמנה מהשטח לרכש, או איך בדיקה חוזרת למשרד.",
  ctaLabel: "נראה מה מתאים",
};

/** First week — unchanged from v3, kept verbatim (not in this work order's scope). */
export const firstWeek = {
  steps: [
    "אתה שולח לנו תעודת משלוח אחת, ועבודה אחת שסיימת בשבוע האחרון.",
    "אנחנו מכניסים למערכת את החלקים שלך ואת הצ׳ק ליסט שלך.",
    "למחרת בבוקר העובד שלך עובד מהטלפון, ואתה מקבל את הדוח הראשון.",
  ],
};

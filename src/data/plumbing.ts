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
    "07:10 בבוקר. אתה בדרך לעבודה הראשונה, הטלפון על הברך.",
    "שלוש עבודות היום — וזאת שתעלה לך כסף היא זאת שאף אחד לא כתב.",
  ],
  whatWeDo: "שתי מערכות: אחת עוקבת אחרי מה שהוזמן ומה שהגיע, אחת בודקת מה שנבנה באתר.",
  ctaLabel: "אפשר לראות איך זה עובד אצלי?",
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
    title: "מהקטלוג או מהזמנה קודמת, בלי להקליד שום דבר",
    byHandToday:
      "היום בונים הזמנה חדשה מגיליון אקסל ישן, או מקלידים מחדש רשימה שמישהו שלח בוואטסאפ, ומחפשים את שם הפריט הנכון בכל פעם מחדש. להעתיק את ההזמנה של אתמול אומר לפתוח את ההזמנה של אתמול.",
    recognition:
      "אתם כבר מתחילים כל הזמנה ממשהו שכבר קיים — גיליון, צ׳אט, או זיכרון של מה שהוזמן בפעם הקודמת.",
    inSystem:
      "הזמנה נפתחת מתוך קטלוג היצרן או מתוך הזמנה קודמת; הפריטים והכמויות נבחרים מרשימה, לא מוקלדים מההתחלה.",
    picture: {
      kind: "real",
      src: "/plumbing/catalog.jpg",
      alt: "מסך הזמנה חדשה מהקטלוג, עם שמות פריטים אמיתיים וכמויות — בלי שם אתר, ספק או מספר הזמנה",
      aspect: "780 / 1456",
    },
    realDetail:
      "2,165 מתוך 2,270 שורות הזמנה יוצאות ישר מהקטלוג — רק 105 הן טקסט חופשי. ברך 110/45 מעלות לבדה מופיעה ב-77 הזמנות נפרדות.",
  },
  {
    id: "approval",
    letter: "ב",
    title: "האתר והספק כבר על ההזמנה, מאושר על ידי הנכון",
    byHandToday:
      "אתם אומרים למישהו בטלפון לאיזה אתר ההזמנה הזאת ולאיזה ספק היא יוצאת, ו״מי אישר את זה״ יושב לכם בראש, או אצל מי שבמקרה ענה לטלפון.",
    recognition: "אתם כבר מנתבים את האישור הזה בעצמכם, בעל פה, בכל פעם מחדש.",
    inSystem:
      "האתר והספק הם שדות על ההזמנה עצמה, וההזמנה עוברת שער אישור אחד לפני שהיא זזה לשום מקום.",
    picture: { kind: "diagram", diagram: "orderChain" },
    realDetail:
      "חשבון אחד נושא את כל 281 אישורי הרכש שנרשמו — השער אמיתי, ובדרך כלל זה אותו אדם, בכל פעם.",
  },
  {
    id: "whatsapp-send",
    letter: "ג",
    title: "ההזמנה יוצאת לספק בוואטסאפ מעצמה",
    byHandToday:
      "אתם מתקשרים לספק, או מקלידים את ההזמנה בעצמכם ושולחים אותה בוואטסאפ, ואז נושאים בעצמכם את התפקיד לזכור לעקוב אם הוא משתתק, ולהתקשר שוב קרוב לתאריך האספקה ליתר ביטחון.",
    recognition: "אתם כבר שולחים את זה בעצמכם בוואטסאפ, וכבר צריכים לזכור לרדוף אחרי זה.",
    inSystem:
      "אחרי האישור, הזמנה כקובץ PDF ממותג יוצאת לספק בוואטסאפ מעצמה; תשובה פשוטה נקראת אוטומטית; כשהתאריך מתקרב יוצאת תזכורת, ואם הוא עובר בלי אספקה יוצאת גם התראה — כלום מזה לא הוקלד בידי אדם.",
    picture: { kind: "diagram", diagram: "messageChain" },
    realDetail: "74 תשובות ספק היו ״כן״ פשוט — והמערכת רשמה 74 אישורים אוטומטיים שתואמים, בדיוק.",
  },
  {
    id: "delivery-check",
    letter: "ד",
    title: "תעודת המשלוח נבדקת שורה שורה, והחוסר כבר מוכן כהזמנה",
    byHandToday:
      "המשאית יוצאת, ואתם בודקים את התעודה מול ההזמנה בעצמכם, שורה שורה, בסוף היום — בדיוק הרגע שבו הכי קל לפספס מחסור. אם משהו חסר, אתם כותבים את החלק החסר כהזמנה חדשה או כשורה חדשה באקסל, מהזיכרון.",
    recognition: "הזמנה ארוכה היא זאת שהכי קל לכם לפספס בה בעין.",
    inSystem:
      "מי שמקבל מצלם את התעודה וסופר על אותו מסך; המערכת קוראת כל שורה ובודקת אותה מול ההזמנה; כל שורה חסרה או קצרה כבר מופרדת בצד, מוכנה כהזמנה חדשה לאותו ספק בדיוק בכמות החסרה, מוכנה לשליחה.",
    picture: {
      kind: "film",
      src: "/videos/orders.mp4",
      poster: "/videos/orders-poster.jpg",
      caption: "הדגמה. כל מה שמוצג קיים במערכת.",
    },
    realDetail:
      "255 תעודות משלוח נקראו ונבדקו ככה, שורה שורה, מתחילת הדרך; 48 הזמנות המשך הוכנו עד היום מתוך מחסור.",
  },
  {
    id: "site-template",
    letter: "ה",
    title: "אתר שמוקם מתבנית, כל דירה עם הצ׳ק ליסט שלה",
    byHandToday:
      "להקים צ׳ק ליסט לאתר חדש אומר להעתיק תבנית אקסל ביד — בניין אחרי בניין, דירה אחרי דירה, שוב ושוב.",
    recognition: "אתם כבר שומרים את זה כתבנית איפשהו, וכבר מעתיקים אותה החוצה, יחידה אחרי יחידה, ביד.",
    inSystem:
      "ספריית הצ׳ק ליסטים נבנית פעם אחת; המבנה האמיתי של האתר החדש מוזן, וצ׳ק ליסטים משויכים עד לכל יחידה בכמה הקשות — הרצה יבשה מראה בדיוק כמה יחידות יקבלו אותו לפני שמאשרים, ומאותו רגע לכל דירה עותק עצמאי משלה.",
    picture: {
      kind: "real",
      src: "/plumbing/site-templates.jpg",
      alt: "ספריית תבניות צ׳ק ליסט, לפי שלב — ללא שם אתר אמיתי",
      aspect: "1440 / 900",
    },
    realDetail:
      "16 תבניות צ׳ק ליסט על פני 4 שלבים עומדות מאחורי 25,182 עותקי צ׳ק ליסט שהונפקו ליחידות אמיתיות.",
  },
  {
    id: "offline-mark",
    letter: "ו",
    title: "הסימון בטלפון, עם תמונה, גם בלי קליטה",
    byHandToday:
      "עובד מסמן משהו על הנייר, או שולח תמונה ושורת טקסט בוואטסאפ, ואם אין קליטה במרתף, שום דבר לא זז לשום מקום עד שהוא נזכר — אם הוא נזכר.",
    recognition: "על הנייר או בוואטסאפ זה כבר נראה בדיוק כאילו שום דבר לא קרה, אם הוא שוכח.",
    inSystem:
      "העובד מסמן שורה תקין, לא תקין, לא רלוונטי או חלק חסר בטלפון; שורות מסוימות דורשות קודם תמונה, הערה או חתימה; הטלפון עובד גם בלי חיבור, תור כל סימון ברגע שהוא קורה, ומסנכרן קודם ומהר את נתוני הצ׳ק ליסט הקטנים, בזמן שהתמונה או הסרטון הכבדים מתרוקנים בנפרד ברקע.",
    picture: {
      kind: "film",
      src: "/videos/operations.mp4",
      poster: "/videos/operations-poster.jpg",
      caption: "הדגמה. כל מה שמוצג קיים במערכת.",
    },
    realDetail:
      "שורת צ׳ק ליסט אחת — ״אסלה תלויה, מרכז 43, גובה ברגים 32±0.5 ס״מ״ — סומנה 801 פעמים בלבד.",
  },
  {
    id: "defect-contractor",
    letter: "ז",
    title: "ליקוי שנפתח — הקבלן האחראי כבר קבוע",
    byHandToday:
      "משהו נכשל, ואתם מגלים מי אמור לתקן את זה על ידי חיוג לאנשים בעצמכם, בכל פעם מחדש, בלי שום דבר כתוב על מי שסיפרתם לו.",
    recognition: "אתם עדיין מודיעים לקבלן על ליקוי בעצמכם, בטלפון או בוואטסאפ, היום.",
    inSystem:
      "סימון שורה כלא תקין פותח ליקוי שממולא מראש בניסוח של שורת הצ׳ק ליסט עצמה; הליקוי מקבל חותמת של הקבלן שהמשרד קבע לאותו תחום באותה קומה — נקבע פעם אחת, וחל מאותו רגע בכל פעם.",
    picture: {
      kind: "real",
      src: "/plumbing/defect-contractor.jpg",
      alt: "כרטיס ליקוי עם קבלן ושלב ממולאים מראש",
      aspect: "1440 / 900",
    },
    realDetail: "188 מתוך כל הליקויים שנרשמו כבר נושאים קבלן בדרך הזאת, נקבע פעם אחת על ידי המשרד.",
  },
  {
    id: "office-report",
    letter: "ח",
    title: "המשרד רואה כל אתר, ומוסר את הדוח",
    byHandToday:
      "כשלקוח או קבלן רוצים הוכחה שבניין מוכן, אתם מכניסים תמונות והודעות למסמך ביד, מתוך צ׳אט בוואטסאפ.",
    recognition: "כבר בניתם בדיוק את המסמך הזה מתוך צ׳אט בוואטסאפ בעבר.",
    inSystem:
      "המשרד פותח מטריצה חיה — כל בניין, קומה ודירה כתא צבוע, מתעדכן אוטומטית — ומשם בונה תמונת מצב כקובץ PDF של הצ׳ק ליסט כפי שהוא עומד: סימונים, תמונות, סטטוס ליקויים, לכל היקף שמבקשים, ישר ממה שכבר נרשם.",
    picture: {
      kind: "real",
      src: "/plumbing/progress-matrix.jpg",
      alt: "מבט מגדלים — מטריצת התקדמות לפי בניין וקומה, תוויות מגדל כלליות",
      aspect: "1194 / 900",
    },
    extraPicture: {
      kind: "real",
      src: "/plumbing/report-excerpt.jpg",
      alt: "קטע מדוח PDF — סיכום עבודת קבלן",
      aspect: "1440 / 900",
    },
    realDetail:
      "4,572 מתוך עותקי הצ׳ק ליסט שהונפקו נפתחו או סומנו לפחות פעם אחת; 2,550 דוחות הופקו עד היום, על ידי 15 אנשים שונים.",
  },
];

/** The close (not a chapter) — story-plan.md section 4. Repoints the v3
 * "evidence / notDoing / closing" data onto the same three existing
 * components (Evidence.astro / WhatItDoesNot.astro / ClosingCta.astro). */
export const evidence = {
  numbers: [
    "733 הזמנות טופלו בסך הכל.",
    "255 תעודות משלוח נבדקו שורה שורה.",
    "38,070 שורות צ׳ק ליסט סומנו.",
    "188 ליקויים נושאים קבלן, מול 91 שלא.",
    "2,550 דוחות הופקו.",
  ],
  framing: "כל מספר כאן כבר הופיע בפרק שלו למעלה — כאן הם רק מצטברים יחד.",
};

export const notDoing = {
  text:
    "בלי חשבוניות, שכר, סידור עבודה או שעוני נוכחות, ספירת מלאי בזמן אמת, או צ׳אט עם ספק מובנה — ובלי מסד נתונים משותף בין שתי המערכות: הן נשארות שתי מערכות, אף פעם לא פלטפורמה אחת משולבת. הזמנות איסוף עצמי, 27% מכל ההזמנות, נסגרות במילה של אדם, בלי תמונה ובלי בדיקה שורה שורה — כי אין אספקה חיצונית לבדוק מולה.",
};

export const closing = {
  // Verbatim — story-plan.md section 4, "WhatsApp line".
  line: "כתבו לי איך אצלכם עוברת הזמנה מהשטח לרכש, או איך בדיקה חוזרת למשרד.",
  ctaLabel: "נראה מה מתאים",
};

/** First week — unchanged from v3, kept verbatim (not in this work order's scope). */
export const firstWeek = {
  steps: [
    "אתם שולחים לנו תעודת משלוח אחת, ועבודה אחת שסיימתם בשבוע האחרון.",
    "אנחנו מכניסים את החלקים שלכם ואת צ׳ק הליסט שלכם למערכת.",
    "למחרת בבוקר, העובד שלכם עובד מהטלפון, ואתם מקבלים את הדוח הראשון.",
  ],
};

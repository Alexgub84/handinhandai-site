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
 * "chapter 5/6/8" data (evidence / closing) is repointed to carry
 * story-plan.md section 4's close (scale counts, WhatsApp line)
 * instead of the retired two-service framing — same components
 * (Evidence.astro / ClosingCta.astro), new content. The "what it does not
 * do" paragraph (notDoing / WhatItDoesNot.astro) was removed per Alex's
 * ruling, 2026-12-03: irrelevant on this page.
 */
import { waLink as buildWaLink } from "./site-contact";

/** Single WhatsApp prefill text reused by every CTA on the page. */
export const waMessage = "היי אלכס, הגעתי מהעמוד על ההזמנות והבדיקות באתרים.";
export const waLink = buildWaLink(waMessage);

export const meta = {
  title:
    "מערכת ניהול לחברת אינסטלציה — הזמנות ובדיקות התקנה | HandInHandAI",
  description:
    "מערכת ניהול לחברת אינסטלציה: שמונה שלבים שבעל החברה עושה היום ביד, ומה המערכת עושה במקומו — מההזמנה ועד הבדיקה באתר.",
  canonicalPath: "/plumbing",
  ogImagePath: "/og/default.jpg",
};

/** Hero scene lines — unchanged from v3, kept verbatim (not in this work
 * order's scope). `whatWeDo` is now the page's `<h1>` (findability pass,
 * 2026-12-03, docs/seo/2026-12-03-findability-plumbing.md): reworded to
 * carry the primary query "מערכת ניהול לחברת אינסטלציה" — same element,
 * same class, zero pixel change. */
export const hero = {
  sceneLines: [
    "07:10. אתה בדרך לאתר הראשון, הטלפון על הברך.",
    "אצלך רצים כמה אתרים במקביל. מה שיעלה לך כסף זה מה שאף אחד לא רשם.",
  ],
  whatWeDo:
    "מערכת ניהול לחברת אינסטלציה: מה הזמנת ומה באמת הגיע, מה הצוות שלך התקין ומה כבר נבדק.",
  ctaLabel: "נראה איך זה עובד אצלך",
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
      "במשרד פותחים אקסל ישן, או מקלידים מחדש רשימה שמישהו זרק בוואטסאפ, ושוב מחפשים איך קוראים לפריט. וכדי להזמין בדיוק כמו בפעם הקודמת, קודם צריך למצוא את ההזמנה ההיא.",
    recognition:
      "הרשימה כבר קיימת אצלך. באקסל, בוואטסאפ, או בראש של מי שהזמין בפעם הקודמת.",
    inSystem:
      "ההזמנה נפתחת מתוך הקטלוג שלך, או משכפלים הזמנה קודמת. מי שמזמין בוחר פריטים וכמויות מרשימה, בלי להקליד מאפס.",
    picture: {
      kind: "real",
      src: "/plumbing/catalog.jpg",
      alt: "מסך הזמנה חדשה מהקטלוג, עם שמות פריטים וכמויות",
      aspect: "780 / 1456",
    },
    realDetail:
      "2,165 מתוך 2,270 שורות הזמנה נלקחו ישר מהקטלוג. ברך 110/45 מעלות לבדה מופיעה ב־77 הזמנות נפרדות.",
  },
  {
    id: "approval",
    letter: "ב",
    title: "לאיזה אתר, מאיזה ספק ומי מאשר — הכול על ההזמנה",
    byHandToday:
      "במשרד אומרים בטלפון לאיזה אתר ההזמנה יוצאת ומאיזה ספק. מי אישר אותה — זה אצל מי שבמקרה ענה. אתה מגלה את זה כשמגיעה חשבונית מספק שאתה לא זוכר שהזמנת ממנו.",
    recognition: "ועל כל הזמנה, עוד טלפון רק כדי שמישהו יגיד כן.",
    inSystem:
      "לכל הזמנה רשום לאיזה אתר היא הולכת ומאיזה ספק. בלי האישור של מי שקבעת, היא לא יוצאת לאף אחד.",
    picture: { kind: "diagram", diagram: "orderChain" },
    realDetail:
      "כל אישור רכש עובר דרך אדם אחד שאתה בוחר. 281 אישורים נרשמו כך.",
  },
  {
    id: "whatsapp-send",
    letter: "ג",
    title: "ההזמנה יוצאת לספק בוואטסאפ לבד",
    byHandToday:
      "במשרד מתקשרים לספק, או מקלידים את ההזמנה ושולחים בוואטסאפ. מכאן זה תלוי בזיכרון של מישהו: לחזור אליו אם הוא משתתק, ולהרים עוד טלפון לפני מועד האספקה רק כדי לוודא.",
    recognition: "ההזמנה נשלחה, ועכשיו צריך לרדוף אחרי הספק.",
    inSystem:
      "אחרי האישור, המערכת שולחת לספק את ההזמנה בוואטסאפ, כקובץ PDF עם הלוגו שלך. אם הספק עונה ״כן״, ההזמנה מסומנת כמאושרת בלי שאף אחד נוגע בה. לפני מועד האספקה יוצאת תזכורת, ואם המועד עבר והסחורה לא הגיעה יוצאת התראה. אף אחד לא מקליד את ההודעות האלה.",
    picture: { kind: "diagram", diagram: "messageChain" },
    realDetail: "74 פעמים ענה ספק ״כן״ ולא יותר, והמערכת רשמה את האישור בעצמה.",
  },
  {
    id: "delivery-check",
    letter: "ד",
    title: "כל שורה בתעודת המשלוח נבדקת, ומה שחסר כבר מחכה כהזמנה חדשה",
    byHandToday:
      "המשאית פורקת ונוסעת. בסוף היום מישהו יושב עם תעודת המשלוח מול ההזמנה, שורה מול שורה, בדיוק בשעה שבה הכי קל לפספס חוסר. ואם חסר משהו, רושמים מהזיכרון הזמנה חדשה או עוד שורה באקסל.",
    recognition: "בהזמנה ארוכה, לך תתפוס כל חוסר בעין.",
    inSystem:
      "מי שמקבל את הסחורה מצלם את תעודת המשלוח וסופר על אותו מסך. המערכת קוראת כל שורה ומשווה להזמנה. מה שלא הגיע, או שהגיע בכמות קטנה יותר, נאסף להזמנה חדשה לאותו ספק, בדיוק בכמות שחסרה, מוכנה לשליחה.",
    picture: {
      kind: "film",
      src: "/videos/orders.mp4",
      poster: "/videos/orders-poster.jpg",
      caption: "הדגמה. כל מה שמוצג קיים במערכת.",
    },
    realDetail:
      "255 תעודות משלוח נקראו ונבדקו כך, שורה מול שורה. מהחוסרים יצאו 48 הזמנות השלמה.",
  },
  {
    id: "site-template",
    letter: "ה",
    title: "בניין חדש נכנס, ולכל דירה יש צ׳ק ליסט משלה",
    byHandToday:
      "בניין חדש מתחיל אצלך בהעתקות. אותה תבנית אקסל, קומה אחרי קומה, דירה אחרי דירה, הכול ביד.",
    recognition: "הצ׳ק ליסט כבר שמור אצלך. ובכל דירה מעתיקים אותו מחדש.",
    inSystem:
      "את הצ׳ק ליסטים שלך מזינים פעם אחת. בבניין חדש אומרים כמה קומות וכמה דירות, ובכמה הקשות כל דירה מקבלת את הצ׳ק ליסט שלה. לפני האישור המסך מראה בדיוק לכמה דירות זה הולך. מכאן כל דירה עומדת בפני עצמה: מה סומן בה, מתי ומי סימן.",
    picture: {
      kind: "real",
      src: "/plumbing/site-templates.jpg",
      alt: "תבניות צ׳ק ליסט לפי שלב עבודה",
      aspect: "760 / 300",
    },
    realDetail:
      "16 צ׳ק ליסטים נבנו פעם אחת, ל־4 שלבי עבודה. היום הם פתוחים על 25,182 דירות ויחידות בשטח.",
  },
  {
    id: "offline-mark",
    letter: "ו",
    title: "הסימון בטלפון, עם תמונה, גם בלי קליטה",
    byHandToday:
      "העובד מסמן על דף, או זורק תמונה ושורת טקסט בוואטסאפ. במרתף אין קליטה, ושום דבר לא מגיע למשרד עד שהוא ייזכר לשלוח. אם ייזכר.",
    recognition: "הוא בדק, אבל שכח להעביר. מבחינתך, כאילו לא בדק.",
    inSystem:
      "העובד מסמן כל שורה בטלפון: תקין, לא תקין, לא רלוונטי או חלק חסר. בשורות מסוימות אי אפשר להתקדם בלי תמונה, הערה או חתימה. הטלפון עובד גם בלי קליטה ושומר כל סימון ברגע שנעשה. כשהקליטה חוזרת, הסימונים עולים ראשונים והתמונות אחריהם. העובד לא מחכה לכלום.",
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
    title: "נפתח ליקוי, ומי שאחראי לתקן כבר רשום עליו.",
    byHandToday:
      "משהו נכשל בבדיקה, ומתחילים להרים טלפונים כדי לברר מי אמור לתקן. כל פעם מאותה התחלה, ובלי שורה אחת כתובה למי הודיעו.",
    recognition: "בסוף אתה זה שמרים טלפון למי שאמור לתקן.",
    inSystem:
      "סימון שורה כ״לא תקין״ פותח ליקוי עם הנוסח של שורת הצ׳ק ליסט עצמה. הליקוי נרשם מיד על מי שאחראי לאותה עבודה באותה קומה. במשרד קובעים את זה פעם אחת, וזה חל על כל ליקוי שנפתח מכאן והלאה.",
    picture: {
      kind: "real",
      src: "/plumbing/defect-contractor.jpg",
      alt: "כרטיס ליקוי שבו האחראי לתיקון ושלב העבודה ממולאים מראש",
      aspect: "375 / 335",
    },
    realDetail: "188 ליקויים נפתחו כבר עם האחראי לתיקון רשום עליהם, לפי מה שהמשרד קבע פעם אחת.",
  },
  {
    id: "office-report",
    letter: "ח",
    title: "המשרד רואה כל אתר, ומוציא את הדוח",
    byHandToday:
      "כשלקוח או קבלן מבקש הוכחה שהבניין מוכן, מישהו אצלך במשרד חוזר לצ׳אט בוואטסאפ, דג משם תמונות והודעות, ומדביק אותן למסמך. ביד.",
    recognition: "את הדוח הזה כבר הרכבת פעם מהודעות בוואטסאפ.",
    inSystem:
      "במשרד יש מסך שמראה איפה כל דירה עומדת, והוא מתעדכן מעצמו. כשמבקשים ממך הוכחה, יוצא ממנו דוח PDF עם הסימונים, התמונות והליקויים — לדירה אחת, לקומה או לבניין שלם.",
    picture: {
      kind: "real",
      src: "/plumbing/progress-matrix.jpg",
      alt: "מטריצת התקדמות לפי בניין וקומה",
      aspect: "370 / 535",
    },
    extraPicture: {
      kind: "real",
      src: "/plumbing/report-excerpt.jpg",
      alt: "קטע מדוח PDF — סיכום עבודה לפי אחראי",
      aspect: "540 / 180",
    },
    realDetail:
      "4,572 צ׳ק ליסטים של דירות נפתחו או סומנו לפחות פעם אחת. 15 אנשים שונים הפיקו 2,550 דוחות.",
  },
];

/** The close (not a chapter) — story-plan.md section 4. Repoints the v3
 * "evidence / closing" data onto the same two existing
 * components (Evidence.astro / ClosingCta.astro). */
export const evidence = {
  numbers: [
    "733 הזמנות עברו במערכת.",
    "255 תעודות משלוח נבדקו שורה מול שורה.",
    "38,070 שורות צ׳ק ליסט סומנו.",
    "188 ליקויים נפתחו עם אחראי רשום.",
    "2,550 דוחות הופקו.",
  ],
  /* Outbound link (findability pass, 2026-12-03): the one trusted internal
   * link, to the article that already ranks on a neighbouring query. Raw
   * HTML on purpose — Astro's `{var}` interpolation escapes a plain string,
   * so Evidence.astro renders this with `set:html` instead of `{evidence.framing}`.
   * This string is fully author-controlled (not user input). */
  framing:
    'השאלה אם לבנות מערכת כזאת בהתאמה אישית או להסתפק בכלי מדף מוכן, יש לה <a href="/articles/custom-vs-off-the-shelf-construction/">מדריך נפרד</a>.',
};

export const closing = {
  // Verbatim — story-plan.md section 4, "WhatsApp line".
  line: "כתבו לי איך אצלכם עוברת הזמנה מהשטח לרכש, או איך בדיקה חוזרת למשרד.",
  ctaLabel: "נראה מה מתאים",
};

/** First week — unchanged from v3, kept verbatim (not in this work order's scope). */
export const firstWeek = {
  steps: [
    "אתה שולח לנו תעודת משלוח אחת, ועבודה אחת שהצוות שלך סיים בשבוע האחרון.",
    "אנחנו מעלים את הקטלוג שלך ואת הצ׳ק ליסט שלך.",
    "למחרת בבוקר העובד שלך מסמן מהטלפון, ואתה מקבל את הדוח הראשון.",
  ],
};

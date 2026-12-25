/**
 * The workshop on /workshops (issues #288, #292). The dates are Alex's (23 Dec
 * 2026). Every fact he has not decided is `null` and the page shows it as a
 * marked placeholder; nothing here is invented. `date` is ISO `YYYY-MM-DD`,
 * times `HH:MM`. Edit this file and rebuild; there is no live data.
 */
export interface Evening {
  date: string;
  startTime: string;
  /** null: only the start hour is shown. */
  endTime: string | null;
  /** null: no chip. */
  label: "evening" | "morning" | null;
  /** Short line under the hours; null: no line. */
  note: string | null;
  soldOut: boolean;
  /** Places sold outside the site; taken off the server's seat count. None if not given. */
  heldByHand?: number;
  /** The online preparation meeting; null or not given: no time decided. */
  prep?: { date: string; startTime: string } | null;
}

export interface Workshop {
  /** In the order shown. A past date is hidden by the page itself. */
  evenings: Evening[];
  /** null: the drawn placeholder. Set: the video plays in the same frame. */
  videos: { build: string | null; talk: string | null };
  venue: string | null;
  seats: number | null;
  priceIls: number | null;
  cancellation: string | null;
  /** null: a purchase press shows the thank-you block. Set: the buttons link here. */
  paymentUrl: string | null;
}

export const workshop: Workshop = {
  evenings: [
    { date: "2026-12-27", startTime: "17:00", endTime: null, label: null, note: null, soldOut: true },
    { date: "2026-12-30", startTime: "17:00", endTime: "21:00", label: "evening", note: "מקומות אחרונים", soldOut: false },
    { date: "2027-01-06", startTime: "10:00", endTime: "14:00", label: "morning", note: null, soldOut: false },
    { date: "2027-01-13", startTime: "17:00", endTime: null, label: null, note: null, soldOut: false },
  ],
  videos: { build: null, talk: null },
  venue: null,
  seats: 10,
  priceIls: 890,
  cancellation: null,
  paymentUrl: null,
};

/** The "what you take home" block inside the why section. */
export const takeHome = {
  title: "ומה אתם לוקחים הביתה",
  items: [
    { title: "התקנה מסודרת", text: "מתקינים ביחד את כל מה שצריך, והלפטופ שלכם מוכן לעבודה" },
    { title: "הסקילים שלי", text: "הסקילים שאני עובד איתם כל יום, מותקנים אצלכם" },
    { title: "סטרטר מוכן", text: "פרויקט מוכן שאני נותן לכם, ועליו בונים את המערכת" },
    { title: "שיטות העבודה שלי", text: "איך אני עובד מול קלוד קוד בפועל, מהאפיון ועד הבדיקות" },
    { title: "השירותים שאני ממליץ עליהם", text: "שירותים שאני עובד איתם בעצמי. לבסיסיים נרשמים ביחד במפגש ההכנה" },
    { title: "איך בונים אפליקציה", text: "מהרעיון ועד מערכת שעולה לאוויר, שלב שלב" },
  ],
  after: "עם מה שלמדתם והתקנתם אתם ממשיכים לבד, ובונים לעסק מערכות שעובדות באמת מול לקוחות.",
};

/** The words of the sign-up form and its states (issue #306). Not in the drawing yet. */
export const signupText = {
  title: "פרטים להרשמה",
  labels: {
    name: "שם מלא",
    phone: "טלפון נייד",
    email: "אימייל",
    date: "תאריך",
    consent: "אפשר לשלוח לי הודעות וואטסאפ על הסדנה",
  },
  privacy: "מה נשמר ולמה",
  submit: "שליחת ההרשמה",
  sending: "שולח...",
  retry: "לנסות שוב",
  errors: {
    name: "כתבו שם מלא, באותיות בלבד",
    phone: "כתבו מספר נייד ישראלי, למשל 0501234567",
    email: "כתובת האימייל לא תקינה",
    dateId: "התאריך הזה לא פתוח להרשמה. בחרו תאריך אחר",
    full: "התאריך הזה מלא. בחרו תאריך אחר",
    consent: "כדי להירשם צריך לאשר הודעות וואטסאפ",
    failed: "ההרשמה לא נשלחה. הפרטים שכתבתם נשארו בטופס.",
  },
  success: {
    title: "ההרשמה נקלטה",
    /* The picked day follows the last letter: "ל" + "יום רביעי 30.12". */
    lead: "קיבלתי את ההרשמה שלכם ל",
    next: "אכתוב לכם בוואטסאפ עם ההמשך.",
  },
};

/** Invented example clients shown on the CRM figure. */
export const exampleClients = [
  { name: "סטודיו לעיצוב", next: "לשלוח הצעת מחיר", status: "לחזור היום", tone: "today" },
  { name: "קליניקה בצפון", next: "פגישה ביום שלישי", status: "נקבעה פגישה", tone: "meeting" },
  { name: "חנות פרחים", next: "ההצעה נשלחה אתמול", status: "מחכים לתשובה", tone: "waiting" },
  { name: "משרד רואי חשבון", next: "העבודה התחילה", status: "לקוח פעיל", tone: "active" },
] as const;

// The process, what is included, what to bring and the questions: one source
// for the page and for `/api/workshops/facts`, which Sasha reads (issue #319).
export const workshopName = "סדנת קלוד קוד לבעלי עסקים";
export const priceIncludesVat = true;
export const included = ["מפגש הכנה אונליין, שעה (חובה)", "אפיון למערכת שלכם, שאני עובר עליו", "הסדנה עצמה", "ההוראות לכל שלב", "שעה איתי אחד על אחד, אונליין", "קבוצת וואטסאפ של המשתתפים, ואני עונה שם"];

/** The timeline, before the evening. */
export const before = [
  { title: "מפגש הכנה אונליין, שעה", text: "המפגש הזה חובה. נרשמים ביחד לשירותים הבסיסיים, מתקינים הכול ובודקים שזה עובד אצלכם. ככה בסדנה מתחילים ישר לבנות" },
  { title: "כותבים אפיון, ואני עובר עליו", text: "אני נותן הוראות איך לכתוב אפיון, מסמך שמתאר מה המערכת שלכם צריכה לעשות. אתם כותבים ושולחים לי, ואני מחזיר עם שאלות או עם תיקונים, כדי שההוראות שתתנו לקלוד קוד בסדנה יהיו מדויקות" },
];
export const during = [
  { title: "מספרים לקלוד על העסק", text: "הוא שואל, אתם עונים. מאיפה מגיעים לקוחות, מה קורה איתם ואיפה הם הולכים לאיבוד" },
  { title: "מחליטים מה בונים", text: "מאשרים תוכנית קצרה. מה נכנס עכשיו ומה מחכה לפעם אחרת" },
  { title: "בונים", text: "קלוד כותב את הקוד, ואתם רואים את המערכת נבנית על המסך שלכם" },
  { title: "בודקים", text: "מוסיפים לקוח, משנים, מוחקים. מה שלא עובד מתקנים במקום" },
  { title: "מעלים לאוויר", text: "המערכת מקבלת כתובת, ואתם נכנסים אליה מהטלפון" },
];
export const after = [
  { title: "שעה איתי אחד על אחד, אונליין", text: "עוברים ביחד על המערכת שלכם, סוגרים מה שנשאר ומכניסים לקוחות אמיתיים. ובקבוצת הוואטסאפ של המשתתפים אני ממשיך לענות ולשלוח עוד מידע" },
];

// The subscription price (Pro, monthly billing) was read on claude.com on 2026-12-23.
export const bring = ["לפטופ ומטען. על הלפטופ כבר מותקן מה שהתקנו במפגש ההכנה", "מנוי בתשלום לקלוד. המנוי הבסיסי, פרו, עולה 59 שקלים בחודש. הוא לא כלול במחיר ומשלמים עליו ישירות לאנתרופיק."];

export const faqs = [
  { slug: "no-code", q: "אפשר לבנות אפליקציה בלי לדעת קוד?", a: "בשביל זה הסדנה. את הקוד כותב קלוד קוד. אתם עונים על שאלות, מאשרים תוכנית ובודקים שהמערכת עושה מה שצריך." },
  { slug: "claude-code", q: "מה זה קלוד קוד?", a: "כלי בינה מלאכותית של חברת אנתרופיק. כותבים לו בעברית רגילה מה צריך, והוא כותב את הקוד ובונה. בסדנה אתם עובדים איתו על הלפטופ שלכם." },
  { slug: "not-finished", q: "מה אם לא אספיק לסיים בסדנה?", a: "יש עוד שעה איתי, אחד על אחד, ויש קבוצה. סוגרים ביחד מה שנשאר." },
  { slug: "real-customers", q: "אפשר להכניס את הלקוחות האמיתיים שלי?", a: "בסדנה עובדים עם לקוחות לדוגמה. בשעה שלנו אחד על אחד עוברים על המערכת ביחד, ואז מכניסים את הלקוחות שלכם." },
  { slug: "ready-made", q: "למה לא לקנות מערכת מוכנה?", a: "יש מערכות מוכנות טובות, ואם צריך חשבוניות ומלאי עדיף לקחת אחת כזאת. בסדנה אתם בונים לפי איך שהעסק שלכם עובד, ויודעים לשנות את זה אחר כך." },
  { slug: "running-cost", q: "כמה עולה להחזיק את המערכת אחרי הסדנה?", a: "המערכת יושבת על אחסון ועל כמה שירותים, והם בתשלום חודשי. משלמים אותו ישירות לספקים, והוא לא כלול במחיר הסדנה. את הסכומים המדויקים אני נותן לכם לפני הסדנה." },
];
/** Asked only with the cancellation terms as its answer. */
export const cancelQuestion = "ואם אצטרך לבטל?";

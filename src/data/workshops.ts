/**
 * The workshop on /workshops (issues #288, #292). The dates, hours, price, seats,
 * place, cancellation terms and online meetings are kept in Sasha and reach the
 * site through `workshop-dates.generated.ts`, rewritten by each production build
 * (issue #325): change them there, not here. Every fact not decided is `null`
 * and the page shows it as a marked placeholder; nothing here is invented.
 * `date` is ISO `YYYY-MM-DD`, times `HH:MM`. The rest is edited in this file.
 */
import { cancellation, evenings, priceIls, seats, venue } from "./workshop-dates.generated.ts";

/** Shown on a date: at the build, and from the live count (issue #327). */
export const placesText = { last: "מקומות אחרונים", full: "נגמרו המקומות" };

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
  evenings,
  videos: { build: null, talk: null },
  venue,
  seats,
  priceIls,
  cancellation,
  paymentUrl: null,
};

/** The "what lets you keep building" list under "what you get". */
export const takeHome = {
  title: "ומה שמאפשר לכם להמשיך לבנות לבד",
  items: [
    { title: "קוד התחלתי", text: "הקוד שלי שממנו מתחילים לבנות" },
    { title: "הסקילים וההוראות שלי לקלוד קוד", text: "אלה שאני עובד איתם בעצמי כמפתח" },
    { title: "מדריך לבנייה נכונה", text: "איך בונים את המערכת ואיך מחברים אליה את השירותים" },
  ],
};

/** The words of the sign-up form and its states (issue #306). Not in the drawing yet. */
export const signupText = {
  title: "פרטים להרשמה",
  /* Read by screen readers only: the close button is an icon. */
  close: "סגירה",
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
  { name: "משרד רואי חשבון", next: "העבודה התחילה", status: "לקוח פעיל", tone: "active" },
] as const;

// The process, what is included, what to bring and the questions: one source
// for the page and for `/api/workshops/facts`, which Sasha reads (issue #319).
export const workshopName = "סדנת קלוד קוד לבעלי עסקים";
export { priceIncludesVat } from "./workshop-dates.generated.ts";
export const included = ["מפגש הכנה אונליין, שעה (חובה)", "אפיון למערכת שלכם שאני עובר עליו", "הסדנה עצמה", "שעה איתי אחד על אחד, אונליין", "קוד התחלתי, הסקילים, ההוראות והמדריך", "קהילת וואטסאפ"];

/** The steps under "how it works". The page adds the group size to the workshop's title. */
export const before = [
  { title: "מפגש הכנה אונליין, שעה", text: "מתקינים את כל הכלים ואני מסביר איך כותבים אפיון, מסמך שמתאר מה המערכת צריכה לעשות. אתם כותבים, אני עובר על זה ואנחנו מדייקים את ההיקף למה שאפשר לבנות בסדנה. אם כבר התחלתם לבנות, תביאו את מה שיש. אני עובר גם עליו לפני הסדנה ומחליטים יחד איך ממשיכים אותו על הקוד ההתחלתי שלי." },
];
export const during = [
  { title: "הסדנה, פנים אל פנים", text: "כל אחד בונה את המערכת של העסק שלו עם קלוד קוד ואני מדריך כל אחד. באים עם לפטופ ומטען." },
];
export const after = [
  { title: "שעה אחד על אחד, אונליין", text: "עוברים יחד על מה שנשאר כדי להשלים את הבנייה ואני מסביר איך להמשיך מכאן." },
  { title: "קהילת וואטסאפ לבעלי עסקים שבונים לעצמם", text: "אתם מצטרפים לקהילה של בעלי עסקים שבונים מערכות לעצמם. בקהילה אני ממליץ, נותן כלים ועונה על שאלות." },
];

// The subscription price (Pro, monthly billing) was read on claude.com on 2026-12-23.
export const bring = ["לפטופ ומטען. על הלפטופ כבר מותקן מה שהתקנו במפגש ההכנה", "מנוי בתשלום לקלוד. המנוי הבסיסי, פרו, עולה 59 שקלים בחודש. הוא לא כלול במחיר ומשלמים עליו ישירות לאנתרופיק."];

export const faqs = [
  { slug: "own-project", q: "כבר התחלתי לבנות עם קלוד קוד. אפשר לבוא עם מה שיש לי?", a: "כן, רק שאני צריך לעבור עליו לפני הסדנה, יחד עם האפיון. מחליטים יחד איך ממשיכים אותו על הקוד ההתחלתי שלי. את הקוד הזה מקבלים כולם, גם מי שבא עם פרויקט." },
  { slug: "no-code", q: "אף פעם לא כתבתי קוד. אני אסתדר?", a: "בשביל זה הסדנה. את הקוד כותב קלוד קוד ואתם לומדים איך להנחות אותו ולבדוק מה יצא." },
  { slug: "videos", q: "יש סרטונים בחינם, אז למה לבוא?", a: "כי פה יש לכם אותי. סרטון לא רואה את המסך שלכם ואני כן." },
  { slug: "not-finished", q: "מה אם לא אספיק לסיים בסדנה?", a: "יש את השעה שלנו אחד על אחד ויש את הקהילה. משלימים את מה שנשאר." },
  { slug: "running-cost", q: "מה עוד עולה חוץ מהמחיר?", a: "מנוי בתשלום לקלוד, 59 שקלים בחודש במנוי הבסיסי. בנוסף יש אחסון ושירותים למערכת שלכם בתשלום חודשי. משלמים ישירות לספקים ואת הסכומים המדויקים אני נותן לכם לפני הסדנה." },
];
/** Asked only with the cancellation terms as its answer. */
export const cancelQuestion = "ואם אצטרך לבטל?";

/** Under each purchase button, only while there is no payment link. */
export const nothingPaidNote = "בעמוד הזה לא משלמים. אחרי ההרשמה אכתוב לכם בוואטסאפ עם ההמשך.";

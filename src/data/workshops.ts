/**
 * The workshop on /workshops (issue #288). Everything Alex has not decided is
 * `null` and the page shows it as a marked placeholder; nothing here is
 * invented. `date` is ISO `YYYY-MM-DD`, times `HH:MM`. Edit this file and
 * rebuild; there is no live data.
 */
export interface Workshop {
  date: string | null;
  startTime: string | null;
  endTime: string | null;
  venue: string | null;
  seats: number | null;
  priceIls: number | null;
  cancellation: string | null;
  /** null: a seat button opens WhatsApp. Set: the button links here. */
  paymentUrl: string | null;
}

export const workshop: Workshop = {
  date: null,
  startTime: null,
  endTime: null,
  venue: null,
  seats: null,
  priceIls: null,
  cancellation: null,
  paymentUrl: null,
};

/** Invented example clients shown on the CRM card and on step 3. */
export const exampleClients = [
  { name: "סטודיו לעיצוב", next: "לחזור היום עם הצעת מחיר", status: "לחזור היום", tone: "today" },
  { name: "קליניקה בצפון", next: "פגישה ביום שלישי", status: "נקבעה פגישה", tone: "meeting" },
  { name: "חנות פרחים", next: "ההצעה נשלחה אתמול", status: "מחכים לתשובה", tone: "waiting" },
  { name: "משרד רואי חשבון", next: "העבודה התחילה", status: "לקוח פעיל", tone: "active" },
] as const;

export const steps = [
  { title: "ראיון", text: "Claude שואל על העסק, שאלה אחת בכל פעם" },
  { title: "תוכנית", text: "מחליטים מה נכנס לגרסה הראשונה ומה לא" },
  { title: "בנייה", text: "המערכת נבנית ורצה על המחשב שלכם" },
  { title: "בדיקה בדפדפן", text: "לוחצים על הכול כמו משתמש, בלי לקרוא קוד" },
  { title: "עלייה לאוויר", text: "כתובת ברשת וכניסה רק עם המייל שלכם" },
  { title: "בדיקות ואבטחה", text: "שיחה נפרדת שבודקת את מה שהראשונה בנתה" },
] as const;

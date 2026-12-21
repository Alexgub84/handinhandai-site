import type { Workshop, WorkshopsSettings } from "../data/workshops";

export interface WorkshopCardView {
  id: string;
  /** Card heading, e.g. "מתחילים, ערב". */
  title: string;
  /** Text of the form's workshop <option>: title plus date when set. */
  option: string;
  dateText: string | null;
  timeText: string | null;
  /** Card header slot: the "not yet open" label on a closed card, the price on an open one. */
  priceSlot: string | null;
  action: { kind: "link"; href: string } | { kind: "form" } | { kind: "none" };
}

export interface WorkshopsView {
  cards: WorkshopCardView[];
  venueLine: string | null;
  addressLine: string | null;
  seatsLine: string | null;
  /** Only the price lines whose settings are set; empty array hides the whole price section. */
  priceLines: string[];
}

const TRACK = { beginners: "מתחילים", advanced: "מתקדמים" } as const;
const EDITION = { evening: "ערב", morning: "בוקר" } as const;
const NOT_OPEN = "עוד לא נפתח להרשמה";

const dateFormat = new Intl.DateTimeFormat("he-IL", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

function card(w: Workshop, price: number | null): WorkshopCardView {
  const title = w.edition ? `${TRACK[w.track]}, ${EDITION[w.edition]}` : TRACK[w.track];
  // shortcut: a date must be a valid ISO string, a bad one throws at build; upgrade if settings ever come from outside the repo.
  const dateText = w.date ? dateFormat.format(new Date(`${w.date}T00:00:00Z`)).replace(/^(?!יום)/, "יום ") : null;
  const timeText = w.startTime && w.endTime ? `${w.startTime} עד ${w.endTime}` : null;
  const action: WorkshopCardView["action"] = !w.open
    ? { kind: "none" }
    : w.paymentUrl
      ? { kind: "link", href: w.paymentUrl }
      : { kind: "form" };
  return {
    id: w.id,
    title,
    option: dateText ? `${title}, ${dateText}` : title,
    dateText,
    timeText,
    priceSlot: !w.open ? NOT_OPEN : price === null ? null : `${price} ש״ח`,
    action,
  };
}

export function buildWorkshopsView(s: WorkshopsSettings): WorkshopsView {
  const priceLines: string[] = [];
  if (s.price !== null) priceLines.push(`${s.price} ש״ח למשתתף. המחיר סופי.`);
  if (s.earlyPrice !== null && s.earlySeats !== null) {
    priceLines.push(`${s.earlyPrice} ש״ח ל-${s.earlySeats} הנרשמים הראשונים בכל סדנה.`);
  }
  if (s.workshops.some((w) => w.open && w.paymentUrl)) {
    priceLines.push("תשלום מאובטח בכרטיס אשראי או בביט. קבלה נשלחת למייל.");
  }
  return {
    cards: s.workshops.map((w) => card(w, s.price)),
    venueLine: s.venue.area === null ? null : `באזור ${s.venue.area}`,
    addressLine: s.venue.address === null ? null : `הכתובת: ${s.venue.address}`,
    seatsLine: s.seatsPerWorkshop === null ? null : `עד ${s.seatsPerWorkshop} משתתפים בכל סדנה.`,
    priceLines,
  };
}

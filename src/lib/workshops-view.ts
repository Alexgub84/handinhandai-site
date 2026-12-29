import { nothingPaidNote, takeHome, type Workshop } from "../data/workshops";

export interface Fact {
  text: string;
  /** true while Alex has not set the fact; the page marks it. */
  placeholder: boolean;
}

export interface EveningView {
  /** ISO date: the radio value and the end of the purchase label. */
  key: string;
  day: string;
  hours: string;
  label: string | null;
  note: string | null;
  soldOut: boolean;
  picked: boolean;
}

export interface WorkshopView {
  evenings: EveningView[];
  venue: Fact;
  seats: Fact;
  price: Fact;
  cancellation: Fact;
  paymentUrl: string | null;
  nothingPaidNote: string | null;
  takeHome: typeof takeHome;
}

const NOT_SET = "עוד לא נקבע";
const LABELS = { evening: "ערב", morning: "בוקר" } as const;

const fact = (value: string | null, missing: string = NOT_SET): Fact =>
  value === null ? { text: missing, placeholder: true } : { text: value, placeholder: false };

const weekday = new Intl.DateTimeFormat("he-IL", { weekday: "long", timeZone: "UTC" });

function dayText(iso: string): string {
  // shortcut: a date must be a valid ISO string, a bad one throws at build; upgrade if settings ever come from outside the repo.
  const date = new Date(`${iso}T00:00:00Z`);
  return `${weekday.format(date)} ${date.getUTCDate()}.${date.getUTCMonth() + 1}`;
}

/** The day of a `Date` as the visitor's calendar has it, `YYYY-MM-DD`. */
export function localIsoDate(now: Date): string {
  const two = (n: number): string => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
}

/** Entries dated today or later. */
export const dropPast = <T extends { date: string }>(entries: T[], today: string): T[] =>
  entries.filter((e) => e.date >= today);

export function buildWorkshopView(w: Workshop): WorkshopView {
  const pick = w.evenings.findIndex((e) => !e.soldOut);
  return {
    evenings: w.evenings.map((e, i) => ({
      key: e.date,
      day: dayText(e.date),
      hours: e.endTime ? `${e.startTime} עד ${e.endTime}` : e.startTime,
      label: e.label && LABELS[e.label],
      note: e.note,
      soldOut: e.soldOut,
      picked: i === pick,
    })),
    venue: fact(w.venue),
    seats: fact(w.seats === null ? null : `עד ${w.seats} משתתפים`),
    price: fact(w.priceIls === null ? null : `${w.priceIls} שקלים, כולל מע״מ`),
    cancellation: fact(w.cancellation, "תנאי הביטול עוד לא נקבעו"),
    paymentUrl: w.paymentUrl,
    nothingPaidNote: w.paymentUrl === null ? nothingPaidNote : null,
    takeHome,
  };
}

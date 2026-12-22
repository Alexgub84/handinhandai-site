import type { Workshop } from "../data/workshops";

export interface Fact {
  text: string;
  /** true while Alex has not set the fact; the page marks it. */
  placeholder: boolean;
}

export interface WorkshopView {
  dateTime: Fact;
  venue: Fact;
  seats: Fact;
  price: Fact;
  cancellation: Fact;
  /** Target of the seat buttons. */
  seatHref: string;
}

const NOT_SET = "טרם נקבע";

const fact = (value: string | null, missing: string = NOT_SET): Fact =>
  value === null ? { text: missing, placeholder: true } : { text: value, placeholder: false };

const dateFormat = new Intl.DateTimeFormat("he-IL", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

function dateTimeText(w: Workshop): string | null {
  if (!w.date) return null;
  // shortcut: a date must be a valid ISO string, a bad one throws at build; upgrade if settings ever come from outside the repo.
  const date = dateFormat.format(new Date(`${w.date}T00:00:00Z`)).replace(/^(?!יום)/, "יום ");
  return w.startTime && w.endTime ? `${date}, ${w.startTime} עד ${w.endTime}` : date;
}

export function buildWorkshopView(w: Workshop, whatsappUrl: string): WorkshopView {
  return {
    dateTime: fact(dateTimeText(w)),
    venue: fact(w.venue),
    seats: fact(w.seats === null ? null : String(w.seats)),
    price: fact(w.priceIls === null ? null : `${w.priceIls} ש״ח`),
    cancellation: fact(w.cancellation, "תנאי הביטול טרם נקבעו"),
    seatHref: w.paymentUrl ?? whatsappUrl,
  };
}

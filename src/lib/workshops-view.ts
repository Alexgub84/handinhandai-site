import type { WorkshopsSettings } from "../data/workshops";

export interface WorkshopCardView {
  id: string;
  title: string;
  option: string;
  dateText: string | null;
  timeText: string | null;
  priceSlot: string | null;
  action: { kind: "link"; href: string } | { kind: "form" } | { kind: "none" };
}

export interface WorkshopsView {
  cards: WorkshopCardView[];
  venueLine: string | null;
  addressLine: string | null;
  seatsLine: string | null;
  priceLines: string[];
}

export function buildWorkshopsView(_settings: WorkshopsSettings): WorkshopsView {
  return { cards: [], venueLine: null, addressLine: null, seatsLine: null, priceLines: [] };
}

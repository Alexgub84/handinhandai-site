// Written by scripts/fetch-workshop-dates.mjs on a production build. The committed
// copy is a snapshot for every other build and for the tests: do not refresh it.
import type { Evening } from './workshops.ts';

export const evenings: Evening[] = [
  { "date": "2026-12-27", "startTime": "17:00", "endTime": null, "label": null, "note": null, "soldOut": true },
  { "date": "2026-12-30", "startTime": "17:00", "endTime": "21:00", "label": "evening", "note": "מקומות אחרונים", "soldOut": false },
  { "date": "2027-01-06", "startTime": "10:00", "endTime": "14:00", "label": "morning", "note": null, "soldOut": false },
  { "date": "2027-01-13", "startTime": "17:00", "endTime": null, "label": null, "note": null, "soldOut": false }
];
export const seats: number | null = 10;
export const priceIls: number | null = 890;
export const priceIncludesVat = true;
export const venue: string | null = null;
export const cancellation: string | null = null;

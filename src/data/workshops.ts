/**
 * Settings for the /workshops sign-up page (issue #288). Everything Alex has
 * not decided is `null` and the page hides that line; nothing here is
 * invented. Dates are ISO `YYYY-MM-DD`, times `HH:MM`. Edit this file and
 * rebuild; there is no live data.
 *
 * Business details for the page footer are NOT here: they come from `legal`
 * and `siteContact` in site-contact.ts (manager ruling 4, 21 Dec 2026).
 */
export type WorkshopTrack = "beginners" | "advanced";
export type WorkshopEdition = "evening" | "morning";

export interface Workshop {
  id: string;
  track: WorkshopTrack;
  /** null for an entry that has no edition yet (the advanced track). */
  edition: WorkshopEdition | null;
  date: string | null;
  startTime: string | null;
  endTime: string | null;
  open: boolean;
  /** null: a seat request goes to Alex on WhatsApp. Set: the button links here. */
  paymentUrl: string | null;
}

export interface WorkshopsSettings {
  workshops: Workshop[];
  venue: { area: string | null; address: string | null };
  price: number | null;
  earlyPrice: number | null;
  earlySeats: number | null;
  seatsPerWorkshop: number | null;
  /** true while the syllabus block is a placeholder; the page must not go live with it. */
  syllabusPlaceholder: boolean;
}

export const workshopsSettings: WorkshopsSettings = {
  workshops: [
    {
      id: "beginners-evening",
      track: "beginners",
      edition: "evening",
      // provisional, not booked: the plan's pick, 6 Jan 2027. Which date is the evening is the manager's placement, not Alex's.
      date: "2027-01-06",
      startTime: "18:00",
      endTime: "21:00",
      open: true,
      paymentUrl: null,
    },
    {
      id: "beginners-morning",
      track: "beginners",
      edition: "morning",
      // provisional, not booked: the plan's pick, 7 Jan 2027.
      date: "2027-01-07",
      startTime: "09:30",
      endTime: "12:30",
      open: true,
      paymentUrl: null,
    },
    {
      id: "advanced",
      track: "advanced",
      edition: null,
      date: null,
      startTime: null,
      endTime: null,
      open: false,
      paymentUrl: null,
    },
  ],
  // provisional, not booked: no room is booked, so no exact address.
  venue: { area: "רמת גן / תל אביב", address: null },
  // provisional, not decided: the plan's pick, may go higher.
  price: 590,
  earlyPrice: null,
  earlySeats: null,
  seatsPerWorkshop: null,
  syllabusPlaceholder: true,
};

import { test, expect } from "@playwright/test";
import { workshopsSettings, type WorkshopsSettings } from "../src/data/workshops";
import { buildWorkshopsView } from "../src/lib/workshops-view";

const SET = workshopsSettings;
const WITH_PAYMENT: WorkshopsSettings = {
  ...SET,
  workshops: SET.workshops.map((w) => (w.id === "beginners-evening" ? { ...w, paymentUrl: "https://pay.example/evening" } : w)),
};
const FULL: WorkshopsSettings = { ...SET, price: 590, earlyPrice: 490, earlySeats: 10, seatsPerWorkshop: 20 };
const text = (v: ReturnType<typeof buildWorkshopsView>): string =>
  [v.venueLine, v.addressLine, v.seatsLine, ...v.priceLines].filter(Boolean).join("\n");

test.describe("workshops view model", () => {
  test("null price hides the price lines", () => {
    const v = buildWorkshopsView({ ...FULL, price: null });
    expect(v.priceLines.join("\n")).not.toContain("למשתתף");
    expect(buildWorkshopsView(FULL).priceLines.join("\n")).toContain("590");
  });

  test("null early price hides the early-price line", () => {
    expect(buildWorkshopsView({ ...FULL, earlyPrice: null }).priceLines.join("\n")).not.toContain("490");
    expect(buildWorkshopsView({ ...FULL, earlySeats: null }).priceLines.join("\n")).not.toContain("490");
    expect(buildWorkshopsView(FULL).priceLines.join("\n")).toContain("490 ש״ח ל-10 הנרשמים הראשונים");
  });

  test("null seats hides the participants line", () => {
    expect(buildWorkshopsView({ ...FULL, seatsPerWorkshop: null }).seatsLine).toBeNull();
    expect(buildWorkshopsView(FULL).seatsLine).toBe("עד 20 משתתפים בכל סדנה.");
  });

  test("payment line shows only when an open workshop has paymentUrl", () => {
    expect(buildWorkshopsView(SET).priceLines.join("\n")).not.toContain("ביט");
    expect(buildWorkshopsView(WITH_PAYMENT).priceLines.join("\n")).toContain("ביט");
    const closedOnly: WorkshopsSettings = {
      ...SET,
      workshops: SET.workshops.map((w) => ({ ...w, paymentUrl: "https://pay.example/x", open: false })),
    };
    expect(buildWorkshopsView(closedOnly).priceLines.join("\n")).not.toContain("ביט");
  });

  test("advanced card has no button", () => {
    const adv = buildWorkshopsView(SET).cards.find((c) => c.id === "advanced");
    expect(adv?.action).toEqual({ kind: "none" });
    expect(adv?.priceSlot).toBeTruthy();
  });

  test("paymentUrl switches the button to a link to that URL", () => {
    const cards = buildWorkshopsView(WITH_PAYMENT).cards;
    expect(cards.find((c) => c.id === "beginners-evening")?.action).toEqual({ kind: "link", href: "https://pay.example/evening" });
    expect(cards.find((c) => c.id === "beginners-morning")?.action).toEqual({ kind: "form" });
  });

  test("a null setting never leaves a bracket or empty line", () => {
    const empty: WorkshopsSettings = {
      ...SET,
      venue: { area: null, address: null },
      price: null,
      earlyPrice: null,
      earlySeats: null,
      seatsPerWorkshop: null,
    };
    const v = buildWorkshopsView(empty);
    expect(v.venueLine).toBeNull();
    expect(v.addressLine).toBeNull();
    expect(v.priceLines).toEqual([]);
    expect(text(v)).not.toMatch(/[\[\]]/);
  });

  test("dates format to Hebrew from ISO", () => {
    const c = buildWorkshopsView(SET).cards.find((x) => x.id === "beginners-evening");
    expect(c?.dateText).toBe("יום רביעי, 6 בינואר 2027");
    expect(c?.timeText).toBe("18:00 עד 21:00");
  });
});

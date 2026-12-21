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

test.describe("/workshops page", () => {
  test("page is noindex", async ({ page }) => {
    await page.goto("/workshops");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  });

  test("no bracket character renders anywhere in main", async ({ page }) => {
    await page.goto("/workshops");
    const main = (await page.locator("main").first().innerText()) + (await page.locator(".ws-page").innerText());
    expect(main).not.toMatch(/[\[\]]/);
  });

  test("advanced card has no button and says it is not open", async ({ page }) => {
    await page.goto("/workshops");
    const card = page.locator('[data-ws-card="advanced"]');
    await expect(card).toContainText("עוד לא נפתח להרשמה");
    await expect(card.locator("button, a")).toHaveCount(0);
  });

  test("viewport meta has no user-scalable or maximum-scale", async ({ page }) => {
    await page.goto("/workshops");
    const content = (await page.locator('meta[name="viewport"]').getAttribute("content")) ?? "";
    expect(content).not.toMatch(/user-scalable|maximum-scale/);
  });

  test("inputs are at least 16px at 390px width", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/workshops");
    await page.locator("[data-ws-pick]").first().click();
    const sizes = await page.locator(".ws-page input, .ws-page select, .ws-page textarea").evaluateAll((els) =>
      els.map((e) => parseFloat(getComputedStyle(e).fontSize)),
    );
    expect(sizes.length).toBeGreaterThan(0);
    for (const s of sizes) expect(s).toBeGreaterThanOrEqual(16);
  });

  test("interactive elements have touch-action manipulation", async ({ page }) => {
    await page.goto("/workshops");
    const bad = await page
      .locator(".ws-page a, .ws-page button, .ws-page input, .ws-page select, .ws-page summary")
      .evaluateAll((els) => els.filter((e) => getComputedStyle(e).touchAction !== "manipulation").length);
    expect(bad).toBe(0);
  });

  test("form validates, then submit opens wa.me with the workshop named", async ({ page }) => {
    await page.goto("/workshops");
    await page.locator('[data-ws-pick="beginners-morning"]').click();
    await expect(page.locator("#ws-name")).toBeFocused();
    await expect(page.locator("#ws-workshop")).toHaveValue("beginners-morning");
    // failure side: empty submit shows both errors and opens nothing
    let opened = false;
    page.context().on("page", () => (opened = true));
    await page.locator(".ct-submit").click();
    await expect(page.locator('[data-err="name"]')).toBeVisible();
    await expect(page.locator('[data-err="phone"]')).toBeVisible();
    expect(opened).toBe(false);
    await page.locator("#ws-name").fill("דנה כהן");
    await page.locator("#ws-phone").fill("050-123-4567");
    const [popup] = await Promise.all([page.waitForEvent("popup"), page.locator(".ct-submit").click()]);
    expect(popup.url()).toMatch(/^https:\/\/wa\.me\/972546340926/);
    const msg = decodeURIComponent(new URL(popup.url()).searchParams.get("text") ?? "");
    expect(msg).toContain("מתחילים, בוקר");
    expect(msg).toContain("דנה כהן");
  });
});

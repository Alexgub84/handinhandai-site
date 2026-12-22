import { test, expect } from "@playwright/test";
import { workshop, type Workshop } from "../src/data/workshops";
import { buildWorkshopView } from "../src/lib/workshops-view";

const WA = "https://wa.me/972546340926?text=x";
const EMPTY: Workshop = {
  date: null,
  startTime: null,
  endTime: null,
  venue: null,
  seats: null,
  priceIls: null,
  cancellation: null,
  paymentUrl: null,
};
const missing = { text: "טרם נקבע", placeholder: true };

test.describe("workshop view model", () => {
  test("nothing is set in the shipped data", () => {
    expect(workshop).toEqual(EMPTY);
  });

  test("every null fact shows the marked placeholder", () => {
    const v = buildWorkshopView(EMPTY, WA);
    expect(v.dateTime).toEqual(missing);
    expect(v.venue).toEqual(missing);
    expect(v.seats).toEqual(missing);
    expect(v.price).toEqual(missing);
    expect(v.cancellation).toEqual({ text: "תנאי הביטול טרם נקבעו", placeholder: true });
    expect(v.seatHref).toBe(WA);
  });

  test("each filled fact shows its value and drops the placeholder", () => {
    const set = (part: Partial<Workshop>) => buildWorkshopView({ ...EMPTY, ...part }, WA);
    expect(set({ date: "2027-01-06", startTime: "18:00", endTime: "21:00" }).dateTime).toEqual({
      text: "יום רביעי, 6 בינואר 2027, 18:00 עד 21:00",
      placeholder: false,
    });
    expect(set({ date: "2027-01-06" }).dateTime).toEqual({ text: "יום רביעי, 6 בינואר 2027", placeholder: false });
    expect(set({ startTime: "18:00", endTime: "21:00" }).dateTime).toEqual(missing);
    expect(set({ venue: "תל אביב" }).venue).toEqual({ text: "תל אביב", placeholder: false });
    expect(set({ seats: 10 }).seats).toEqual({ text: "10", placeholder: false });
    expect(set({ priceIls: 700 }).price).toEqual({ text: "700 ש״ח", placeholder: false });
    expect(set({ cancellation: "ביטול עד יומיים לפני" }).cancellation).toEqual({
      text: "ביטול עד יומיים לפני",
      placeholder: false,
    });
  });

  test("paymentUrl switches the seat button away from WhatsApp", () => {
    expect(buildWorkshopView({ ...EMPTY, paymentUrl: "https://pay.example/seat" }, WA).seatHref).toBe(
      "https://pay.example/seat",
    );
  });
});

test.describe("/workshops page", () => {
  test("page is noindex", async ({ page }) => {
    await page.goto("/workshops");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  });

  test("six steps: tapping N shows only screen N, moves aria-pressed, keeps the height", async ({ page }) => {
    await page.goto("/workshops");
    const buttons = page.locator("button[data-ws-step]");
    const screens = page.locator("[data-ws-screen]");
    await expect(buttons).toHaveCount(6);
    await expect(screens).toHaveCount(6);
    const stage = page.locator("[data-ws-stage]");
    const height = (await stage.boundingBox())!.height;
    for (const n of [2, 3, 4, 5, 6, 1]) {
      await page.locator(`[data-ws-step="${n}"]`).click();
      for (let i = 1; i <= 6; i++) {
        await expect(page.locator(`[data-ws-screen="${i}"]`)).toBeVisible({ visible: i === n });
        await expect(page.locator(`[data-ws-step="${i}"]`)).toHaveAttribute("aria-pressed", String(i === n));
      }
      expect((await stage.boundingBox())!.height).toBe(height);
    }
  });

  test("without JavaScript step 1 is the visible screen", async ({ browser, baseURL }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
    const page = await context.newPage();
    await page.goto("/workshops");
    await expect(page.locator('[data-ws-screen="1"]')).toBeVisible();
    await expect(page.locator('[data-ws-screen="2"]')).toBeHidden();
    await context.close();
  });

  test("at 390px the screen precedes the list and there is no sideways scroll", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/workshops");
    const stage = (await page.locator("[data-ws-stage]").boundingBox())!;
    const first = (await page.locator('[data-ws-step="1"]').boundingBox())!;
    expect(stage.y + stage.height).toBeLessThanOrEqual(first.y);
    const inDocumentOrder = await page.evaluate(
      () =>
        !!(
          document.querySelector("[data-ws-stage]")!.compareDocumentPosition(document.querySelector("[data-ws-step]")!) &
          Node.DOCUMENT_POSITION_FOLLOWING
        ),
    );
    expect(inDocumentOrder).toBe(true);
    const widths = await page.evaluate(() => [
      document.documentElement.scrollWidth,
      document.documentElement.clientWidth,
      // body clips overflow site-wide, so also look for any element past the edge
      Math.max(...[...document.querySelectorAll(".ws h1, .ws h2, .ws p, .ws li, .ws button, .ws a")].map((e) => e.getBoundingClientRect().right)),
      Math.min(...[...document.querySelectorAll(".ws h1, .ws h2, .ws p, .ws li, .ws button, .ws a")].map((e) => e.getBoundingClientRect().left)),
    ]);
    expect(widths[0]).toBe(widths[1]);
    expect(widths[2]).toBeLessThanOrEqual(390);
    expect(widths[3]).toBeGreaterThanOrEqual(0);
  });

  test("header goes to #seat, both seat buttons open WhatsApp naming the workshop", async ({ page }) => {
    await page.goto("/workshops");
    await expect(page.locator('[data-track="workshop-seat-header"]')).toHaveAttribute("href", "#seat");
    for (const label of ["workshop-seat-hero", "workshop-seat-card"]) {
      const href = (await page.locator(`[data-track="${label}"]`).getAttribute("href")) ?? "";
      expect(href).toMatch(/^https:\/\/wa\.me\/972546340926\?text=/);
      expect(new URL(href).searchParams.get("text")).toContain("סדנת Claude Code");
    }
    await expect(page.locator(".ws .ai-note")).toHaveCount(2);
  });

  test("the page has its own header and footer, and none of the old facts or an address", async ({ page }) => {
    await page.goto("/workshops");
    await expect(page.locator("footer.ft")).toBeHidden();
    await expect(page.locator(".fw")).toBeHidden();
    const text = await page.locator("body").innerText();
    for (const gone of ["590", "רמת גן", "האשל"]) expect(text).not.toContain(gone);
  });

  test("every section is tracked", async ({ page }) => {
    await page.goto("/workshops");
    await expect(page.locator(".ws section")).toHaveCount(7);
    await expect(page.locator(".ws section:not([data-track-section])")).toHaveCount(0);
  });

  test("viewport meta has no user-scalable or maximum-scale", async ({ page }) => {
    await page.goto("/workshops");
    const content = (await page.locator('meta[name="viewport"]').getAttribute("content")) ?? "";
    expect(content).not.toMatch(/user-scalable|maximum-scale/);
  });

  test("interactive elements have touch-action manipulation and are at least 44px", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/workshops");
    const found = await page.locator(".ws a, .ws button").evaluateAll((els) =>
      els.map((e) => ({ touch: getComputedStyle(e).touchAction, height: e.getBoundingClientRect().height })),
    );
    expect(found.length).toBe(9);
    for (const f of found) {
      expect(f.touch).toBe("manipulation");
      expect(f.height).toBeGreaterThanOrEqual(44);
    }
  });
});

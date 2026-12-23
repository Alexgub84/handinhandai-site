import { readFileSync } from "node:fs";
import { test, expect, type Page } from "@playwright/test";
import { exampleClients, workshop, type Workshop } from "../src/data/workshops";
import { buildWorkshopView, dropPast, localIsoDate } from "../src/lib/workshops-view";

const DATES: Workshop["evenings"] = [
  { date: "2026-12-27", startTime: "17:00", endTime: null, label: null, note: null, soldOut: true },
  { date: "2026-12-30", startTime: "17:00", endTime: "21:00", label: "evening", note: "מקומות אחרונים", soldOut: false },
  { date: "2027-01-06", startTime: "10:00", endTime: "14:00", label: "morning", note: null, soldOut: false },
  { date: "2027-01-13", startTime: "17:00", endTime: null, label: null, note: null, soldOut: false },
];
const EMPTY: Workshop = {
  evenings: DATES,
  videos: { build: null, talk: null },
  venue: null,
  seats: null,
  priceIls: null,
  cancellation: null,
  paymentUrl: null,
};
const missing = { text: "עוד לא נקבע", placeholder: true };

test.describe("workshop view model", () => {
  test("shipped data: the four dates, ten seats and the price, every other fact unset", () => {
    expect(workshop).toEqual({ ...EMPTY, seats: 10, priceIls: 890 });
  });

  test("the price reads with VAT, and there are six take-home items", () => {
    const v = buildWorkshopView(workshop);
    expect(v.price).toEqual({ text: "890 שקלים, כולל מע״מ", placeholder: false });
    expect(v.takeHome.items.map((i) => i.title)).toEqual(["התקנה מסודרת", "הסקילים שלי", "סטרטר מוכן", "שיטות העבודה שלי", "השירותים שאני ממליץ עליהם", "איך בונים אפליקציה"]);
  });

  test("the example rows are the four drawn ones", () => {
    expect(exampleClients.map((c) => c.next)).toEqual([
      "לשלוח הצעת מחיר",
      "פגישה ביום שלישי",
      "ההצעה נשלחה אתמול",
      "העבודה התחילה",
    ]);
  });

  test("every null fact shows the marked placeholder, and there is no payment link", () => {
    const v = buildWorkshopView(EMPTY);
    expect(v.venue).toEqual(missing);
    expect(v.seats).toEqual(missing);
    expect(v.price).toEqual(missing);
    expect(v.cancellation).toEqual({ text: "תנאי הביטול עוד לא נקבעו", placeholder: true });
    expect(v.paymentUrl).toBeNull();
  });

  test("each filled fact drops its own placeholder", () => {
    const set = (part: Partial<Workshop>) => buildWorkshopView({ ...EMPTY, ...part });
    expect(set({ venue: "תל אביב" }).venue).toEqual({ text: "תל אביב", placeholder: false });
    expect(set({ seats: 8 }).seats).toEqual({ text: "עד 8 משתתפים", placeholder: false });
    expect(set({ priceIls: 700 }).price).toEqual({ text: "700 שקלים, כולל מע״מ", placeholder: false });
    expect(set({ cancellation: "ביטול עד יומיים לפני" }).cancellation).toEqual({
      text: "ביטול עד יומיים לפני",
      placeholder: false,
    });
    expect(set({ paymentUrl: "https://pay.example/seat" }).paymentUrl).toBe("https://pay.example/seat");
  });

  test("dates read as drawn; an entry without an end hour or label has neither", () => {
    expect(buildWorkshopView(EMPTY).evenings).toEqual([
      { key: "2026-12-27", day: "יום ראשון 27.12", hours: "17:00", label: null, note: null, soldOut: true, picked: false },
      { key: "2026-12-30", day: "יום רביעי 30.12", hours: "17:00 עד 21:00", label: "ערב", note: "מקומות אחרונים", soldOut: false, picked: true },
      { key: "2027-01-06", day: "יום רביעי 6.1", hours: "10:00 עד 14:00", label: "בוקר", note: null, soldOut: false, picked: false },
      { key: "2027-01-13", day: "יום רביעי 13.1", hours: "17:00", label: null, note: null, soldOut: false, picked: false },
    ]);
  });

  test("a past entry is dropped; the day itself still shows", () => {
    const left = (today: string) => dropPast(DATES, today).map((e) => e.date);
    expect(left("2026-12-30")).toEqual(["2026-12-30", "2027-01-06", "2027-01-13"]);
    expect(left("2026-12-31")).toEqual(["2027-01-06", "2027-01-13"]);
    expect(left("2027-01-14")).toEqual([]);
  });

  test("today is the visitor's local date, not the UTC one", () => {
    expect(localIsoDate(new Date(2027, 0, 6, 0, 30))).toBe("2027-01-06");
    expect(localIsoDate(new Date(2026, 11, 30, 23, 30))).toBe("2026-12-30");
  });

  test("the default pick is the first date that is not sold out", () => {
    const picks = (soldOut: boolean[]) =>
      buildWorkshopView({ ...EMPTY, evenings: soldOut.map((sold, i) => ({ ...DATES[i]!, soldOut: sold })) }).evenings.map(
        (e) => e.picked,
      );
    expect(picks([false, false])).toEqual([true, false]);
    expect(picks([true, true, false, false])).toEqual([false, false, true, false]);
    expect(picks([true, true])).toEqual([false, false]);
  });
});

test("sharing picture: the workshop's own, served and under 300 KB", async ({ request }) => {
  const html = await (await request.get("/workshops")).text();
  const og = new URL(html.match(/<meta property="og:image" content="([^"]+)"/)![1]);
  expect(og.pathname).toBe("/og/workshops/og.jpg");
  const image = await request.get(og.pathname);
  expect(image.status()).toBe(200);
  expect(image.headers()["content-type"]).toBe("image/jpeg");
  expect((await image.body()).length).toBeLessThan(300 * 1024);
});

// Reads the built file: run `npm run build` first (CI does).
test("the built sitemap lists /workshops/", () => {
  expect(readFileSync("dist/sitemap-0.xml", "utf8")).toContain("<loc>https://handinhandai.com/workshops/</loc>");
});

const open = async (page: Page, width = 1440, height = 900): Promise<void> => {
  await page.setViewportSize({ width, height });
  await page.goto("/workshops");
};

const buy = (page: Page, place: string) => page.locator(`[data-ws-place="${place}"]`);

/** Records the click labels the real analytics script sends. */
const recordClicks = async (page: Page): Promise<() => Promise<string[]>> => {
  await page.addInitScript(() => {
    const sent: Promise<string>[] = [];
    (window as unknown as { __sent: Promise<string>[] }).__sent = sent;
    navigator.sendBeacon = (_url, data): boolean => {
      sent.push((data as Blob).text());
      return true;
    };
  });
  return () =>
    page.evaluate(async () => {
      dispatchEvent(new Event("pagehide"));
      const bodies = await Promise.all((window as unknown as { __sent: Promise<string>[] }).__sent);
      return bodies
        .flatMap((b) => (JSON.parse(b) as { e: { t: string; k?: string }[] }).e)
        .filter((e) => e.t === "click")
        .map((e) => e.k!);
    });
};

test.describe("/workshops page", () => {
  // The dates are real: freeze the visitor's clock so past ones do not drop the suite's rows.
  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(new Date("2026-12-23T12:00:00"));
  });

  test("title and main headline carry the search wording", async ({ page }) => {
    await page.goto("/workshops");
    await expect(page).toHaveTitle("בונים מערכת ניהול לקוחות לעסק קטן בסדנת קלוד קוד | HandInHandAI");
    await expect(page.locator(".ws h1")).toHaveText("בונים CRM לניהול הלקוחות שלכם במפגש אחד");
    await expect(page.locator(".ws h1")).not.toContainText("ערב אחד");
  });

  test("page is open to Google: index, follow", async ({ page }) => {
    await page.goto("/workshops");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "index, follow, max-image-preview:large");
  });

  test("canonical and og:url carry the trailing slash the live site serves", async ({ page }) => {
    await page.goto("/workshops");
    const url = "https://handinhandai.com/workshops/";
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", url);
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", url);
  });

  test("every pressable control carries its label", async ({ page }) => {
    await open(page);
    const labels = await page
      .locator(".ws a, .ws button, .ws summary, .ws input, .ws video")
      .evaluateAll((els) => els.map((e) => e.getAttribute("data-track")));
    expect(labels).toEqual([
      ...["take", "evening", "teacher", "faq"].map((id) => `workshops-nav-${id}`),
      "workshop-seat-header",
      "workshop-hero-video",
      ...["2026-12-27", "2026-12-30", "2027-01-06", "2027-01-13"].map((d) => `workshops-date-${d}`),
      "workshop-buy-card-2026-12-30",
      "workshop-ask-card",
      "workshops-examples",
      ...["no-code", "claude-code", "not-finished", "real-customers", "ready-made", "running-cost", "cancel"].map((s) => `workshops-faq-${s}`),
      "workshop-buy-closing-2026-12-30",
      "workshop-ask-closing",
      "workshop-bar-to-dates",
    ]);
  });

  test("one press on a date or a question is recorded once", async ({ page }) => {
    const clicks = await recordClicks(page);
    await open(page, 390, 844);
    await page.locator("label.ws-evening").nth(2).locator("b").click();
    await page.locator(".ws summary").first().click();
    expect(await clicks()).toEqual(["workshops-date-2027-01-06", "workshops-faq-no-code"]);
  });

  test("the sign-up card comes first in the DOM and nothing uses CSS order", async ({ page }) => {
    await open(page);
    expect(await page.locator(".ws-body > :first-child").evaluate((e) => e.tagName + "#" + e.id)).toBe("ASIDE#seat");
    await expect(page.locator(".ws-body > :nth-child(2)")).toHaveClass(/ws-content/);
    await expect(page.locator(".ws-body > *")).toHaveCount(2);
    await expect(page.locator(".ws main")).toHaveCount(0);
    const orders = await page.locator(".ws *").evaluateAll((els) => [...new Set(els.map((e) => getComputedStyle(e).order))]);
    expect(orders).toEqual(["0"]);
  });

  for (const width of [390, 900]) {
    test(`no sideways scroll at ${width}`, async ({ page }) => {
      await open(page, width);
      const [scroll, client, left, right] = await page.evaluate(() => {
        const rects = [...document.querySelectorAll(".ws h1, .ws h2, .ws h3, .ws p, .ws li, .ws dd, .ws a, .ws button, .ws figure, .ws label")].map(
          (e) => e.getBoundingClientRect(),
        ).filter((r) => r.width);
        return [
          document.documentElement.scrollWidth,
          document.documentElement.clientWidth,
          // body clips overflow site-wide, so also look for any element past the edge
          Math.min(...rects.map((r) => r.left)),
          Math.max(...rects.map((r) => r.right)),
        ];
      });
      expect(scroll).toBe(client);
      expect(left).toBeGreaterThanOrEqual(0);
      expect(right).toBeLessThanOrEqual(client);
    });
  }

  for (const width of [900, 1440]) {
    test(`the card is left of the content at ${width}`, async ({ page }) => {
      await open(page, width);
      const card = (await page.locator("#seat").boundingBox())!;
      const content = (await page.locator(".ws-content").boundingBox())!;
      expect(card.x + card.width).toBeLessThan(content.x);
      await expect(page.locator(".ws-bar")).toBeHidden();
      await expect(page.locator(".ws-nav")).toBeVisible();
    });
  }

  test("below 900 it is one column, card first, with the phone bar and no header nav", async ({ page }) => {
    await open(page, 899, 844);
    const card = (await page.locator("#seat").boundingBox())!;
    const content = (await page.locator(".ws-content").boundingBox())!;
    expect(card.y + card.height).toBeLessThanOrEqual(content.y);
    await expect(page.locator(".ws-bar")).toBeInViewport();
    await expect(page.locator(".ws-nav")).toBeHidden();
    await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    const bar = (await page.locator(".ws-bar").boundingBox())!;
    const footer = (await page.locator(".ws-footer").boundingBox())!;
    expect(footer.y + footer.height).toBeLessThanOrEqual(bar.y + 1);
  });

  test("the card sticks in a tall window and not in a short one", async ({ page }) => {
    await open(page, 1440, 2000);
    const card = page.locator(".ws-stick");
    await expect(card).toHaveCSS("position", "sticky");
    await page.evaluate(() => scrollTo({ top: 1500, behavior: "instant" }));
    await expect.poll(async () => (await card.boundingBox())!.y).toBeCloseTo(24, 0);
    await page.setViewportSize({ width: 1440, height: 600 });
    await expect(card).not.toHaveCSS("position", "sticky");
    await open(page, 1440, 600);
    await expect(card).not.toHaveCSS("position", "sticky");
  });

  for (const [width, height] of [[390, 710], [1440, 672]] as const) {
    for (const place of ["card", "closing"]) {
      test(`purchase in the ${place} at ${width}x${height} shows the whole thank-you and goes nowhere`, async ({ page, context }) => {
        const outside: string[] = [];
        context.on("request", (r) => {
          if (r.url().includes("wa.me")) outside.push(r.url());
        });
        await open(page, width, height);
        const thanks = page.locator("[data-ws-thanks]");
        await expect(thanks).toBeHidden();
        await expect(buy(page, place)).toHaveAttribute("type", "button");
        await buy(page, place).click();
        await expect(thanks).toBeInViewport({ ratio: 1 });
        await expect(thanks).toBeFocused();
        await expect(thanks).toHaveAttribute("role", "status");
        await expect(thanks).toContainText("התשלום עוד לא פתוח, אז לא שילמתם כלום.");
        await expect(buy(page, "card")).toBeHidden();
        await expect(buy(page, "closing")).toBeHidden();
        await expect(page.locator(".ws-bar")).toBeHidden();
        const wa = page.locator('#seat a[href*="wa.me"]');
        await expect(wa).toHaveText("כתבו לי בוואטסאפ");
        await expect(wa).toHaveAttribute("data-track", "workshop-ask-thanks");
        await expect(page.locator("#seat dl")).toBeVisible();
        await expect(page.locator("#seat fieldset")).toBeVisible();
        expect(context.pages()).toHaveLength(1);
        expect(new URL(page.url()).pathname).toBe("/workshops");
        expect(outside).toEqual([]);
      });
    }
  }

  test("with reduced motion the page jumps to the thank-you", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, 390, 710);
    await buy(page, "closing").click();
    // read once, no polling: a smooth scroll would not have arrived yet
    const box = (await page.locator("[data-ws-thanks]").boundingBox())!;
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.y + box.height).toBeLessThanOrEqual(710);
  });

  test("the bar button scrolls to the dates and is not a purchase press", async ({ page }) => {
    await open(page, 390, 710);
    await page.locator(".ws-bar-btn").click();
    const legend = page.locator("#seat legend");
    await expect(legend).toBeInViewport({ ratio: 1 });
    await expect.poll(async () => (await legend.boundingBox())!.y).toBeLessThan(80);
    await expect(page.locator("[data-ws-thanks]")).toBeHidden();
    await expect(buy(page, "card")).toBeVisible();
    await expect(page.locator(".ws-bar")).toBeVisible();
  });

  test("the four dates: sold out cannot be picked, the first open one is", async ({ page }) => {
    await open(page);
    const rows = page.locator("label.ws-evening");
    const radios = page.locator('input[name="ws-evening"]');
    await expect(rows).toHaveCount(4);
    await expect(page.locator("#seat legend")).toHaveText("התאריכים הקרובים, בחרו אחד");
    await expect(radios.nth(0)).toBeDisabled();
    await expect(rows.nth(0)).toContainText("נגמרו המקומות");
    await expect(radios.nth(1)).toBeChecked();
    await rows.nth(0).click({ force: true });
    await expect(radios.nth(0)).not.toBeChecked();
    await expect(radios.nth(1)).toBeChecked();
    await expect(rows.nth(1)).toContainText("17:00 עד 21:00");
    await expect(rows.nth(1).locator(".ws-chip")).toHaveText("ערב");
    await expect(rows.nth(3).locator(".ws-hours")).toHaveText("17:00");
    await expect(rows.nth(3).locator(".ws-chip")).toHaveCount(0);
  });

  test("a date with a note renders it, a date without renders nothing extra", async ({ page }) => {
    await open(page);
    const rows = page.locator("label.ws-evening");
    await expect(rows.nth(1).locator(".ws-note")).toHaveText("מקומות אחרונים");
    await expect(page.locator(".ws-note")).toHaveCount(1);
    await expect(rows.nth(2).locator(".ws-evening-text > *")).toHaveCount(2);
  });

  test("past dates are not shown and the default pick moves on", async ({ page }) => {
    await page.clock.setFixedTime(new Date("2026-12-31T12:00:00"));
    await open(page);
    await expect(page.locator("label.ws-evening")).toHaveCount(2);
    await expect(page.locator('input[name="ws-evening"]').first()).toBeChecked();
    await expect(buy(page, "card")).toHaveAttribute("data-track", "workshop-buy-card-2027-01-06");
  });

  test("with every date past there is no purchase button and WhatsApp is the main one", async ({ page }) => {
    await page.clock.setFixedTime(new Date("2027-02-01T12:00:00"));
    await open(page, 390, 844);
    await expect(page.locator("label.ws-evening")).toHaveCount(0);
    await expect(page.locator("#seat fieldset")).toBeHidden();
    for (const place of ["card", "closing"]) await expect(buy(page, place)).toBeHidden();
    await expect(page.locator(".ws-bar")).toBeHidden();
    for (const label of ["workshop-ask-card", "workshop-ask-closing"]) {
      await expect(page.locator(`[data-track="${label}"]`)).toHaveClass(/ws-ask--main/);
    }
  });

  test("the bar press and the closing press are recorded, the latter with the picked date", async ({ page }) => {
    const clicks = await recordClicks(page);
    await open(page, 390, 844);
    await page.locator(".ws-bar-btn").click();
    await page.locator("label.ws-evening").nth(2).click();
    await expect(page.locator('input[name="ws-evening"]').nth(2)).toBeChecked();
    await buy(page, "closing").click();
    expect(await clicks()).toEqual(
      expect.arrayContaining(["workshop-bar-to-dates", "workshop-buy-closing-2027-01-06"]),
    );
  });

  test("the card press is recorded with the default date", async ({ page }) => {
    const clicks = await recordClicks(page);
    await open(page, 390, 844);
    await buy(page, "card").click();
    expect(await clicks()).toContain("workshop-buy-card-2026-12-30");
  });

  test("labels, the hero video link and WhatsApp with the same message", async ({ page }) => {
    await open(page);
    await expect(page.locator('[data-track="workshop-seat-header"]')).toHaveAttribute("href", "#seat");
    await expect(page.locator('[data-track="workshop-hero-video"]')).toHaveAttribute("href", "#video");
    for (const label of ["workshop-ask-card", "workshop-ask-closing"]) {
      const href = (await page.locator(`[data-track="${label}"]`).getAttribute("href"))!;
      expect(href).toMatch(/^https:\/\/wa\.me\/972546340926\?text=/);
      expect(new URL(href).searchParams.get("text")).toBe("היי אלכס, יש לי שאלה על סדנת קלוד קוד לבעלי עסקים");
    }
    await expect(page.locator(".ws .ai-note")).toHaveCount(2);
    for (const id of ["seat", "what", "video", "take", "evening", "why", "teacher", "who", "bring", "faq"]) {
      await expect(page.locator(`.ws #${id}`)).toHaveCount(1);
    }
    await expect(page.locator(".ws details[open]")).toHaveCount(7);
    await expect(page.locator('[data-track="workshops-faq-running-cost"]')).toHaveText("כמה עולה להחזיק את המערכת אחרי הסדנה?");
  });

  test("no card-or-Bit line and no link placeholder while there is no link", async ({ page }) => {
    await page.goto("/workshops");
    const html = await page.content();
    expect(html).not.toContain("תשלום בכרטיס או בביט");
    expect(html).not.toContain("קישור התשלום");
  });

  test("the two videos are drawn placeholders, not players", async ({ page }) => {
    await page.goto("/workshops");
    await expect(page.locator(".ws video")).toHaveCount(0);
    await expect(page.locator(".ws-video")).toHaveCount(2);
    await expect(page.locator(".ws-video a, .ws-video button, .ws-video [tabindex]")).toHaveCount(0);
  });

  test("own header and footer, and none of the old facts, an address or tool names", async ({ page }) => {
    await page.goto("/workshops");
    await expect(page.locator("footer.ft")).toHaveCount(0);
    await expect(page.locator(".fw")).toHaveCount(0);
    const text = await page.locator("body").innerText();
    for (const gone of ["590", "רמת גן", "האשל", "מחזור", "GitHub", "Railway", "Vercel"]) expect(text).not.toContain(gone);
  });

  test("every section and the card are tracked", async ({ page }) => {
    await page.goto("/workshops");
    await expect(page.locator(".ws section:not([data-track-section])")).toHaveCount(0);
    const names = await page.locator(".ws [data-track-section]").evaluateAll((els) => els.map((e) => e.getAttribute("data-track-section")));
    expect(names).toEqual(
      ["hero", "seat", "what", "video", "take", "evening", "why", "teacher", "who", "bring", "faq", "closing"].map(
        (n) => `workshop-${n}`,
      ),
    );
  });

  test("the price shows in the card and the bar, and the take-home block in why", async ({ page }) => {
    await open(page, 390, 844);
    await expect(page.locator("#seat dl")).toContainText("890 שקלים, כולל מע״מ");
    await expect(page.locator(".ws-bar > span > span")).toHaveText("890 שקלים, כולל מע״מ");
    const block = page.locator("#why .ws-home");
    await expect(block.locator(":scope > h3")).toHaveText("ומה אתם לוקחים הביתה");
    await expect(block.locator(".ws-help > div")).toHaveCount(6);
  });

  test("group size and both meetings with their terms", async ({ page }) => {
    await open(page);
    const seats = page.locator("#seat dl > div", { hasText: "כמה מקומות" }).locator("dd");
    await expect(seats).toHaveText("עד 10 משתתפים");
    await expect(seats.locator(".ws-todo")).toHaveCount(0);
    const included = page.locator("#seat .ws-included li");
    await expect(included.first()).toHaveText("מפגש הכנה אונליין, שעה (חובה)");
    await expect(included).toHaveCount(6);
    await expect(included.nth(1)).toHaveText("אפיון למערכת שלכם, שאני עובר עליו");
    await expect(included.nth(4)).toHaveText("שעה איתי אחד על אחד, אונליין");
    const stops = page.locator("#evening .ws-stop");
    await expect(stops.first().locator("h3")).toHaveText("מפגש הכנה אונליין, שעה");
    await expect(stops.first().locator("p")).toHaveText("המפגש הזה חובה. נרשמים ביחד לשירותים הבסיסיים, מתקינים הכול ובודקים שזה עובד אצלכם. ככה בסדנה מתחילים ישר לבנות");
    await expect(stops).toHaveCount(8);
    await expect(stops.nth(1).locator("h3")).toHaveText("כותבים אפיון, ואני עובר עליו");
    await expect(stops.last().locator("h3")).toHaveText("שעה איתי אחד על אחד, אונליין");
    const text = await page.locator(".ws").innerText();
    for (const gone of ["פגישת המשך", "פגישת ההמשך", "נפגשים שוב"]) expect(text).not.toContain(gone);
  });

  test("Claude is written in Hebrew letters in everything a visitor reads", async ({ page }) => {
    await page.goto("/workshops");
    expect(await page.locator("body").innerText()).not.toContain("Claude");
  });

  test("the video section shows the talking video, the teacher section the screen recording", async ({ page }) => {
    await page.goto("/workshops");
    await expect(page.locator("#video .ws-video-label")).toHaveText("אלכס מספר על הסדנה");
    await expect(page.locator("#video figcaption")).toHaveText("בקצרה, מי אני ואיך הסדנה עובדת");
    await expect(page.locator("#teacher .ws-video-label")).toHaveText("בונים CRM מאפס");
    await expect(page.locator("#teacher figcaption")).toHaveText("כמה דקות מהמסך שלי, ואני לא כותב שורת קוד. בלי קול, אפשר להגדיל למסך מלא");
  });

  test("viewport meta has no user-scalable or maximum-scale", async ({ page }) => {
    await page.goto("/workshops");
    const content = (await page.locator('meta[name="viewport"]').getAttribute("content")) ?? "";
    expect(content).not.toMatch(/user-scalable|maximum-scale/);
  });

  for (const width of [390, 1440]) {
    test(`every focusable and label at ${width}: manipulation, 16px, 44px`, async ({ page }) => {
      await open(page, width);
      const found = await page.locator(".ws a, .ws button, .ws summary, .ws input, .ws label").evaluateAll((els) =>
        els
          .filter((e) => e.getClientRects().length)
          .map((e) => ({
            name: `${e.tagName} ${e.textContent?.trim().slice(0, 30)}`,
            touch: getComputedStyle(e).touchAction,
            font: parseFloat(getComputedStyle(e).fontSize),
            // a radio's tap target is its label
            height: (e.tagName === "INPUT" ? e.closest("label")! : e).getBoundingClientRect().height,
          })),
      );
      expect(found.length).toBeGreaterThan(12);
      expect(found.filter((f) => f.touch !== "manipulation" || f.font < 16 || f.height < 44)).toEqual([]);
    });
  }
});

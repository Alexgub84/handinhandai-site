import { readFileSync } from "node:fs";
import { test, expect, type Page, type Route } from "@playwright/test";
import { cancelQuestion, exampleClients, workshop, type Workshop } from "../src/data/workshops";
import { buildWorkshopSchema } from "../src/lib/workshop-schema";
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
  test("the price reads with VAT, and there are three take-home items", () => {
    const v = buildWorkshopView({ ...EMPTY, priceIls: 890 });
    expect(v.price).toEqual({ text: "890 שקלים, כולל מע״מ", placeholder: false });
    expect(v.takeHome.items.map((i) => i.title)).toEqual(["קוד התחלתי", "הסקילים וההוראות שלי לקלוד קוד", "מדריך לבנייה נכונה"]);
  });

  test("the example rows are the three drawn ones", () => {
    expect(exampleClients.map((c) => c.next)).toEqual([
      "לשלוח הצעת מחיר",
      "פגישה ביום שלישי",
      "העבודה התחילה",
    ]);
  });

  test("the nothing-is-paid line is there only while there is no payment link", () => {
    expect(buildWorkshopView(EMPTY).nothingPaidNote).toBe("בעמוד הזה לא משלמים. אחרי ההרשמה אכתוב לכם בוואטסאפ עם ההמשך.");
    expect(buildWorkshopView({ ...EMPTY, paymentUrl: "https://pay.example/seat" }).nothingPaidNote).toBeNull();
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

test.describe("course markup is built from the data", () => {
  const FULL: Workshop = { ...EMPTY, venue: "רחוב 1, תל אביב", seats: 8, priceIls: 890, cancellation: "ביטול עד יומיים לפני" };
  const build = (w: Workshop, today = "2026-12-28") =>
    buildWorkshopSchema(w, "https://handinhandai.com/", "תיאור", today);
  const instances = (w: Workshop, today?: string) =>
    (build(w, today).course.hasCourseInstance ?? []) as Record<string, unknown>[];

  test("a full workshop: one instance per date still ahead, with every fact", () => {
    const { course, faq } = build(FULL);
    expect(course).toMatchObject({
      "@type": "Course",
      name: "סדנת קלוד קוד לבעלי עסקים",
      alternateName: "קורס קלוד קוד פרונטלי",
      description: "תיאור",
      inLanguage: "he",
      provider: { "@id": "https://handinhandai.com/#organization" },
    });
    expect(instances(FULL)[0]).toEqual({
      "@type": "CourseInstance",
      courseMode: "Onsite",
      startDate: "2026-12-30T17:00:00+02:00",
      endDate: "2026-12-30T21:00:00+02:00",
      instructor: { "@type": "Person", "@id": "https://handinhandai.com/about#person", name: expect.any(String), url: "https://handinhandai.com/about", sameAs: ["https://www.facebook.com/alex.guberman.1", "https://x.com/AlexGuberman", "https://github.com/Alexgub84"] },
      location: { "@type": "Place", name: "רחוב 1, תל אביב", address: "רחוב 1, תל אביב" },
      maximumAttendeeCapacity: 8,
      offers: {
        "@type": "Offer",
        price: 890,
        priceCurrency: "ILS",
        priceSpecification: { "@type": "PriceSpecification", price: 890, priceCurrency: "ILS", valueAddedTaxIncluded: true },
        availability: "https://schema.org/InStock",
        url: "https://handinhandai.com/workshops/",
      },
    });
    expect(instances(FULL)).toHaveLength(3);
    expect(faq.mainEntity).toHaveLength(6);
  });

  test("summer time carries its own offset", () => {
    const summer = { ...FULL, evenings: [{ ...DATES[1]!, date: "2027-07-07" }] };
    expect(instances(summer)[0]!.startDate).toBe("2027-07-07T17:00:00+03:00");
  });

  test("null facts leave their keys out, and there is no cancellation question", () => {
    const first = instances(EMPTY)[0]!;
    expect(Object.keys(first)).not.toContain("location");
    expect(Object.keys(first)).not.toContain("maximumAttendeeCapacity");
    expect(first.offers).toEqual({
      "@type": "Offer",
      availability: "https://schema.org/InStock",
      url: "https://handinhandai.com/workshops/",
    });
    expect(build(EMPTY).faq.mainEntity).toHaveLength(5);
  });

  test("a past date has no instance; with none ahead there is no instance key", () => {
    expect(instances(FULL, "2026-12-31").map((i) => String(i.startDate).slice(0, 10))).toEqual(["2027-01-06", "2027-01-13"]);
    expect(build(FULL, "2027-01-14").course).not.toHaveProperty("hasCourseInstance");
  });

  test("a sold-out date says SoldOut", () => {
    expect(instances(FULL, "2026-12-27")[0]!.offers).toMatchObject({ availability: "https://schema.org/SoldOut" });
  });

  test("text from the data cannot close the script tag it is served in", () => {
    const bad = "</script><img src=x>";
    expect(JSON.stringify(build({ ...FULL, venue: bad, cancellation: bad }))).not.toContain("<");
  });

  test("no end hour, no endDate", () => {
    expect(instances(FULL).at(-1)).not.toHaveProperty("endDate");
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

/** Records the events the real analytics script sends. */
const recordEvents = async (page: Page): Promise<() => Promise<{ t: string; k?: string }[]>> => {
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
        .flatMap((b) => (JSON.parse(b) as { e: { t: string; k?: string }[] }).e);
    });
};

const recordClicks = async (page: Page): Promise<() => Promise<string[]>> => {
  const events = await recordEvents(page);
  return async () => (await events()).filter((e) => e.t === "click").map((e) => e.k!);
};

test.describe("/workshops page", () => {
  // The dates are real: freeze the visitor's clock so past ones do not drop the suite's rows.
  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(new Date("2026-12-23T12:00:00"));
  });

  test("title, description and main headline carry the drawing's wording", async ({ page }) => {
    await page.goto("/workshops");
    await expect(page).toHaveTitle("לבנות מערכת וסוכן AI לעסק שלכם | קורס קלוד קוד פרונטלי");
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      "אני מלמד אתכם לבנות מערכת וסוכן AI לעסק שלכם. סדנת קלוד קוד לעסקים (Claude Code) פנים אל פנים בתל אביב, עד 10 משתתפים, למי שרוצה לבנות בעצמו.",
    );
    await expect(page.locator(".ws h1")).toHaveText("אני מלמד אתכם לבנות מערכת וסוכן AI לעסק שלכם");
    await expect(page.locator(".ws h1")).not.toContainText("ערב אחד");
  });

  test("title and description carry the search words", async ({ page }) => {
    await page.goto("/workshops");
    const title = await page.title();
    const description = (await page.locator('meta[name="description"]').getAttribute("content"))!;
    expect(title).toContain("קורס קלוד קוד פרונטלי");
    expect(title).not.toContain("Claude");
    for (const word of ["סדנת", "לעסקים", "עד 10 משתתפים"]) expect(description).toContain(word);
    expect(`${title} ${description}`.match(/Claude Code/g)).toHaveLength(1);
  });

  test("the page serves one Course and one FAQPage whose questions equal the visible summaries", async ({ page }) => {
    await page.goto("/workshops");
    const blocks = (await page.locator('script[type="application/ld+json"]').allTextContents()).map(
      (t) => JSON.parse(t) as { "@type": string; mainEntity?: { name: string }[] },
    );
    expect(blocks.map((b) => b["@type"])).toEqual(["ProfessionalService", "Course", "FAQPage", "BreadcrumbList"]);
    /* With no cancellation terms the page shows the question over a "not decided" placeholder; the markup leaves it out. */
    const shown = await page.locator(".ws summary").allTextContents();
    expect(blocks[2]!.mainEntity!.map((q) => q.name)).toEqual(
      shown.filter((q) => workshop.cancellation !== null || q !== cancelQuestion),
    );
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
      ...["who", "take", "evening", "faq"].map((id) => `workshops-nav-${id}`),
      "workshop-seat-header",
      "workshop-seat-hero",
      "workshops-examples",
      ...["app-got-tangled", "test-an-ai-built-app", "what-makes-a-test-real"].map((s) => `workshops-guide-${s}`),
      "workshops-skills",
      ...["2026-12-27", "2026-12-30", "2027-01-06", "2027-01-13"].map((d) => `workshops-date-${d}`),
      "workshop-buy-card-2026-12-30",
      "workshop-signup-close",
      ...["name", "phone", "email", "consent"].map((f) => `workshop-signup-field-${f}`),
      "workshop-signup-privacy",
      "workshop-signup-submit-2026-12-30",
      "workshop-ask-card",
      ...["own-project", "no-code", "videos", "not-finished", "running-cost", "cancel"].map((s) => `workshops-faq-${s}`),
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
    expect(await clicks()).toEqual(["workshops-date-2027-01-06", "workshops-faq-own-project"]);
  });

  test("the card sits after how it works in true document order and nothing uses CSS order", async ({ page }) => {
    await open(page);
    const children = await page.locator(".ws-body > *").evaluateAll((els) =>
      els.map((e) => `${e.tagName}:${e.id || [...e.children].map((c) => c.id).join(",")}`),
    );
    expect(children).toEqual(["DIV:who,about,get,how", "ASIDE:seat", "DIV:faq"]);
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
      for (const id of ["who", "about", "get", "how", "faq"]) {
        const section = (await page.locator(`#${id}`).boundingBox())!;
        expect(card.x + card.width).toBeLessThan(section.x);
      }
      // Beside the content from its first section, not below it.
      expect(card.y).toBeCloseTo((await page.locator("#who").boundingBox())!.y, 0);
      await expect(page.locator(".ws-bar")).toBeHidden();
      await expect(page.locator(".ws-nav")).toBeVisible();
    });
  }

  test("below 900 it is one column, card after how it works, with the phone bar and no header nav", async ({ page }) => {
    await open(page, 899, 844);
    const boxes = [];
    for (const id of ["who", "about", "get", "how", "seat", "faq"]) boxes.push((await page.locator(`#${id}`).boundingBox())!);
    for (let i = 1; i < boxes.length; i++) expect(boxes[i - 1]!.y + boxes[i - 1]!.height).toBeLessThanOrEqual(boxes[i]!.y);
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

  const form = (page: Page) => page.locator("form[data-ws-signup]");
  const field = (page: Page, name: string) => page.locator(`form[data-ws-signup] [name="${name}"]`);
  const error = (page: Page, name: string) => page.locator(`[data-track-section="workshop-signup-error-${name}"]`);
  const success = (page: Page) => page.locator("[data-ws-success]");
  const submit = (page: Page) => page.locator("form[data-ws-signup] button[type=submit]");
  const dateLine = (page: Page) => page.locator("[data-ws-signup-date]");
  const DONE = { status: 200, json: { registered: true } };

  type Answer = Parameters<Route["fulfill"]>[0] | "abort";
  /** Answers the checkout endpoint with each entry in turn (the last one repeats) and keeps what was posted. */
  const mockCheckout = async (page: Page, ...answers: Answer[]): Promise<unknown[]> => {
    const posted: unknown[] = [];
    await page.route("**/api/workshops/checkout", async (route) => {
      posted.push(route.request().postDataJSON());
      const answer = answers[Math.min(posted.length, answers.length) - 1]!;
      await (answer === "abort" ? route.abort() : route.fulfill(answer));
    });
    return posted;
  };
  const fill = async (page: Page): Promise<void> => {
    await field(page, "name").fill("Test Person");
    await field(page, "phone").fill("050-1234567");
    await field(page, "email").fill("test@example.com");
    await field(page, "consent").check();
  };
  const openForm = async (page: Page, width = 390, height = 844): Promise<void> => {
    await open(page, width, height);
    await buy(page, "card").click();
    await fill(page);
  };

  for (const [width, height] of [[390, 710], [1440, 672]] as const) {
    for (const place of ["card", "closing"]) {
      test(`purchase in the ${place} at ${width}x${height} opens the form in the page`, async ({ page, context }) => {
        await open(page, width, height);
        await expect(form(page)).toBeHidden();
        await expect(buy(page, place)).toHaveAttribute("type", "button");
        await buy(page, place).click();
        await expect(field(page, "name")).toBeFocused();
        await expect(field(page, "name")).toBeInViewport({ ratio: 1 });
        await expect(dateLine(page)).toContainText("יום רביעי 30.12");
        await expect(buy(page, "card")).toBeHidden();
        await expect(page.locator(".ws-bar")).toBeHidden();
        await expect(success(page)).toBeHidden();
        expect(context.pages()).toHaveLength(1);
        expect(new URL(page.url()).pathname).toBe("/workshops");
      });
    }
  }

  test("the form shows the radio's date as one line above the name, with no select", async ({ page }) => {
    await open(page, 390, 844);
    await page.locator("label.ws-evening").nth(2).click();
    await buy(page, "closing").click();
    await expect(form(page).locator("select")).toHaveCount(0);
    await expect(dateLine(page)).toHaveText("תאריך: יום רביעי 6.1, 10:00 עד 14:00");
    expect((await dateLine(page).boundingBox())!.y).toBeLessThan((await field(page, "name").boundingBox())!.y);
    await page.locator("label.ws-evening").nth(3).click();
    await expect(dateLine(page)).toHaveText("תאריך: יום רביעי 13.1, 17:00");
    await expect(submit(page)).toHaveAttribute("data-track", "workshop-signup-submit-2027-01-13");
  });

  test("the date sent is the radio's, also after it is changed with the form open", async ({ page }) => {
    const posted = await mockCheckout(page, DONE);
    await openForm(page);
    await page.locator("label.ws-evening").nth(2).click();
    await submit(page).click();
    await expect(success(page)).toContainText("ליום רביעי 6.1.");
    expect(posted).toMatchObject([{ dateId: "2027-01-06" }]);
  });

  test("with no date picked the date message shows by the line and nothing is sent", async ({ page }) => {
    const posted = await mockCheckout(page, DONE);
    await openForm(page);
    await page.locator('input[name="ws-evening"]:checked').evaluate((r: HTMLInputElement) => (r.checked = false));
    await submit(page).click();
    await expect(error(page, "dateId")).toBeVisible();
    await expect(dateLine(page)).toBeFocused();
    expect(posted).toEqual([]);
  });

  test("the bottom bar is hidden while the form is open", async ({ page }) => {
    await open(page, 390, 844);
    await expect(page.locator(".ws-bar")).toBeVisible();
    await buy(page, "card").click();
    await expect(page.locator(".ws-bar")).toBeHidden();
  });

  test("empty required fields are marked and nothing is sent", async ({ page }) => {
    const posted = await mockCheckout(page, DONE);
    await open(page, 390, 844);
    await buy(page, "card").click();
    await submit(page).click();
    for (const name of ["name", "phone", "email", "consent"]) {
      await expect(error(page, name)).toBeVisible();
      await expect(field(page, name)).toHaveAttribute("aria-invalid", "true");
    }
    // The drawn red border, on the text fields; the checkbox takes an outline.
    for (const name of ["name", "phone", "email"]) {
      await expect(field(page, name)).toHaveCSS("border-top-color", "rgb(179, 55, 43)");
    }
    await expect(field(page, "name")).toBeFocused();
    expect(posted).toEqual([]);
  });

  for (const name of ["name", "phone", "email", "dateId", "consent"]) {
    test(`a 400 on ${name} shows the error by that field and keeps what was typed`, async ({ page }) => {
      await mockCheckout(page, { status: 400, json: { error: "refused", field: name } });
      await openForm(page);
      await submit(page).click();
      await expect(error(page, name)).toBeVisible();
      await expect(error(page, name)).toBeInViewport();
      const target = name === "dateId" ? dateLine(page) : field(page, name);
      await expect(target).toBeFocused();
      if (name !== "dateId") await expect(target).toHaveAttribute("aria-invalid", "true");
      await expect(target).toHaveAttribute("aria-describedby", `ws-error-${name}`);
      await expect(field(page, "phone")).toHaveValue("050-1234567");
      await expect(success(page)).toBeHidden();
      await expect(submit(page)).toBeEnabled();
    });
  }

  test("a full date says so by the date, and choosing another clears it", async ({ page }) => {
    await mockCheckout(page, { status: 409, json: { error: "this date is full" } });
    await openForm(page);
    await submit(page).click();
    await expect(error(page, "full")).toBeVisible();
    await expect(success(page)).toBeHidden();
    await page.locator("label.ws-evening").nth(2).click();
    await expect(error(page, "full")).toBeHidden();
  });

  const FAILURES: [string, Answer][] = [
    ["503", { status: 503, json: { error: "payment not open yet" } }],
    ["404", { status: 404, body: "not found" }],
    ["405", { status: 405, body: "" }],
    ["200 without registered", { status: 200, json: {} }],
    ["200 that is not JSON", { status: 200, contentType: "text/html", body: "<p>hi</p>" }],
    ["400 on body", { status: 400, json: { error: "bad", field: "body" } }],
    ["no network", "abort"],
  ];
  for (const [what, answer] of FAILURES) {
    test(`${what} is a failure with a retry, never success`, async ({ page }) => {
      const posted = await mockCheckout(page, answer, DONE);
      await openForm(page);
      await submit(page).click();
      await expect(error(page, "failed")).toBeVisible();
      await expect(success(page)).toBeHidden();
      await expect(field(page, "name")).toHaveValue("Test Person");
      await expect(submit(page)).toHaveText("לנסות שוב");
      await expect(submit(page)).toHaveAttribute("data-track", "workshop-signup-retry-2026-12-30");
      await expect(page.locator(".ws-ask--card")).toBeVisible();
      await submit(page).click();
      await expect(success(page)).toBeVisible();
      expect(posted).toHaveLength(2);
    });
  }

  test("success: the exact body is posted once and nothing claims a payment or a seat", async ({ page }) => {
    const posted = await mockCheckout(page, DONE);
    await openForm(page);
    await submit(page).click();
    await expect(success(page)).toBeVisible();
    await expect(success(page)).toBeInViewport({ ratio: 1 });
    await expect(success(page)).toBeFocused();
    await expect(success(page)).toHaveAttribute("role", "status");
    await expect(success(page)).toContainText("קיבלתי את ההרשמה שלכם ליום רביעי 30.12.");
    await expect(success(page)).toContainText("אכתוב לכם בוואטסאפ");
    expect(await success(page).innerText()).not.toMatch(/שילמתם|שולם|תשלום|שמור|מובטח|שלחתי|נשלח/);
    expect(posted).toEqual([
      { name: "Test Person", phone: "050-1234567", email: "test@example.com", dateId: "2026-12-30", consent: true },
    ]);
    await expect(form(page)).toBeHidden();
    for (const place of ["card", "closing"]) await expect(buy(page, place)).toBeHidden();
    await expect(page.locator(".ws-bar")).toBeHidden();
    const wa = page.locator('#seat a[href*="wa.me"]');
    await expect(wa).toHaveText("כתבו לי בוואטסאפ");
    await expect(wa).toHaveAttribute("data-track", "workshop-ask-thanks");
  });

  test("after a keyboard send the success box has no outline", async ({ page }) => {
    await mockCheckout(page, DONE);
    await openForm(page);
    await submit(page).focus();
    await page.keyboard.press("Enter");
    await expect(success(page)).toBeFocused();
    await expect(success(page)).toHaveCSS("outline-style", "none");
  });

  test("a long address is shown whole under its field", async ({ page }) => {
    const long = "dana.levi.studio.design@example-mail.co.il";
    await openForm(page);
    await field(page, "email").fill(long);
    const echo = page.locator("[data-ws-email-echo]");
    await expect(echo).toBeVisible();
    await expect(echo).toHaveText(long);
    await expect(echo).toHaveAttribute("aria-hidden", "true");
    expect(await echo.evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true);
    await field(page, "email").fill("a@b.co");
    await expect(echo).toBeHidden();
  });

  const close = (page: Page) => page.locator('[data-track="workshop-signup-close"]');

  test("the open form closes and reopens with what was typed", async ({ page }) => {
    const posted = await mockCheckout(page, DONE);
    await openForm(page);
    await field(page, "consent").uncheck();
    await submit(page).click();
    await expect(error(page, "consent")).toBeVisible();
    await expect(close(page)).toHaveAttribute("aria-label", "סגירה");
    const box = (await close(page).boundingBox())!;
    expect([box.width, box.height]).toEqual([44, 44]);
    await close(page).click();
    await expect(form(page)).toBeHidden();
    await expect(buy(page, "card")).toBeVisible();
    await expect(buy(page, "card")).toBeFocused();
    await expect(page.locator(".ws-bar")).toBeVisible();
    expect(posted).toEqual([]);
    await buy(page, "card").click();
    await expect(field(page, "name")).toHaveValue("Test Person");
    await expect(field(page, "phone")).toHaveValue("050-1234567");
    await expect(field(page, "email")).toHaveValue("test@example.com");
    await expect(error(page, "consent")).toBeVisible();
  });

  test("closing after the picked date filled up moves the pick to the next open one", async ({ page }) => {
    await mockCheckout(page, { status: 409, json: { error: "this date is full" } });
    await openForm(page);
    await submit(page).click();
    await expect(error(page, "full")).toBeVisible();
    await close(page).click();
    await expect(page.locator('input[value="2027-01-06"]')).toBeChecked();
    await expect(page.locator('input[value="2026-12-30"]')).toBeDisabled();
    await expect(buy(page, "card")).toHaveAttribute("data-track", "workshop-buy-card-2027-01-06");
    await buy(page, "card").click();
    await expect(dateLine(page)).toContainText("יום רביעי 6.1");
    await expect(error(page, "full")).toBeHidden();
  });

  test("close is off while the form is sending", async ({ page }) => {
    let release = (): void => {};
    const gate = new Promise<void>((resolve) => (release = resolve));
    await page.route("**/api/workshops/checkout", async (route) => {
      await gate;
      await route.fulfill({ status: 503, json: { error: "no" } });
    });
    await openForm(page);
    await submit(page).click();
    await expect(close(page)).toBeDisabled();
    await expect(close(page)).toHaveCSS("opacity", "0.6");
    release();
    await expect(close(page)).toBeEnabled();
  });

  test("while sending the button is off and a second press sends nothing", async ({ page }) => {
    let release = (): void => {};
    const gate = new Promise<void>((resolve) => (release = resolve));
    let count = 0;
    await page.route("**/api/workshops/checkout", async (route) => {
      count += 1;
      await gate;
      await route.fulfill(DONE);
    });
    await openForm(page);
    await submit(page).dblclick();
    await expect(submit(page)).toBeDisabled();
    await expect(submit(page)).toHaveText("שולח...");
    await field(page, "name").press("Enter");
    await form(page).evaluate((f: HTMLFormElement) => f.requestSubmit());
    release();
    await expect(success(page)).toBeVisible();
    expect(count).toBe(1);
  });

  test("a payment url in the answer is followed", async ({ page }) => {
    await mockCheckout(page, { status: 200, json: { url: "https://sandbox.payme.example/sale" } });
    await page.route("https://sandbox.payme.example/**", (route) => route.fulfill({ body: "pay here" }));
    await openForm(page);
    await submit(page).click();
    await page.waitForURL("https://sandbox.payme.example/sale");
  });

  for (const width of [390, 1440]) {
    test(`the open form at ${width}: manipulation, 16px, 44px, the right keyboards`, async ({ page }) => {
      await open(page, width);
      await buy(page, "card").click();
      const found = await form(page)
        .locator("a, button, input, label")
        .evaluateAll((els) =>
          els.map((e) => ({
            name: `${e.tagName} ${e.getAttribute("name")}`,
            touch: getComputedStyle(e).touchAction,
            font: parseFloat(getComputedStyle(e).fontSize),
            // a checkbox's tap target is its label; a caption's is the field under it
            height: (e.getAttribute("type") === "checkbox"
              ? e.closest("label")!
              : e.matches("label[for]")
                ? e.parentElement!.querySelector("input")!
                : e
            ).getBoundingClientRect().height,
          })),
        );
      expect(found.length).toBeGreaterThan(8);
      expect(found.filter((f) => f.touch !== "manipulation" || f.font < 16 || f.height < 44)).toEqual([]);
      for (const [name, type, mode, complete] of [
        ["name", "text", "text", "name"],
        ["phone", "tel", "tel", "tel"],
        ["email", "email", "email", "email"],
      ]) {
        await expect(field(page, name!)).toHaveAttribute("type", type!);
        await expect(field(page, name!)).toHaveAttribute("inputmode", mode!);
        await expect(field(page, name!)).toHaveAttribute("autocomplete", complete!);
      }
      await expect(field(page, "phone")).toHaveAttribute("dir", "ltr");
      await expect(field(page, "email")).toHaveAttribute("dir", "ltr");
      const [scroll, client] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
      expect(scroll).toBe(client);
    });
  }

  test("the form links to the privacy section about the sign-up", async ({ page }) => {
    await open(page);
    await buy(page, "card").click();
    await expect(form(page).locator("a")).toHaveAttribute("href", "/privacy-sasha#workshop-signup");
    await page.goto("/privacy-sasha");
    await expect(page.locator("#workshop-signup + p")).toContainText("טלפון");
    await expect(page.locator("#workshop-signup-en + p")).toContainText("phone");
  });

  test("with reduced motion the page jumps to the success state", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await mockCheckout(page, DONE);
    await openForm(page, 390, 710);
    await submit(page).click();
    await expect(success(page)).toBeVisible();
    // read once, no polling: a smooth scroll would not have arrived yet
    const box = (await success(page).boundingBox())!;
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.y + box.height).toBeLessThanOrEqual(710);
  });

  test("open, submit and success are recorded", async ({ page }) => {
    await mockCheckout(page, DONE);
    const events = await recordEvents(page);
    await openForm(page);
    await submit(page).click();
    await expect(success(page)).toBeVisible();
    await expect.poll(() => success(page).isVisible()).toBe(true);
    await page.waitForTimeout(700);
    const sent = await events();
    expect(sent.filter((e) => e.t === "click").map((e) => e.k)).toEqual(
      expect.arrayContaining(["workshop-buy-card-2026-12-30", "workshop-signup-submit-2026-12-30"]),
    );
    expect(sent.filter((e) => e.t === "section").map((e) => e.k)).toContain("workshop-signup-success");
  });

  test("the bar button scrolls to the dates and is not a purchase press", async ({ page }) => {
    await open(page, 390, 710);
    await page.locator(".ws-bar-btn").click();
    const legend = page.locator("#seat legend");
    await expect(legend).toBeInViewport({ ratio: 1 });
    await expect.poll(async () => (await legend.boundingBox())!.y).toBeLessThan(80);
    await expect(page.locator("form[data-ws-signup]")).toBeHidden();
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

  test("the shipped dates carry no hand-written note", async ({ page }) => {
    await open(page);
    await expect(page.locator("label.ws-evening")).toHaveCount(4);
    await expect(page.locator(".ws-note")).toHaveCount(0);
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

  test("labels, the hero button and WhatsApp with the same message", async ({ page }) => {
    await open(page);
    await expect(page.locator('[data-track="workshop-seat-header"]')).toHaveAttribute("href", "#seat");
    await expect(page.locator('[data-track="workshop-seat-hero"]')).toHaveAttribute("href", "#seat");
    await expect(page.locator('[data-track="workshop-seat-hero"]')).toHaveText("לשמור מקום");
    await expect(page.locator('[data-track="workshop-hero-video"]')).toHaveCount(0);
    await expect(page.locator(".ws-nav a")).toHaveText(["למי זה", "מה מקבלים", "איך זה עובד", "שאלות"]);
    for (const [i, id] of ["who", "get", "how", "faq"].entries()) {
      await expect(page.locator(".ws-nav a").nth(i)).toHaveAttribute("href", `#${id}`);
    }
    for (const label of ["workshop-ask-card", "workshop-ask-closing"]) {
      const href = (await page.locator(`[data-track="${label}"]`).getAttribute("href"))!;
      expect(href).toMatch(/^https:\/\/wa\.me\/972546340926\?text=/);
      expect(new URL(href).searchParams.get("text")).toBe("היי אלכס, יש לי שאלה על סדנת קלוד קוד לבעלי עסקים");
    }
    await expect(page.locator(".ws .ai-note")).toHaveCount(2);
    for (const id of ["who", "about", "get", "how", "seat", "faq"]) await expect(page.locator(`.ws #${id}`)).toHaveCount(1);
    for (const gone of ["what", "video", "take", "evening", "why", "teacher", "bring"]) {
      await expect(page.locator(`.ws #${gone}`)).toHaveCount(0);
    }
    await expect(page.locator(".ws details[open]")).toHaveCount(6);
    await expect(page.locator('[data-track="workshops-faq-running-cost"]')).toHaveText("מה עוד עולה חוץ מהמחיר?");
  });

  test("the top and the sections read as drawn", async ({ page }) => {
    await open(page);
    await expect(page.locator(".ws-kicker")).toHaveText("סדנת בוטיק, עד 10");
    await expect(page.locator(".ws-lead")).toHaveText("למי שהתחיל לבנות עם קלוד קוד ונתקע וגם למי שעוד לא התחיל. סדנה פנים אל פנים בתל אביב, מתחילים מבסיס לניהול לקוחות, לידים וסוכן AI בוואטסאפ ובונים ממנו.");
    await expect(page.locator(".ws-byline")).toHaveText("אלכס, מהנדס תוכנה ובעל בית תוכנה");
    await expect(page.locator(".ws-filter")).toHaveText("לבעלי עסקים שרוצים ללמוד ולבנות בעצמם");
    await expect(page.locator(".ws-portrait")).toHaveAttribute("alt", "אלכס");
    await expect(page.locator(".ws h2")).toHaveText([
      "למי זה מתאים",
      "נעים להכיר, אני אלכס",
      "מה אתם מקבלים ממני",
      "איך זה עובד",
      "שאלות לפני שנרשמים",
      "בואו ללמוד לבנות לעסק שלכם בעצמכם",
    ]);
    await expect(page.locator("#who p").first()).toHaveText("לבעלי עסקים שרוצים לבנות לעצמם עם קלוד קוד ומוכנים קודם כל ללמוד.");
    await expect(page.locator("#who li")).toHaveText([
      "המערכת עובדת ואז עדכון קטן שובר משהו",
      "המסך הראשון לא היה החלק הקשה, הקושי התחיל כשהכנסתם נתונים אמיתיים",
      "אתם לא בטוחים שאפשר לסמוך על מה שבניתם ושבניתם נכון מהתחלה",
      "לא צריך לדעת לכתוב קוד",
      "צריך לדעת להסביר מה העסק צריך ולהתיישב ללמוד",
      "אם אתם מחפשים מישהו שיבנה בשבילכם, הסדנה לא מתאימה לכם",
    ]);
    await expect(page.locator("#who li .ws-no")).toHaveCount(1);
    await expect(page.locator("#about p")).toHaveText([
      "אני מהנדס תוכנה ויש לי בית תוכנה. אנחנו בונים אפליקציות, מערכות וסוכני AI לעסקים. אני בתחום כבר 7 שנים. בעבודה שלי כמפתח אני עובד עם קלוד קוד.",
      "החזון שלי הוא לתת לבעלי עסקים את הכלים לבנות לעצמם.",
      "כמה מהסקילים שלי פתוחים לכולם.",
    ]);
    await expect(page.locator("#get h3")).toHaveText(["ניהול לקוחות", "ניהול לידים", "סוכן AI", "ומה שמאפשר לכם להמשיך לבנות לבד"]);
    await expect(page.locator("#get .ws-part p")).toHaveText(["כל הלקוחות במקום אחד", "מי פנה ומה הצעד הבא איתו", "סוכן של העסק שלכם בוואטסאפ"]);
    await expect(page.locator(".ws-crm-title")).toHaveText("דוגמה למסך לקוחות");
    await expect(page.locator(".ws-client")).toHaveCount(3);
    await expect(page.locator("#get figcaption")).toHaveText("הלקוחות בדוגמה מומצאים. אצלכם זה ייראה לפי העסק שלכם");
    await expect(page.locator("#get .ws-home li b")).toHaveText(["קוד התחלתי", "הסקילים וההוראות שלי לקלוד קוד", "מדריך לבנייה נכונה"]);
    await expect(page.locator(".ws-card-title")).toHaveText("שלושה מפגשים וקהילה");
    await expect(page.locator(".ws-bar b")).toHaveText("שלושה מפגשים וקהילה");
    await expect(page.locator(".ws summary")).toHaveText([
      "כבר התחלתי לבנות עם קלוד קוד. אפשר לבוא עם מה שיש לי?",
      "אף פעם לא כתבתי קוד. אני אסתדר?",
      "יש סרטונים בחינם, אז למה לבוא?",
      "מה אם לא אספיק לסיים בסדנה?",
      "מה עוד עולה חוץ מהמחיר?",
      "ואם אצטרך לבטל?",
    ]);
    await expect(page.locator(".ws-closing p").first()).toHaveText("סדנת בוטיק, עד 10");
  });

  test("an owner who already started reads the new question first, on the page and in the markup", async ({ page }) => {
    await open(page);
    const first = page.locator("#faq details").first();
    await expect(first.locator("summary")).toHaveText("כבר התחלתי לבנות עם קלוד קוד. אפשר לבוא עם מה שיש לי?");
    await expect(first.locator("p")).toHaveText("כן, רק שאני צריך לעבור עליו לפני הסדנה, יחד עם האפיון. מחליטים יחד איך ממשיכים אותו על הקוד ההתחלתי שלי. את הקוד הזה מקבלים כולם, גם מי שבא עם פרויקט.");
    const blocks = (await page.locator('script[type="application/ld+json"]').allTextContents()).map(
      (t) => JSON.parse(t) as { "@type": string; mainEntity?: { name: string; acceptedAnswer: { text: string } }[] },
    );
    const question = blocks.find((b) => b["@type"] === "FAQPage")!.mainEntity![0]!;
    expect([question.name, question.acceptedAnswer.text]).toEqual(["כבר התחלתי לבנות עם קלוד קוד. אפשר לבוא עם מה שיש לי?", "כן, רק שאני צריך לעבור עליו לפני הסדנה, יחד עם האפיון. מחליטים יחד איך ממשיכים אותו על הקוד ההתחלתי שלי. את הקוד הזה מקבלים כולם, גם מי שבא עם פרויקט."]);
  });

  test("who it is for has two headed groups, each over its own three items", async ({ page }) => {
    await open(page);
    await expect(page.locator("#who h3")).toHaveText(["אם כבר התחלתם ונתקעתם", "וגם אם עוד לא התחלתם"]);
    await expect(page.locator("#who h3 + ul").first().locator("li .ws-yes")).toHaveCount(3);
    await expect(page.locator("#who h3 + ul").first().locator("li")).toHaveText([
      "המערכת עובדת ואז עדכון קטן שובר משהו",
      "המסך הראשון לא היה החלק הקשה, הקושי התחיל כשהכנסתם נתונים אמיתיים",
      "אתם לא בטוחים שאפשר לסמוך על מה שבניתם ושבניתם נכון מהתחלה",
    ]);
    await expect(page.locator("#who h3 + ul").nth(1).locator("li")).toHaveText([
      "לא צריך לדעת לכתוב קוד",
      "צריך לדעת להסביר מה העסק צריך ולהתיישב ללמוד",
      "אם אתם מחפשים מישהו שיבנה בשבילכם, הסדנה לא מתאימה לכם",
    ]);
  });

  test("who I am links three guides and the public skills, and each one answers", async ({ page, request }) => {
    await open(page);
    await expect(page.locator("#about h3")).toHaveText("מדריכים שכתבתי למי שבונה עם AI");
    const links = await page
      .locator("#about .ws-guides a")
      .evaluateAll((els) => els.map((e) => [e.getAttribute("href"), e.textContent]));
    expect(links).toEqual([
      ["/articles/app-got-tangled/", "האפליקציה שבניתי עם AI הסתבכה"],
      ["/articles/test-an-ai-built-app/", "כל שינוי באפליקציה שבניתי עם AI שובר משהו אחר"],
      ["/articles/what-makes-a-test-real/", "איך יודעים שבדיקה לא משקרת לכם"],
      ["/install-skill/", "להורדת הסקילים"],
    ]);
    for (const [href] of links) expect((await request.get(href!)).status(), href!).toBe(200);
  });

  const nopay = (page: Page, place: string) => page.locator(`[data-ws-place="${place}"] + .ws-nopay`);

  test("the nothing-is-paid line sits once under each purchase button", async ({ page }) => {
    await open(page, 390, 844);
    await expect(page.locator(".ws-nopay")).toHaveCount(2);
    for (const place of ["card", "closing"]) {
      await expect(nopay(page, place)).toHaveText("בעמוד הזה לא משלמים. אחרי ההרשמה אכתוב לכם בוואטסאפ עם ההמשך.");
      await expect(nopay(page, place)).toBeVisible();
    }
  });

  test("the line goes with its button: form open, back on close, gone after success", async ({ page }) => {
    await mockCheckout(page, DONE);
    await openForm(page);
    await expect(nopay(page, "card")).toBeHidden();
    await expect(nopay(page, "closing")).toBeVisible();
    await page.locator('[data-track="workshop-signup-close"]').click();
    await expect(nopay(page, "card")).toBeVisible();
    await buy(page, "card").click();
    await submit(page).click();
    await expect(success(page)).toBeVisible();
    for (const place of ["card", "closing"]) await expect(nopay(page, place)).toBeHidden();
  });

  test("with every date past the line is gone with the buttons", async ({ page }) => {
    await page.clock.setFixedTime(new Date("2027-02-01T12:00:00"));
    await open(page, 390, 844);
    await expect(page.locator(".ws-nopay")).toHaveCount(2);
    for (const place of ["card", "closing"]) await expect(nopay(page, place)).toBeHidden();
  });

  test("the phone photo is the smaller 146px circle", async ({ page }) => {
    await open(page, 390, 664);
    const box = (await page.locator(".ws-hero-visual").boundingBox())!;
    expect([box.width, box.height]).toEqual([146, 146]);
    await expect(page.locator('[data-track="workshop-seat-hero"]')).toBeInViewport({ ratio: 1 });
  });

  test("no card-or-Bit line and no link placeholder while there is no link", async ({ page }) => {
    await page.goto("/workshops");
    const html = await page.content();
    expect(html).not.toContain("תשלום בכרטיס או בביט");
    expect(html).not.toContain("קישור התשלום");
  });

  test("no video block while neither video is set", async ({ page }) => {
    await page.goto("/workshops");
    await expect(page.locator(".ws video")).toHaveCount(0);
    await expect(page.locator(".ws-video")).toHaveCount(0);
    expect(await page.locator(".ws").innerText()).not.toContain("עוד לא צולם");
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
      [
        "hero", "who", "teacher", "take", "evening", "seat",
        ...["dateId", "full", "name", "phone", "email", "consent", "failed"].map((f) => `signup-error-${f}`),
        "signup-success",
        "faq", "closing",
      ].map((n) => `workshop-${n}`),
    );
  });

  test("the price shows in the card and the bar, and the take-home items under what you get", async ({ page }) => {
    await open(page, 390, 844);
    await expect(page.locator("#seat dl")).toContainText("890 שקלים, כולל מע״מ");
    await expect(page.locator(".ws-bar > span > span")).toHaveText("890 שקלים, כולל מע״מ");
    const block = page.locator("#get .ws-home");
    await expect(block.locator(":scope > h3")).toHaveText("ומה שמאפשר לכם להמשיך לבנות לבד");
    await expect(block.locator("li")).toHaveCount(3);
  });

  test("group size and the four steps with their terms", async ({ page }) => {
    await open(page);
    const seats = page.locator("#seat dl > div", { hasText: "כמה מקומות" }).locator("dd");
    await expect(seats).toHaveText("עד 10 משתתפים");
    await expect(seats.locator(".ws-todo")).toHaveCount(0);
    await expect(page.locator("#seat .ws-included li")).toHaveText([
      "מפגש הכנה אונליין, שעה (חובה)",
      "אפיון למערכת שלכם שאני עובר עליו",
      "הסדנה עצמה",
      "שעה איתי אחד על אחד, אונליין",
      "קוד התחלתי, הסקילים, ההוראות והמדריך",
      "קהילת וואטסאפ",
    ]);
    const stops = page.locator("#how .ws-stop");
    await expect(stops).toHaveCount(4);
    await expect(stops.locator("h3")).toHaveText([
      "מפגש הכנה אונליין, שעה חובה",
      "הסדנה, פנים אל פנים, עד 10",
      "שעה אחד על אחד, אונליין",
      "קהילת וואטסאפ לבעלי עסקים שבונים לעצמם",
    ]);
    await expect(stops.locator("p")).toHaveText([
      "מתקינים את כל הכלים ואני מסביר איך כותבים אפיון, מסמך שמתאר מה המערכת צריכה לעשות. אתם כותבים, אני עובר על זה ואנחנו מדייקים את ההיקף למה שאפשר לבנות בסדנה. אם כבר התחלתם לבנות, תביאו את מה שיש. אני עובר גם עליו לפני הסדנה ומחליטים יחד איך ממשיכים אותו על הקוד ההתחלתי שלי.",
      "כל אחד בונה את המערכת של העסק שלו עם קלוד קוד ואני מדריך כל אחד. באים עם לפטופ ומטען.",
      "עוברים יחד על מה שנשאר כדי להשלים את הבנייה ואני מסביר איך להמשיך מכאן.",
      "אתם מצטרפים לקהילה של בעלי עסקים שבונים מערכות לעצמם. בקהילה אני ממליץ, נותן כלים ועונה על שאלות.",
    ]);
    const text = await page.locator(".ws").innerText();
    for (const gone of ["פגישת המשך", "פגישת ההמשך", "נפגשים שוב", "מפגש אחד, פרונטלי"]) expect(text).not.toContain(gone);
  });

  test("Claude is written in Hebrew letters in everything a visitor reads", async ({ page }) => {
    await page.goto("/workshops");
    expect(await page.locator("body").innerText()).not.toContain("Claude");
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

/* Issue #327: the page shows Sasha's count. Without an answer it stays as built. */
test.describe("/workshops live places", () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(new Date("2026-12-23T12:00:00"));
  });

  type State = "open" | "last" | "full";
  const answer = (states: Record<string, State>) => ({
    dates: Object.entries(states).map(([dateId, state]) => ({ dateId, cap: 10, left: state === "full" ? 0 : 3, state })),
  });
  const OPEN_DATES = ["2026-12-30", "2027-01-06", "2027-01-13"];
  const all = (state: State) => Object.fromEntries(OPEN_DATES.map((d) => [d, state]));

  const row = (page: Page, date: string) => page.locator(`[data-ws-date="${date}"]`);
  const radio = (page: Page, date: string) => row(page, date).locator("input");

  /** Holds the seats answer until `send` is called. */
  const holdSeats = async (page: Page, json: unknown): Promise<() => Promise<void>> => {
    let send!: () => void;
    const held = new Promise<void>((resolve) => (send = resolve));
    await page.route("**/api/workshops/seats", async (route) => {
      await held;
      await route.fulfill({ json });
    });
    return async () => {
      const arrived = page.waitForResponse("**/api/workshops/seats");
      send();
      await (await arrived).finished();
    };
  };

  const openWith = async (page: Page, states: Record<string, State>, width = 1440, height = 900): Promise<void> => {
    await page.route("**/api/workshops/seats", (route) => route.fulfill({ json: answer(states) }));
    const arrived = page.waitForResponse("**/api/workshops/seats");
    await open(page, width, height);
    await arrived;
  };

  test("last places shows one note on that date only, also when the date already says it", async ({ page }) => {
    await openWith(page, { "2026-12-30": "last", "2027-01-06": "open" });
    await expect(row(page, "2026-12-30").locator(".ws-note")).toHaveText("מקומות אחרונים");
    await expect(page.locator(".ws-note")).toHaveCount(1);
    await expect(radio(page, "2026-12-30")).toBeChecked();
  });

  test("open says nothing", async ({ page }) => {
    await openWith(page, all("open"));
    await expect(page.locator(".ws-note")).toHaveCount(0);
    await expect(page.locator(".ws-evening--sold")).toHaveCount(1);
  });

  test("a full date cannot be picked and the next one is picked", async ({ page }) => {
    await openWith(page, { "2026-12-30": "full" });
    await expect(row(page, "2026-12-30")).toHaveClass(/ws-evening--sold/);
    await expect(row(page, "2026-12-30").locator(".ws-chip")).toHaveText("נגמרו המקומות");
    await expect(radio(page, "2026-12-30")).toBeDisabled();
    await expect(radio(page, "2027-01-06")).toBeChecked();
    await expect(buy(page, "card")).toHaveAttribute("data-track", "workshop-buy-card-2027-01-06");
  });

  test("with every date full there is nothing to buy and WhatsApp is the main one", async ({ page }) => {
    await openWith(page, all("full"), 390, 844);
    await expect(page.locator('input[name="ws-evening"]:checked')).toHaveCount(0);
    for (const place of ["card", "closing"]) await expect(buy(page, place)).toBeHidden();
    await expect(page.locator(".ws-bar")).toBeHidden();
    for (const label of ["workshop-ask-card", "workshop-ask-closing"]) {
      await expect(page.locator(`[data-track="${label}"]`)).toHaveClass(/ws-ask--main/);
    }
  });

  for (const [what, fulfill] of [
    ["503", { status: 503, json: { error: "seats are unavailable" } }],
    ["a page instead of an answer", { status: 200, contentType: "text/html", body: "<p>hi</p>" }],
    ["an answer with no states (payment on)", { json: { dates: [{ dateId: "2026-12-30", cap: 10, left: 0 }] } }],
  ] as const) {
    test(`${what} leaves the page as built`, async ({ page }) => {
      const errors: Error[] = [];
      page.on("pageerror", (e) => errors.push(e));
      await page.route("**/api/workshops/seats", (route) => route.fulfill(fulfill));
      const arrived = page.waitForResponse("**/api/workshops/seats");
      await open(page);
      await arrived;
      await expect(radio(page, "2026-12-30")).toBeChecked();
      await expect(page.locator(".ws-evening--sold")).toHaveCount(1);
      await expect(page.locator(".ws-note")).toHaveCount(0);
      expect(errors).toEqual([]);
    });
  }

  for (const [width, height] of [[390, 844], [1440, 900]] as const) {
    test(`a late answer at ${width} leaves the open form, its date and its place alone`, async ({ page }) => {
      const posted: { dateId?: string }[] = [];
      await page.route("**/api/workshops/checkout", async (route) => {
        posted.push(route.request().postDataJSON() as { dateId?: string });
        await route.fulfill({ status: 409, json: { error: "this date is full" } });
      });
      const send = await holdSeats(page, answer({ "2026-12-30": "full", "2027-01-06": "last" }));
      await open(page, width, height);
      await buy(page, "card").click();
      const name = page.locator('form[data-ws-signup] [name="name"]');
      await name.fill("Test Person");
      await expect(name).toBeInViewport();
      // The page scrolls smoothly to the form: wait until it rests.
      let y = -1;
      await expect
        .poll(async () => {
          const before = y;
          y = (await name.boundingBox())!.y;
          return y - before;
        }, { intervals: [300] })
        .toBe(0);

      await send();
      await expect(row(page, "2026-12-30")).toHaveClass(/ws-evening--sold/);
      await expect(row(page, "2026-12-30").locator(".ws-chip")).toHaveText("נגמרו המקומות");
      await expect(radio(page, "2026-12-30")).toBeChecked();
      await expect(radio(page, "2026-12-30")).toBeEnabled();
      await expect(page.locator("[data-ws-signup-date]")).toContainText("30.12");
      await expect(name).toBeFocused();
      await expect(name).toHaveValue("Test Person");
      expect((await name.boundingBox())!.y).toBe(y);

      await page.locator('form[data-ws-signup] [name="phone"]').fill("050-1234567");
      await page.locator('form[data-ws-signup] [name="email"]').fill("test@example.com");
      await page.locator('form[data-ws-signup] [name="consent"]').check();
      await page.locator("form[data-ws-signup] button[type=submit]").click();
      await expect(page.locator('[data-track-section="workshop-signup-error-full"]')).toBeVisible();
      expect(posted).toMatchObject([{ dateId: "2026-12-30" }]);

      // Once they leave it, a full date cannot be picked again.
      await row(page, "2027-01-06").click();
      await expect(radio(page, "2026-12-30")).toBeDisabled();
    });
  }

  test("a 409 on send turns the date sold and shows the full line", async ({ page }) => {
    await page.route("**/api/workshops/checkout", (route) =>
      route.fulfill({ status: 409, json: { error: "this date is full" } }),
    );
    await open(page, 390, 844);
    await buy(page, "card").click();
    for (const [name, value] of [["name", "Test Person"], ["phone", "050-1234567"], ["email", "test@example.com"]]) {
      await page.locator(`form[data-ws-signup] [name="${name}"]`).fill(value!);
    }
    await page.locator('form[data-ws-signup] [name="consent"]').check();
    await page.locator("form[data-ws-signup] button[type=submit]").click();
    await expect(page.locator('[data-track-section="workshop-signup-error-full"]')).toBeVisible();
    await expect(row(page, "2026-12-30")).toHaveClass(/ws-evening--sold/);
    await expect(row(page, "2026-12-30").locator(".ws-chip")).toHaveText("נגמרו המקומות");
  });

  for (const width of [390, 1440]) {
    test(`no sideways scroll with a last and a full date at ${width}`, async ({ page }) => {
      await openWith(page, { "2026-12-30": "full", "2027-01-06": "last" }, width);
      await expect(row(page, "2027-01-06").locator(".ws-note")).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    });
  }
});

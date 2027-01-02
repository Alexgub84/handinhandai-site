import { readFileSync } from "node:fs";
import { test, expect } from "@playwright/test";
import { siteContact } from "../src/data/site-contact";

// Issue #354: /plumbing ported from the approved drawing (v3). Hebrew strings
// are literals here, copied from the drawing's copy.json, so the page cannot
// drift from it through the data file.

const section = (name: string) => `[data-track-section="${name}"]`;

/** Seconds, from the MP4 `mvhd` box of a film in public/. */
function filmSeconds(src: string): number {
  const file = readFileSync(new URL(`../public${src}`, import.meta.url));
  const box = file.indexOf("mvhd");
  expect(box, `${src} has an mvhd box`).toBeGreaterThan(0);
  const version = file.readUInt8(box + 4);
  const timescale = file.readUInt32BE(box + (version === 1 ? 24 : 16));
  const duration =
    version === 1
      ? Number(file.readBigUInt64BE(box + 28))
      : file.readUInt32BE(box + 20);
  return duration / timescale;
}

test.beforeEach(async ({ page }) => {
  await page.goto("/plumbing");
});

const SECTIONS = [
  "plumbing-hero",
  "plumbing-quote-line",
  "plumbing-day",
  "orders",
  "operations",
  "plumbing-crew",
  "plumbing-recommendation",
  "plumbing-example",
  "plumbing-about",
  "plumbing-start",
  "plumbing-faq",
  "plumbing-closing",
];

const CTA = "אני רוצה אפליקציה כזאת";
const WHO = "דברו ישירות עם אלכס";

test("sections come in the drawing's order, each labelled once", async ({ page }) => {
  const order = await page
    .locator("#main > section")
    .evaluateAll((els) => els.map((el) => el.id || el.getAttribute("data-track-section")));
  expect(order).toEqual(SECTIONS);
});

test("one h1 with the drawing's heading; the title keeps the search phrase", async ({ page }) => {
  expect(await page.evaluate(() => document.querySelectorAll("h1").length)).toBe(1);
  await expect(page.locator("#main h1")).toHaveText("הזמנתם 40 ובתעודת המשלוח כתוב 28");
  await expect(page).toHaveTitle(/מערכת ניהול לחברת אינסטלציה/);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    /מערכת ניהול לחברת אינסטלציה/,
  );
});

test("the section headings", async ({ page }) => {
  await expect(page.locator("#main h2")).toHaveText([
    "יום רגיל בשטח",
    "החוסר מתגלה כשהמשלוח מגיע",
    "ליקוי נפתח עם תמונה והתיקון נשלח לאישור",
    "הצוות והקבלנים עובדים עם זה באתר",
    "מה לקוח כתב לי",
    "זאת דוגמה לאפליקציה שבנינו",
    "עם מי מדברים",
    "איך מתחילים",
    "שאלות קצרות",
  ]);
});

test("the two page buttons say the same words and each has the who-answers line beside it", async ({
  page,
}) => {
  for (const label of ["plumbing-hero-whatsapp", "plumbing-closing-whatsapp"]) {
    const button = page.locator(`[data-track="${label}"]`);
    await expect(button).toHaveText(CTA);
    await expect(page.locator(`[data-track="${label}"] + .ai-note`)).toHaveText(WHO);
  }
  await expect(page.locator('[data-track="page-header-whatsapp"]')).toHaveText("בואו נדבר");
});

test("the line under the first button says it is an example and asks", async ({ page }) => {
  const line = page.locator(".sp-hero .pl-cta-row + p");
  await expect(line).toHaveText(
    "זאת דוגמה לאפליקציה שבנינו לחברת אינסטלציה גדולה.רוצים שנבנה גם לחברה שלכם?",
  );
  await expect(line.locator("br")).toHaveCount(1);
});

test("no floating WhatsApp button shows, even after scrolling down", async ({ page }) => {
  await page.mouse.wheel(0, 5000);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(1000);
  await expect(page.locator('[data-track="floating-whatsapp"]')).toBeHidden();
});

test("the films sit inside their sections with a length badge equal to the file", async ({
  page,
}) => {
  for (const [sec, src] of [
    ["orders", "/videos/orders.mp4"],
    ["operations", "/videos/operations.mp4"],
  ] as const) {
    const video = page.locator(`#${sec} video`);
    await expect(video).toHaveAttribute("src", src);
    await expect(video).toHaveAttribute("preload", "metadata");
    await expect(video).toHaveAttribute("playsinline", "");
    expect(await video.evaluate((el: HTMLVideoElement) => el.autoplay)).toBe(false);
    await expect(page.locator(`#${sec} .sp-len`)).toHaveText(
      `${Math.floor(filmSeconds(src))} שנ׳`,
    );
  }
});

test("every picture on the page loads at the size it declares", async ({ page }) => {
  const images = page.locator("#main img");
  await expect(images).toHaveCount(12);
  for (const img of await images.all()) {
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
    const [nw, nh, w, h] = await img.evaluate((el: HTMLImageElement) => [
      el.naturalWidth,
      el.naturalHeight,
      Number(el.getAttribute("width") ?? el.naturalWidth),
      Number(el.getAttribute("height") ?? el.naturalHeight),
    ]);
    expect([w, h]).toEqual([nw, nh]);
  }
});

test("how a project starts: three steps, no price and no duration", async ({ page }) => {
  const block = page.locator(section("plumbing-start"));
  await expect(block.locator("ol > li")).toHaveCount(3);
  // Step numbers are CSS counters, so any digit in the text is outside them.
  const text = (await block.textContent()) ?? "";
  expect(text).not.toMatch(/\d/);
  expect(text).not.toMatch(/[₪$€£]|ש["״]ח|שקל/);
  expect(text).not.toMatch(/שבוע/);
});

test("five short answers, then the five things not built yet", async ({ page }) => {
  const block = page.locator(section("plumbing-faq"));
  await expect(block.locator("dl dt")).toHaveCount(5);
  await expect(block.locator("h3")).toHaveText("מה עוד אנחנו יכולים לבנות לכם");
  await expect(block.locator("ul > li")).toHaveCount(5);
});

test("every WhatsApp link goes to Alex's number", async ({ page }) => {
  const hrefs = await page
    .locator('a[href*="wa.me"]')
    .evaluateAll((els) => els.map((el) => el.getAttribute("href") ?? ""));
  expect(hrefs.length).toBeGreaterThan(0);
  for (const href of hrefs) {
    expect(href.split("?")[0]).toBe(siteContact.whatsapp);
  }
});

test("the buttons are labelled for analytics", async ({ page }) => {
  for (const label of [
    "page-header-whatsapp",
    "plumbing-hero-whatsapp",
    "plumbing-see-it",
    "plumbing-film-play-orders",
    "plumbing-film-play-operations",
    "plumbing-recommendation-more",
    "plumbing-closing-whatsapp",
  ]) {
    await expect(page.locator(`[data-track="${label}"]`), label).toHaveCount(1);
  }
});

test("nothing is wider than a 390px screen, and nothing zooms on a tap", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const { scrollWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
  const zooming = await page
    .locator("#main a, #main button, #main summary")
    .evaluateAll((els) =>
      els.filter((el) => getComputedStyle(el).touchAction !== "manipulation").map((el) => el.outerHTML),
    );
  expect(zooming).toEqual([]);
});

// The client's recommendation. The fixture is the client's own text, unchanged.
const recommendationFile = readFileSync(
  new URL("./fixtures/plumbing/recommendation-text.txt", import.meta.url),
  "utf8",
).trim();
const signature = "יוני צ. בעלים של חברת אינסטלציה";

test("one recommendation sentence follows the first screen", async ({ page }) => {
  const block = page.locator(section("plumbing-quote-line"));
  await expect(block.locator("figcaption")).toHaveText(signature);
  const sentence = (await block.locator("blockquote p").textContent()) ?? "";
  expect(sentence).not.toBe("");
  expect(recommendationFile).toContain(sentence);
});

test("the recommendation card: two sentences, the picture, and the whole message behind a tap", async ({
  page,
}) => {
  const block = page.locator(section("plumbing-recommendation"));
  const sentences = await block.locator("blockquote p").allTextContents();
  expect(sentences).toHaveLength(2);
  for (const sentence of sentences) expect(recommendationFile).toContain(sentence);
  await expect(block.locator("figcaption")).toHaveText(signature);
  await expect(block.locator("img")).toHaveAttribute("alt", /\S/);

  const whole = block.locator("details p");
  await expect(whole).toBeHidden();
  await block.locator("summary").click();
  await expect(whole).toBeVisible();
  const text = (await whole.textContent()) ?? "";
  expect(text.split("\n\n")).toEqual(recommendationFile.split("\n\n"));
});

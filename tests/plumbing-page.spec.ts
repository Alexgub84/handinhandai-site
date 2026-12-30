import { readFileSync } from "node:fs";
import { test, expect } from "@playwright/test";
import * as data from "../src/data/plumbing";
import { siteContact } from "../src/data/site-contact";

// Issue #351, order 351-d: the feature list, the block about Alex and "how a
// project starts" on /plumbing, ahead of a Facebook video ad.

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

test("blocks come in order: chapters, features, about, start, closing", async ({ page }) => {
  const order = await page
    .locator(
      [
        "#orders",
        "#operations",
        section("plumbing-features"),
        section("plumbing-about"),
        section("plumbing-start"),
        section("plumbing-closing"),
      ].join(", "),
    )
    .evaluateAll((els) => els.map((el) => el.id || el.getAttribute("data-track-section")));
  expect(order).toEqual([
    "orders",
    "operations",
    "plumbing-features",
    "plumbing-about",
    "plumbing-start",
    "plumbing-closing",
  ]);
});

test("feature list: six built items, then the in-development sub-heading, then five", async ({
  page,
}) => {
  const now = data.features?.now ?? [];
  const dev = data.features?.inDevelopment ?? [];
  expect(now).toHaveLength(6);
  expect(dev).toHaveLength(5);

  const block = page.locator(section("plumbing-features"));
  const rows = await block
    .locator("li, h3")
    .evaluateAll((els) => els.map((el) => `${el.tagName} ${el.textContent?.trim()}`));
  expect(rows).toEqual([
    ...now.map((text) => `LI ${text}`),
    `H3 ${data.features.inDevelopmentLabel}`,
    ...dev.map((text) => `LI ${text}`),
  ]);
  await expect(block).not.toContainText("בשימוש");
});

test("about: the photo loads and there are exactly two lines", async ({ page }) => {
  const block = page.locator(section("plumbing-about"));
  const photo = block.locator("img");
  await photo.scrollIntoViewIfNeeded();
  await expect
    .poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBeGreaterThan(0);
  await expect(block.locator("p")).toHaveCount(2);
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

test("each film badge says the film file's real length in whole seconds", async ({ page }) => {
  for (const { film } of data.chapters) {
    const badge = await page.locator(`#${film.id} .pv-badge`).textContent();
    expect(badge?.match(/\d+/)?.[0]).toBe(String(Math.floor(filmSeconds(film.src))));
  }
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

test("the page's sections and buttons are labelled for analytics", async ({ page }) => {
  for (const name of [
    "plumbing-hero",
    "plumbing-features",
    "plumbing-about",
    "plumbing-start",
    "plumbing-closing",
  ]) {
    await expect(page.locator(section(name)), name).toHaveCount(1);
  }
  for (const label of [
    "page-header-whatsapp",
    "plumbing-hero-whatsapp",
    "plumbing-closing-whatsapp",
    "plumbing-film-play-orders",
    "plumbing-film-play-operations",
    "floating-whatsapp",
  ]) {
    await expect(page.locator(`[data-track="${label}"]`), label).not.toHaveCount(0);
  }
});

test("nothing is wider than a 390px screen", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const { scrollWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
});

// Issue #351, order 351-e: the line under the headline and the client's
// recommendation. The fixture is the client's own text, unchanged.
const recommendationFile = readFileSync(
  new URL("./fixtures/plumbing/recommendation-text.txt", import.meta.url),
  "utf8",
).trim();
const signature = "יוני צ. בעלים של חברת אינסטלציה";

test("the line under the headline is the element right after the h1", async ({ page }) => {
  const next = page.locator(".pl-hero h1 + *");
  await expect(next).toHaveText(/40.*28/);
  await expect(next).toHaveText(data.hero.underHeadline);
});

test("one recommendation sentence sits between the hero WhatsApp button and the chapters", async ({
  page,
}) => {
  const block = page.locator(section("plumbing-quote-line"));
  await expect(block.locator("footer")).toHaveText(signature);
  const sentence = (await block.locator("p").textContent()) ?? "";
  expect(sentence).not.toBe("");
  expect(recommendationFile).toContain(sentence);

  const order = await page
    .locator(
      [
        '[data-track="plumbing-hero-whatsapp"]',
        ".pl-hero .ai-note",
        section("plumbing-quote-line"),
        "[data-pl-scroll-to-film]",
        "#orders",
      ].join(", "),
    )
    .evaluateAll((els) =>
      els.map(
        (el) =>
          el.getAttribute("data-track") ??
          el.getAttribute("data-track-section") ??
          (el.id || el.classList[0]),
      ),
    );
  expect(order).toEqual([
    "plumbing-hero-whatsapp",
    "ai-note",
    "plumbing-quote-line",
    "pl-scroll-btn",
    "orders",
  ]);
});

test("the whole recommendation is above the closing button: picture, text, signature", async ({
  page,
}) => {
  const block = page.locator(`.pl-closing ${section("plumbing-recommendation")}`);
  const text = (await block.locator("blockquote p").textContent()) ?? "";
  expect(text.split("\n\n")).toEqual(recommendationFile.split("\n\n"));
  await expect(block.locator("figcaption")).toHaveText(signature);

  const picture = block.locator("img");
  await expect(picture).toHaveAttribute("alt", /\S/);
  await expect(picture).toHaveAttribute("loading", "lazy");
  await picture.scrollIntoViewIfNeeded();
  await expect
    .poll(() => picture.evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBeGreaterThan(0);
  const size = await picture.evaluate((img: HTMLImageElement) => [
    img.naturalWidth,
    img.naturalHeight,
    Number(img.getAttribute("width")),
    Number(img.getAttribute("height")),
  ]);
  expect(size.slice(2)).toEqual(size.slice(0, 2));

  const order = await block.evaluate((el) => {
    const button = document.querySelector('[data-track="plumbing-closing-whatsapp"]');
    const parts = [...el.querySelectorAll("img, blockquote, figcaption"), button];
    const inOrder = parts.every(
      (part, i) =>
        i === 0 ||
        !!(parts[i - 1]!.compareDocumentPosition(part!) & Node.DOCUMENT_POSITION_FOLLOWING),
    );
    return { tags: parts.map((part) => part?.tagName), inOrder };
  });
  expect(order).toEqual({ tags: ["IMG", "BLOCKQUOTE", "FIGCAPTION", "A"], inOrder: true });
});

test("the two recommendation sections are labelled once each", async ({ page }) => {
  await expect(page.locator(section("plumbing-quote-line"))).toHaveCount(1);
  await expect(page.locator(section("plumbing-recommendation"))).toHaveCount(1);
});

import { test, expect, type Page } from "@playwright/test";
import { siteContact, legal } from "../src/data/site-contact";
import { caseStudies } from "../src/data/case-studies";

const WA = siteContact.whatsapp.replace("https://", "");
const TITLE = "אלכס — HandInHandAI: סוכני AI ומערכות ניהול לעסקים";

// Issue #104, Design item 4 (verifier round 2): a layout-measuring test must
// test the settled page, not a mid-animation frame — but a fixed delay is
// just a smaller guess about machine speed, the exact failure mode this
// issue exists to remove. Ask the page itself instead: `document
// .getAnimations()` returns every animation and each has a `.finished`
// promise. The hero also runs several *infinite* decorative animations
// (orbiting rings, floating chips, app.css's ah-spin/ah-bob/ah-float/etc.) —
// those never finish, so this filters them out by their own timing
// (`iterations === Infinity`) rather than waiting on them. `capMs` is a
// safety net for an animation Playwright can't observe correctly, not the
// primary wait; a page with no finite animation running resolves immediately.
async function waitForEntranceAnimations(page: Page, capMs = 2000): Promise<void> {
  await page.evaluate(async (cap) => {
    const finite = document
      .getAnimations()
      .filter((a) => a.effect?.getTiming().iterations !== Infinity);
    const settled = Promise.all(finite.map((a) => a.finished.catch(() => undefined)));
    const capped = new Promise<void>((resolve) => setTimeout(resolve, cap));
    await Promise.race([settled, capped]);
  }, capMs);
}

test.describe("homepage v3 (/)", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    /* Dev server loads component scripts as separate modules; every test in this
       block operates on the rendered homepage, so wait for its first visible
       content (the hero headline, asserted directly by the first test below)
       rather than for the network to go quiet. */
    await expect(page.locator("#top h1")).toBeVisible();
  });

  test("renders the hero headline with the rotating word", async ({ page }) => {
    const h1 = page.locator("#top h1");
    await expect(h1).toBeVisible();
    await expect(h1).toContainText("אני אלכס");
    await expect(page.locator("[data-rotator] .ah-rot-w.is-on")).toHaveCount(1);
  });

  test("has the Hebrew document title", async ({ page }) => {
    await expect(page).toHaveTitle(TITLE);
  });

  test("all sections render in the spec order", async ({ page }) => {
    const ids = ["top", "services", "why-alex", "about", "why", "contact"];
    const order = await page.evaluate(
      (ids) => ids.map((id) => document.getElementById(id)?.getBoundingClientRect().top ?? -1),
      ids
    );
    for (let i = 1; i < order.length; i++) {
      expect(order[i], `#${ids[i]} should come after #${ids[i - 1]}`).toBeGreaterThan(order[i - 1]);
    }
    await expect(page.locator("footer.ft")).toBeAttached();
  });

  test("primary CTAs point to WhatsApp with prefilled text", async ({ page }) => {
    const cta = page.locator(`a[href*="${WA}"]`).first();
    await expect(cta).toBeVisible();
    const href = await cta.getAttribute("href");
    expect(href).toContain("?text=");
  });

  test("service-track CTAs prefill the track name", async ({ page }) => {
    const links = page.locator("#services a.tr-btn");
    await expect(links).toHaveCount(2);
    const href = await links.first().getAttribute("href");
    expect(decodeURIComponent(href ?? "")).toContain("במסלול: פיתוח מערכות ניהול");
  });

  test("today / possible switch flips the dark section", async ({ page }) => {
    const section = page.locator("#why");
    await section.scrollIntoViewIfNeeded();
    await page.locator('#why [data-mode="order"]').click();
    await expect(section).toHaveClass(/is-order/);
    await expect(page.locator('#why [data-mode="order"]')).toHaveAttribute("aria-pressed", "true");
    await page.locator('#why [data-mode="chaos"]').click();
    await expect(section).not.toHaveClass(/is-order/);
  });

  test("the homepage shows the examples section and links to it", async ({ page }) => {
    await expect(page.locator("#example")).toHaveCount(1);
    await expect(page.locator('a[href="#example"]')).not.toHaveCount(0);
  });

  test("contact form validates and opens WhatsApp with the composed message", async ({ page }) => {
    const form = page.locator("[data-ct-form]");
    await form.scrollIntoViewIfNeeded();
    await form.locator("button[type=submit]").click();
    await expect(form.locator('[data-err="name"]')).toBeVisible();
    await expect(form.locator('[data-err="phone"]')).toBeVisible();

    await form.locator("#ct-name").fill("דני");
    await form.locator("#ct-phone").fill("050-123-4567");
    await form.locator("#ct-msg").fill("יש לי בלגן");
    const popup = page.waitForEvent("popup");
    await form.locator("button[type=submit]").click();
    const win = await popup;
    /* wa.me redirects to api.whatsapp.com in a real browser; assert on number + payload. */
    const url = decodeURIComponent(win.url()).replace(/\+/g, " ");
    expect(url).toContain(siteContact.whatsapp.replace("https://wa.me/", ""));
    expect(url).toContain("שם: דני");
    expect(url).toContain("טלפון: 050-123-4567");
    expect(url).toContain("יש לי בלגן");
    await expect(form.locator("[data-done]")).toBeVisible();
  });

  test("mobile hero orders headline, portrait, buttons, benefit chips", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    /* ".ah-bench" is the last element this test measures (asserted below), so
       waiting on it proves the whole hero chain above it has rendered. */
    await expect(page.locator("#top .ah-bench")).toBeVisible();
    await waitForEntranceAnimations(page);

    const headline = await page.locator("#top h1").boundingBox();
    const portrait = await page.locator("#top .ah-visual").boundingBox();
    const actions = await page.locator("#top .ah-actions").boundingBox();
    expect(headline!.y + headline!.height).toBeLessThanOrEqual(portrait!.y);
    expect(portrait!.y + portrait!.height).toBeLessThanOrEqual(actions!.y);

    /* Nothing may sit outside the viewport horizontally, and the portrait keeps a usable size. */
    const hscroll = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(hscroll).toBe(false);
    expect(portrait!.height).toBeGreaterThanOrEqual(250);

    /* Benefit chips close the hero on the phone, and the whole block fits one screen. */
    const bench = await page.locator("#top .ah-bench").boundingBox();
    expect(actions!.y + actions!.height).toBeLessThanOrEqual(bench!.y);
    expect(bench!.y + bench!.height).toBeLessThanOrEqual(844);
  });

  test("short phone screens still fit the whole hero above the fold", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await page.goto("/");
    await expect(page.locator("#top .ah-bench")).toBeVisible();
    await waitForEntranceAnimations(page);

    const bench = await page.locator("#top .ah-bench").boundingBox();
    expect(bench!.y + bench!.height).toBeLessThanOrEqual(640);
  });

  test("desktop hero keeps the headline beside the portrait", async ({ page }) => {
    await waitForEntranceAnimations(page);
    const headline = await page.locator("#top h1").boundingBox();
    const portrait = await page.locator("#top .ah-visual").boundingBox();
    /* RTL: text column on the right, portrait on the left, vertically overlapping. */
    expect(headline!.x).toBeGreaterThan(portrait!.x);
    expect(headline!.y).toBeLessThan(portrait!.y + portrait!.height);
  });

  test("shows one short line next to WhatsApp CTAs, never the who-answers disclosure", async ({ page }) => {
    await expect(page.locator("#top .ai-note")).toContainText("דברו ישירות עם אלכס");
    await expect(page.locator("#contact .ai-note--panel")).toContainText("דברו ישירות עם אלכס");
    await expect(page.locator("#contact .ct-ai-badge")).toContainText("דברו ישירות עם אלכס");
    await expect(page.locator("[data-ct-form] .ai-note")).toBeVisible();
    await expect(page.locator("[data-fw] .fw-tip")).toContainText("דברו ישירות עם אלכס");

    const body = await page.locator("body").innerText();
    expect(body).not.toContain("עוזר AI");
    expect(body).not.toContain("העוזר הדיגיטלי");
    expect(body).not.toContain("עונה אלכס בעצמו");
    expect(body).not.toContain("עוזר אוטומטי");
  });

  // Issue #81: Sasha is now a named, public feature — the 29 Nov council
  // finding that kept the assistant persona off the homepage no longer
  // applies (superseded, 15 Dec 2026). A secondary button links straight to
  // Sasha's own WhatsApp (manager ruling, 15 Dec 2026 — the earlier plain
  // line to /sasha was "broken"), never instead of Alex's own WhatsApp CTA.
  test("a secondary button links straight to Sasha's WhatsApp next to the homepage WhatsApp CTAs, Alex's own button staying first", async ({
    page,
  }) => {
    const heroGroup = page.locator("#top .ah-ai-note-group");
    await expect(heroGroup.locator(".ai-note")).toContainText("דברו ישירות עם אלכס");
    const heroSashaHref = await heroGroup.locator(".sasha-note").getAttribute("href");
    expect(heroSashaHref).toContain("wa.me/972545053620");
    await expect(heroGroup.locator(".sasha-note")).toContainText("דברו עם העוזרת האישית שלי");

    const panelHref = await page.locator("#contact .ai-note--panel + .sasha-note").getAttribute("href");
    expect(panelHref).toContain("wa.me/972545053620");
    const formHref = await page.locator("[data-ct-form] .ai-note + .sasha-note").getAttribute("href");
    expect(formHref).toContain("wa.me/972545053620");

    await expect(page.locator("[data-fw] .fw-tip")).toContainText("העוזרת האישית שלי");
  });

  test("seven WhatsApp CTAs carry computed data-track labels pointing at the site number", async ({ page }) => {
    const labels = [
      "nav-whatsapp",
      "contact-whatsapp",
      "services-track-01-whatsapp",
      "services-track-02-whatsapp",
      "case-studies-whatsapp",
      "about-whatsapp",
      "why-toggle-whatsapp",
      "footer-whatsapp",
    ];
    for (const label of labels) {
      const el = page.locator(`[data-track="${label}"]`);
      await expect(el).toHaveCount(1);
      await expect(el).toHaveAttribute("href", new RegExp(WA.replace(".", "\\.")));
    }

    await expect(page.locator("#contact .ct-method.wa .v")).toHaveText(siteContact.phoneDisplay);
  });

  test("exposes ProfessionalService JSON-LD for SEO/AI findability", async ({ page }) => {
    const raw = await page.locator('script[type="application/ld+json"]').first().textContent();
    const data = JSON.parse(raw || "{}");
    expect(data["@type"]).toBe("ProfessionalService");
    expect(data.name).toBe("handinhand");
  });

  test("renders full static HTML (server-rendered, not an empty root)", async ({ page }) => {
    const bodyText = await page.locator("main").innerText();
    expect(bodyText).toContain("למה אלכס");
    expect(bodyText).toContain("מוכנים לעשות");
  });

  test("footer links to the legal pages", async ({ page }) => {
    for (const href of ["/about", "/terms", "/privacy-sasha"]) {
      await expect(page.locator(`footer a[href="${href}"]`)).toBeAttached();
    }
  });

  /* Meta Business Verification reads the homepage for the legal name — it must be in
     visible text, not just on /about, /terms or /privacy-sasha (issue: legal-name-homepage). */
  test("footer carries the legal business name and osek number in visible text", async ({ page }) => {
    const footerText = await page.locator("footer.ft .ft-bottom").innerText();
    expect(footerText).toContain(legal.legalName.he);
    expect(footerText).toContain(legal.osekNumber);
  });

  test("the years counter reads seven everywhere it renders on the homepage", async ({ page }) => {
    await expect(page.locator("#about [data-years]")).toHaveAttribute("data-years", "7");
    const bodyText = await page.locator("main").innerText();
    expect(bodyText).toContain("שבע שנים");
    expect(bodyText).not.toContain("חמש שנים");
  });

  test("no horizontal overflow at 390px", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await expect(page.locator("#top .ah-bench")).toBeVisible();
    await waitForEntranceAnimations(page);

    const hscroll = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(hscroll).toBe(false);
  });

  test("hero image is the background-free cutout with non-empty alt text", async ({ page }) => {
    const img = page.locator("#top .ah-portrait img");
    await expect(img).toHaveAttribute("src", "/home/alex-cutout.webp");
    const alt = await img.getAttribute("alt");
    expect(alt).toBeTruthy();
    expect(alt).not.toBe("");
    expect(alt).toContain("אלכס");
  });
});

test.describe("case studies on the homepage", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    /* Every test below reads the case-studies section; wait for its cards
       (asserted directly further down) rather than for network silence. */
    await expect(page.locator("#example .cs-card").first()).toBeVisible();
  });

  test("the section sits between About and the why toggle", async ({ page }) => {
    const ids = ["top", "services", "why-alex", "about", "example", "why", "contact"];
    const order = await page.evaluate(
      (ids) => ids.map((id) => document.getElementById(id)?.getBoundingClientRect().top ?? -1),
      ids
    );
    for (let i = 1; i < order.length; i++) {
      expect(order[i], `#${ids[i]} should come after #${ids[i - 1]}`).toBeGreaterThan(order[i - 1]);
    }
  });

  test("is indexable", async ({ page }) => {
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /^index, follow/);
  });

  test("case-studies section renders a card per entry in the data file", async ({ page }) => {
    const cards = page.locator("#example .cs-card");
    await expect(cards).toHaveCount(caseStudies.length);

    const first = cards.first();
    await first.scrollIntoViewIfNeeded();
    await expect(first.locator(".cs-h")).toHaveText(caseStudies[0].title);
    await expect(first.locator(".cs-client b")).toHaveText(caseStudies[0].client);
    await expect(first.locator(".cs-metric")).toHaveCount(caseStudies[0].results?.length ?? 0);
    await expect(page.locator('a[href="#example"]')).not.toHaveCount(0);
  });

  test("a card whose product ships in the stores shows both store badges", async ({ page }) => {
    const withStores = caseStudies.filter((c) => c.stores?.length);
    expect(withStores.length).toBeGreaterThan(0);

    const badges = page.locator("#example .cs-card .sb-badge");
    await expect(badges).toHaveCount(withStores.reduce((n, c) => n + (c.stores?.length ?? 0), 0));
    await expect(badges.first()).toContainText("App Store");
  });

  test("no bracketed placeholders or XX values reach the page", async ({ page }) => {
    const text = await page.locator("#example").innerText();
    expect(text).not.toMatch(/\[[^\]]*\]/);
    expect(text).not.toContain("XX");
  });

  test("metric count-up keeps thousands separators", async ({ page }) => {
    const first = caseStudies.find((c) => c.results?.length)?.results?.[0];
    // No card carries metrics since the 2026-10-16 review; the count-up stays
    // covered for the day a client agrees to publish figures again.
    test.skip(!first, "no case card carries metrics");
    const metric = page.locator("#example .cs-val").first();
    await metric.scrollIntoViewIfNeeded();
    await expect(metric).toHaveText(first!.value, { timeout: 5000 });
  });

  test("a card without results renders no metric row", async ({ page }) => {
    const withResults = caseStudies.filter((c) => c.results?.length).length;
    await expect(page.locator("#example .cs-results")).toHaveCount(withResults);
  });

  test("the fourth card is Sasha, track 02, linking to /sasha", async ({ page }) => {
    const sasha = caseStudies.find((c) => c.client === "Sasha");
    expect(sasha).toBeTruthy();
    expect(sasha!.track).toBe("02");
    expect(sasha!.href).toBe("/sasha");
    expect(sasha!.results).toBeUndefined();
    expect(sasha!.stores).toBeUndefined();

    const card = page.locator("#example .cs-card", { hasText: "Sasha" });
    await expect(card.locator(".cs-link")).toHaveAttribute("href", "/sasha");
  });
});

test.describe("/sasha page", () => {
  test("renders the Meta Cloud API fact and a WhatsApp link to Sasha's number", async ({ page }) => {
    await page.goto("/sasha");
    await expect(page.locator("main h1")).toBeVisible();
    await expect(page.locator("body")).toContainText("Cloud API");

    const sashaButton = page.locator('a[data-track="sasha-page-whatsapp"]');
    const sashaHref = await sashaButton.getAttribute("href");
    expect(sashaHref).toContain("wa.me/972545053620");

    const alexButton = page.locator('a[data-track="sasha-page-alex-whatsapp"]');
    const alexHref = await alexButton.getAttribute("href");
    expect(alexHref).toContain("wa.me/972546340926");

    await expect(page.locator("body")).toContainText("רוצים לנסות?");
    await expect(page.locator("body")).toContainText("רוצים עוזרת כזו גם לעסק שלכם?");
  });
});

test.describe("Sasha's WhatsApp number", () => {
  test("is set to the real number, not the placeholder", async () => {
    const { SASHA_WHATSAPP_NUMBER } = await import("../src/data/site-contact");
    expect(SASHA_WHATSAPP_NUMBER).not.toBe("REPLACE_WITH_SASHA_WHATSAPP_NUMBER");
    expect(SASHA_WHATSAPP_NUMBER).toMatch(/^\d{10,15}$/);
    expect(SASHA_WHATSAPP_NUMBER).toBe("972545053620");
  });
});

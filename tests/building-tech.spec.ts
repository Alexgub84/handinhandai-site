import { test, expect, type Page } from '@playwright/test';

// Issue #245 expansion — Ruling 8 asks for exactly three checks: the
// section ids in document order (proves the two new sections, TheThought
// and Examples, are mounted and the six existing sections are untouched in
// order), the og:image path (proves the dedicated OG crop replaced the
// inherited site default), and no horizontal overflow at 390px (the
// specimen adds a full-width hero photo and two new text-heavy sections,
// so this is the regression the phone-width check exists to catch).

const EXPECTED_SECTION_IDS = [
  'opening',
  'the-thought',
  'gap',
  'how-it-works',
  'examples',
  'proof',
  'objections',
  'close',
];

// Issue #104, Design item 4 (verifier round 2): wait for the page's own
// running animations to actually finish rather than guess a duration — see
// home.spec.ts for the full reasoning.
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

test.describe('/building-tech expansion (issue #245)', () => {
  test('section ids render in document order, including the two new sections', async ({ page }) => {
    await page.goto('/building-tech');
    await expect(page.locator('main')).toBeVisible();

    const domIds = await page.locator('main [id]').evaluateAll((els) => els.map((el) => el.id));
    const renderedExpectedIds = domIds.filter((id) => EXPECTED_SECTION_IDS.includes(id));
    expect(renderedExpectedIds).toEqual(EXPECTED_SECTION_IDS);
  });

  test('og:image points at the dedicated building-tech crop, not the site default', async ({ page }) => {
    await page.goto('/building-tech');
    const ogImage = page.locator('meta[property="og:image"]');
    const content = await ogImage.getAttribute('content');
    expect(content).toContain('/og/building-tech/og.jpg');
    expect(content).not.toContain('/og/default.jpg');
  });

  test('at 390px: no horizontal overflow', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/building-tech');
    await expect(page.locator('main')).toBeVisible();
    await waitForEntranceAnimations(page);

    const { scrollWidth, clientWidth } = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(scrollWidth).toBe(clientWidth);
  });
});

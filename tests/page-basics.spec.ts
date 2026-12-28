import { test, expect } from '@playwright/test';

/* Issue #343: one h1 on the legal pages, and /llms.txt. */

const ORIGIN = 'https://handinhandai.com';

/* The English heading's computed styles, recorded while it was still an h1. */
const INK = 'oklch(0.21 0.034 264.665)';
const HEADINGS = [
  { path: '/about/', text: 'About handinhand', marginBottom: '24px' },
  { path: '/terms/', text: 'Terms of Use', marginBottom: '12px' },
  { path: '/privacy-sasha/', text: 'Privacy Policy', marginBottom: '12px' },
];
const SIZES = [
  { width: 390, fontSize: '30px', lineHeight: '36px' },
  { width: 1280, fontSize: '36px', lineHeight: '40px' },
];

for (const { path, text, marginBottom } of HEADINGS) {
  test(`${path} has exactly one h1`, async ({ page }) => {
    await page.goto(path);
    // Counted in the document itself: the dev toolbar's shadow DOM has h1s of its own.
    expect(await page.evaluate(() => document.querySelectorAll('h1').length)).toBe(1);
  });

  for (const { width, fontSize, lineHeight } of SIZES) {
    test(`${path} English heading looks as before at ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      const heading = page.locator('section[dir="ltr"] > :first-child');
      await expect(heading).toHaveText(text);
      await expect(page.getByRole('heading', { name: text, exact: true })).toHaveCount(1);
      for (const [property, value] of [
        ['font-size', fontSize],
        ['line-height', lineHeight],
        ['font-weight', '700'],
        ['color', INK],
        ['margin-top', '0px'],
        ['margin-bottom', marginBottom],
      ] as const) {
        await expect(heading).toHaveCSS(property, value);
      }
    });
  }
}

test('/llms.txt describes the business and every link in it answers', async ({ request }) => {
  const response = await request.get('/llms.txt');
  expect(response.status()).toBe(200);
  const body = await response.text();
  expect(body).toContain('handinhand is a brand of Alex Guberman');
  expect(body).toContain('We build custom AI systems for small and medium businesses');

  const links = [...body.matchAll(/\]\((\S+?)\)/g)].map((m) => m[1]!);
  expect(links).toEqual(
    ['/', '/about/', '/workshops/', '/plumbing/', '/articles/', '/install-skill/', '/terms/', '/privacy-sasha/'].map(
      (path) => `${ORIGIN}${path}`,
    ),
  );
  for (const link of links) {
    expect((await request.get(new URL(link).pathname)).status(), link).toBe(200);
  }
});

import { test, expect, type Page } from '@playwright/test';

import * as organization from '../src/data/organization-schema';

/* Issue #343: sameAs, WebSite, BreadcrumbList and escaped JSON-LD. */

const ORIGIN = 'https://handinhandai.com';
const PROFILES = [
  'https://www.facebook.com/alex.guberman.1',
  'https://x.com/AlexGuberman',
  'https://github.com/Alexgub84',
];

type Block = Record<string, unknown> & {
  itemListElement?: { position: number; name: string; item: string }[];
};

async function blocks(page: Page, path: string): Promise<Block[]> {
  await page.goto(path);
  const raw = await page.locator('script[type="application/ld+json"]').allTextContents();
  return raw.map((t) => JSON.parse(t) as Block);
}

const ofType = (all: Block[], type: string): Block[] => all.filter((b) => b['@type'] === type);

test.describe('sameAs', () => {
  for (const [path, type] of [
    ['/', 'ProfessionalService'],
    ['/about/', 'ProfessionalService'],
    ['/about/', 'Person'],
  ] as const) {
    test(`${type} on ${path} carries exactly the three profiles`, async ({ page }) => {
      const found = ofType(await blocks(page, path), type);
      expect(found).toHaveLength(1);
      expect(found[0]!.sameAs).toEqual(PROFILES);
    });
  }
});

test('the homepage has one WebSite and no BreadcrumbList', async ({ page }) => {
  const all = await blocks(page, '/');
  const sites = ofType(all, 'WebSite');
  expect(sites).toHaveLength(1);
  expect(sites[0]).toMatchObject({
    '@id': `${ORIGIN}/#website`,
    name: 'HandInHandAI',
    url: `${ORIGIN}/`,
    publisher: { '@id': `${ORIGIN}/#organization` },
  });
  expect(ofType(all, 'BreadcrumbList')).toHaveLength(0);
});

const INNER = [
  '/about/',
  '/terms/',
  '/workshops/',
  '/plumbing/',
  '/app-publishing/',
  '/install-skill/',
  '/privacy-sasha/',
  '/articles/',
  '/articles/app-or-website/',
];

for (const path of INNER) {
  test(`${path} has exactly one BreadcrumbList ending at its canonical`, async ({ page }) => {
    const all = await blocks(page, path);
    const lists = ofType(all, 'BreadcrumbList');
    expect(lists).toHaveLength(1);
    expect(ofType(all, 'WebSite')).toHaveLength(0);
    const items = lists[0]!.itemListElement!;
    const guide = path.startsWith('/articles/') && path !== '/articles/';
    expect(items.map((i) => i.position)).toEqual(guide ? [1, 2, 3] : [1, 2]);
    expect(items[0]).toMatchObject({ name: 'HandInHandAI', item: `${ORIGIN}/` });
    if (guide) expect(items[1]).toMatchObject({ name: 'כל המדריכים', item: `${ORIGIN}/articles/` });
    const last = items.at(-1)!;
    expect(last.item).toBe(await page.locator('link[rel="canonical"]').getAttribute('href'));
    expect(last.name).toBe((await page.title()).split(' | ')[0]);
  });
}

test('/404 has no BreadcrumbList', async ({ page }) => {
  const all = await blocks(page, '/404');
  expect(all.length).toBeGreaterThan(0);
  expect(ofType(all, 'BreadcrumbList')).toHaveLength(0);
});

test('serializeJsonLd cannot close its script tag and keeps the value', () => {
  const value = { a: '</script><script>alert(1)</script>', b: ['<!--', 'עברית'] };
  const serialize = (organization as { serializeJsonLd?: (v: unknown) => string }).serializeJsonLd;
  expect(serialize, 'serializeJsonLd is exported').toBeDefined();
  const out = serialize!(value);
  expect(out).not.toContain('<');
  expect(JSON.parse(out)).toEqual(value);
});

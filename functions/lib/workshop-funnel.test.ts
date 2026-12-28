import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test, type TestContext } from 'node:test';

import { faqs } from '../../src/data/workshops.ts';
import { fakeDb } from './fake-d1.ts';
import { onRequestGet } from '../stats.ts';

const ANALYTICS_SCHEMA = new URL('../../db/analytics-schema.sql', import.meta.url);
const DATE_A = '2026-12-30';
const DATE_B = '2027-01-06';

interface Event {
  session: string;
  type: 'view' | 'section' | 'depth' | 'click';
  path?: string;
  section?: string;
  label?: string;
  value?: number;
  source?: string;
  env?: string;
}

// Stamped "today": the dashboard's window is relative to the database clock.
function seeded(events: Event[]): ReturnType<typeof fakeDb> {
  const db = fakeDb(ANALYTICS_SCHEMA);
  const q = (v: string | undefined) => (v === undefined ? 'NULL' : `'${v.replace(/'/g, "''")}'`);
  for (const e of events) {
    db.exec(`INSERT INTO events (ts, day, visitor, session, type, path, utm_source, section, label, value, env)
      VALUES (${Date.now()}, date('now'), ${q(e.session)}, ${q(e.session)}, ${q(e.type)}, ${q(e.path ?? '/workshops')},
              ${q(e.source)}, ${q(e.section)}, ${q(e.label)}, ${e.value ?? 'NULL'}, ${q(e.env ?? 'live')})`);
  }
  return db;
}

const view = (session: string, over: Partial<Event> = {}): Event => ({ session, type: 'view', ...over });
const reach = (session: string, section: string, value = 0): Event => ({ session, type: 'section', section, value });
const press = (session: string, label: string): Event => ({ session, type: 'click', label });
const depth = (session: string, value: number): Event => ({ session, type: 'depth', value });

async function stats(t: TestContext, events: Event[], query = ''): Promise<string> {
  t.mock.method(globalThis, 'fetch', async () => new Response('[]'));
  const env = { STATS_TOKEN: 'x', ANALYTICS_SALT: 'y', ANALYTICS_DB: seeded(events).d1 };
  const request = new Request(`https://handinhandai.com/stats?k=x${query}`);
  const res = await onRequestGet({ request, env } as unknown as Parameters<typeof onRequestGet>[0]);
  assert.equal(res.status, 200);
  return res.text();
}

const card = (html: string): string => {
  const found = html.match(/<section id="workshops-funnel">[\s\S]*?<\/section>/)?.[0];
  assert.ok(found, 'there is no workshops card');
  return found;
};

/** The number cells of the row with this label, or null when there is no such row. */
const row = (html: string, label: string): string[] | null => {
  // A shortened cell carries the full name as its title.
  const cell = `<td class="label"(?: title="${label}">[^<]*|>${label})</td>`;
  const found = html.match(new RegExp(`<tr>${cell}((?:<td class="num">[^<]*</td>)+)</tr>`));
  return found ? [...found[1]!.matchAll(/>([^<]*)<\/td>/g)].map((m) => m[1]!) : null;
};

const SECTIONS = ['hero', 'who', 'teacher', 'take', 'evening', 'seat', 'faq', 'closing'].map((s) => `workshop-${s}`);

// a stops at the teacher, b presses buy on two dates and signs up, c opens the form and leaves.
const VISITS: Event[] = [
  view('a', { source: 'facebook' }),
  reach('a', 'workshop-hero', 4000),
  reach('a', 'workshop-who'),
  reach('a', 'workshop-teacher'),
  depth('a', 30),
  view('b'),
  reach('b', 'workshop-hero', 2000),
  ...SECTIONS.slice(1).map((s) => reach('b', s)),
  press('b', `workshop-buy-card-${DATE_A}`),
  press('b', `workshop-buy-card-${DATE_B}`),
  press('b', `workshop-signup-submit-${DATE_B}`),
  reach('b', 'workshop-signup-success'),
  depth('b', 40),
  depth('b', 95),
  view('c', { source: 'facebook' }),
  press('c', 'workshop-buy-closing-none'),
];

test('the workshop card reports arrived, reach in page order, depth and presses', async (t) => {
  const html = card(await stats(t, VISITS));

  assert.deepEqual(row(html, 'arrived'), ['3']);
  assert.deepEqual(row(html, 'facebook'), ['2']);
  assert.deepEqual(row(html, 'direct'), ['1']);

  assert.deepEqual(row(html, 'workshop-hero'), ['2 (67%)', '3']);
  assert.deepEqual(row(html, 'workshop-teacher'), ['2 (67%)', '-']);
  assert.deepEqual(row(html, 'workshop-closing'), ['1 (33%)', '-']);
  const order = SECTIONS.map((s) => html.indexOf(`title="${s}"`));
  assert.deepEqual(order, [...order].sort((x, y) => x - y));

  assert.deepEqual(row(html, '90-100%'), ['1']);
  assert.deepEqual(row(html, '25-49%'), ['1']);
  assert.deepEqual(row(html, '50-74%'), ['0']);

  // Two dates, one visitor: two presses, one session.
  assert.deepEqual(row(html, 'workshop-buy-card'), ['2', '1 (33%)']);
  assert.deepEqual(row(html, 'workshop-buy-closing'), ['1', '1 (33%)']);

  assert.deepEqual(row(html, 'opened the form'), ['2 (67%)']);
  assert.deepEqual(row(html, 'pressed send'), ['1 (33%)']);
  assert.deepEqual(row(html, 'sent'), ['1 (33%)']);
});

test('a button nobody pressed shows 0, and the sign-up errors are listed', async (t) => {
  const html = card(await stats(t, [view('a'), reach('a', 'workshop-signup-error-phone')]));
  assert.deepEqual(row(html, 'workshop-bar-to-dates'), ['0', '0 (0%)']);
  assert.deepEqual(row(html, 'workshops-faq-cancel'), ['0', '0 (0%)']);
  assert.deepEqual(row(html, 'workshop-signup-error-phone'), ['1 (100%)']);
  assert.deepEqual(row(html, 'workshop-signup-error-failed'), ['0 (0%)']);
});

test('preview rows are hidden until asked for', async (t) => {
  const events: Event[] = [
    view('p', { env: 'preview' }),
    { ...reach('p', 'workshop-hero'), env: 'preview' },
    { ...press('p', `workshop-buy-card-${DATE_A}`), env: 'preview' },
    { ...depth('p', 100), env: 'preview' },
  ];
  const hidden = card(await stats(t, events));
  assert.deepEqual(row(hidden, 'arrived'), ['0']);
  assert.deepEqual(row(hidden, 'workshop-hero'), ['0', '-']);
  assert.deepEqual(row(hidden, 'workshop-buy-card'), ['0', '0']);
  assert.deepEqual(row(hidden, '90-100%'), ['0']);
  assert.deepEqual(row(hidden, 'opened the form'), ['0']);

  t.mock.restoreAll();
  const shown = card(await stats(t, events, '&preview=1'));
  assert.deepEqual(row(shown, 'arrived'), ['1']);
  assert.deepEqual(row(shown, 'workshop-buy-card'), ['1', '1 (100%)']);
});

test('no rows renders the card with zeros', async (t) => {
  const html = card(await stats(t, []));
  assert.deepEqual(row(html, 'arrived'), ['0']);
  assert.deepEqual(row(html, 'workshop-closing'), ['0', '-']);
  assert.deepEqual(row(html, 'sent'), ['0']);
  assert.doesNotMatch(html, /Other presses/);
});

test('an unknown label is shown under other, and presses on other pages are not', async (t) => {
  const html = card(
    await stats(t, [view('a'), press('a', 'old-button'), { ...press('a', 'elsewhere'), path: '/about' }]),
  );
  assert.deepEqual(row(html.split('Other presses')[1] ?? '', 'old-button'), ['1', '1 (100%)']);
  assert.equal(row(html, 'elsewhere'), null);
});

test('workshop visits leave the guide cards unchanged', async (t) => {
  const guides = (html: string): string => html.slice(html.indexOf('<h2>Per guide</h2>'), html.indexOf('<footer>'));
  const guide: Event[] = [
    view('g', { path: '/articles/publish-app-to-stores' }),
    { ...reach('g', 'prepare', 3000), path: '/articles/publish-app-to-stores' },
  ];
  const before = guides(await stats(t, guide));
  t.mock.restoreAll();
  const after = guides(await stats(t, [...guide, ...VISITS]));
  assert.equal(after, before);
});

test('no table in the card is wider than a label and two numbers', async (t) => {
  const html = card(await stats(t, [...VISITS, press('a', 'old-button')]));
  const widths = [...html.matchAll(/<tr>.*?<\/tr>/g)].map((m) => m[0].split('<td').length - 1);
  assert.ok(widths.length > 40);
  assert.equal(Math.max(...widths), 3);
});

/* The card's lists are kept by hand; this is what notices the page moving on. */
test('the lists match the page', async () => {
  const { BUTTONS, SECTIONS: sections, SIGNUP_ERRORS } = await import('./workshop-funnel.ts');
  const page = readFileSync(new URL('../../src/pages/workshops.astro', import.meta.url), 'utf8');
  const all = (pattern: RegExp): string[] => [...page.matchAll(pattern)].map((m) => m[1]!);

  // What each placeholder in a label stands for, read from the page where the page holds it.
  const values: Record<string, string[]> = {
    track: all(/^  \["[\w-]+", "([\w-]+)", /gm),
    place: all(/buyProps\("([\w-]+)"\)/g),
    'el.dataset.wsPlace': all(/buyProps\("([\w-]+)"\)/g),
    'f.slug': [...faqs.map((f) => f.slug), ...all(/\{ slug: "([\w-]+)"/g)],
    'f.name': all(/\{ name: "([\w-]+)", type:/g),
    k: ['dateId', 'full'],
    'failed ? "retry" : "submit"': ['retry', 'submit'],
  };
  const expand = (template: string): string[] => {
    const plain = template.replace(/-\$\{(firstKey|e\.key|key)\}$/, '');
    const hole = plain.match(/\$\{([^}]*)\}/);
    if (!hole) return [plain];
    const options = values[hole[1]!];
    assert.ok(options?.length, `unknown placeholder in ${template}`);
    return options.flatMap((option) => expand(plain.replace(hole[0], option)));
  };

  // data-track="x", data-track={`x`}, "data-track": `x`, dataset.track = `x` or "x".
  const written = /(?:data-track=\{?|"data-track": |dataset\.track = )(?:`([^`]+)`|"([^"]+)")/g;
  const found = [...page.matchAll(written)].map((m) => m[1] ?? m[2]!);
  assert.equal(all(/(data-track(?!-section)(?==|": )|dataset\.track =)/g).length, found.length,
    'a label is written in a way this test cannot read');
  const labels = found.flatMap(expand);
  const reached = all(/data-track-section=\{?[`"]([^`"]+)[`"]/g).flatMap(expand);

  assert.deepEqual([...new Set(labels)].sort(), [...BUTTONS].sort());
  assert.deepEqual(
    [...new Set(reached)].sort(),
    [...sections, ...SIGNUP_ERRORS, 'workshop-signup-success'].sort(),
  );
});

#!/usr/bin/env node
/**
 * Fills a workshop date against a local Sasha and a local site (issue #327) and
 * checks, step by step, the page, the form's answer, the rows on both sides and
 * the owner's notices. Exits 1 on the first wrong cell.
 *
 *   DATABASE_URL=postgresql://bot:bot@127.0.0.1:<port>/bot \
 *     node scripts/simulate-workshop-places.mjs --sasha-dir <built Sasha checkout> [--shots <dir>]
 *
 * The database is a throwaway one: rows are written and never removed. Sasha is
 * her `apps/bot/scripts/workshop-sim-server.ts` (fake WhatsApp, fake AI); the
 * site is built with fixture dates under `wrangler pages dev`. A cancellation
 * calls her roster directly, not her understanding of the owner's message.
 */

import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { parseArgs } from 'node:util';
import { chromium } from '@playwright/test';

import { buildFixtureSite, freePort, signupServer, startEdge } from './lib/signup-server.mjs';

// Sasha wants 32 characters or more.
const SECRET = 'local-simulation-intake-secret-not-a-key';

function refuse(why) {
  console.error(`simulate: refused: ${why}`);
  process.exit(1);
}

// Before anything is started. The address is never printed: it holds a password.
const databaseUrl = process.env.DATABASE_URL ?? '';
if (!URL.canParse(databaseUrl)) refuse('DATABASE_URL is missing or invalid');
const database = new URL(databaseUrl);
if (!['localhost', '127.0.0.1'].includes(database.hostname)) refuse(`DATABASE_URL host is not this machine: ${database.hostname}`);
if (!/^postgres(ql)?:$/.test(database.protocol) || !database.port || database.search || database.hash) {
  refuse('DATABASE_URL must be a plain postgresql:// address with its port');
}
const { values: args } = parseArgs({ options: { 'sasha-dir': { type: 'string' }, shots: { type: 'string' } } });
if (!args['sasha-dir']) refuse('--sasha-dir <built Sasha checkout> is required');
const botDir = join(args['sasha-dir'], 'apps/bot');

const inDays = (days) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jerusalem' }).format(Date.now() + days * 24 * 60 * 60_000);
const [soldOut, fill, down, race] = [7, 14, 21, 28].map(inDays);
const evenings = [soldOut, fill, down, race].map((date) => ({
  date, startTime: '17:00', endTime: '21:00', label: null, note: null, soldOut: date === soldOut,
}));
const shortDate = (date) => `${Number(date.slice(8, 10))}.${Number(date.slice(5, 7))}`;

let sasha;
let server;
let edge;
let site;
let browser;
const appPort = await freePort();
const controlPort = await freePort();
let sitePort;

async function startSasha() {
  let log = '';
  // Only what she needs: nothing of this shell's environment reaches her.
  sasha = spawn('npx', ['tsx', 'scripts/workshop-sim-server.ts'], {
    cwd: botDir,
    detached: true,
    stdio: ['ignore', 'pipe', 'pipe'],
    env: {
      PATH: process.env.PATH,
      HOME: process.env.HOME,
      DATABASE_URL: databaseUrl,
      WORKSHOP_SITE_URL: `http://127.0.0.1:${sitePort}`,
      WORKSHOP_INTAKE_SECRET: SECRET,
      SIM_PORT: String(appPort),
      SIM_CONTROL_PORT: String(controlPort),
    },
  });
  sasha.stdout.on('data', (chunk) => (log += chunk));
  sasha.stderr.on('data', (chunk) => (log += chunk));
  for (let i = 0; !log.includes('workshop-sim: ready'); i += 1) {
    assert.ok(i < 120 && sasha.exitCode === null, `Sasha did not start\n${log.slice(-3000)}`);
    await sleep(500);
  }
}

async function stopSasha() {
  if (!sasha?.pid || sasha.exitCode !== null || sasha.signalCode !== null) return;
  const gone = new Promise((resolve) => sasha.once('exit', resolve));
  process.kill(-sasha.pid, 'SIGKILL');
  await gone;
}
// Her own process group would outlive a killed parent.
process.once('exit', () => {
  if (sasha?.pid && sasha.exitCode === null && sasha.signalCode === null) process.kill(-sasha.pid, 'SIGKILL');
});

async function control(path, body) {
  const res = await fetch(`http://127.0.0.1:${controlPort}${path}`, {
    method: body === undefined ? 'GET' : 'POST',
    ...(body === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
  });
  assert.equal(res.status, 200, `${path} answered ${res.status}: ${await res.clone().text()}`);
  return res.json();
}
const tick = () => control('/sim/tick', {});

let count = 0;
function newPerson() {
  count += 1;
  const letters = [...String(count).padStart(2, '0')].map((d) => 'abcdefghij'[Number(d)]).join('');
  return {
    name: `Test Person ${letters}`,
    phone: `050-55500${String(count).padStart(2, '0')}`,
    e164: `+9725055500${String(count).padStart(2, '0')}`,
    email: `person${count}@example.com`,
    ip: `198.51.100.${count}`,
  };
}

/** A sign-up as the page's script posts it, without the browser. */
async function post(person, date) {
  const { name, phone, email, ip } = person;
  const res = await fetch(`${edge.base}/api/workshops/checkout`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: edge.base, 'x-sim-ip': ip },
    body: JSON.stringify({ name, phone, email, dateId: date, consent: true }),
  });
  assert.deepEqual([res.status, await res.json()], [200, { registered: true }], `sign-up of ${name}`);
}
async function postMany(n, date) {
  const people = [];
  for (let i = 0; i < n; i += 1) {
    people.push(newPerson());
    await post(people.at(-1), date);
  }
  return people;
}

/** The page as built, once the live count has been applied to it. */
async function openPage(ip = '198.51.100.200', width = 1440) {
  const context = await browser.newContext({ viewport: { width, height: 900 }, timezoneId: 'Asia/Jerusalem' });
  await context.route('**/*', (route) => {
    const { hostname } = new URL(route.request().url());
    if (hostname === '127.0.0.1') return route.continue({ headers: { ...route.request().headers(), 'x-sim-ip': ip } });
    // Nothing leaves this machine but the fonts the page is drawn with.
    return /^fonts\.(googleapis|gstatic)\.com$/.test(hostname) ? route.continue() : route.abort();
  });
  const page = await context.newPage();
  const seats = page.waitForResponse((res) => res.url().endsWith('/api/workshops/seats'));
  await page.goto(`${edge.base}/workshops/`);
  await (await seats).finished();
  await sleep(300);
  return page;
}

async function filledForm(person, date) {
  const page = await openPage(person.ip);
  await page.locator(`[data-ws-date="${date}"]`).click();
  await page.locator('[data-ws-place="card"]').click();
  for (const name of ['name', 'phone', 'email']) await page.locator(`form[data-ws-signup] [name="${name}"]`).fill(person[name]);
  await page.locator('form[data-ws-signup] [name="consent"]').check();
  return page;
}

async function submit(page) {
  await page.locator('form[data-ws-signup] button[type=submit]').click();
  const answers = {
    success: page.locator('[data-ws-success]'),
    'form says full': page.locator('[data-ws-error="full"]'),
    failed: page.locator('[data-ws-error="failed"]'),
  };
  await answers.success.or(answers['form says full']).or(answers.failed).filter({ visible: true }).first().waitFor({ timeout: 20_000 });
  const shown = [];
  for (const [answer, box] of Object.entries(answers)) if (await box.isVisible()) shown.push(answer);
  await page.context().close();
  return shown.join(' + ');
}
const signUpInBrowser = async (person, date) => submit(await filledForm(person, date));

/** note / chip / radio of one date, as a new visitor sees it. */
async function pageCell(date) {
  const page = await openPage();
  const texts = await page.locator('.ws-dates').evaluate((el) => ({ ...el.dataset }));
  const row = page.locator(`[data-ws-date="${date}"]`);
  const notes = await row.locator('.ws-note').allInnerTexts();
  const chips = await row.locator('.ws-chip').allInnerTexts();
  const cell = [
    notes.includes(texts.last) ? 'note last' : 'no note',
    chips.includes(texts.full) ? 'chip full' : chips.length ? `chip ${chips.join()}` : 'no chip',
    (await row.locator('input').isDisabled()) ? 'disabled' : 'open',
  ].join(', ');
  await page.context().close();
  return cell;
}
const PAGE = { open: 'no note, no chip, open', last: 'note last, no chip, open', full: 'no note, chip full, disabled' };

async function shoot(label) {
  if (!args.shots) return;
  mkdirSync(args.shots, { recursive: true });
  for (const width of [390, 1440]) {
    const page = await openPage(undefined, width);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: join(args.shots, `${label}-${width}-page.png`), fullPage: true });
    await page.locator('.ws-stick').screenshot({ path: join(args.shots, `${label}-${width}-card.png`) });
    await page.context().close();
  }
}

const NOTICES = [['over', 'מעל המכסה'], ['recovered', 'נקלטה עכשיו'], ['full', 'מלאה'], ['last', 'תפוסים']];
let seen = 0;
const table = [['step', 'page (note, chip, radio)', 'form answer', 'A live/cancelled/over', 'D1 rows/not sent', 'new notices']];
function print() {
  const widths = table[0].map((_, i) => Math.max(...table.map((row) => row[i].length)));
  for (const row of table) console.log(row.map((cell, i) => cell.padEnd(widths[i])).join(' | '));
}

async function readState(date, sashaDown) {
  const d1 = await server.query(`SELECT COUNT(*) AS n, COALESCE(SUM(handoff <> 'sent'), 0) AS unsent FROM registrations WHERE date_id = '${date}'`);
  const cells = { d1: `${d1[0].n}/${d1[0].unsent}`, a: 'A is down', notices: 'A is down', total: seen };
  if (sashaDown) return cells;
  const state = await control('/sim/state');
  const rows = state.rows.filter((r) => r.date === date);
  const live = rows.filter((r) => !r.cancelled);
  cells.a = `${live.length}/${rows.length - live.length}/${live.filter((r) => r.over).length}`;
  const fresh = state.notices.slice(seen).map(({ message }) => {
    const kind = NOTICES.find(([, words]) => message.includes(words))?.[0];
    return kind && message.includes(shortDate(date)) ? kind : `unexpected "${message}"`;
  });
  cells.notices = fresh.sort().join(' + ') || 'none';
  cells.total = state.notices.length;
  return cells;
}

/** Reads one row of the table and fails on the first cell that is not as said. */
async function step(label, date, form, expected, sashaDown = false) {
  const want = { page: PAGE[expected.page], form: expected.form, a: expected.a, d1: expected.d1, notices: expected.notices };
  // Her notices go out behind the answer, so wait for them, then look once more for extras.
  for (const until = Date.now() + 20_000; Date.now() < until; await sleep(500)) {
    const now = await readState(date, sashaDown);
    if (now.a === want.a && now.d1 === want.d1 && now.notices === want.notices) break;
  }
  await sleep(1500);
  const { total, ...state } = await readState(date, sashaDown);
  const got = { page: await pageCell(date), form, ...state };
  seen = total;
  table.push([label, got.page, got.form, got.a, got.d1, got.notices]);
  for (const cell of Object.keys(want)) assert.equal(got[cell], want[cell], `step "${label}", cell "${cell}"`);
}

try {
  console.log(`simulate: dates ${fill} (filled), ${down} (Sasha down), ${race} (two at once), ${soldOut} (sold out)`);
  site = buildFixtureSite(evenings);
  server = signupServer(site);
  await server.d1(['--file', 'db/registrations-schema.sql']);
  await server.d1(['--file', 'db/analytics-schema.sql'], 'hih-analytics');
  // Every variable is passed, so a local .dev.vars cannot change the run.
  sitePort = await server.start([
    'WORKSHOP_PAYMENT=', 'ANALYTICS_SALT=local-salt', `SASHA_INTAKE_URL=http://127.0.0.1:${appPort}/intake/workshop-signup`,
    `SASHA_INTAKE_SECRET=${SECRET}`, 'SASHA_PLACES_CACHE_MS=0',
  ]);
  edge = await startEdge(sitePort);
  await startSasha();
  await control('/sim/dates', { dates: evenings.map(({ date, soldOut: sold }) => ({ date, soldOut: sold })) });
  seen = (await control('/sim/state')).notices.length;
  browser = await chromium.launch();

  // One date, filled.
  let answer = await signUpInBrowser(newPerson(), fill);
  const early = await postMany(4, fill);
  await step('5 signed up', fill, answer, { page: 'open', form: 'success', a: '5/0/0', d1: '5/0', notices: 'none' });

  answer = await signUpInBrowser(newPerson(), fill);
  await step('6th', fill, answer, { page: 'last', form: 'success', a: '6/0/0', d1: '6/0', notices: 'last' });
  await shoot('6-taken');

  await postMany(3, fill);
  await step('9 signed up', fill, '-', { page: 'last', form: '-', a: '9/0/0', d1: '9/0', notices: 'none' });

  // Two pages left open while there was still a place.
  const eleventh = await filledForm(newPerson(), fill);
  const repeat = await filledForm(early[1], fill);

  answer = await signUpInBrowser(newPerson(), fill);
  await step('10th', fill, answer, { page: 'full', form: 'success', a: '10/0/0', d1: '10/0', notices: 'full' });
  await shoot('10-taken');

  answer = await submit(eleventh);
  await step('11th, page opened at 9', fill, answer, { page: 'full', form: 'form says full', a: '10/0/0', d1: '10/0', notices: 'none' });

  const [{ id: leaving }] = await server.query(`SELECT id FROM registrations WHERE phone = '${early[3].e164}'`);
  const cancel = async (cancelled) => {
    const result = await control('/sim/cancel', { signupId: leaving, cancelled });
    await tick();
    return result.ok;
  };
  assert.equal(await cancel(true), true);
  await step('cancel at 10', fill, '-', { page: 'last', form: '-', a: '9/1/0', d1: '10/0', notices: 'none' });

  assert.equal(await cancel(false), true);
  await step('undo', fill, '-', { page: 'full', form: '-', a: '10/0/0', d1: '10/0', notices: 'none' });

  assert.equal(await cancel(true), true);
  answer = await signUpInBrowser(newPerson(), fill);
  const undone = (await cancel(false)) ? 'undo accepted' : 'undo refused';
  await step('cancel, new person, undo', fill, `${answer}, ${undone}`, {
    page: 'full', form: 'success, undo refused', a: '10/1/0', d1: '11/0', notices: 'none',
  });

  answer = await submit(repeat);
  await step('repeat of a signed-up person', fill, answer, { page: 'full', form: 'success', a: '10/1/0', d1: '11/0', notices: 'none' });

  // Sasha down and back. D1 is emptied: 20 hand-offs an hour is all the site sends.
  const clearD1 = () => server.d1(['--command', 'DELETE FROM registrations; DELETE FROM signup_attempts']);
  await clearD1();
  await postMany(10, down);
  await step('another date: 10 signed up', down, '-', { page: 'full', form: '-', a: '10/0/0', d1: '10/0', notices: 'full + last' });

  await stopSasha();
  // Her page was read before the count could be: a new visitor now sees it open.
  answer = await signUpInBrowser(newPerson(), down);
  await step('A down: 11th', down, answer, { page: 'open', form: 'success', a: 'A is down', d1: '11/1', notices: 'A is down' }, true);

  await startSasha();
  seen = 0;
  // Only rows at least 2 minutes old are pulled: age them instead of waiting.
  await server.d1(['--command', 'UPDATE registrations SET created_at = created_at - 180000']);
  await tick();
  await step('A back, after her pull', down, '-', { page: 'full', form: '-', a: '11/0/1', d1: '11/0', notices: 'over + recovered' });
  const sent = (await server.query('SELECT id FROM registrations')).map((r) => r.id).sort();
  const held = (await control('/sim/state')).rows.filter((r) => r.date === down).map((r) => r.signupId).sort();
  assert.deepEqual(held, sent, 'nobody was dropped');

  // Two people for the last place.
  await clearD1();
  await postMany(9, race);
  await step('third date: 9 signed up', race, '-', { page: 'last', form: '-', a: '9/0/0', d1: '9/0', notices: 'last' });
  const pages = [await filledForm(newPerson(), race), await filledForm(newPerson(), race)];
  const answers = (await Promise.all(pages.map(submit))).sort().join(' and ');
  await step('two at once', race, answers, { page: 'full', form: 'form says full and success', a: '10/0/0', d1: '10/0', notices: 'full' });

  print();
  console.log('simulate: every cell is as expected');
} catch (err) {
  print();
  console.error(err instanceof Error ? err.message : err);
  process.exitCode = 1;
} finally {
  await browser?.close();
  await stopSasha();
  edge?.close();
  await server?.close();
  if (site) rmSync(site, { recursive: true, force: true });
}

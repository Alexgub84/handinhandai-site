/**
 * First step of `npm run build` (issue #325). On a production build only, reads
 * the workshop's date details from Sasha and writes them into
 * src/data/workshop-dates.generated.ts, which the page and the functions are
 * then built from. A bad or missing answer fails the build, so Cloudflare keeps
 * the live deploy. Anywhere else it does nothing and the committed file is used.
 */
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const OUTPUT = new URL('../src/data/workshop-dates.generated.ts', import.meta.url);
const ATTEMPTS = 3;
const TIMEOUT_MS = 10_000;
/** The page, the seat cap and the price charged show one value each. */
const SINGLE = ['priceIls', 'priceIncludesVat', 'venue', 'cancellation', 'seats'];

const isText = (v) => typeof v === 'string';
const isDate = (v) => {
  if (!isText(v) || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const time = Date.parse(`${v}T00:00:00Z`);
  // A date that does not exist (30 Feb) rolls over, so it reads back different.
  return !Number.isNaN(time) && new Date(time).toISOString().startsWith(v);
};
const isHour = (v) => isText(v) && /^([01]\d|2[0-3]):[0-5]\d$/.test(v);
const isCount = (v) => Number.isSafeInteger(v) && v >= 0;
const isFlag = (v) => typeof v === 'boolean';
const orNull = (check) => (v) => v === null || check(v);

const FIELDS = {
  date: isDate,
  startTime: isHour,
  endTime: orNull(isHour),
  label: orNull((v) => v === 'evening' || v === 'morning'),
  note: orNull(isText),
  soldOut: isFlag,
  heldByHand: orNull(isCount),
  seats: orNull(isCount),
  priceIls: orNull(isCount),
  priceIncludesVat: orNull(isFlag),
  venue: orNull(isText),
  cancellation: orNull(isText),
};

const isObject = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);

function check(value, valid, name) {
  if (!valid(value)) throw new Error(`invalid ${name}: ${JSON.stringify(value)}`);
  return value;
}

/** The answer (contract version 1) as the values the site shows. Throws on anything else. */
function read(body, today) {
  if (!isObject(body) || body.version !== 1) throw new Error(`invalid version: ${JSON.stringify(body?.version)}`);
  check(body.workshops, Array.isArray, 'workshops');

  const seen = new Set();
  const entries = body.workshops.map((entry, i) => {
    const at = `workshops[${i}]`;
    check(entry, isObject, at);
    for (const [key, valid] of Object.entries(FIELDS)) check(entry[key], valid, `${at}.${key}`);
    if (entry.prep !== null) {
      check(entry.prep, isObject, `${at}.prep`);
      check(entry.prep.date, isDate, `${at}.prep.date`);
      check(entry.prep.startTime, isHour, `${at}.prep.startTime`);
    }
    if (seen.has(entry.date)) throw new Error(`duplicate date: ${entry.date}`);
    seen.add(entry.date);
    return entry;
  });

  const upcoming = entries.filter((e) => e.date >= today);
  const latestPast = entries.toSorted((a, b) => b.date.localeCompare(a.date)).slice(0, 1);
  const source = upcoming.length > 0 ? upcoming : latestPast;
  for (const field of SINGLE) {
    const values = [...new Set(source.map((e) => e[field]))];
    if (values.length > 1) {
      throw new Error(`upcoming dates differ in ${field} (${JSON.stringify(values)}), and the page shows one value`);
    }
  }
  const shown = (field) => source[0]?.[field] ?? null;
  // The page writes "VAT included" next to every price.
  if (shown('priceIls') !== null && shown('priceIncludesVat') !== true) {
    throw new Error('priceIncludesVat must be true when a price is set');
  }

  return {
    // Field by field, so an unknown key never reaches the site.
    evenings: entries.map((e) => ({
      date: e.date,
      startTime: e.startTime,
      endTime: e.endTime,
      label: e.label,
      note: e.note,
      soldOut: e.soldOut,
      ...(e.heldByHand === null ? {} : { heldByHand: e.heldByHand }),
      ...(e.prep === null ? {} : { prep: { date: e.prep.date, startTime: e.prep.startTime } }),
    })),
    seats: shown('seats'),
    priceIls: shown('priceIls'),
    venue: shown('venue'),
    cancellation: shown('cancellation'),
  };
}

function render({ evenings, seats, priceIls, venue, cancellation }) {
  const line = (name, type, value) => `export const ${name}${type} = ${JSON.stringify(value, null, 2)};\n`;
  return [
    '// Written by scripts/fetch-workshop-dates.mjs on a production build. The committed\n' +
      '// copy is a snapshot for every other build and for the tests: do not refresh it.\n',
    "import type { Evening } from './workshops.ts';\n\n",
    line('evenings', ': Evening[]', evenings),
    line('seats', ': number | null', seats),
    line('priceIls', ': number | null', priceIls),
    line('priceIncludesVat', '', true),
    line('venue', ': string | null', venue),
    line('cancellation', ': string | null', cancellation),
  ].join('');
}

async function download(url, fetch) {
  let failure;
  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    try {
      const res = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(TIMEOUT_MS) });
      if (res.status !== 200) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      // fetch() hides the reason (refused, unknown host) in `cause`.
      failure = `${err.message}${err.cause ? ` (${err.cause.code ?? err.cause.message})` : ''}`;
    }
  }
  throw new Error(`fetch failed after ${ATTEMPTS} attempts: ${failure}`);
}

/** https, or http on this machine (a local stub). */
function allowed(address) {
  const url = URL.parse(address);
  // fetch would refuse these too, but print the whole address in the build log.
  if (url?.username || url?.password) return false;
  return url?.protocol === 'https:' || (url?.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(url.hostname));
}

/** Returns the exit code. Writes nothing unless the whole answer is valid. */
export async function run({
  env = process.env,
  fetch = globalThis.fetch,
  write = (text) => writeFileSync(OUTPUT, text),
  now = Date.now(),
  log = console.log,
} = {}) {
  // The same test as src/lib/build-env.ts.
  if (env.CF_PAGES_BRANCH !== 'main') {
    log('[WORKSHOP_DATES] not a production build: the committed snapshot is used');
    return 0;
  }
  try {
    const url = env.WORKSHOP_DATES_URL;
    if (!url) throw new Error('WORKSHOP_DATES_URL is not set');
    if (!allowed(url)) throw new Error('WORKSHOP_DATES_URL must be an https address');
    // Israel's day, as functions/lib/registrations.ts israelDay.
    const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jerusalem' }).format(now);
    const data = read(await download(url, fetch), today);
    write(render(data));
    log(`[WORKSHOP_DATES] wrote ${data.evenings.length} dates`);
    return 0;
  } catch (err) {
    log(`[WORKSHOP_DATES] ${err.message}`);
    return 1;
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) process.exitCode = await run();

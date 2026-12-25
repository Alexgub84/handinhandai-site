// Workshop sign-ups (issues #304, #306): input validation, seat counting, the
// hand-off to Sasha and the status changes on the `registrations` table (db/registrations-schema.sql).

import { parsePhoneNumberFromString } from 'libphonenumber-js';
import type { Workshop } from '../../src/data/workshops.ts';
import { sameToken } from './private-page.ts';

export const DEFAULT_SEAT_CAP = 10;
/** How long an unpaid sign-up keeps its seat. */
export const HOLD_MS = 20 * 60_000;
/** A public form must not make Sasha message any number of people. */
export const HANDOFF_CAP_PER_HOUR = 20;
/** The sign-up's answer waits for Sasha, and the page gives up after 15 s. */
const HANDOFF_TIMEOUT_MS = 4_000;
/** Sign-up requests one source may send per UTC day (issue #313). */
export const SIGNUPS_PER_DAY = 10;

export type Status = 'pending' | 'paid' | 'declined' | 'refunded' | 'chargeback' | 'registered';

export interface Scope {
  env: 'live' | 'preview';
  paymeEnv: string;
}

export interface SignUp {
  name: string;
  phone: string;
  email: string;
  dateId: string;
}

export interface Row {
  id: string;
  status: Status;
  price_agorot: number;
}

export function json(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}

/** A browser sends `Origin` on every POST, so a missing one is refused too. */
export function sameOrigin(request: Request): boolean {
  try {
    return new URL(request.headers.get('origin') ?? '').host === new URL(request.url).host;
  } catch {
    return false;
  }
}

/** An IPv6 connection has a whole /64 of addresses, so only that part names it. */
function network(ip: string): string {
  if (!ip.includes(':') || ip.includes('.')) return ip;
  const [head, tail] = ip.split('::');
  const left = head ? head.split(':') : [];
  const right = tail ? tail.split(':') : [];
  const zeros = tail === undefined ? [] : Array<string>(Math.max(0, 8 - left.length - right.length)).fill('0');
  return [...left, ...zeros, ...right]
    .slice(0, 4)
    .map((group) => parseInt(group, 16).toString(16))
    .join(':');
}

/**
 * The sender of a request, without keeping its address: a salted hash that
 * changes every UTC day. No user agent: the sender chooses it.
 */
export async function sourceHash(ip: string, salt: string, now: number): Promise<string> {
  const day = new Date(now).toISOString().slice(0, 10);
  const data = new TextEncoder().encode(`signup|${network(ip)}|${salt}|${day}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

/**
 * Counts one request against its source. One statement, so parallel requests
 * cannot pass the cap. False means the source has used up its day.
 */
export async function claimAttempt(db: D1Database, hash: string, now: number): Promise<boolean> {
  await db.prepare('DELETE FROM signup_attempts WHERE created_at <= ?').bind(now - 24 * 60 * 60_000).run();
  const result = await db
    .prepare(
      `INSERT INTO signup_attempts (source_hash, created_at)
       SELECT ?, ? WHERE (SELECT COUNT(*) FROM signup_attempts WHERE source_hash = ?) < ?`,
    )
    .bind(hash, now, hash, SIGNUPS_PER_DAY)
    .run();
  return result.meta.changes === 1;
}

/** The calendar day in Israel, as `YYYY-MM-DD`. */
export function israelDay(now: number): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jerusalem',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

/** Dates that are not past (by the Israel calendar day) and not sold out. */
export function openDates(workshop: Workshop, now: number): string[] {
  const today = israelDay(now);
  return workshop.evenings.filter((e) => e.date >= today && !e.soldOut).map((e) => e.date);
}

// A number or name pasted from a phone's contacts can carry invisible marks,
// a non-breaking space or a non-breaking hyphen.
const unmark = (value: string): string =>
  value
    .replace(/[\u061C\u200B\u200E\u200F\u202A-\u202E\u2066-\u2069]/g, '')
    .replace(/\u00A0/g, ' ')
    .replace(/\u2011/g, '-');

function parseName(input: unknown): string | null {
  if (typeof input !== 'string') return null;
  const value = unmark(input);
  const name = value.trim().replace(/\s+/g, ' ');
  const length = [...name].length;
  if (length < 2 || length > 80) return null;
  if (!/^[\p{L}\p{M} '’׳"״.-]+$/u.test(name)) return null;
  if ((name.match(/\p{L}/gu)?.length ?? 0) < 2) return null;
  // A bare domain is made of allowed characters, so it needs its own refusal.
  if (/www\.|\.(com|net|org|info|io|co|il)\b/i.test(name)) return null;
  return name;
}

/** Israeli mobile numbers only (the number is for WhatsApp), as E.164. */
function parsePhone(input: unknown): string | null {
  if (typeof input !== 'string') return null;
  const value = unmark(input);
  if (!/^[+\d ().-]+$/.test(value.trim())) return null;
  const phone = parsePhoneNumberFromString(value.trim(), { defaultCountry: 'IL', extract: false });
  if (!phone || phone.country !== 'IL' || !phone.isValid()) return null;
  return /^5\d{8}$/.test(phone.nationalNumber) ? phone.number : null;
}

function parseEmail(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const email = unmark(value).trim().toLowerCase();
  if (email.length > 254 || !/^[\x21-\x7e]+@/.test(email)) return null;
  return /^[^\s@<>,;:"()]+@[^\s@<>,;:"()]+\.[^\s@<>,;:"().]{2,}$/.test(email) ? email : null;
}

export function validateSignUp(
  body: Record<string, unknown>,
  dates: string[],
): { ok: true; value: SignUp } | { ok: false; field: string; error: string } {
  const refuse = (field: string, error: string) => ({ ok: false as const, field, error });
  const name = parseName(body.name);
  if (!name) return refuse('name', 'name must be 2 to 80 letters');
  const phone = parsePhone(body.phone);
  if (!phone) return refuse('phone', 'phone must be an Israeli mobile number');
  const email = parseEmail(body.email);
  if (!email) return refuse('email', 'email address is not valid');
  const dateId = dates.find((date) => date === body.dateId);
  if (!dateId) return refuse('dateId', 'this date is not open');
  if (body.consent !== true) return refuse('consent', 'consent to a WhatsApp message is required');
  return { ok: true, value: { name, phone, email, dateId } };
}

// The one rule for a taken seat, shared by the insert and the seats answer.
// Binds: env, payme_env, oldest created_at that still holds.
const TAKEN = `env = ? AND payme_env = ? AND (status = 'paid' OR (status = 'pending' AND created_at > ?))`;
const takenBinds = (scope: Scope, now: number): [string, string, number] => [scope.env, scope.paymeEnv, now - HOLD_MS];

export const seatCap = (workshop: Workshop): number => workshop.seats ?? DEFAULT_SEAT_CAP;

/** Places Alex sold outside the site, from the settings. */
export const heldByHand = (workshop: Workshop, dateId: string): number =>
  workshop.evenings.find((e) => e.date === dateId)?.heldByHand ?? 0;

export interface Registered {
  id: string;
  handoff: string;
  handoff_reason: string | null;
}

export async function findRegistered(
  db: D1Database,
  dateId: string,
  phone: string,
  env: Scope['env'],
): Promise<Registered | null> {
  return db
    .prepare(
      `SELECT id, handoff, handoff_reason FROM registrations
       WHERE date_id = ? AND phone = ? AND env = ? AND status = 'registered'`,
    )
    .bind(dateId, phone, env)
    .first<Registered>();
}

/** Removes a row this request added, for a date Sasha says is full. */
export async function deleteRegistered(db: D1Database, id: string): Promise<void> {
  await db.prepare("DELETE FROM registrations WHERE id = ? AND status = 'registered'").bind(id).run();
}

/** A repeat answered full: the row's hand-off goes back to what it was. */
export async function restoreHandoff(db: D1Database, row: Registered): Promise<void> {
  await db
    .prepare('UPDATE registrations SET handoff = ?, handoff_reason = ? WHERE id = ?')
    .bind(row.handoff, row.handoff_reason, row.id)
    .run();
}

/**
 * A new id for a repeat Sasha did not answer. She may hold the old id as
 * cancelled, so the pull must offer this one as a new sign-up. False means the
 * row is no longer there.
 */
export async function renewId(db: D1Database, id: string, newId: string): Promise<boolean> {
  const result = await db
    .prepare(
      `UPDATE registrations SET id = ?, handoff = CASE handoff WHEN 'sent' THEN 'failed' ELSE handoff END
       WHERE id = ?`,
    )
    .bind(newId, id)
    .run();
  return result.meta.changes === 1;
}

/**
 * Saves a sign-up with no payment. It takes no seat. False means this phone is
 * already registered for this date.
 */
export async function insertRegistered(
  db: D1Database,
  row: SignUp & { id: string; priceAgorot: number; env: Scope['env'] },
  now: number,
): Promise<boolean> {
  const result = await db
    .prepare(
      `INSERT INTO registrations
         (id, created_at, updated_at, date_id, name, phone, email, consent_whatsapp, price_agorot, status, env, payme_env)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, 'registered', ?, 'none')
       ON CONFLICT (date_id, phone, env) WHERE status = 'registered' DO NOTHING`,
    )
    .bind(row.id, now, now, row.dateId, row.name, row.phone, row.email, row.priceAgorot, row.env)
    .run();
  return result.meta.changes === 1;
}

/**
 * Inserts a pending row only while the date has room. One statement, so two
 * requests cannot both take the last seat. False means the date is full.
 */
export async function holdSeat(
  db: D1Database,
  row: SignUp & Scope & { id: string; priceAgorot: number },
  cap: number,
  now: number,
): Promise<boolean> {
  const result = await db
    .prepare(
      `INSERT INTO registrations
         (id, created_at, updated_at, date_id, name, phone, email, consent_whatsapp, price_agorot, status, env, payme_env)
       SELECT ?, ?, ?, ?, ?, ?, ?, 1, ?, 'pending', ?, ?
       WHERE (SELECT COUNT(*) FROM registrations WHERE date_id = ? AND ${TAKEN}) < ?`,
    )
    .bind(
      row.id, now, now, row.dateId, row.name, row.phone, row.email, row.priceAgorot, row.env, row.paymeEnv,
      row.dateId, ...takenBinds(row, now), cap,
    )
    .run();
  return result.meta.changes === 1;
}

export async function seatsTaken(db: D1Database, dateId: string, scope: Scope, now: number): Promise<number> {
  const result = await db
    .prepare(`SELECT COUNT(*) AS taken FROM registrations WHERE date_id = ? AND ${TAKEN}`)
    .bind(dateId, ...takenBinds(scope, now))
    .first<{ taken: number }>();
  return Number(result?.taken ?? 0);
}

export async function setSaleId(db: D1Database, id: string, paymeSaleId: string, now: number): Promise<void> {
  await db
    .prepare('UPDATE registrations SET payme_sale_id = ?, updated_at = ? WHERE id = ?')
    .bind(paymeSaleId, now, id)
    .run();
}

export async function findBySaleId(db: D1Database, paymeSaleId: string): Promise<Row | null> {
  return db
    .prepare('SELECT id, status, price_agorot FROM registrations WHERE payme_sale_id = ?')
    .bind(paymeSaleId)
    .first<Row>();
}

/** Changes the status only from one of `from`; false means nothing changed (a repeat). */
export async function moveStatus(
  db: D1Database,
  id: string,
  from: readonly Status[],
  to: Status,
  now: number,
  paymeTransactionId: string | null = null,
): Promise<boolean> {
  const result = await db
    .prepare(
      `UPDATE registrations
       SET status = ?, updated_at = ?, payme_transaction_id = COALESCE(?, payme_transaction_id)
       WHERE id = ? AND status IN (${from.map(() => '?').join(', ')})`,
    )
    .bind(to, now, paymeTransactionId, id, ...from)
    .run();
  return result.meta.changes === 1;
}

// The hand-off to Sasha, who sends the WhatsApp welcome.

export interface SashaSignUp {
  signupId: string;
  name: string;
  phone: string;
  email: string;
  workshopDate: string;
}

export interface SashaClient {
  /** Rejects on a network error or a timeout. `result` is read from a 409 only. */
  send(signUp: SashaSignUp): Promise<{ status: number; result?: unknown }>;
}

export interface SashaEnv {
  SASHA_INTAKE_URL?: string;
  SASHA_INTAKE_SECRET?: string;
}

export type SkipReason = 'not-set' | 'url-not-https';

type FetchLike = (url: string, init?: RequestInit) => Promise<Response>;

/** Where to send, or why not. Plain http is for a local stub only. */
export function sashaConfig(env: SashaEnv): { url: string; secret: string } | SkipReason {
  const { SASHA_INTAKE_URL: url, SASHA_INTAKE_SECRET: secret } = env;
  if (!url || !secret) return 'not-set';
  try {
    const { protocol, hostname } = new URL(url);
    const local = hostname === '127.0.0.1' || hostname === 'localhost';
    if (protocol === 'https:' || (protocol === 'http:' && local)) return { url, secret };
  } catch {
    // not a URL: refused below
  }
  return 'url-not-https';
}

export function createSashaClient(config: { url: string; secret: string }, fetchImpl: FetchLike = fetch): SashaClient {
  return {
    async send({ signupId, name, phone, email, workshopDate }) {
      const res = await fetchImpl(config.url, {
        method: 'POST',
        // Asks Sasha to say whether the date has room; without it she never refuses.
        headers: { 'Content-Type': 'application/json', 'x-intake-secret': config.secret, 'x-signup-answer': '1' },
        body: JSON.stringify({ signupId, name, phone, email, workshopDate, consent: true }),
        redirect: 'manual',
        signal: AbortSignal.timeout(HANDOFF_TIMEOUT_MS),
      });
      if (res.status !== 409) return { status: res.status };
      const body = (await res.json().catch(() => null)) as { result?: unknown } | null;
      return { status: res.status, result: body?.result };
    },
  };
}

// Deterministic fake with the same signature; records every call.
export function createFakeSashaClient(
  impl: SashaClient['send'] = () => Promise.resolve({ status: 200 }),
): SashaClient & { calls: SashaSignUp[] } {
  const calls: SashaSignUp[] = [];
  return {
    calls,
    send(signUp) {
      calls.push(signUp);
      return impl(signUp);
    },
  };
}

export type HandOffAnswer = 'accepted' | 'full' | 'unanswered';

/**
 * Sends one sign-up to Sasha, records the outcome on its row and returns her
 * answer. On `full` the row is left for the caller to remove or restore. Never
 * throws, and logs the sign-up id and HTTP status only. `updated_at` of a
 * registered row is the time of its attempt, which is what the hourly cap counts.
 */
export async function handOff(
  db: D1Database,
  sasha: SashaClient | SkipReason,
  signUp: SashaSignUp,
  now: number,
): Promise<HandOffAnswer> {
  const id = signUp.signupId;
  let answer: HandOffAnswer = 'unanswered';
  const record = (handoff: 'sent' | 'skipped', reason: string | null) =>
    db.prepare('UPDATE registrations SET handoff = ?, handoff_reason = ? WHERE id = ?').bind(handoff, reason, id).run();
  try {
    if (typeof sasha === 'string') {
      await record('skipped', sasha);
      return answer;
    }
    // One statement takes a slot under the cap, so parallel sign-ups cannot pass
    // it. It says `failed` until Sasha answers 2xx.
    const claim = await db
      .prepare(
        `UPDATE registrations SET handoff = 'failed', updated_at = ?
         WHERE id = ? AND (SELECT COUNT(*) FROM registrations
           WHERE handoff IN ('sent','failed') AND handoff_reason IS NOT 'pulled' AND updated_at > ?) < ?`,
      )
      .bind(now, id, now - 60 * 60_000, HANDOFF_CAP_PER_HOUR)
      .run();
    if (claim.meta.changes !== 1) {
      console.warn('[WORKSHOP_HANDOFF] hourly cap reached', id);
      await record('skipped', 'hourly-cap');
      return answer;
    }
    const { status, result } = await sasha.send(signUp);
    if (status >= 200 && status < 300) {
      answer = 'accepted';
      await record('sent', null);
    } else if (status === 409 && result === 'full') answer = 'full';
    else console.error('[WORKSHOP_HANDOFF] failed', id, status);
  } catch {
    // The error text is not logged: it can quote the request.
    console.error('[WORKSHOP_HANDOFF] failed, no status', id);
  }
  return answer;
}

// The pull: sign-ups whose hand-off did not arrive, which Sasha asks for (issue #319).

/** A younger row may still have its push on the way. */
const PULL_AFTER_MS = 2 * 60_000;
const PULL_LIMIT = 20;

/** Both sides are hashed first, so the comparison does not tell the secret's length. */
export async function secretMatches(given: string, secret: string): Promise<boolean> {
  const hash = async (value: string): Promise<string> =>
    [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)))].join(',');
  return sameToken(await hash(given), await hash(secret));
}

export async function unsentSignUps(db: D1Database, now: number): Promise<SashaSignUp[]> {
  // shortcut: 20 rows that always fail hold back newer ones until their date passes; add an attempt count (migration) if that happens.
  const { results } = await db
    .prepare(
      `SELECT id, name, phone, email, date_id FROM registrations
       WHERE env = 'live' AND status = 'registered' AND handoff <> 'sent' AND created_at <= ? AND date_id >= ?
       ORDER BY created_at LIMIT ?`,
    )
    .bind(now - PULL_AFTER_MS, israelDay(now), PULL_LIMIT)
    .all<{ id: string; name: string; phone: string; email: string; date_id: string }>();
  return results.map(({ id, name, phone, email, date_id }) => ({ signupId: id, name, phone, email, workshopDate: date_id }));
}

/** Marks pulled rows as sent and says how many changed. `updated_at` stays. */
export async function markPulled(db: D1Database, ids: string[]): Promise<number> {
  if (ids.length === 0) return 0;
  const result = await db
    .prepare(
      `UPDATE registrations SET handoff = 'sent', handoff_reason = 'pulled'
       WHERE id IN (${ids.map(() => '?').join(', ')}) AND env = 'live' AND status = 'registered' AND handoff <> 'sent'`,
    )
    .bind(...ids)
    .run();
  return result.meta.changes;
}

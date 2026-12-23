// Workshop sign-ups (issue #304): input validation, seat counting and the
// status changes on the `registrations` table (db/registrations-schema.sql).

import { parsePhoneNumberFromString } from 'libphonenumber-js';
import type { Workshop } from '../../src/data/workshops.ts';

export const DEFAULT_SEAT_CAP = 10;
/** How long an unpaid sign-up keeps its seat. */
export const HOLD_MS = 20 * 60_000;

export type Status = 'pending' | 'paid' | 'declined' | 'refunded' | 'chargeback';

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

/** Dates that are not past (by the Israel calendar day) and not sold out. */
export function openDates(workshop: Workshop, now: number): string[] {
  const today = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jerusalem',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
  return workshop.evenings.filter((e) => e.date >= today && !e.soldOut).map((e) => e.date);
}

function parseName(value: unknown): string | null {
  if (typeof value !== 'string') return null;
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
function parsePhone(value: unknown): string | null {
  if (typeof value !== 'string' || !/^[+\d ()-]+$/.test(value.trim())) return null;
  const phone = parsePhoneNumberFromString(value.trim(), { defaultCountry: 'IL', extract: false });
  if (!phone || phone.country !== 'IL' || !phone.isValid()) return null;
  return /^5\d{8}$/.test(phone.nationalNumber) ? phone.number : null;
}

function parseEmail(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const email = value.trim().toLowerCase();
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

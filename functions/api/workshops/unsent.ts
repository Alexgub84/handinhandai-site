// Sasha pulls the sign-ups whose hand-off did not arrive, then acknowledges them
// (issue #319). Without her secret over https both methods answer 404, before
// any read. Never logs the header, the secret, a name, phone or email.

import { notFound } from '../../lib/private-page.ts';
import { json, markPulled, secretMatches, unsentSignUps } from '../../lib/registrations.ts';

interface Env {
  REGISTRATIONS_DB?: D1Database;
  SASHA_INTAKE_SECRET?: string;
}

const MAX_BODY_BYTES = 4 * 1024;
const MAX_IDS = 20;

async function allowed(request: Request, env: Env): Promise<boolean> {
  const secret = env.SASHA_INTAKE_SECRET;
  const { protocol, hostname } = new URL(request.url);
  const local = hostname === '127.0.0.1' || hostname === 'localhost';
  if (!secret || !(protocol === 'https:' || (protocol === 'http:' && local))) return false;
  return secretMatches(request.headers.get('x-intake-secret') ?? '', secret);
}

async function readIds(request: Request): Promise<string[] | null> {
  try {
    const raw = await request.text();
    if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) return null;
    const ids = (JSON.parse(raw) as { signupIds?: unknown } | null)?.signupIds;
    const valid = Array.isArray(ids) && ids.length <= MAX_IDS && ids.every((id) => typeof id === 'string' && id !== '');
    return valid ? (ids as string[]) : null;
  } catch {
    return null;
  }
}

async function withDb(env: Env, work: (db: D1Database) => Promise<unknown>): Promise<Response> {
  try {
    const db = env.REGISTRATIONS_DB;
    if (!db) throw new Error('REGISTRATIONS_DB is not bound');
    return json(await work(db), 200);
  } catch (err) {
    console.error('[WORKSHOP_UNSENT]', err instanceof Error ? err.message : err);
    return json({ error: 'sign-ups are unavailable, try again later' }, 503);
  }
}

export async function handleUnsent(request: Request, env: Env, deps: { now?: number } = {}): Promise<Response> {
  if (!(await allowed(request, env))) return notFound();
  return withDb(env, async (db) => ({
    signups: (await unsentSignUps(db, deps.now ?? Date.now())).map((signUp) => ({ ...signUp, consent: true })),
  }));
}

export async function handleAck(request: Request, env: Env): Promise<Response> {
  if (!(await allowed(request, env))) return notFound();
  const ids = await readIds(request);
  if (!ids) return json({ error: 'signupIds must be a list of at most 20 sign-up ids' }, 400);
  return withDb(env, async (db) => ({ marked: await markPulled(db, ids) }));
}

export const onRequestGet: PagesFunction<Env> = (context) => handleUnsent(context.request, context.env);
export const onRequestPost: PagesFunction<Env> = (context) => handleAck(context.request, context.env);

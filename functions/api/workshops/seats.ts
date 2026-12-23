import { workshop as settings, type Workshop } from '../../../src/data/workshops.ts';
import { classifyEnvironment } from '../../lib/environment.mjs';
import { json, openDates, seatCap, seatsTaken, type Scope } from '../../lib/registrations.ts';

interface Env {
  REGISTRATIONS_DB?: D1Database;
  PAYME_ENV?: string;
}

interface Deps {
  now?: number;
  workshop?: Workshop;
}

export async function handleSeats(request: Request, env: Env, deps: Deps = {}): Promise<Response> {
  try {
    const db = env.REGISTRATIONS_DB;
    if (!db) throw new Error('REGISTRATIONS_DB is not bound');
    const now = deps.now ?? Date.now();
    const workshop = deps.workshop ?? settings;
    const scope: Scope = { env: classifyEnvironment(new URL(request.url).host), paymeEnv: env.PAYME_ENV ?? '' };
    const cap = seatCap(workshop);
    const dates = await Promise.all(
      openDates(workshop, now).map(async (dateId) => ({
        dateId,
        cap,
        left: Math.max(0, cap - (await seatsTaken(db, dateId, scope, now))),
      })),
    );
    return json({ dates }, 200);
  } catch (err) {
    console.error('[WORKSHOP_SEATS]', err instanceof Error ? err.message : err);
    return json({ error: 'seats are unavailable, try again later' }, 503);
  }
}

export const onRequestGet: PagesFunction<Env> = (context) => handleSeats(context.request, context.env);

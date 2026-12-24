import { workshop as settings, type Workshop } from '../../../src/data/workshops.ts';
import { classifyEnvironment } from '../../lib/environment.mjs';
import { heldByHand, json, openDates, seatCap, seatsTaken, type Scope } from '../../lib/registrations.ts';

interface Env {
  REGISTRATIONS_DB?: D1Database;
  PAYME_ENV?: string;
  WORKSHOP_PAYMENT?: string;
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
        // Without payment only the places sold by hand are taken.
        left: Math.max(
          0,
          cap -
            heldByHand(workshop, dateId) -
            (env.WORKSHOP_PAYMENT === 'payme' ? await seatsTaken(db, dateId, scope, now) : 0),
        ),
      })),
    );
    return json({ dates }, 200);
  } catch (err) {
    console.error('[WORKSHOP_SEATS]', err instanceof Error ? err.message : err);
    return json({ error: 'seats are unavailable, try again later' }, 503);
  }
}

export const onRequestGet: PagesFunction<Env> = (context) => handleSeats(context.request, context.env);

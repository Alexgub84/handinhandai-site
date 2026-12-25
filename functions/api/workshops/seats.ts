import { workshop as settings, type Workshop } from '../../../src/data/workshops.ts';
import { classifyEnvironment } from '../../lib/environment.mjs';
import { heldByHand, json, openDates, seatCap, seatsTaken, type Scope } from '../../lib/registrations.ts';
import { readPlaces, type PlacesEnv, type PlacesFetch } from '../../lib/sasha-places.ts';

interface Env extends PlacesEnv {
  REGISTRATIONS_DB?: D1Database;
  PAYME_ENV?: string;
  WORKSHOP_PAYMENT?: string;
}

interface Deps {
  now?: number;
  workshop?: Workshop;
  fetch?: PlacesFetch;
}

export async function handleSeats(request: Request, env: Env, deps: Deps = {}): Promise<Response> {
  try {
    const db = env.REGISTRATIONS_DB;
    if (!db) throw new Error('REGISTRATIONS_DB is not bound');
    const now = deps.now ?? Date.now();
    const workshop = deps.workshop ?? settings;
    const scope: Scope = { env: classifyEnvironment(new URL(request.url).host), paymeEnv: env.PAYME_ENV ?? '' };
    const cap = seatCap(workshop);
    const pay = env.WORKSHOP_PAYMENT === 'payme';
    // Without payment the count is Sasha's; with no answer a date shows as open.
    const places = pay ? null : await readPlaces(env, now, deps.fetch);
    const dates = await Promise.all(
      openDates(workshop, now).map(async (dateId) => {
        if (!pay) {
          const found = places?.get(dateId);
          return { dateId, cap, left: found?.left ?? null, state: found?.state ?? 'open' };
        }
        const taken = heldByHand(workshop, dateId) + (await seatsTaken(db, dateId, scope, now));
        return { dateId, cap, left: Math.max(0, cap - taken) };
      }),
    );
    return json({ dates }, 200);
  } catch (err) {
    console.error('[WORKSHOP_SEATS]', err instanceof Error ? err.message : err);
    return json({ error: 'seats are unavailable, try again later' }, 503);
  }
}

export const onRequestGet: PagesFunction<Env> = (context) => handleSeats(context.request, context.env);

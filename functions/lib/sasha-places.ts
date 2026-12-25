// The places left per date, as Sasha counts them (issue #327). Her public
// address: no secret is sent.

import { sashaConfig, type SashaEnv } from './registrations.ts';

export type PlaceState = 'open' | 'last' | 'full';

export interface Places {
  left: number;
  state: PlaceState;
}

export type PlacesFetch = (url: string, init?: RequestInit) => Promise<Response>;

export interface PlacesEnv extends SashaEnv {
  /** For tests; 30 s when not set. */
  SASHA_PLACES_CACHE_MS?: string;
}

const TIMEOUT_MS = 2_000;
const CACHE_MS = 30_000;

// Good answers only, so a failure is asked again.
const cache = new Map<string, { at: number; places: Map<string, Places> }>();

function parse(body: unknown): Map<string, Places> | null {
  const { version, dates } = (body ?? {}) as { version?: unknown; dates?: unknown };
  if (version !== 1 || !Array.isArray(dates)) return null;
  const places = new Map<string, Places>();
  for (const entry of dates) {
    const { date, left, state } = (entry ?? {}) as { date?: unknown; left?: unknown; state?: unknown };
    if (typeof date !== 'string' || !Number.isInteger(left) || (left as number) < 0) return null;
    if (state !== 'open' && state !== 'last' && state !== 'full') return null;
    places.set(date, { left: left as number, state });
  }
  return places;
}

/** By date; null when there is no good answer. A date not listed has no limit. */
export async function readPlaces(env: PlacesEnv, now: number, fetchImpl: PlacesFetch = fetch): Promise<Map<string, Places> | null> {
  const config = sashaConfig(env);
  if (typeof config === 'string') return null;
  const url = new URL('/api/public/workshop-places', config.url).href;
  const ttl = Number(env.SASHA_PLACES_CACHE_MS ?? CACHE_MS);
  const hit = cache.get(url);
  if (hit && now - hit.at < ttl) return hit.places;
  try {
    const res = await fetchImpl(url, { redirect: 'manual', signal: AbortSignal.timeout(TIMEOUT_MS) });
    const places = res.status === 200 ? parse(await res.json()) : null;
    if (places) cache.set(url, { at: now, places });
    else console.error('[WORKSHOP_PLACES] no good answer', res.status);
    return places;
  } catch (err) {
    console.error('[WORKSHOP_PLACES]', err instanceof Error ? err.message : err);
    return null;
  }
}

import { workshop as settings, type Workshop } from '../../../src/data/workshops.ts';
import { classifyEnvironment } from '../../lib/environment.mjs';
import { createPaymeClient, type PaymeClient, type PaymeEnv } from '../../lib/payme.ts';
import {
  claimAttempt,
  createSashaClient,
  deleteRegistered,
  findRegistered,
  handOff,
  heldByHand,
  holdSeat,
  insertRegistered,
  json,
  moveStatus,
  openDates,
  renewId,
  restoreHandoff,
  sameOrigin,
  sashaConfig,
  seatCap,
  setSaleId,
  sourceHash,
  validateSignUp,
  type SashaClient,
  type SashaEnv,
} from '../../lib/registrations.ts';

interface Env extends PaymeEnv, SashaEnv {
  REGISTRATIONS_DB?: D1Database;
  /** Exactly `payme` takes a payment; anything else only saves the sign-up. */
  WORKSHOP_PAYMENT?: string;
  /** Salts the hash of the sender's address for the daily limit. */
  ANALYTICS_SALT?: string;
}

interface Deps {
  client?: PaymeClient;
  now?: number;
  workshop?: Workshop;
  sasha?: SashaClient;
}

const MAX_BODY_BYTES = 4 * 1024;

// Once per isolate, like the collector's salt warning.
let loggedNoLimit = false;

/** The limiter never refuses a sign-up by its own failure: it goes through unlimited. */
async function withinLimit(db: D1Database, request: Request, salt: string | undefined, now: number): Promise<boolean> {
  const ip = request.headers.get('cf-connecting-ip');
  let reason = salt ? 'no cf-connecting-ip' : 'ANALYTICS_SALT is not set';
  if (ip && salt) {
    try {
      return await claimAttempt(db, await sourceHash(ip, salt, now), now);
    } catch (err) {
      reason = err instanceof Error ? err.message : String(err);
    }
  }
  if (!loggedNoLimit) {
    loggedNoLimit = true;
    console.error('[WORKSHOP_CHECKOUT] no sign-up limit:', reason);
  }
  return true;
}

async function readObject(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const raw = await request.text();
    if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) return null;
    const body: unknown = JSON.parse(raw);
    return typeof body === 'object' && body !== null && !Array.isArray(body) ? (body as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

// Never throws, and never logs a name, phone or email.
export async function handleCheckout(request: Request, env: Env, deps: Deps = {}): Promise<Response> {
  // Another website must not post here from its visitors' browsers.
  if (!sameOrigin(request)) return json({ error: 'origin not allowed' }, 403);
  const notOpen = () => json({ error: 'payment not open yet' }, 503);
  const pay = env.WORKSHOP_PAYMENT === 'payme';
  let client: PaymeClient | undefined;
  if (pay) {
    if (!env.PAYME_ENV || !env.PAYME_SELLER_ID) return notOpen();
    try {
      // Built even when a client is injected: it is what refuses a non-sandbox PAYME_ENV.
      const real = createPaymeClient(env);
      client = deps.client ?? real;
    } catch (err) {
      console.error('[WORKSHOP_CHECKOUT]', err instanceof Error ? err.message : err);
      return notOpen();
    }
  }

  try {
    const db = env.REGISTRATIONS_DB;
    if (!db) throw new Error('REGISTRATIONS_DB is not bound');
    const now = deps.now ?? Date.now();
    const workshop = deps.workshop ?? settings;

    const body = await readObject(request);
    if (!body) return json({ error: 'the request must be a small JSON object', field: 'body' }, 400);
    const signUp = validateSignUp(body, openDates(workshop, now));
    if (!signUp.ok) return json({ error: signUp.error, field: signUp.field }, 400);
    if (workshop.priceIls === null) return json({ error: 'the price is not set yet' }, 409);
    // Before the repeat lookup, so a refusal says nothing about who is registered.
    if (!(await withinLimit(db, request, env.ANALYTICS_SALT, now))) {
      return json({ error: 'too many sign-ups, try again tomorrow' }, 429);
    }

    const id = crypto.randomUUID();
    const url = new URL(request.url);
    const priceAgorot = workshop.priceIls * 100;
    const full = () => json({ error: 'this date is full' }, 409);
    const free = seatCap(workshop) - heldByHand(workshop, signUp.value.dateId);
    const scopeEnv = classifyEnvironment(url.host);

    if (!client) {
      // Registered rows take no seat: without payment anyone could fill a date.
      // A repeat is looked up first: the date may have filled since that person registered.
      const { name, phone, email, dateId } = signUp.value;
      const find = () => findRegistered(db, dateId, phone, scopeEnv);
      let repeat = free <= 0 ? await find() : null;
      if (free <= 0 && !repeat) return full();
      const row = { ...signUp.value, id, priceAgorot, env: scopeEnv };
      if (!repeat && !(await insertRegistered(db, row, now))) {
        repeat = await find();
        // Gone between the two statements: nothing is saved, so no success.
        if (!repeat) throw new Error('the sign-up was neither added nor found');
      }
      const signupId = repeat?.id ?? id;

      // Sasha counts the places, so the answer waits for hers. With no clear
      // answer the person is registered and she pulls the row later.
      const config = sashaConfig(env);
      const sasha = typeof config === 'string' ? config : (deps.sasha ?? createSashaClient(config));
      const answer = await handOff(db, sasha, { signupId, name, phone, email, workshopDate: dateId }, now);
      if (answer === 'full') {
        if (repeat) await restoreHandoff(db, repeat);
        else await deleteRegistered(db, id);
        return full();
      }
      // Another request of the same person may have removed the row after "full":
      // save it again, so success is never shown without a row.
      if (answer === 'unanswered' && repeat && !(await renewId(db, repeat.id, id))) await insertRegistered(db, row, now);
      return json({ registered: true }, 200);
    }

    const held = await holdSeat(
      db,
      { ...signUp.value, id, priceAgorot, env: scopeEnv, paymeEnv: env.PAYME_ENV ?? '' },
      free,
      now,
    );
    if (!held) return full();

    let sale: { url: string; paymeSaleId: string };
    try {
      sale = await client.generateSale({
        price: priceAgorot,
        productName: `Claude Code workshop ${signUp.value.dateId}`,
        orderId: id,
        installments: 1,
        callbackUrl: `${url.origin}/api/payme-callback`,
        returnUrl: `${url.origin}/workshops/?signup=return`,
      });
    } catch (err) {
      console.error('[WORKSHOP_CHECKOUT] generate-sale failed', id, err instanceof Error ? err.message : err);
      await moveStatus(db, id, ['pending'], 'declined', now);
      return json({ error: 'payment provider error' }, 502);
    }
    await setSaleId(db, id, sale.paymeSaleId, now);
    return json({ url: sale.url }, 200);
  } catch (err) {
    console.error('[WORKSHOP_CHECKOUT]', err instanceof Error ? err.message : err);
    return json({ error: 'sign-up is unavailable, try again later' }, 503);
  }
}

export const onRequestPost: PagesFunction<Env> = (context) => handleCheckout(context.request, context.env);

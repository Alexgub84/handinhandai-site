import { workshop as settings, type Workshop } from '../../../src/data/workshops.ts';
import { classifyEnvironment } from '../../lib/environment.mjs';
import { createPaymeClient, type PaymeClient, type PaymeEnv } from '../../lib/payme.ts';
import { holdSeat, json, moveStatus, openDates, seatCap, setSaleId, validateSignUp } from '../../lib/registrations.ts';

interface Env extends PaymeEnv {
  REGISTRATIONS_DB?: D1Database;
}

interface Deps {
  client?: PaymeClient;
  now?: number;
  workshop?: Workshop;
}

const MAX_BODY_BYTES = 4 * 1024;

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
  const notOpen = () => json({ error: 'payment not open yet' }, 503);
  if (!env.PAYME_ENV || !env.PAYME_SELLER_ID) return notOpen();
  let client: PaymeClient;
  try {
    // Built even when a client is injected: it is what refuses a non-sandbox PAYME_ENV.
    const real = createPaymeClient(env);
    client = deps.client ?? real;
  } catch (err) {
    console.error('[WORKSHOP_CHECKOUT]', err instanceof Error ? err.message : err);
    return notOpen();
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

    const id = crypto.randomUUID();
    const url = new URL(request.url);
    const priceAgorot = workshop.priceIls * 100;
    const held = await holdSeat(
      db,
      { ...signUp.value, id, priceAgorot, env: classifyEnvironment(url.host), paymeEnv: env.PAYME_ENV },
      seatCap(workshop),
      now,
    );
    if (!held) return json({ error: 'this date is full' }, 409);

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

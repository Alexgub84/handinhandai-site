import { createPaymeClient, type PaymeClient, type PaymeEnv } from '../lib/payme.ts';
import { findBySaleId, moveStatus, type Status } from '../lib/registrations.ts';

interface Env extends PaymeEnv {
  REGISTRATIONS_DB?: D1Database;
}

interface Deps {
  client?: PaymeClient;
  now?: number;
  log?: (line: string) => void;
}

/** What `get-sales` must say before a notification is believed, and the change it allows. */
const CHANGES: Record<string, { saleStatus: string; from: Status[]; to: Status }> = {
  'sale-complete': { saleStatus: 'completed', from: ['pending', 'declined'], to: 'paid' },
  'sale-failure': { saleStatus: 'failed', from: ['pending'], to: 'declined' },
  refund: { saleStatus: 'refunded', from: ['paid', 'pending'], to: 'refunded' },
  'sale-chargeback': { saleStatus: 'chargeback', from: ['paid'], to: 'chargeback' },
};

// Always answers 200 (PayMe retries otherwise): log and swallow.
export async function handleCallback(request: Request, env: Env, deps: Deps = {}): Promise<Response> {
  const ok = new Response('ok', { status: 200 });
  const log = deps.log ?? console.log;
  let fields: Record<string, string>;
  try {
    fields = Object.fromEntries(
      [...(await request.formData()).entries()].filter((e): e is [string, string] => typeof e[1] === 'string'),
    );
  } catch {
    log(JSON.stringify({ event: 'callback-unreadable' }));
    return ok;
  }

  const base = {
    notifyType: fields.notify_type,
    paymeSaleId: fields.payme_sale_id,
    paymeTransactionId: fields.payme_transaction_id,
    orderId: fields.transaction_id,
  };
  const report = (event: string, extra: Record<string, unknown> = {}) => log(JSON.stringify({ event, ...base, ...extra }));

  try {
    const change = CHANGES[fields.notify_type ?? ''];
    if (!change) {
      report('ignored');
      return ok;
    }
    const db = env.REGISTRATIONS_DB;
    if (!db) throw new Error('REGISTRATIONS_DB is not bound');
    const row = fields.payme_sale_id ? await findBySaleId(db, fields.payme_sale_id) : null;
    if (!row) {
      report('unknown-order');
      return ok;
    }
    if (fields.transaction_id && fields.transaction_id !== row.id) {
      report('order-mismatch');
      return ok;
    }
    // The callback is a notification, not proof: confirm with PayMe.
    const sale = await (deps.client ?? createPaymeClient(env)).getSale(fields.payme_sale_id);
    const confirmed =
      sale?.status === change.saleStatus && (change.to !== 'paid' || sale.price === row.price_agorot);
    if (!confirmed) {
      report('unconfirmed', { saleStatus: sale?.status, salePrice: sale?.price });
      return ok;
    }
    const changed = await moveStatus(db, row.id, change.from, change.to, deps.now ?? Date.now(), fields.payme_transaction_id || null);
    report(changed ? change.to : 'no-change');
  } catch (err) {
    report('verify-failed', { error: err instanceof Error ? err.message : String(err) });
  }
  return ok;
}

export const onRequestPost: PagesFunction<Env> = (context) => handleCallback(context.request, context.env);

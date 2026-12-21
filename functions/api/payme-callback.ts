import { coursePriceAgorot, createPaymeClient, type PaymeClient, type PaymeEnv } from '../lib/payme.ts';

const EVENTS: Record<string, string> = {
  'sale-failure': 'declined',
  refund: 'refunded',
  'sale-chargeback': 'chargeback',
};

// Always answers 200 (PayMe retries 3 times otherwise): log and swallow.
// shortcut: log only, no storage of orders or course access yet; upgrade to D1 when course delivery is built.
export async function handleCallback(
  request: Request,
  env: PaymeEnv,
  client?: PaymeClient,
  log: (line: string) => void = console.log,
): Promise<Response> {
  const ok = new Response('ok', { status: 200 });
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

  try {
    if (fields.notify_type === 'sale-complete') {
      // The callback is a notification, not proof: confirm status and amount with PayMe.
      const sale = await (client ?? createPaymeClient(env)).getSale(String(fields.payme_sale_id));
      const confirmed = sale?.status === 'completed' && sale.price === coursePriceAgorot(env);
      log(JSON.stringify({ event: confirmed ? 'paid' : 'unconfirmed', ...base, saleStatus: sale?.status, salePrice: sale?.price }));
    } else {
      log(JSON.stringify({ event: EVENTS[fields.notify_type ?? ''] ?? 'ignored', ...base }));
    }
  } catch (err) {
    log(JSON.stringify({ event: 'verify-failed', ...base, error: err instanceof Error ? err.message : String(err) }));
  }
  return ok;
}

export const onRequestPost: PagesFunction<PaymeEnv> = (context) => handleCallback(context.request, context.env);

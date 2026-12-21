import { coursePriceAgorot, createPaymeClient, type PaymeClient, type PaymeEnv } from '../lib/payme.ts';

function json(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

// Never throws: a leaked 500 would only show the buyer a broken button.
export async function handleCheckout(request: Request, env: PaymeEnv, client?: PaymeClient): Promise<Response> {
  if (!env.PAYME_SELLER_ID) return json({ error: 'payments not configured' }, 503);

  let installments = 1;
  try {
    const body = (await request.json()) as { installments?: unknown };
    if (body.installments !== undefined) {
      const n = Number(body.installments);
      if (!Number.isInteger(n) || n < 1 || n > 3) return json({ error: 'installments must be 1 to 3' }, 400);
      installments = n;
    }
  } catch {
    // no body or not JSON: defaults apply
  }

  try {
    const origin = new URL(request.url).origin;
    const sale = await (client ?? createPaymeClient(env)).generateSale({
      price: coursePriceAgorot(env),
      productName: 'קורס Claude',
      orderId: crypto.randomUUID(),
      installments,
      callbackUrl: `${origin}/api/payme-callback`,
      returnUrl: `${origin}/claude-course/thanks`,
    });
    return json({ url: sale.url }, 200);
  } catch (err) {
    console.error('[CHECKOUT_FAILURE]', err instanceof Error ? err.message : err);
    return json({ error: 'payment provider error' }, 502);
  }
}

export const onRequestPost: PagesFunction<PaymeEnv> = (context) => handleCheckout(context.request, context.env);

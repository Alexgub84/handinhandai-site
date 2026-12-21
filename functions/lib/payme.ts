// PayMe (paid.co.il) client. Plain fetch against the JSON API; sandbox only
// (issue #287). Docs: https://docs.payme.io/payments/getting-started/quickstart

export interface PaymeEnv {
  PAYME_ENV?: string;
  PAYME_SELLER_ID?: string;
  COURSE_PRICE_AGOROT?: string;
}

export interface GenerateSaleInput {
  price: number;
  productName: string;
  orderId: string;
  installments: number;
  callbackUrl: string;
  returnUrl: string;
}

export interface SaleInfo {
  status: string;
  price: number;
}

export interface PaymeClient {
  generateSale(input: GenerateSaleInput): Promise<{ url: string; paymeSaleId: string }>;
  getSale(paymeSaleId: string): Promise<SaleInfo | null>;
  refundSale(paymeSaleId: string, amount?: number): Promise<{ status: string }>;
}

type FetchLike = (url: string, init?: RequestInit) => Promise<Response>;

const SANDBOX_BASE = 'https://sandbox.payme.io/api';
// shortcut: placeholder price until the course price is decided, set COURSE_PRICE_AGOROT then.
const DEFAULT_PRICE_AGOROT = 10000;

export function coursePriceAgorot(env: PaymeEnv): number {
  const n = Number(env.COURSE_PRICE_AGOROT);
  return Number.isInteger(n) && n > 0 ? n : DEFAULT_PRICE_AGOROT;
}

export function createPaymeClient(env: PaymeEnv, fetchImpl: FetchLike = fetch): PaymeClient {
  if (env.PAYME_ENV !== 'sandbox') {
    throw new Error(`PAYME_ENV must be "sandbox" (this build is sandbox-only), got "${env.PAYME_ENV ?? ''}"`);
  }
  const sellerId = env.PAYME_SELLER_ID;
  if (!sellerId) throw new Error('PAYME_SELLER_ID is not set');

  async function post(path: string, body: Record<string, unknown>): Promise<Record<string, unknown>> {
    const res = await fetchImpl(`${SANDBOX_BASE}/${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ seller_payme_id: sellerId, language: 'he', ...body }),
    });
    // PayMe errors usually come back as HTTP 500 with status_code 1, so read the body, not the HTTP status.
    const json = (await res.json()) as Record<string, unknown>;
    if (json.status_code !== 0) {
      throw new Error(`PayMe ${path} failed: status_error_code=${String(json.status_error_code)} ${String(json.status_error_details ?? '')}`);
    }
    return json;
  }

  return {
    async generateSale(input) {
      const json = await post('generate-sale', {
        sale_price: input.price,
        currency: 'ILS',
        product_name: input.productName,
        transaction_id: input.orderId,
        installments: input.installments,
        sale_callback_url: input.callbackUrl,
        sale_return_url: input.returnUrl,
      });
      return { url: String(json.sale_url), paymeSaleId: String(json.payme_sale_id) };
    },
    async getSale(paymeSaleId) {
      const json = await post('get-sales', { sale_payme_id: paymeSaleId });
      const item = (json.items as { sale_status?: string; sale_price?: number }[] | undefined)?.[0];
      return item ? { status: String(item.sale_status), price: Number(item.sale_price) } : null;
    },
    async refundSale(paymeSaleId, amount) {
      const json = await post('refund-sale', {
        payme_sale_id: paymeSaleId,
        ...(amount === undefined ? {} : { sale_refund_amount: amount }),
      });
      return { status: String(json.sale_status) };
    },
  };
}

export interface FakeCall {
  method: string;
  args: unknown[];
}

export type FakePaymeClient = PaymeClient & { calls: FakeCall[] };

// Deterministic fake with the same signatures; records every call.
export function createFakePaymeClient(overrides: Partial<PaymeClient> = {}): FakePaymeClient {
  const calls: FakeCall[] = [];
  const record = <A extends unknown[], R>(method: string, impl: (...args: A) => Promise<R>) =>
    (...args: A): Promise<R> => {
      calls.push({ method, args });
      return impl(...args);
    };
  return {
    calls,
    generateSale: record('generateSale', overrides.generateSale ?? (() => Promise.resolve({ url: 'https://sandbox.payme.io/sale/generate/FAKE-1', paymeSaleId: 'FAKE-1' }))),
    getSale: record('getSale', overrides.getSale ?? (() => Promise.resolve({ status: 'completed', price: 10000 }))),
    refundSale: record('refundSale', overrides.refundSale ?? (() => Promise.resolve({ status: 'refunded' }))),
  };
}

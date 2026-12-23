// One-off sandbox refund: node --experimental-strip-types scripts/payme-refund.mjs <payme_sale_id> [amount_agorot]
// Reads PAYME_ENV and PAYME_SELLER_ID from the environment (see .dev.vars.example).
import { createPaymeClient } from '../functions/lib/payme.ts';

const [saleId, amount] = process.argv.slice(2);
if (!saleId) {
  console.error('usage: payme-refund.mjs <payme_sale_id> [amount_agorot]');
  process.exit(1);
}
const client = createPaymeClient(process.env);
console.log(await client.refundSale(saleId, amount === undefined ? undefined : Number(amount)));

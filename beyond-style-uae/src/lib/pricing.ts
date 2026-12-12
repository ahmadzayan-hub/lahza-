/**
 * Server-authoritative pricing rules, shared with the storefront so the
 * displayed total and the charged total cannot drift. The catalogue unit
 * price itself lives in the products table (see src/api/payment.ts);
 * only promotional bundle rules live here.
 */

/**
 * Pair offer eligibility — buying two of the same qualifying piece drops
 * the subtotal for that line to the pair price. Aligned with the active
 * campaign: one bracelet AED 79, two bracelets AED 129.
 */
export const PAIR_OFFERS: Record<string, { qty: number; priceAed: number }> = {
  p1: { qty: 2, priceAed: 129 },
};

export interface PricedLine {
  productId: string;
  qty: number;
  /** Server catalogue (or bundle-effective) unit price in AED. */
  priceAed: number;
}

/**
 * Price one cart line from the server catalogue unit price, applying any
 * pair offer. Bundled units are split into their own line at the
 * bundle-effective unit price so stored order items and Stripe line
 * items sum exactly to the advertised total (e.g. 3 x p1 at 79 becomes
 * 2 x 64.50 + 1 x 79 = 208). Client-supplied prices are never an input.
 */
export function priceOrderLine(
  productId: string,
  qty: number,
  catalogueUnitPriceAed: number,
): PricedLine[] {
  const offer = PAIR_OFFERS[productId];
  if (!offer || qty < offer.qty) {
    return [{ productId, qty, priceAed: catalogueUnitPriceAed }];
  }
  const bundles = Math.floor(qty / offer.qty);
  const remainder = qty % offer.qty;
  const lines: PricedLine[] = [
    {
      productId,
      qty: bundles * offer.qty,
      priceAed: Math.round((offer.priceAed / offer.qty) * 100) / 100,
    },
  ];
  if (remainder > 0) {
    lines.push({ productId, qty: remainder, priceAed: catalogueUnitPriceAed });
  }
  return lines;
}

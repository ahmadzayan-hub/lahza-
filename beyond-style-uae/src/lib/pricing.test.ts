import { describe, expect, it } from "vitest";
import { priceOrderLine } from "./pricing";

const total = (lines: ReturnType<typeof priceOrderLine>) =>
  lines.reduce((sum, l) => sum + l.priceAed * l.qty, 0);

describe("priceOrderLine (server re-pricing)", () => {
  it("uses the catalogue unit price when no offer applies", () => {
    expect(priceOrderLine("p2", 3, 89)).toEqual([
      { productId: "p2", qty: 3, priceAed: 89 },
    ]);
  });

  it("applies the pair offer instead of 2 x unit price", () => {
    expect(total(priceOrderLine("p1", 2, 79))).toBe(129);
  });

  it("splits bundled and remainder units so lines sum exactly", () => {
    const lines = priceOrderLine("p1", 3, 79);
    expect(lines).toEqual([
      { productId: "p1", qty: 2, priceAed: 64.5 },
      { productId: "p1", qty: 1, priceAed: 79 },
    ]);
    expect(total(lines)).toBe(208);
    expect(total(priceOrderLine("p1", 4, 79))).toBe(258);
  });
});

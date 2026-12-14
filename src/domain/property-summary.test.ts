import { describe, expect, it } from "vitest";
import { downPaymentRatio, pricePerSquareMeter, progressRatio, summarizePayments } from "./property-summary.ts";

describe("pricePerSquareMeter", () => {
  it("divides the price by the private area", () => {
    expect(pricePerSquareMeter(500_000, 50)).toBe(10_000);
  });

  it("returns null when data is missing", () => {
    expect(pricePerSquareMeter(null, 50)).toBeNull();
    expect(pricePerSquareMeter(500_000, 0)).toBeNull();
  });
});

describe("summarizePayments", () => {
  it("separates acquisition payments from other costs", () => {
    const totals = summarizePayments([
      { category: "sinal", amount: 10_000 },
      { category: "mensal", amount: 2_000 },
      { category: "itbi", amount: 8_000 },
      { category: "mensal", amount: 2_000 },
    ]);
    expect(totals.total).toBe(22_000);
    expect(totals.acquisitionTotal).toBe(14_000);
    expect(totals.otherCostsTotal).toBe(8_000);
    expect(totals.byCategory.get("mensal")).toBe(4_000);
  });
});

describe("progressRatio", () => {
  it("is bounded between zero and one", () => {
    expect(progressRatio(50, 200)).toBe(0.25);
    expect(progressRatio(300, 200)).toBe(1);
    expect(progressRatio(10, null)).toBe(0);
  });
});

describe("downPaymentRatio", () => {
  it("computes the share of the price paid as down payment", () => {
    expect(downPaymentRatio(100_000, 500_000)).toBe(0.2);
    expect(downPaymentRatio(null, 500_000)).toBeNull();
  });
});

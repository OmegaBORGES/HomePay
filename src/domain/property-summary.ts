import { isAcquisitionCategory, type PaymentCategory } from "@shared/payment-categories.ts";

export type PaymentAmount = {
  category: PaymentCategory;
  amount: number;
};

export type PaymentTotals = {
  total: number;
  acquisitionTotal: number;
  otherCostsTotal: number;
  byCategory: Map<PaymentCategory, number>;
};

export function pricePerSquareMeter(totalPrice: number | null, areaSquareMeters: number | null): number | null {
  if (!totalPrice || !areaSquareMeters || areaSquareMeters <= 0) {
    return null;
  }
  return totalPrice / areaSquareMeters;
}

export function summarizePayments(payments: PaymentAmount[]): PaymentTotals {
  const byCategory = new Map<PaymentCategory, number>();
  let acquisitionTotal = 0;
  let otherCostsTotal = 0;
  for (const payment of payments) {
    byCategory.set(payment.category, (byCategory.get(payment.category) ?? 0) + payment.amount);
    if (isAcquisitionCategory(payment.category)) {
      acquisitionTotal += payment.amount;
    } else {
      otherCostsTotal += payment.amount;
    }
  }
  return { total: acquisitionTotal + otherCostsTotal, acquisitionTotal, otherCostsTotal, byCategory };
}

export function progressRatio(paid: number, target: number | null): number {
  if (!target || target <= 0) {
    return 0;
  }
  return Math.min(Math.max(paid / target, 0), 1);
}

export function downPaymentRatio(downPayment: number | null, totalPrice: number | null): number | null {
  if (downPayment === null || !totalPrice || totalPrice <= 0) {
    return null;
  }
  return downPayment / totalPrice;
}

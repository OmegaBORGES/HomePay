import type { ExtraAmortization, FinancingTerms } from "@/domain/financing.ts";
import type { PlanItem } from "@/domain/payment-plan.ts";
import type { AmortizationRow, FinancingRow, PaymentPlanItemRow, PaymentRow } from "@shared/database.types.ts";

export function planItemFromRow(row: PaymentPlanItemRow): PlanItem {
  return {
    id: row.id,
    kind: row.kind,
    description: row.description,
    installmentAmount: row.installment_amount,
    installmentsCount: row.installments_count,
    firstDueDate: row.first_due_date,
    intervalMonths: row.interval_months,
  };
}

export function financingTermsFromRow(row: FinancingRow): FinancingTerms {
  return {
    principal: row.financed_amount,
    annualRatePercent: row.annual_interest_rate,
    termMonths: row.term_months,
    system: row.amortization_system,
    firstDueDate: row.first_due_date,
    monthlyInsurance: row.monthly_insurance,
    monthlyFee: row.monthly_fee,
  };
}

export function extraAmortizationsFor(financingId: string, rows: AmortizationRow[]): ExtraAmortization[] {
  return rows
    .filter((row) => row.financing_id === financingId)
    .map((row) => ({ paidOn: row.paid_on, amount: row.amount, strategy: row.strategy }));
}

export function paidAmountByPlanItem(payments: Pick<PaymentRow, "plan_item_id" | "amount">[]): Map<string, number> {
  const totals = new Map<string, number>();
  for (const payment of payments) {
    if (payment.plan_item_id) {
      totals.set(payment.plan_item_id, (totals.get(payment.plan_item_id) ?? 0) + payment.amount);
    }
  }
  return totals;
}

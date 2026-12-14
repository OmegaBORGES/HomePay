import { addMonthsToIsoDate, isBefore, type IsoDate } from "@/lib/dates.ts";
import { PLAN_ITEM_KIND_LABELS, type PlanItemKind } from "@shared/payment-categories.ts";

export type PlanItem = {
  id: string;
  kind: PlanItemKind;
  description: string | null;
  installmentAmount: number;
  installmentsCount: number;
  firstDueDate: IsoDate;
  intervalMonths: number;
};

export type PlannedInstallment = {
  planItemId: string;
  kind: PlanItemKind;
  label: string;
  number: number;
  installmentsCount: number;
  dueDate: IsoDate;
  amount: number;
};

export type InstallmentStatus = "paga" | "vencida" | "a_vencer";

export type InstallmentWithStatus = PlannedInstallment & { status: InstallmentStatus };

export function planItemTotal(item: PlanItem): number {
  return item.installmentAmount * item.installmentsCount;
}

export function planTotal(items: PlanItem[]): number {
  return items.reduce((sum, item) => sum + planItemTotal(item), 0);
}

function labelOf(item: PlanItem): string {
  return item.description?.trim() || PLAN_ITEM_KIND_LABELS[item.kind];
}

function expandPlanItem(item: PlanItem): PlannedInstallment[] {
  return Array.from({ length: item.installmentsCount }, (_, index) => ({
    planItemId: item.id,
    kind: item.kind,
    label: labelOf(item),
    number: index + 1,
    installmentsCount: item.installmentsCount,
    dueDate: addMonthsToIsoDate(item.firstDueDate, index * item.intervalMonths),
    amount: item.installmentAmount,
  }));
}

export function expandPlanItems(items: PlanItem[]): PlannedInstallment[] {
  return items.flatMap(expandPlanItem).sort((a, b) => a.dueDate.localeCompare(b.dueDate) || a.number - b.number);
}

function statusOf(installment: PlannedInstallment, coveredAmount: number, today: IsoDate): InstallmentStatus {
  const requiredAmount = installment.amount * installment.number;
  if (coveredAmount + 0.005 >= requiredAmount) {
    return "paga";
  }
  return isBefore(installment.dueDate, today) ? "vencida" : "a_vencer";
}

export function installmentsWithStatus(
  installments: PlannedInstallment[],
  paidByPlanItem: ReadonlyMap<string, number>,
  today: IsoDate,
): InstallmentWithStatus[] {
  return installments.map((installment) => ({
    ...installment,
    status: statusOf(installment, paidByPlanItem.get(installment.planItemId) ?? 0, today),
  }));
}

export function upcomingInstallments(installments: InstallmentWithStatus[], limit: number): InstallmentWithStatus[] {
  return installments.filter((installment) => installment.status !== "paga").slice(0, limit);
}

export function sumByStatus(installments: InstallmentWithStatus[], status: InstallmentStatus): number {
  return installments
    .filter((installment) => installment.status === status)
    .reduce((sum, installment) => sum + installment.amount, 0);
}

import type { BalancePoint } from "@/components/charts/BalanceAreaChart.tsx";
import { groupScheduleByYear, type ScheduleEntry } from "@/domain/financing.ts";
import { monthKeyOf } from "@/lib/dates.ts";
import { formatMonthLabel } from "@/lib/format.ts";

const COMPARISON_SAMPLE_EVERY_MONTHS = 3;

export function yearlyBalancePoints(entries: ScheduleEntry[], principal: number): BalancePoint[] {
  const start: BalancePoint = { label: "Início", balance: principal };
  const yearly = groupScheduleByYear(entries).map((year) => ({ label: String(year.year), balance: year.closingBalance }));
  return [start, ...yearly];
}

export function installmentComparisonRows(sac: ScheduleEntry[], price: ScheduleEntry[]): Record<string, number | string>[] {
  const length = Math.max(sac.length, price.length);
  const rows: Record<string, number | string>[] = [];
  for (let index = 0; index < length; index += COMPARISON_SAMPLE_EVERY_MONTHS) {
    const reference = sac[index] ?? price[index];
    rows.push({
      month: formatMonthLabel(monthKeyOf(reference.dueDate)),
      sac: Number((sac[index]?.totalPayment ?? 0).toFixed(2)),
      price: Number((price[index]?.totalPayment ?? 0).toFixed(2)),
    });
  }
  return rows;
}

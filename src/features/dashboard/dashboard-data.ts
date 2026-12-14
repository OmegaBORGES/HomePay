import type { BarSeries } from "@/components/charts/StackedBarChart.tsx";
import {
  UNASSIGNED_PARTICIPANT,
  groupContributionsByMonth,
  type ContributionRecord,
  type MonthlyContribution,
} from "@/domain/contributions.ts";
import { formatMonthLabel } from "@/lib/format.ts";
import type { ParticipantRow, PaymentWithContributions } from "@shared/database.types.ts";

const UNASSIGNED_COLOR = "#a8a29e";

export function contributionRecordsFromPayments(payments: PaymentWithContributions[]): ContributionRecord[] {
  return payments.flatMap((payment) => {
    const assigned = payment.payment_contributions.map((contribution) => ({
      paidOn: payment.paid_on,
      participantId: contribution.participant_id,
      amount: contribution.amount,
    }));
    const assignedTotal = assigned.reduce((sum, record) => sum + record.amount, 0);
    const remainder = Math.round((payment.amount - assignedTotal) * 100) / 100;
    return remainder > 0 ? [...assigned, { paidOn: payment.paid_on, participantId: UNASSIGNED_PARTICIPANT, amount: remainder }] : assigned;
  });
}

export function contributionSeries(participants: ParticipantRow[], records: ContributionRecord[]): BarSeries[] {
  const series = participants.map((participant) => ({ key: participant.id, label: participant.name, color: participant.color }));
  const hasUnassigned = records.some((record) => record.participantId === UNASSIGNED_PARTICIPANT);
  return hasUnassigned ? [...series, { key: UNASSIGNED_PARTICIPANT, label: "Não atribuído", color: UNASSIGNED_COLOR }] : series;
}

export function recentMonths(months: MonthlyContribution[], limit: number): MonthlyContribution[] {
  return months.slice(-limit);
}

export function monthlyContributionRows(records: ContributionRecord[], series: BarSeries[], limit: number): Record<string, number | string>[] {
  return recentMonths(groupContributionsByMonth(records), limit).map((month) => {
    const row: Record<string, number | string> = { month: formatMonthLabel(month.month) };
    for (const entry of series) {
      row[entry.key] = Number((month.totalsByParticipant[entry.key] ?? 0).toFixed(2));
    }
    return row;
  });
}

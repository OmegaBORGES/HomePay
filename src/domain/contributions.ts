import { monthKeyOf, type IsoDate } from "@/lib/dates.ts";

export const UNASSIGNED_PARTICIPANT = "nao-atribuido";

export type ContributionRecord = {
  paidOn: IsoDate;
  participantId: string;
  amount: number;
};

export type MonthlyContribution = {
  month: string;
  totalsByParticipant: Record<string, number>;
  total: number;
};

export type ParticipantShare = {
  participantId: string;
  total: number;
  share: number;
};

export type SplitPart = {
  participantId: string;
  amount: number;
};

export function groupContributionsByMonth(records: ContributionRecord[]): MonthlyContribution[] {
  const byMonth = new Map<string, MonthlyContribution>();
  for (const record of records) {
    const month = monthKeyOf(record.paidOn);
    const entry = byMonth.get(month) ?? { month, totalsByParticipant: {}, total: 0 };
    entry.totalsByParticipant[record.participantId] = (entry.totalsByParticipant[record.participantId] ?? 0) + record.amount;
    entry.total += record.amount;
    byMonth.set(month, entry);
  }
  return [...byMonth.values()].sort((a, b) => a.month.localeCompare(b.month));
}

export function participantShares(records: ContributionRecord[]): ParticipantShare[] {
  const totals = new Map<string, number>();
  for (const record of records) {
    totals.set(record.participantId, (totals.get(record.participantId) ?? 0) + record.amount);
  }
  const grandTotal = [...totals.values()].reduce((sum, value) => sum + value, 0);
  return [...totals.entries()]
    .map(([participantId, total]) => ({ participantId, total, share: grandTotal > 0 ? total / grandTotal : 0 }))
    .sort((a, b) => b.total - a.total);
}

function toCents(amount: number): number {
  return Math.round(amount * 100);
}

export function splitByWeights(amount: number, weights: { participantId: string; weight: number }[]): SplitPart[] {
  const positive = weights.filter((entry) => entry.weight > 0);
  const totalWeight = positive.reduce((sum, entry) => sum + entry.weight, 0);
  if (positive.length === 0 || totalWeight <= 0) {
    return [];
  }
  const totalCents = toCents(amount);
  const parts = positive.map((entry) => ({
    participantId: entry.participantId,
    cents: Math.floor((totalCents * entry.weight) / totalWeight),
  }));
  const remainder = totalCents - parts.reduce((sum, part) => sum + part.cents, 0);
  parts[parts.length - 1].cents += remainder;
  return parts.map((part) => ({ participantId: part.participantId, amount: part.cents / 100 }));
}

export function splitEvenly(amount: number, participantIds: string[]): SplitPart[] {
  return splitByWeights(
    amount,
    participantIds.map((participantId) => ({ participantId, weight: 1 })),
  );
}

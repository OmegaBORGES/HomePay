import { splitEvenly } from "@/domain/contributions.ts";
import type { PaymentContributionRow } from "@shared/database.types.ts";

export type SplitMode = "single" | "equal" | "custom" | "none";

export type SplitState = {
  mode: SplitMode;
  singleParticipantId: string;
  customAmounts: Record<string, string>;
};

export type ContributionDraft = { participantId: string; amount: number };

export function contributionsFromSplit(state: SplitState, amount: number, participantIds: string[]): ContributionDraft[] {
  if (state.mode === "none" || !(amount > 0)) {
    return [];
  }
  if (state.mode === "single") {
    return state.singleParticipantId ? [{ participantId: state.singleParticipantId, amount }] : [];
  }
  if (state.mode === "equal") {
    return splitEvenly(amount, participantIds);
  }
  return participantIds
    .map((participantId) => ({ participantId, amount: Number(state.customAmounts[participantId] ?? 0) }))
    .filter((contribution) => contribution.amount > 0);
}

export function customSplitDifference(state: SplitState, amount: number): number {
  const assigned = Object.values(state.customAmounts).reduce((sum, value) => sum + (Number(value) || 0), 0);
  return Math.round((amount - assigned) * 100) / 100;
}

function isEqualSplit(contributions: PaymentContributionRow[], amount: number, participantIds: string[]): boolean {
  const expected = splitEvenly(amount, participantIds);
  return (
    contributions.length === participantIds.length &&
    expected.every((part) => contributions.some((row) => row.participant_id === part.participantId && Math.abs(row.amount - part.amount) < 0.01))
  );
}

export function splitStateFromContributions(
  contributions: PaymentContributionRow[],
  amount: number,
  participantIds: string[],
): SplitState {
  const customAmounts = Object.fromEntries(contributions.map((row) => [row.participant_id, String(row.amount)]));
  if (contributions.length === 0) {
    return { mode: participantIds.length > 0 ? "single" : "none", singleParticipantId: participantIds[0] ?? "", customAmounts };
  }
  if (contributions.length === 1 && Math.abs(contributions[0].amount - amount) < 0.01) {
    return { mode: "single", singleParticipantId: contributions[0].participant_id, customAmounts };
  }
  if (participantIds.length > 1 && isEqualSplit(contributions, amount, participantIds)) {
    return { mode: "equal", singleParticipantId: participantIds[0], customAmounts };
  }
  return { mode: "custom", singleParticipantId: participantIds[0] ?? "", customAmounts };
}

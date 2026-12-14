import { describe, expect, it } from "vitest";
import { groupContributionsByMonth, participantShares, splitByWeights, splitEvenly } from "./contributions.ts";

const records = [
  { paidOn: "2026-01-05", participantId: "ana", amount: 1000 },
  { paidOn: "2026-01-20", participantId: "bruno", amount: 500 },
  { paidOn: "2026-01-25", participantId: "ana", amount: 250 },
  { paidOn: "2026-02-03", participantId: "bruno", amount: 1250 },
];

describe("groupContributionsByMonth", () => {
  it("totals each participant per month in chronological order", () => {
    expect(groupContributionsByMonth(records)).toEqual([
      { month: "2026-01", totalsByParticipant: { ana: 1250, bruno: 500 }, total: 1750 },
      { month: "2026-02", totalsByParticipant: { bruno: 1250 }, total: 1250 },
    ]);
  });

  it("returns an empty list without records", () => {
    expect(groupContributionsByMonth([])).toEqual([]);
  });
});

describe("participantShares", () => {
  it("computes the share of each participant over the grand total", () => {
    const shares = participantShares(records);
    expect(shares).toEqual([
      { participantId: "bruno", total: 1750, share: 0.5833333333333334 },
      { participantId: "ana", total: 1250, share: 0.4166666666666667 },
    ]);
  });
});

describe("splitEvenly", () => {
  it("keeps every cent when the amount does not divide evenly", () => {
    const parts = splitEvenly(100, ["ana", "bruno", "carla"]);
    expect(parts.map((part) => part.amount)).toEqual([33.33, 33.33, 33.34]);
    expect(parts.reduce((sum, part) => sum + part.amount, 0)).toBeCloseTo(100, 10);
  });

  it("returns nothing without participants", () => {
    expect(splitEvenly(100, [])).toEqual([]);
  });
});

describe("splitByWeights", () => {
  it("splits proportionally to the weights", () => {
    const parts = splitByWeights(1000, [
      { participantId: "ana", weight: 70 },
      { participantId: "bruno", weight: 30 },
    ]);
    expect(parts).toEqual([
      { participantId: "ana", amount: 700 },
      { participantId: "bruno", amount: 300 },
    ]);
  });

  it("ignores participants with zero weight", () => {
    const parts = splitByWeights(50, [
      { participantId: "ana", weight: 0 },
      { participantId: "bruno", weight: 1 },
    ]);
    expect(parts).toEqual([{ participantId: "bruno", amount: 50 }]);
  });
});

import { describe, expect, it } from "vitest";
import { contributionsFromSplit, customSplitDifference, splitStateFromContributions, type SplitState } from "./contribution-split.ts";

const participants = ["ana", "bruno"];

function state(overrides: Partial<SplitState>): SplitState {
  return { mode: "single", singleParticipantId: "ana", customAmounts: {}, ...overrides };
}

describe("contributionsFromSplit", () => {
  it("assigns the whole amount to a single participant", () => {
    expect(contributionsFromSplit(state({ singleParticipantId: "bruno" }), 500, participants)).toEqual([
      { participantId: "bruno", amount: 500 },
    ]);
  });

  it("splits evenly between all participants", () => {
    expect(contributionsFromSplit(state({ mode: "equal" }), 1000.01, participants)).toEqual([
      { participantId: "ana", amount: 500 },
      { participantId: "bruno", amount: 500.01 },
    ]);
  });

  it("uses custom amounts and drops empty ones", () => {
    const custom = state({ mode: "custom", customAmounts: { ana: "700", bruno: "" } });
    expect(contributionsFromSplit(custom, 700, participants)).toEqual([{ participantId: "ana", amount: 700 }]);
  });

  it("returns nothing when the payment is not assigned", () => {
    expect(contributionsFromSplit(state({ mode: "none" }), 100, participants)).toEqual([]);
  });
});

describe("customSplitDifference", () => {
  it("reports how much is still unassigned", () => {
    expect(customSplitDifference(state({ mode: "custom", customAmounts: { ana: "300", bruno: "150.5" } }), 500)).toBe(49.5);
  });
});

describe("splitStateFromContributions", () => {
  it("detects a single payer", () => {
    const rows = [{ payment_id: "p", participant_id: "bruno", amount: 200 }];
    expect(splitStateFromContributions(rows, 200, participants)).toMatchObject({ mode: "single", singleParticipantId: "bruno" });
  });

  it("detects an even split", () => {
    const rows = [
      { payment_id: "p", participant_id: "ana", amount: 100 },
      { payment_id: "p", participant_id: "bruno", amount: 100 },
    ];
    expect(splitStateFromContributions(rows, 200, participants).mode).toBe("equal");
  });

  it("falls back to a custom split", () => {
    const rows = [
      { payment_id: "p", participant_id: "ana", amount: 150 },
      { payment_id: "p", participant_id: "bruno", amount: 50 },
    ];
    expect(splitStateFromContributions(rows, 200, participants)).toMatchObject({ mode: "custom", customAmounts: { ana: "150", bruno: "50" } });
  });
});

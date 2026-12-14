import { describe, expect, it } from "vitest";
import { assessMcmvEligibility, findBandForIncome, maxAffordableInstallment, type McmvApplicant } from "./mcmv.ts";

const eligibleApplicant: McmvApplicant = {
  monthlyFamilyIncome: 4000,
  ownsResidentialProperty: false,
  hadFederalHousingBenefit: false,
  hasActiveSfhFinancing: false,
  isAdultOrEmancipated: true,
  propertyValue: 250_000,
};

describe("findBandForIncome", () => {
  it.each([
    [0, "faixa-1"],
    [3200, "faixa-1"],
    [3200.01, "faixa-2"],
    [5000, "faixa-2"],
    [9600, "faixa-3"],
    [9600.01, "faixa-4"],
    [13_000, "faixa-4"],
  ])("places an income of %s in %s", (income, expectedBand) => {
    expect(findBandForIncome(income)?.id).toBe(expectedBand);
  });

  it("returns null above the program limit", () => {
    expect(findBandForIncome(13_000.01)).toBeNull();
  });
});

describe("assessMcmvEligibility", () => {
  it("approves an applicant that meets every requirement", () => {
    const assessment = assessMcmvEligibility(eligibleApplicant);
    expect(assessment.eligible).toBe(true);
    expect(assessment.band?.id).toBe("faixa-2");
    expect(assessment.blockers).toEqual([]);
  });

  it("blocks applicants who already own a home", () => {
    const assessment = assessMcmvEligibility({ ...eligibleApplicant, ownsResidentialProperty: true });
    expect(assessment.eligible).toBe(false);
    expect(assessment.blockers).toHaveLength(1);
  });

  it("blocks incomes above the last band", () => {
    const assessment = assessMcmvEligibility({ ...eligibleApplicant, monthlyFamilyIncome: 20_000 });
    expect(assessment.eligible).toBe(false);
    expect(assessment.band).toBeNull();
  });

  it("warns when the property is above the band ceiling", () => {
    const assessment = assessMcmvEligibility({ ...eligibleApplicant, propertyValue: 300_000 });
    expect(assessment.eligible).toBe(true);
    expect(assessment.warnings).toHaveLength(1);
  });
});

describe("maxAffordableInstallment", () => {
  it("uses 30% of the income by default", () => {
    expect(maxAffordableInstallment(5000)).toBe(1500);
  });
});

import { describe, expect, it } from "vitest";
import {
  buildFinancingSchedule,
  groupScheduleByYear,
  monthlyRateFromAnnual,
  presentValueForInstallment,
  priceInstallment,
  savingsFromExtras,
  scheduleProgressOn,
  type FinancingTerms,
} from "./financing.ts";

const baseTerms: FinancingTerms = {
  principal: 120_000,
  annualRatePercent: 12,
  termMonths: 120,
  system: "SAC",
  firstDueDate: "2026-01-10",
  monthlyInsurance: 0,
  monthlyFee: 0,
};

describe("monthlyRateFromAnnual", () => {
  it("converts an effective annual rate into the equivalent monthly rate", () => {
    expect(monthlyRateFromAnnual(12)).toBeCloseTo(0.009489, 6);
  });

  it("returns zero for a zero rate", () => {
    expect(monthlyRateFromAnnual(0)).toBe(0);
  });
});

describe("priceInstallment", () => {
  it("matches the classic PMT formula", () => {
    expect(priceInstallment(100_000, 0.01, 12)).toBeCloseTo(8884.88, 2);
  });

  it("divides evenly when there is no interest", () => {
    expect(priceInstallment(1200, 0, 12)).toBe(100);
  });
});

describe("presentValueForInstallment", () => {
  it("is the inverse of the PMT formula", () => {
    const installment = priceInstallment(100_000, 0.01, 120);
    expect(presentValueForInstallment(installment, 0.01, 120)).toBeCloseTo(100_000, 6);
  });

  it("returns zero for invalid inputs", () => {
    expect(presentValueForInstallment(0, 0.01, 120)).toBe(0);
    expect(presentValueForInstallment(1000, 0.01, 0)).toBe(0);
  });
});

describe("buildFinancingSchedule with SAC", () => {
  const schedule = buildFinancingSchedule(baseTerms);

  it("keeps the amortization constant and pays off on the last month", () => {
    expect(schedule.entries).toHaveLength(120);
    expect(schedule.entries[0].amortization).toBeCloseTo(1000, 6);
    expect(schedule.entries[59].amortization).toBeCloseTo(1000, 6);
    expect(schedule.entries.at(-1)?.closingBalance).toBeCloseTo(0, 6);
  });

  it("makes installments decrease over time", () => {
    expect(schedule.entries[0].installment).toBeGreaterThan(schedule.entries[119].installment);
  });

  it("schedules due dates month by month", () => {
    expect(schedule.entries[1].dueDate).toBe("2026-02-10");
    expect(schedule.payoffDate).toBe("2035-12-10");
  });
});

describe("buildFinancingSchedule with PRICE", () => {
  const schedule = buildFinancingSchedule({ ...baseTerms, system: "PRICE" });

  it("keeps the installment constant", () => {
    const first = schedule.entries[0].installment;
    expect(schedule.entries[60].installment).toBeCloseTo(first, 6);
    expect(schedule.entries.at(-1)?.closingBalance).toBeCloseTo(0, 6);
  });

  it("pays more interest than SAC for the same terms", () => {
    const sac = buildFinancingSchedule(baseTerms);
    expect(schedule.totalInterest).toBeGreaterThan(sac.totalInterest);
  });
});

describe("extra amortizations", () => {
  it("shortens the term when the strategy is prazo", () => {
    const extras = [{ paidOn: "2026-06-10", amount: 30_000, strategy: "prazo" as const }];
    const schedule = buildFinancingSchedule(baseTerms, extras);
    expect(schedule.entries.length).toBeLessThan(120);
    expect(schedule.totalExtraAmortization).toBe(30_000);
  });

  it("lowers the installment and keeps the term when the strategy is parcela", () => {
    const extras = [{ paidOn: "2026-06-10", amount: 30_000, strategy: "parcela" as const }];
    const baseline = buildFinancingSchedule(baseTerms);
    const schedule = buildFinancingSchedule(baseTerms, extras);
    expect(schedule.entries).toHaveLength(120);
    expect(schedule.entries[10].installment).toBeLessThan(baseline.entries[10].installment);
  });

  it("never amortizes more than the outstanding balance", () => {
    const extras = [{ paidOn: "2026-01-10", amount: 500_000, strategy: "prazo" as const }];
    const schedule = buildFinancingSchedule(baseTerms, extras);
    expect(schedule.entries).toHaveLength(1);
    expect(schedule.totalExtraAmortization).toBeCloseTo(119_000, 6);
  });

  it("reports interest and months saved", () => {
    const extras = [{ paidOn: "2026-06-10", amount: 30_000, strategy: "prazo" as const }];
    const savings = savingsFromExtras(baseTerms, extras);
    expect(savings.interestSaved).toBeGreaterThan(0);
    expect(savings.monthsSaved).toBeGreaterThan(0);
  });
});

describe("groupScheduleByYear", () => {
  it("sums installments per calendar year and keeps the year-end balance", () => {
    const schedule = buildFinancingSchedule(baseTerms);
    const years = groupScheduleByYear(schedule.entries);
    expect(years).toHaveLength(10);
    expect(years[0]).toMatchObject({ year: 2026, paymentsCount: 12 });
    expect(years[0].amortization).toBeCloseTo(12_000, 6);
    expect(years[0].closingBalance).toBeCloseTo(108_000, 6);
    expect(years.at(-1)?.closingBalance).toBeCloseTo(0, 6);
  });
});

describe("scheduleProgressOn", () => {
  it("counts installments already due and points to the next one", () => {
    const schedule = buildFinancingSchedule(baseTerms);
    const progress = scheduleProgressOn(schedule, "2026-03-15", baseTerms.principal);
    expect(progress.paidCount).toBe(3);
    expect(progress.currentBalance).toBeCloseTo(117_000, 6);
    expect(progress.nextEntry?.dueDate).toBe("2026-04-10");
  });

  it("returns the full principal before the first installment", () => {
    const schedule = buildFinancingSchedule(baseTerms);
    const progress = scheduleProgressOn(schedule, "2025-12-01", baseTerms.principal);
    expect(progress.paidCount).toBe(0);
    expect(progress.currentBalance).toBe(120_000);
  });
});

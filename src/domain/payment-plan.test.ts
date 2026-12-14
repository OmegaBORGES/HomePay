import { describe, expect, it } from "vitest";
import {
  expandPlanItems,
  installmentsWithStatus,
  planTotal,
  sumByStatus,
  upcomingInstallments,
  type PlanItem,
} from "./payment-plan.ts";

const monthly: PlanItem = {
  id: "mensal",
  kind: "mensal",
  description: null,
  installmentAmount: 1000,
  installmentsCount: 3,
  firstDueDate: "2026-01-31",
  intervalMonths: 1,
};

const balloon: PlanItem = {
  id: "balao",
  kind: "balao",
  description: "Balão anual",
  installmentAmount: 10_000,
  installmentsCount: 2,
  firstDueDate: "2026-02-15",
  intervalMonths: 12,
};

describe("expandPlanItems", () => {
  const installments = expandPlanItems([monthly, balloon]);

  it("creates one installment per period sorted by due date", () => {
    expect(installments.map((item) => item.dueDate)).toEqual([
      "2026-01-31",
      "2026-02-15",
      "2026-02-28",
      "2026-03-31",
      "2027-02-15",
    ]);
  });

  it("uses the description as label and falls back to the kind label", () => {
    expect(installments[0].label).toBe("Mensais da entrada");
    expect(installments[1].label).toBe("Balão anual");
  });

  it("sums the whole plan", () => {
    expect(planTotal([monthly, balloon])).toBe(23_000);
  });
});

describe("installmentsWithStatus", () => {
  const installments = expandPlanItems([monthly]);

  it("marks installments covered by cumulative payments as paid", () => {
    const statuses = installmentsWithStatus(installments, new Map([["mensal", 2000]]), "2026-04-10");
    expect(statuses.map((item) => item.status)).toEqual(["paga", "paga", "vencida"]);
  });

  it("keeps future installments as a vencer", () => {
    const statuses = installmentsWithStatus(installments, new Map(), "2026-01-15");
    expect(statuses.map((item) => item.status)).toEqual(["a_vencer", "a_vencer", "a_vencer"]);
  });

  it("does not flag an installment due today as overdue", () => {
    const statuses = installmentsWithStatus(installments, new Map(), "2026-01-31");
    expect(statuses[0].status).toBe("a_vencer");
  });

  it("lists upcoming unpaid installments and totals by status", () => {
    const statuses = installmentsWithStatus(installments, new Map([["mensal", 1000]]), "2026-02-01");
    expect(upcomingInstallments(statuses, 5)).toHaveLength(2);
    expect(sumByStatus(statuses, "paga")).toBe(1000);
  });
});

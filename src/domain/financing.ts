import { addMonthsToIsoDate, isOnOrBefore, type IsoDate } from "@/lib/dates.ts";
import type { AmortizationStrategy, AmortizationSystem } from "@shared/database.types.ts";

export type FinancingTerms = {
  principal: number;
  annualRatePercent: number;
  termMonths: number;
  system: AmortizationSystem;
  firstDueDate: IsoDate;
  monthlyInsurance: number;
  monthlyFee: number;
};

export type ExtraAmortization = {
  paidOn: IsoDate;
  amount: number;
  strategy: AmortizationStrategy;
};

export type ScheduleEntry = {
  number: number;
  dueDate: IsoDate;
  openingBalance: number;
  interest: number;
  amortization: number;
  extraAmortization: number;
  installment: number;
  charges: number;
  totalPayment: number;
  closingBalance: number;
};

export type FinancingSchedule = {
  entries: ScheduleEntry[];
  totalInterest: number;
  totalCharges: number;
  totalExtraAmortization: number;
  totalPaid: number;
  payoffDate: IsoDate | null;
};

type AmortizationState = {
  balance: number;
  sacAmortization: number;
  priceInstallment: number;
};

const BALANCE_TOLERANCE = 0.005;

export function monthlyRateFromAnnual(annualRatePercent: number): number {
  return Math.pow(1 + annualRatePercent / 100, 1 / 12) - 1;
}

export function priceInstallment(principal: number, monthlyRate: number, months: number): number {
  if (months <= 0) {
    return principal;
  }
  if (monthlyRate === 0) {
    return principal / months;
  }
  return (principal * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -months));
}

export function presentValueForInstallment(installment: number, monthlyRate: number, months: number): number {
  if (months <= 0 || installment <= 0) {
    return 0;
  }
  if (monthlyRate === 0) {
    return installment * months;
  }
  return (installment * (1 - Math.pow(1 + monthlyRate, -months))) / monthlyRate;
}

function regularAmortization(state: AmortizationState, interest: number, system: AmortizationSystem, isLast: boolean): number {
  if (isLast) {
    return state.balance;
  }
  const planned = system === "SAC" ? state.sacAmortization : state.priceInstallment - interest;
  return Math.min(Math.max(planned, 0), state.balance);
}

function rebalanceAfterExtra(
  state: AmortizationState,
  strategy: AmortizationStrategy,
  remainingMonths: number,
  monthlyRate: number,
): void {
  if (strategy === "prazo" || remainingMonths <= 0) {
    return;
  }
  state.sacAmortization = state.balance / remainingMonths;
  state.priceInstallment = priceInstallment(state.balance, monthlyRate, remainingMonths);
}

function takeDueExtras(pending: ExtraAmortization[], dueDate: IsoDate): ExtraAmortization[] {
  const due: ExtraAmortization[] = [];
  while (pending.length > 0 && isOnOrBefore(pending[0].paidOn, dueDate)) {
    due.push(pending.shift() as ExtraAmortization);
  }
  return due;
}

function applyExtras(
  state: AmortizationState,
  extras: ExtraAmortization[],
  remainingMonths: number,
  monthlyRate: number,
): number {
  let applied = 0;
  for (const extra of extras) {
    const amount = Math.min(extra.amount, state.balance);
    state.balance -= amount;
    applied += amount;
    rebalanceAfterExtra(state, extra.strategy, remainingMonths, monthlyRate);
  }
  return applied;
}

function summarize(entries: ScheduleEntry[]): FinancingSchedule {
  const totalInterest = entries.reduce((sum, entry) => sum + entry.interest, 0);
  const totalCharges = entries.reduce((sum, entry) => sum + entry.charges, 0);
  const totalExtraAmortization = entries.reduce((sum, entry) => sum + entry.extraAmortization, 0);
  const totalRegular = entries.reduce((sum, entry) => sum + entry.totalPayment, 0);
  return {
    entries,
    totalInterest,
    totalCharges,
    totalExtraAmortization,
    totalPaid: totalRegular + totalExtraAmortization,
    payoffDate: entries.at(-1)?.dueDate ?? null,
  };
}

export function buildFinancingSchedule(terms: FinancingTerms, extras: ExtraAmortization[] = []): FinancingSchedule {
  const monthlyRate = monthlyRateFromAnnual(terms.annualRatePercent);
  const state: AmortizationState = {
    balance: terms.principal,
    sacAmortization: terms.principal / terms.termMonths,
    priceInstallment: priceInstallment(terms.principal, monthlyRate, terms.termMonths),
  };
  const pending = [...extras].filter((extra) => extra.amount > 0).sort((a, b) => a.paidOn.localeCompare(b.paidOn));
  const charges = terms.monthlyInsurance + terms.monthlyFee;
  const entries: ScheduleEntry[] = [];

  for (let number = 1; number <= terms.termMonths && state.balance > BALANCE_TOLERANCE; number++) {
    const dueDate = addMonthsToIsoDate(terms.firstDueDate, number - 1);
    const openingBalance = state.balance;
    const interest = openingBalance * monthlyRate;
    const amortization = regularAmortization(state, interest, terms.system, number === terms.termMonths);
    state.balance -= amortization;
    const extraAmortization = applyExtras(state, takeDueExtras(pending, dueDate), terms.termMonths - number, monthlyRate);
    const installment = interest + amortization;
    entries.push({
      number,
      dueDate,
      openingBalance,
      interest,
      amortization,
      extraAmortization,
      installment,
      charges,
      totalPayment: installment + charges,
      closingBalance: Math.max(state.balance, 0),
    });
  }

  return summarize(entries);
}

export type AmortizationSavings = {
  interestSaved: number;
  monthsSaved: number;
};

export function savingsFromExtras(terms: FinancingTerms, extras: ExtraAmortization[]): AmortizationSavings {
  const baseline = buildFinancingSchedule(terms);
  const withExtras = buildFinancingSchedule(terms, extras);
  return {
    interestSaved: baseline.totalInterest - withExtras.totalInterest,
    monthsSaved: baseline.entries.length - withExtras.entries.length,
  };
}

export type YearlyScheduleSummary = {
  year: number;
  paymentsCount: number;
  totalPaid: number;
  interest: number;
  amortization: number;
  extraAmortization: number;
  charges: number;
  closingBalance: number;
};

export function groupScheduleByYear(entries: ScheduleEntry[]): YearlyScheduleSummary[] {
  const byYear = new Map<number, YearlyScheduleSummary>();
  for (const entry of entries) {
    const year = Number(entry.dueDate.slice(0, 4));
    const summary = byYear.get(year) ?? {
      year,
      paymentsCount: 0,
      totalPaid: 0,
      interest: 0,
      amortization: 0,
      extraAmortization: 0,
      charges: 0,
      closingBalance: 0,
    };
    summary.paymentsCount += 1;
    summary.totalPaid += entry.totalPayment + entry.extraAmortization;
    summary.interest += entry.interest;
    summary.amortization += entry.amortization;
    summary.extraAmortization += entry.extraAmortization;
    summary.charges += entry.charges;
    summary.closingBalance = entry.closingBalance;
    byYear.set(year, summary);
  }
  return [...byYear.values()].sort((a, b) => a.year - b.year);
}

export type ScheduleProgress = {
  paidCount: number;
  currentBalance: number;
  nextEntry: ScheduleEntry | null;
};

export function scheduleProgressOn(schedule: FinancingSchedule, today: IsoDate, principal: number): ScheduleProgress {
  const paidEntries = schedule.entries.filter((entry) => isOnOrBefore(entry.dueDate, today));
  const lastPaid = paidEntries.at(-1);
  return {
    paidCount: paidEntries.length,
    currentBalance: lastPaid ? lastPaid.closingBalance : principal,
    nextEntry: schedule.entries[paidEntries.length] ?? null,
  };
}

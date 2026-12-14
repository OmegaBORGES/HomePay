import { participantShares, type ContributionRecord } from "@/domain/contributions.ts";
import { buildFinancingSchedule, scheduleProgressOn } from "@/domain/financing.ts";
import { pricePerSquareMeter, summarizePayments } from "@/domain/property-summary.ts";
import { todayIsoDate } from "@/lib/dates.ts";
import type {
  AmortizationRow,
  FinancingRow,
  ParticipantRow,
  PaymentPlanItemRow,
  PropertyRow,
} from "@shared/database.types.ts";
import type { PaymentCategory } from "@shared/payment-categories.ts";
import type { UserSupabaseClient } from "../auth.ts";
import { HttpError } from "../http.ts";

type PaymentForContext = {
  amount: number;
  category: PaymentCategory;
  paid_on: string;
  payment_contributions: { participant_id: string; amount: number }[];
};

type PropertyRecords = {
  property: PropertyRow;
  participants: ParticipantRow[];
  planItems: PaymentPlanItemRow[];
  financings: FinancingRow[];
  amortizations: AmortizationRow[];
  payments: PaymentForContext[];
};

async function loadPropertyRecords(supabase: UserSupabaseClient, propertyId: string): Promise<PropertyRecords> {
  const [property, participants, planItems, financings, payments] = await Promise.all([
    supabase.from("properties").select("*").eq("id", propertyId).maybeSingle(),
    supabase.from("participants").select("*").eq("property_id", propertyId),
    supabase.from("payment_plan_items").select("*").eq("property_id", propertyId),
    supabase.from("financings").select("*").eq("property_id", propertyId),
    supabase
      .from("payments")
      .select("amount, category, paid_on, payment_contributions(participant_id, amount)")
      .eq("property_id", propertyId),
  ]);
  if (!property.data) {
    throw new HttpError(404, "Imóvel não encontrado.");
  }
  const financingIds = (financings.data ?? []).map((financing) => financing.id);
  const amortizations = financingIds.length
    ? await supabase.from("amortizations").select("*").in("financing_id", financingIds)
    : { data: [] as AmortizationRow[] };
  return {
    property: property.data,
    participants: participants.data ?? [],
    planItems: planItems.data ?? [],
    financings: financings.data ?? [],
    amortizations: amortizations.data ?? [],
    payments: (payments.data ?? []) as PaymentForContext[],
  };
}

function describeFinancing(financing: FinancingRow, amortizations: AmortizationRow[], today: string) {
  const extras = amortizations
    .filter((amortization) => amortization.financing_id === financing.id)
    .map((amortization) => ({ paidOn: amortization.paid_on, amount: amortization.amount, strategy: amortization.strategy }));
  const schedule = buildFinancingSchedule(
    {
      principal: financing.financed_amount,
      annualRatePercent: financing.annual_interest_rate,
      termMonths: financing.term_months,
      system: financing.amortization_system,
      firstDueDate: financing.first_due_date,
      monthlyInsurance: financing.monthly_insurance,
      monthlyFee: financing.monthly_fee,
    },
    extras,
  );
  const progress = scheduleProgressOn(schedule, today, financing.financed_amount);
  return {
    bank: financing.bank,
    financedAmount: financing.financed_amount,
    effectiveAnnualInterestPercent: financing.annual_interest_rate,
    termMonths: financing.term_months,
    amortizationSystem: financing.amortization_system,
    firstDueDate: financing.first_due_date,
    fgtsUsed: financing.fgts_amount,
    monthlyInsurance: financing.monthly_insurance,
    monthlyFee: financing.monthly_fee,
    extraAmortizations: extras,
    installmentsAlreadyDue: progress.paidCount,
    estimatedBalanceToday: Number(progress.currentBalance.toFixed(2)),
    nextInstallment: progress.nextEntry
      ? { dueDate: progress.nextEntry.dueDate, totalPayment: Number(progress.nextEntry.totalPayment.toFixed(2)) }
      : null,
    projectedPayoffDate: schedule.payoffDate,
    projectedTotalInterest: Number(schedule.totalInterest.toFixed(2)),
  };
}

function contributionRecordsOf(payments: PaymentForContext[]): ContributionRecord[] {
  return payments.flatMap((payment) =>
    payment.payment_contributions.map((contribution) => ({
      paidOn: payment.paid_on,
      participantId: contribution.participant_id,
      amount: contribution.amount,
    })),
  );
}

function describeContributions(records: PropertyRecords) {
  const names = new Map(records.participants.map((participant) => [participant.id, participant.name]));
  return participantShares(contributionRecordsOf(records.payments)).map((share) => ({
    participant: names.get(share.participantId) ?? "Não identificado",
    total: share.total,
    sharePercent: Number((share.share * 100).toFixed(1)),
  }));
}

function describeProperty(property: PropertyRow) {
  return {
    name: property.name,
    kind: property.kind,
    stage: property.stage,
    ownership: property.ownership,
    address: property.address,
    developer: property.developer,
    privateAreaM2: property.private_area_m2,
    totalPrice: property.total_price,
    pricePerM2: pricePerSquareMeter(property.total_price, property.private_area_m2),
    agreedDownPayment: property.down_payment,
    keysDate: property.keys_date,
    correctionIndex: property.correction_index,
    notes: property.notes,
  };
}

export async function buildPropertyContext(supabase: UserSupabaseClient, propertyId: string): Promise<string> {
  const records = await loadPropertyRecords(supabase, propertyId);
  const today = todayIsoDate();
  const paymentTotals = summarizePayments(records.payments);
  const context = {
    today,
    property: describeProperty(records.property),
    participants: records.participants.map((participant) => ({
      name: participant.name,
      monthlyIncome: participant.monthly_income,
    })),
    developerPaymentPlan: records.planItems.map((item) => ({
      kind: item.kind,
      description: item.description,
      installmentAmount: item.installment_amount,
      installmentsCount: item.installments_count,
      firstDueDate: item.first_due_date,
      intervalMonths: item.interval_months,
      total: item.installment_amount * item.installments_count,
    })),
    financings: records.financings.map((financing) => describeFinancing(financing, records.amortizations, today)),
    recordedPayments: {
      count: records.payments.length,
      total: paymentTotals.total,
      acquisitionTotal: paymentTotals.acquisitionTotal,
      otherCostsTotal: paymentTotals.otherCostsTotal,
      byCategory: Object.fromEntries(paymentTotals.byCategory),
    },
    contributionsByParticipant: describeContributions(records),
  };
  return JSON.stringify(context);
}

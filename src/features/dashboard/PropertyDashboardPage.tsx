import { CalendarClock, Coins, Landmark, Ruler } from "lucide-react";
import { useMemo } from "react";
import { HorizontalBarList } from "@/components/charts/HorizontalBarList.tsx";
import { Card, CardHeader } from "@/components/ui/Card.tsx";
import { Badge, ProgressBar, StatCard } from "@/components/ui/display.tsx";
import { Alert, LoadingState } from "@/components/ui/feedback.tsx";
import { buildFinancingSchedule, scheduleProgressOn } from "@/domain/financing.ts";
import { expandPlanItems, installmentsWithStatus, sumByStatus, upcomingInstallments } from "@/domain/payment-plan.ts";
import { pricePerSquareMeter, progressRatio, summarizePayments } from "@/domain/property-summary.ts";
import { SEQUENTIAL_BLUE } from "@/lib/chart-palette.ts";
import { todayIsoDate } from "@/lib/dates.ts";
import { formatCurrency, formatDate, formatPercent } from "@/lib/format.ts";
import { useParticipants } from "@/features/participants/participant-queries.ts";
import { extraAmortizationsFor, financingTermsFromRow, paidAmountByPlanItem, planItemFromRow } from "@/features/payment-plan/plan-mappers.ts";
import { useAmortizations, useFinancings, usePlanItems } from "@/features/payment-plan/plan-queries.ts";
import { usePayments } from "@/features/payments/payment-queries.ts";
import { usePropertyOutlet } from "@/features/properties/property-outlet.ts";
import { PAYMENT_CATEGORY_LABELS } from "@shared/payment-categories.ts";
import { ContributionsCard } from "./ContributionsCard.tsx";
import { SetupChecklist } from "./SetupChecklist.tsx";

export function PropertyDashboardPage() {
  const { property } = usePropertyOutlet();
  const participants = useParticipants(property.id);
  const payments = usePayments(property.id);
  const planItems = usePlanItems(property.id);
  const financings = useFinancings(property.id);
  const amortizations = useAmortizations(property.id, (financings.data ?? []).map((financing) => financing.id));
  const today = todayIsoDate();

  const installments = useMemo(
    () => installmentsWithStatus(expandPlanItems((planItems.data ?? []).map(planItemFromRow)), paidAmountByPlanItem(payments.data ?? []), today),
    [planItems.data, payments.data, today],
  );
  const financingProgress = useMemo(() => {
    const financing = financings.data?.[0];
    if (!financing) return null;
    const schedule = buildFinancingSchedule(financingTermsFromRow(financing), extraAmortizationsFor(financing.id, amortizations.data ?? []));
    return scheduleProgressOn(schedule, today, financing.financed_amount);
  }, [financings.data, amortizations.data, today]);

  if (payments.isPending || participants.isPending || planItems.isPending || financings.isPending) {
    return <LoadingState />;
  }

  const totals = summarizePayments(payments.data ?? []);
  const paidRatio = progressRatio(totals.acquisitionTotal, property.total_price);
  const overdue = sumByStatus(installments, "vencida");
  const upcoming = upcomingInstallments(installments, 5);
  const basePath = `/imoveis/${property.id}`;
  const categoryItems = [...totals.byCategory.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([category, value]) => ({ key: category, label: PAYMENT_CATEGORY_LABELS[category], value, color: SEQUENTIAL_BLUE.medium }));

  return (
    <div className="flex flex-col gap-6">
      <SetupChecklist
        items={[
          { label: "Valor e metragem do imóvel", done: Boolean(property.total_price && property.private_area_m2), to: `${basePath}/configuracao` },
          { label: "Participantes da compra", done: (participants.data?.length ?? 0) > 0, to: `${basePath}/configuracao` },
          { label: "Plano de pagamento", done: (planItems.data?.length ?? 0) > 0, to: `${basePath}/plano` },
          { label: "Financiamento", done: (financings.data?.length ?? 0) > 0 || property.stage === "quitado", to: `${basePath}/plano` },
          { label: "Primeiro pagamento", done: (payments.data?.length ?? 0) > 0, to: `${basePath}/pagamentos` },
          { label: "Planta do imóvel", done: false, to: `${basePath}/planta` },
        ]}
      />
      {overdue > 0 ? (
        <Alert tone="warning" title="Parcelas em aberto">
          Há {formatCurrency(overdue)} em parcelas do plano vencidas sem pagamento vinculado. Registre os pagamentos na aba Pagamentos.
        </Alert>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Valor do imóvel"
          icon={<Ruler className="size-4" />}
          value={formatCurrency(property.total_price)}
          detail={property.private_area_m2 ? `${property.private_area_m2} m² · ${formatCurrency(pricePerSquareMeter(property.total_price, property.private_area_m2))}/m²` : "Informe a metragem"}
        />
        <StatCard label="Pago na compra" icon={<Coins className="size-4" />} value={formatCurrency(totals.acquisitionTotal)} detail={`${formatPercent(paidRatio)} do valor do imóvel`} />
        <StatCard label="Outros custos" icon={<Coins className="size-4" />} value={formatCurrency(totals.otherCostsTotal)} detail="ITBI, cartório, reforma, móveis..." />
        <StatCard
          label="Saldo devedor"
          icon={<Landmark className="size-4" />}
          value={financingProgress ? formatCurrency(financingProgress.currentBalance) : "—"}
          detail={financingProgress?.nextEntry ? `Próxima: ${formatCurrency(financingProgress.nextEntry.totalPayment)} em ${formatDate(financingProgress.nextEntry.dueDate)}` : "Sem financiamento cadastrado"}
        />
      </div>
      <Card>
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="font-medium text-stone-900">Progresso da compra</span>
          <span className="tabular text-stone-500">
            {formatCurrency(totals.acquisitionTotal)} de {formatCurrency(property.total_price)}
          </span>
        </div>
        <ProgressBar ratio={paidRatio} label="Progresso do pagamento do imóvel" />
      </Card>
      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <ContributionsCard participants={participants.data ?? []} payments={payments.data ?? []} />
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader title="Próximos vencimentos" description="Do plano com a construtora ou vendedor." />
            {upcoming.length === 0 ? (
              <p className="text-sm text-stone-500">Nenhuma parcela pendente no plano.</p>
            ) : (
              <ul className="divide-y divide-stone-100">
                {upcoming.map((installment) => (
                  <li key={`${installment.planItemId}-${installment.number}`} className="flex items-center gap-3 py-2 text-sm">
                    <CalendarClock className="size-4 text-stone-400" />
                    <span className="flex-1">
                      {installment.label}
                      <span className="block text-xs text-stone-500">{formatDate(installment.dueDate)}</span>
                    </span>
                    <span className="tabular font-medium">{formatCurrency(installment.amount)}</span>
                    {installment.status === "vencida" ? <Badge tone="danger">Em aberto</Badge> : null}
                  </li>
                ))}
              </ul>
            )}
          </Card>
          <Card>
            <CardHeader title="Gastos por categoria" />
            {categoryItems.length > 0 ? (
              <HorizontalBarList items={categoryItems} ariaLabel="Gastos por categoria" />
            ) : (
              <p className="text-sm text-stone-500">Nenhum pagamento registrado ainda.</p>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

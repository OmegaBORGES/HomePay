import { Pencil, Trash2 } from "lucide-react";
import { useMemo } from "react";
import { BalanceAreaChart } from "@/components/charts/BalanceAreaChart.tsx";
import { Button } from "@/components/ui/Button.tsx";
import { Card, CardHeader } from "@/components/ui/Card.tsx";
import { StatCard } from "@/components/ui/display.tsx";
import { buildFinancingSchedule, savingsFromExtras, scheduleProgressOn } from "@/domain/financing.ts";
import { todayIsoDate } from "@/lib/dates.ts";
import { formatCurrency, formatDate, formatNumber } from "@/lib/format.ts";
import { yearlyBalancePoints } from "@/features/simulators/financing-chart-data.ts";
import { YearlyScheduleTable } from "@/features/simulators/YearlyScheduleTable.tsx";
import type { AmortizationRow, FinancingRow } from "@shared/database.types.ts";
import { AmortizationsPanel } from "./AmortizationsPanel.tsx";
import { extraAmortizationsFor, financingTermsFromRow } from "./plan-mappers.ts";

type FinancingCardProps = {
  financing: FinancingRow;
  amortizations: AmortizationRow[];
  canEdit: boolean;
  onEdit: () => void;
  onDelete: () => void;
};

export function FinancingCard({ financing, amortizations, canEdit, onEdit, onDelete }: FinancingCardProps) {
  const ownAmortizations = amortizations.filter((amortization) => amortization.financing_id === financing.id);
  const analysis = useMemo(() => {
    const terms = financingTermsFromRow(financing);
    const extras = extraAmortizationsFor(financing.id, amortizations);
    const schedule = buildFinancingSchedule(terms, extras);
    return {
      schedule,
      progress: scheduleProgressOn(schedule, todayIsoDate(), terms.principal),
      savings: savingsFromExtras(terms, extras),
    };
  }, [financing, amortizations]);

  return (
    <Card>
      <CardHeader
        title={`Financiamento — ${financing.bank}`}
        description={`${financing.amortization_system} · ${formatNumber(financing.annual_interest_rate, 4)}% a.a. · ${financing.term_months} meses · 1ª parcela em ${formatDate(financing.first_due_date)}`}
        actions={
          canEdit ? (
            <>
              <Button variant="secondary" size="sm" icon={<Pencil className="size-4" />} onClick={onEdit}>
                Editar
              </Button>
              <Button variant="ghost" size="sm" aria-label="Excluir financiamento" icon={<Trash2 className="size-4" />} onClick={onDelete} />
            </>
          ) : null
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Valor financiado" value={formatCurrency(financing.financed_amount)} detail={financing.fgts_amount > 0 ? `FGTS usado: ${formatCurrency(financing.fgts_amount)}` : undefined} />
        <StatCard label="Saldo devedor estimado" value={formatCurrency(analysis.progress.currentBalance)} detail={`${analysis.progress.paidCount} parcelas já venceram`} />
        <StatCard
          label="Próxima parcela"
          value={formatCurrency(analysis.progress.nextEntry?.totalPayment ?? 0)}
          detail={analysis.progress.nextEntry ? formatDate(analysis.progress.nextEntry.dueDate) : "Contrato quitado"}
        />
        <StatCard label="Quitação prevista" value={formatDate(analysis.schedule.payoffDate)} detail={`Juros no contrato: ${formatCurrency(analysis.schedule.totalInterest)}`} />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <div>
          <h3 className="mb-2 text-sm font-semibold text-stone-900">Saldo devedor projetado</h3>
          <BalanceAreaChart points={yearlyBalancePoints(analysis.schedule.entries, financing.financed_amount)} ariaLabel="Saldo devedor projetado do financiamento" />
        </div>
        <AmortizationsPanel
          propertyId={financing.property_id}
          financingId={financing.id}
          amortizations={ownAmortizations}
          savings={analysis.savings}
          canEdit={canEdit}
        />
      </div>
      <div className="mt-6">
        <h3 className="mb-2 text-sm font-semibold text-stone-900">Resumo ano a ano</h3>
        <YearlyScheduleTable entries={analysis.schedule.entries} />
      </div>
      <p className="mt-4 text-xs text-stone-500">Projeção sem correção pela TR ou outro índice. O extrato do banco é a fonte oficial do saldo.</p>
    </Card>
  );
}

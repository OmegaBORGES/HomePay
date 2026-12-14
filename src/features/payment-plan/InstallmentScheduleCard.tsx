import { useState } from "react";
import { Button } from "@/components/ui/Button.tsx";
import { Card, CardHeader } from "@/components/ui/Card.tsx";
import { Badge } from "@/components/ui/display.tsx";
import { sumByStatus, type InstallmentStatus, type InstallmentWithStatus } from "@/domain/payment-plan.ts";
import { formatCurrency, formatDate } from "@/lib/format.ts";

const STATUS_BADGES: Record<InstallmentStatus, { label: string; tone: "success" | "danger" | "neutral" }> = {
  paga: { label: "Paga", tone: "success" },
  vencida: { label: "Em aberto", tone: "danger" },
  a_vencer: { label: "A vencer", tone: "neutral" },
};

const INITIAL_ROWS = 12;

export function InstallmentScheduleCard({ installments }: { installments: InstallmentWithStatus[] }) {
  const [showAll, setShowAll] = useState(false);
  const pending = installments.filter((installment) => installment.status !== "paga");
  const visible = showAll ? installments : pending.slice(0, INITIAL_ROWS);

  return (
    <Card>
      <CardHeader
        title="Cronograma de parcelas"
        description={`Pago: ${formatCurrency(sumByStatus(installments, "paga"))} · Em aberto: ${formatCurrency(sumByStatus(installments, "vencida"))} · A vencer: ${formatCurrency(sumByStatus(installments, "a_vencer"))}`}
      />
      <p className="mb-3 text-xs text-stone-500">
        Uma parcela é marcada como paga quando os pagamentos vinculados a ela (na aba Pagamentos) cobrem o valor acumulado.
      </p>
      {visible.length === 0 ? (
        <p className="text-sm text-stone-500">Nenhuma parcela pendente.</p>
      ) : (
        <ul className="divide-y divide-stone-100">
          {visible.map((installment) => (
            <li key={`${installment.planItemId}-${installment.number}`} className="flex flex-wrap items-center gap-3 py-2 text-sm">
              <span className="tabular w-24 text-stone-500">{formatDate(installment.dueDate)}</span>
              <span className="flex-1 text-stone-800">
                {installment.label}
                {installment.installmentsCount > 1 ? ` ${installment.number}/${installment.installmentsCount}` : ""}
              </span>
              <span className="tabular font-medium">{formatCurrency(installment.amount)}</span>
              <Badge tone={STATUS_BADGES[installment.status].tone}>{STATUS_BADGES[installment.status].label}</Badge>
            </li>
          ))}
        </ul>
      )}
      {installments.length > INITIAL_ROWS ? (
        <Button variant="ghost" size="sm" className="mt-2" onClick={() => setShowAll((current) => !current)}>
          {showAll ? "Mostrar só as próximas" : `Ver todas as ${installments.length} parcelas`}
        </Button>
      ) : null}
    </Card>
  );
}

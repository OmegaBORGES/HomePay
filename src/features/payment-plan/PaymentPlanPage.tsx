import { Landmark, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/Button.tsx";
import { Alert, EmptyState, LoadingState } from "@/components/ui/feedback.tsx";
import { errorMessageOf } from "@/lib/errors.ts";
import { expandPlanItems, installmentsWithStatus } from "@/domain/payment-plan.ts";
import { todayIsoDate } from "@/lib/dates.ts";
import { usePayments } from "@/features/payments/payment-queries.ts";
import { usePropertyOutlet } from "@/features/properties/property-outlet.ts";
import type { FinancingRow } from "@shared/database.types.ts";
import { FinancingCard } from "./FinancingCard.tsx";
import { FinancingFormModal } from "./FinancingFormModal.tsx";
import { InstallmentScheduleCard } from "./InstallmentScheduleCard.tsx";
import { paidAmountByPlanItem, planItemFromRow } from "./plan-mappers.ts";
import { useAmortizations, useDeleteFinancing, useFinancings, usePlanItems } from "./plan-queries.ts";
import { PlanItemsCard } from "./PlanItemsCard.tsx";

type FinancingEditor = { isOpen: boolean; financing: FinancingRow | null };

export function PaymentPlanPage() {
  const { property, canEdit } = usePropertyOutlet();
  const planItems = usePlanItems(property.id);
  const payments = usePayments(property.id);
  const financings = useFinancings(property.id);
  const financingIds = (financings.data ?? []).map((financing) => financing.id);
  const amortizations = useAmortizations(property.id, financingIds);
  const deleteFinancing = useDeleteFinancing(property.id);
  const [editor, setEditor] = useState<FinancingEditor>({ isOpen: false, financing: null });

  const installments = useMemo(
    () =>
      installmentsWithStatus(
        expandPlanItems((planItems.data ?? []).map(planItemFromRow)),
        paidAmountByPlanItem(payments.data ?? []),
        todayIsoDate(),
      ),
    [planItems.data, payments.data],
  );

  if (planItems.isPending || financings.isPending) {
    return <LoadingState />;
  }
  const loadError = planItems.error ?? financings.error ?? payments.error;

  return (
    <div className="flex flex-col gap-6">
      {loadError ? <Alert tone="error">{errorMessageOf(loadError)}</Alert> : null}
      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <PlanItemsCard property={property} items={planItems.data ?? []} canEdit={canEdit} />
        <InstallmentScheduleCard installments={installments} />
      </div>
      {(financings.data ?? []).map((financing) => (
        <FinancingCard
          key={financing.id}
          financing={financing}
          amortizations={amortizations.data ?? []}
          canEdit={canEdit}
          onEdit={() => setEditor({ isOpen: true, financing })}
          onDelete={() => window.confirm("Excluir este financiamento e suas amortizações?") && deleteFinancing.mutate(financing.id)}
        />
      ))}
      {financings.data?.length === 0 ? (
        <EmptyState
          icon={<Landmark className="size-6" />}
          title="Nenhum financiamento cadastrado"
          description="Cadastre o financiamento bancário para acompanhar o saldo devedor, as próximas parcelas e o efeito das amortizações."
          action={
            canEdit ? (
              <Button icon={<Plus className="size-4" />} onClick={() => setEditor({ isOpen: true, financing: null })}>
                Cadastrar financiamento
              </Button>
            ) : undefined
          }
        />
      ) : null}
      {canEdit && financings.data && financings.data.length > 0 ? (
        <Button variant="secondary" className="self-start" icon={<Plus className="size-4" />} onClick={() => setEditor({ isOpen: true, financing: null })}>
          Adicionar outro financiamento
        </Button>
      ) : null}
      <FinancingFormModal
        propertyId={property.id}
        financing={editor.financing}
        isOpen={editor.isOpen}
        onClose={() => setEditor({ isOpen: false, financing: null })}
      />
    </div>
  );
}

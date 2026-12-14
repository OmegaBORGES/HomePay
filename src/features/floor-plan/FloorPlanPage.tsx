import { Map as MapIcon, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button.tsx";
import { PageHeader } from "@/components/ui/display.tsx";
import { Alert, EmptyState, LoadingState } from "@/components/ui/feedback.tsx";
import { errorMessageOf } from "@/lib/errors.ts";
import { usePropertyOutlet } from "@/features/properties/property-outlet.ts";
import { useDeleteFloorPlan, useFloorPlans } from "./floor-plan-queries.ts";
import { FloorPlanTracer } from "./FloorPlanTracer.tsx";
import { FloorPlanUploader } from "./FloorPlanUploader.tsx";
import { PlanSelector } from "./PlanSelector.tsx";
import { useSelectedPlan } from "./use-selected-plan.ts";

export function FloorPlanPage() {
  const { property, canEdit } = usePropertyOutlet();
  const plans = useFloorPlans(property.id);
  const deletePlan = useDeleteFloorPlan(property.id);
  const { selected, selectPlan } = useSelectedPlan(plans.data);

  if (plans.isPending) {
    return <LoadingState />;
  }
  if (plans.error) {
    return <Alert tone="error">{errorMessageOf(plans.error)}</Alert>;
  }
  if (!selected) {
    return (
      <EmptyState
        icon={<MapIcon className="size-6" />}
        title="Envie a planta do seu imóvel"
        description="Use a planta do folder da construtora, do contrato ou uma foto bem enquadrada. PDFs são convertidos em imagem automaticamente."
        action={canEdit ? <FloorPlanUploader propertyId={property.id} onCreated={(plan) => selectPlan(plan.id)} /> : undefined}
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={selected.name}
        description="1. Calibre a escala com uma medida conhecida. 2. Desenhe os cômodos. 3. Salve — a planta passa a alimentar os móveis e o 3D."
        actions={
          <>
            <PlanSelector plans={plans.data} selectedId={selected.id} onSelect={selectPlan} />
            {canEdit ? <FloorPlanUploader propertyId={property.id} onCreated={(plan) => selectPlan(plan.id)} label="Outra planta" /> : null}
            {canEdit ? (
              <Button
                variant="ghost"
                aria-label="Excluir planta"
                icon={<Trash2 className="size-4" />}
                onClick={() => window.confirm("Excluir esta planta e todos os layouts de móveis dela?") && deletePlan.mutate(selected)}
              />
            ) : null}
          </>
        }
      />
      {deletePlan.error ? <Alert tone="error">{errorMessageOf(deletePlan.error)}</Alert> : null}
      <FloorPlanTracer key={selected.id} plan={selected} canEdit={canEdit} />
    </div>
  );
}

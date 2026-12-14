import { Armchair, Copy, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { useSearchParams } from "react-router";
import { Button, ButtonLink } from "@/components/ui/Button.tsx";
import { Card, CardHeader } from "@/components/ui/Card.tsx";
import { Badge } from "@/components/ui/display.tsx";
import { Alert, EmptyState, LoadingState } from "@/components/ui/feedback.tsx";
import { errorMessageOf } from "@/lib/errors.ts";
import { SelectInput } from "@/components/ui/form-controls.tsx";
import { formatDate } from "@/lib/format.ts";
import { useSignedFileUrl } from "@/lib/storage.ts";
import { useFloorPlans } from "@/features/floor-plan/floor-plan-queries.ts";
import { PlanSelector } from "@/features/floor-plan/PlanSelector.tsx";
import { useSelectedPlan } from "@/features/floor-plan/use-selected-plan.ts";
import { usePropertyOutlet } from "@/features/properties/property-outlet.ts";
import type { FloorPlanRow, FurnitureLayoutRow } from "@shared/database.types.ts";
import { LayoutChat } from "./LayoutChat.tsx";
import { useCreateLayout, useDeleteLayout, useLayouts } from "./layout-queries.ts";
import { LayoutWorkspace } from "./LayoutWorkspace.tsx";

function useSelectedLayout(layouts: FurnitureLayoutRow[] | undefined) {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedId = searchParams.get("layout");
  const selected = layouts?.find((layout) => layout.id === requestedId) ?? layouts?.[0] ?? null;
  const selectLayout = (layoutId: string) =>
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      next.set("layout", layoutId);
      return next;
    });
  return { selected, selectLayout };
}

type LayoutToolbarProps = {
  layouts: FurnitureLayoutRow[];
  selected: FurnitureLayoutRow | null;
  canEdit: boolean;
  onSelect: (layoutId: string) => void;
  onCreateEmpty: () => void;
  onDuplicate: (layout: FurnitureLayoutRow) => void;
  onDelete: (layout: FurnitureLayoutRow) => void;
};

function LayoutToolbar({ layouts, selected, canEdit, onSelect, onCreateEmpty, onDuplicate, onDelete }: LayoutToolbarProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {layouts.length > 0 ? (
        <SelectInput aria-label="Versões do layout" className="w-72" value={selected?.id ?? ""} onChange={(event) => onSelect(event.target.value)}>
          {layouts.map((layout) => (
            <option key={layout.id} value={layout.id}>
              {layout.name} · {layout.source === "assistente" ? "IA" : "manual"} · {formatDate(layout.created_at)}
            </option>
          ))}
        </SelectInput>
      ) : null}
      {selected?.source === "assistente" ? <Badge tone="brand">Gerado pelo assistente</Badge> : null}
      {canEdit ? (
        <>
          <Button size="sm" variant="secondary" icon={<Plus className="size-4" />} onClick={onCreateEmpty}>
            Layout vazio
          </Button>
          {selected ? (
            <>
              <Button size="sm" variant="secondary" icon={<Copy className="size-4" />} onClick={() => onDuplicate(selected)}>
                Duplicar
              </Button>
              <Button size="sm" variant="ghost" aria-label="Excluir layout" icon={<Trash2 className="size-4" />} onClick={() => onDelete(selected)} />
            </>
          ) : null}
        </>
      ) : null}
    </div>
  );
}

function PlanFurniture({ plan, pixelsPerMeter, propertyId, canEdit }: { plan: FloorPlanRow; pixelsPerMeter: number; propertyId: string; canEdit: boolean }) {
  const layouts = useLayouts(plan.id);
  const createLayout = useCreateLayout(plan.id);
  const deleteLayout = useDeleteLayout(plan.id);
  const imageUrl = useSignedFileUrl("floor-plans", plan.image_path);
  const { selected, selectLayout } = useSelectedLayout(layouts.data);
  const [activeRoomId, setActiveRoomId] = useState<string | null>(plan.rooms[0]?.id ?? null);

  const createFrom = async (name: string, source: FurnitureLayoutRow | null) => {
    const layout = await createLayout.mutateAsync({ name, source: "manual", requestSummary: null, items: source?.items ?? [] });
    selectLayout(layout.id);
  };

  if (layouts.isPending) return <LoadingState />;
  const mutationError = layouts.error ?? createLayout.error ?? deleteLayout.error;

  return (
    <div className="flex flex-col gap-6">
      {mutationError ? <Alert tone="error">{errorMessageOf(mutationError)}</Alert> : null}
      <LayoutToolbar
        layouts={layouts.data ?? []}
        selected={selected}
        canEdit={canEdit}
        onSelect={selectLayout}
        onCreateEmpty={() => void createFrom(`Layout ${(layouts.data?.length ?? 0) + 1}`, null)}
        onDuplicate={(layout) => void createFrom(`${layout.name} (cópia)`.slice(0, 80), layout)}
        onDelete={(layout) => window.confirm(`Excluir o layout "${layout.name}"?`) && deleteLayout.mutate(layout.id)}
      />
      {canEdit && plan.rooms.length > 0 ? (
        <label className="flex items-center gap-2 text-sm text-stone-600">
          Adicionar móveis em
          <SelectInput className="w-56" value={activeRoomId ?? ""} onChange={(event) => setActiveRoomId(event.target.value)}>
            {plan.rooms.map((room) => (
              <option key={room.id} value={room.id}>
                {room.name}
              </option>
            ))}
          </SelectInput>
        </label>
      ) : null}
      {selected ? (
        <LayoutWorkspace key={selected.id} plan={plan} pixelsPerMeter={pixelsPerMeter} imageUrl={imageUrl.data} layout={selected} canEdit={canEdit} activeRoomId={activeRoomId} />
      ) : (
        <Alert tone="info">Nenhum layout ainda. Peça uma sugestão ao assistente abaixo ou crie um layout vazio para montar à mão.</Alert>
      )}
      <Card>
        <CardHeader title="Assistente de móveis" description="Converse sobre o que você quer. Cada sugestão vira uma nova versão de layout — a anterior continua salva." />
        <LayoutChat propertyId={propertyId} floorPlanId={plan.id} baseLayoutId={selected?.id ?? null} canEdit={canEdit} onOpenLayout={selectLayout} />
      </Card>
    </div>
  );
}

export function FurniturePage() {
  const { property, canEdit } = usePropertyOutlet();
  const plans = useFloorPlans(property.id);
  const { selected, selectPlan } = useSelectedPlan(plans.data);

  if (plans.isPending) return <LoadingState />;
  if (plans.error) return <Alert tone="error">{errorMessageOf(plans.error)}</Alert>;
  if (!selected || !selected.pixels_per_meter || selected.rooms.length === 0) {
    return (
      <EmptyState
        icon={<Armchair className="size-6" />}
        title="Primeiro, prepare a planta"
        description="Para sugerir móveis com medidas reais, a planta precisa ter a escala calibrada e os cômodos desenhados."
        action={<ButtonLink to={`/imoveis/${property.id}/planta`}>Ir para a planta</ButtonLink>}
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <PlanSelector plans={plans.data} selectedId={selected.id} onSelect={selectPlan} />
      </div>
      <PlanFurniture key={selected.id} plan={selected} pixelsPerMeter={selected.pixels_per_meter} propertyId={property.id} canEdit={canEdit} />
    </div>
  );
}

import { Box } from "lucide-react";
import { useState } from "react";
import { ButtonLink } from "@/components/ui/Button.tsx";
import { Alert, EmptyState, LoadingState } from "@/components/ui/feedback.tsx";
import { errorMessageOf } from "@/lib/errors.ts";
import { Checkbox, SelectInput } from "@/components/ui/form-controls.tsx";
import { useSignedFileUrl } from "@/lib/storage.ts";
import { useFloorPlans } from "@/features/floor-plan/floor-plan-queries.ts";
import { PlanSelector } from "@/features/floor-plan/PlanSelector.tsx";
import { useSelectedPlan } from "@/features/floor-plan/use-selected-plan.ts";
import { useLayouts } from "@/features/furniture/layout-queries.ts";
import { usePropertyOutlet } from "@/features/properties/property-outlet.ts";
import type { FloorPlanRow } from "@shared/database.types.ts";
import { roomToMeters } from "@shared/floor-plan.ts";
import { PropertyScene } from "./PropertyScene.tsx";
import { usePlanTexture } from "./use-plan-texture.ts";

const WALL_HEIGHTS = [
  { value: 2.6, label: "Paredes inteiras (2,60 m)" },
  { value: 1.1, label: "Paredes baixas (1,10 m)" },
  { value: 0, label: "Sem paredes" },
];

function PlanViewer({ plan, pixelsPerMeter }: { plan: FloorPlanRow; pixelsPerMeter: number }) {
  const layouts = useLayouts(plan.id);
  const imageUrl = useSignedFileUrl("floor-plans", plan.image_path);
  const [layoutId, setLayoutId] = useState<string>("");
  const [wallHeight, setWallHeight] = useState(1.1);
  const [showPlanOnFloor, setShowPlanOnFloor] = useState(true);
  const texture = usePlanTexture(imageUrl.data, showPlanOnFloor);
  const layout = layouts.data?.find((candidate) => candidate.id === layoutId) ?? layouts.data?.[0] ?? null;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <SelectInput aria-label="Layout de móveis" className="w-64" value={layout?.id ?? ""} onChange={(event) => setLayoutId(event.target.value)}>
          {(layouts.data ?? []).length === 0 ? <option value="">Sem móveis</option> : null}
          {(layouts.data ?? []).map((candidate) => (
            <option key={candidate.id} value={candidate.id}>
              {candidate.name}
            </option>
          ))}
        </SelectInput>
        <SelectInput aria-label="Altura das paredes" className="w-60" value={wallHeight} onChange={(event) => setWallHeight(Number(event.target.value))}>
          {WALL_HEIGHTS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </SelectInput>
        <Checkbox id="plan-on-floor" label="Planta no piso" checked={showPlanOnFloor} onChange={(event) => setShowPlanOnFloor(event.target.checked)} />
      </div>
      <div className="h-[560px] w-full">
        <PropertyScene
          widthMeters={plan.image_width / pixelsPerMeter}
          depthMeters={plan.image_height / pixelsPerMeter}
          rooms={plan.rooms.map((room) => roomToMeters(room, pixelsPerMeter))}
          items={layout?.items ?? []}
          wallHeight={wallHeight}
          floorTexture={texture}
        />
      </div>
      <p className="text-xs text-stone-500">Arraste para girar, use a roda do mouse ou o gesto de pinça para aproximar e o botão direito para mover. Passe o mouse sobre um móvel para ver o nome.</p>
    </div>
  );
}

export function Viewer3DPage() {
  const { property } = usePropertyOutlet();
  const plans = useFloorPlans(property.id);
  const { selected, selectPlan } = useSelectedPlan(plans.data);

  if (plans.isPending) return <LoadingState />;
  if (plans.error) return <Alert tone="error">{errorMessageOf(plans.error)}</Alert>;
  if (!selected?.pixels_per_meter || selected.rooms.length === 0) {
    return (
      <EmptyState
        icon={<Box className="size-6" />}
        title="O 3D nasce da sua planta"
        description="Calibre a escala e desenhe os cômodos na aba Planta. Depois monte os móveis para vê-los aqui em volume."
        action={<ButtonLink to={`/imoveis/${property.id}/planta`}>Ir para a planta</ButtonLink>}
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <PlanSelector plans={plans.data} selectedId={selected.id} onSelect={selectPlan} />
      </div>
      <PlanViewer key={selected.id} plan={selected} pixelsPerMeter={selected.pixels_per_meter} />
    </div>
  );
}

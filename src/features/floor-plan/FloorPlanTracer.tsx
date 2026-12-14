import clsx from "clsx";
import { MousePointer2, Ruler, Save, SquareDashed } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button.tsx";
import { Card, CardHeader } from "@/components/ui/Card.tsx";
import { Alert } from "@/components/ui/feedback.tsx";
import { errorMessageOf } from "@/lib/errors.ts";
import { TextInput } from "@/components/ui/form-controls.tsx";
import { distanceBetween } from "@/domain/floor-plan-geometry.ts";
import { formatNumber } from "@/lib/format.ts";
import { useSignedFileUrl } from "@/lib/storage.ts";
import type { FloorPlanRow } from "@shared/database.types.ts";
import { useUpdateFloorPlan } from "./floor-plan-queries.ts";
import { PlanCanvas } from "./PlanCanvas.tsx";
import { labelFontSize } from "./svg-coordinates.ts";
import { RoomsPanel } from "./RoomsPanel.tsx";
import { usePlanTracer, type PlanTracer, type TracerMode } from "./use-plan-tracer.ts";

const MODE_OPTIONS: { mode: TracerMode; label: string; icon: ReactNode; cursor: string }[] = [
  { mode: "selecionar", label: "Mover", icon: <MousePointer2 className="size-4" />, cursor: "default" },
  { mode: "comodo", label: "Cômodo", icon: <SquareDashed className="size-4" />, cursor: "crosshair" },
  { mode: "calibrar", label: "Escala", icon: <Ruler className="size-4" />, cursor: "crosshair" },
];

function CalibrationPanel({ tracer }: { tracer: PlanTracer }) {
  const [length, setLength] = useState("");
  const [start, end] = tracer.calibrationPoints;
  return (
    <div className="flex flex-col gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
      <p className="font-medium">Calibrar a escala</p>
      <p>Clique nas duas pontas de uma medida conhecida da planta (por exemplo, a largura de um cômodo cotada em metros).</p>
      {start && end ? (
        <form
          className="flex items-center gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            tracer.applyCalibration(Number(length));
          }}
        >
          <TextInput type="number" min="0.1" step="0.01" placeholder="Medida em metros" value={length} onChange={(event) => setLength(event.target.value)} aria-label="Medida real em metros" />
          <Button type="submit" size="sm">
            Aplicar
          </Button>
        </form>
      ) : (
        <p className="text-xs">{start ? "Agora clique na segunda ponta." : "Clique na primeira ponta."}</p>
      )}
      {tracer.pixelsPerMeter ? <p className="text-xs">Escala atual: {formatNumber(tracer.pixelsPerMeter, 1)} px por metro.</p> : null}
    </div>
  );
}

function TracerOverlay({ tracer, plan }: { tracer: PlanTracer; plan: FloorPlanRow }) {
  const fontSize = labelFontSize(plan.image_width, plan.image_height);
  const [start, end] = tracer.calibrationPoints;
  return (
    <>
      {tracer.rooms.map((room) => {
        const isSelected = room.id === tracer.selectedRoomId;
        return (
          <g key={room.id}>
            <rect
              data-room-id={room.id}
              x={room.x}
              y={room.y}
              width={room.width}
              height={room.height}
              fill={isSelected ? "rgba(15,118,110,0.28)" : "rgba(15,118,110,0.14)"}
              stroke="#0f766e"
              strokeWidth={2}
              vectorEffect="non-scaling-stroke"
              style={{ cursor: tracer.mode === "selecionar" ? "move" : undefined }}
            />
            <text x={room.x + room.width / 2} y={room.y + room.height / 2} fontSize={fontSize} textAnchor="middle" dominantBaseline="middle" fill="#134e4a" pointerEvents="none" fontWeight={600}>
              {room.name}
            </text>
          </g>
        );
      })}
      {tracer.draftRect ? (
        <rect {...tracer.draftRect} fill="rgba(245,158,11,0.2)" stroke="#d97706" strokeDasharray="6 4" strokeWidth={2} vectorEffect="non-scaling-stroke" />
      ) : null}
      {[start, end].filter(Boolean).map((point, index) => (
        <circle key={index} cx={point.x} cy={point.y} r={fontSize / 3} fill="#d97706" />
      ))}
      {start && end ? (
        <line x1={start.x} y1={start.y} x2={end.x} y2={end.y} stroke="#d97706" strokeWidth={3} vectorEffect="non-scaling-stroke" />
      ) : null}
      {start && end && tracer.pixelsPerMeter ? (
        <text x={(start.x + end.x) / 2} y={(start.y + end.y) / 2 - fontSize} fontSize={fontSize} textAnchor="middle" fill="#92400e">
          {formatNumber(distanceBetween(start, end) / tracer.pixelsPerMeter)} m
        </text>
      ) : null}
    </>
  );
}

export function FloorPlanTracer({ plan, canEdit }: { plan: FloorPlanRow; canEdit: boolean }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const tracer = usePlanTracer(plan, svgRef);
  const imageUrl = useSignedFileUrl("floor-plans", plan.image_path);
  const updatePlan = useUpdateFloorPlan(plan.property_id);
  const activeMode = MODE_OPTIONS.find((option) => option.mode === tracer.mode) ?? MODE_OPTIONS[0];

  const save = async () => {
    await updatePlan.mutateAsync({ id: plan.id, rooms: tracer.rooms, pixelsPerMeter: tracer.pixelsPerMeter, name: plan.name });
    tracer.markSaved();
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
      <div className="flex min-w-0 flex-col gap-3">
        {canEdit ? (
          <div className="flex flex-wrap items-center gap-2">
            {MODE_OPTIONS.map((option) => (
              <Button
                key={option.mode}
                size="sm"
                variant={tracer.mode === option.mode ? "primary" : "secondary"}
                icon={option.icon}
                onClick={() => tracer.setMode(option.mode)}
              >
                {option.label}
              </Button>
            ))}
            <Button size="sm" className={clsx("ml-auto", !tracer.isDirty && "opacity-60")} icon={<Save className="size-4" />} isLoading={updatePlan.isPending} onClick={() => void save()}>
              {tracer.isDirty ? "Salvar planta" : "Salvo"}
            </Button>
          </div>
        ) : null}
        <PlanCanvas
          imageUrl={imageUrl.data}
          width={plan.image_width}
          height={plan.image_height}
          svgRef={svgRef}
          cursor={activeMode.cursor}
          {...(canEdit ? tracer.handlers : {})}
        >
          <TracerOverlay tracer={tracer} plan={plan} />
        </PlanCanvas>
        {updatePlan.error ? <Alert tone="error">{errorMessageOf(updatePlan.error)}</Alert> : null}
      </div>
      <div className="flex flex-col gap-4">
        {tracer.mode === "calibrar" && canEdit ? <CalibrationPanel tracer={tracer} /> : null}
        {!tracer.pixelsPerMeter ? (
          <Alert tone="warning">Calibre a escala para ver medidas em metros, usar o 3D e pedir sugestões de móveis.</Alert>
        ) : null}
        <Card>
          <CardHeader title="Cômodos" description="Desenhe retângulos sobre cada ambiente e dê um nome. Ajuste as medidas se precisar." />
          <RoomsPanel
            rooms={tracer.rooms}
            selectedRoomId={tracer.selectedRoomId}
            pixelsPerMeter={tracer.pixelsPerMeter}
            canEdit={canEdit}
            onSelect={tracer.setSelectedRoomId}
            onChange={tracer.updateRoom}
            onDelete={tracer.deleteRoom}
          />
        </Card>
      </div>
    </div>
  );
}

import { useRef, useState, type PointerEvent } from "react";
import { findRoomAt, furnitureRectInPixels, type Point } from "@/domain/floor-plan-geometry.ts";
import { PlanCanvas } from "@/features/floor-plan/PlanCanvas.tsx";
import { labelFontSize, toSvgPoint } from "@/features/floor-plan/svg-coordinates.ts";
import type { FloorPlanRow } from "@shared/database.types.ts";
import { furnitureColorOf } from "@shared/furniture-catalog.ts";
import type { PlacedFurniture } from "@shared/floor-plan.ts";
import { assignRoom, moveItem, type PlanBoundsInMeters } from "./layout-editing.ts";

type LayoutEditorProps = {
  plan: FloorPlanRow;
  pixelsPerMeter: number;
  imageUrl: string | undefined;
  items: PlacedFurniture[];
  selectedItemId: string | null;
  canEdit: boolean;
  onSelect: (itemId: string | null) => void;
  onItemsChange: (items: PlacedFurniture[]) => void;
};

type DragState = { itemId: string; offset: Point } | null;

function FurnitureShape({ item, pixelsPerMeter, isSelected, fontSize }: { item: PlacedFurniture; pixelsPerMeter: number; isSelected: boolean; fontSize: number }) {
  const rect = furnitureRectInPixels(item, pixelsPerMeter);
  return (
    <g>
      <rect
        data-item-id={item.id}
        {...rect}
        rx={Math.min(rect.width, rect.height) * 0.08}
        fill={furnitureColorOf(item.catalogId)}
        fillOpacity={0.82}
        stroke={isSelected ? "#f59e0b" : "#ffffff"}
        strokeWidth={isSelected ? 3 : 1.5}
        vectorEffect="non-scaling-stroke"
        style={{ cursor: "grab" }}
      />
      <text
        x={rect.x + rect.width / 2}
        y={rect.y + rect.height / 2}
        fontSize={Math.min(fontSize * 0.8, rect.height * 0.4)}
        textAnchor="middle"
        dominantBaseline="middle"
        fill="#ffffff"
        pointerEvents="none"
        fontWeight={600}
      >
        {item.label}
      </text>
    </g>
  );
}

export function LayoutEditor({ plan, pixelsPerMeter, imageUrl, items, selectedItemId, canEdit, onSelect, onItemsChange }: LayoutEditorProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [drag, setDrag] = useState<DragState>(null);
  const bounds: PlanBoundsInMeters = { width: plan.image_width / pixelsPerMeter, depth: plan.image_height / pixelsPerMeter };
  const fontSize = labelFontSize(plan.image_width, plan.image_height);

  const pointInMeters = (event: PointerEvent<SVGSVGElement>): Point => {
    const svg = svgRef.current;
    const point = svg ? toSvgPoint(svg, event.clientX, event.clientY) : { x: 0, y: 0 };
    return { x: point.x / pixelsPerMeter, y: point.y / pixelsPerMeter };
  };

  const onPointerDown = (event: PointerEvent<SVGSVGElement>) => {
    const itemId = (event.target as Element).getAttribute("data-item-id");
    const item = items.find((candidate) => candidate.id === itemId);
    onSelect(item?.id ?? null);
    if (!item || !canEdit) return;
    const point = pointInMeters(event);
    setDrag({ itemId: item.id, offset: { x: point.x - item.x, y: point.y - item.y } });
  };

  const onPointerMove = (event: PointerEvent<SVGSVGElement>) => {
    if (!drag) return;
    const point = pointInMeters(event);
    onItemsChange(moveItem(items, drag.itemId, { x: point.x - drag.offset.x, y: point.y - drag.offset.y }, bounds));
  };

  const onPointerUp = () => {
    if (!drag) return;
    const item = items.find((candidate) => candidate.id === drag.itemId);
    if (item) {
      const room = findRoomAt(plan.rooms, { x: item.x * pixelsPerMeter, y: item.y * pixelsPerMeter });
      onItemsChange(assignRoom(items, item.id, room?.id ?? null));
    }
    setDrag(null);
  };

  return (
    <PlanCanvas
      imageUrl={imageUrl}
      width={plan.image_width}
      height={plan.image_height}
      svgRef={svgRef}
      imageOpacity={0.45}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
    >
      {plan.rooms.map((room) => (
        <g key={room.id} pointerEvents="none">
          <rect x={room.x} y={room.y} width={room.width} height={room.height} fill="none" stroke="#0f766e" strokeDasharray="8 6" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
          <text x={room.x + 8} y={room.y + fontSize} fontSize={fontSize * 0.8} fill="#0f766e">
            {room.name}
          </text>
        </g>
      ))}
      {items.map((item) => (
        <FurnitureShape key={item.id} item={item} pixelsPerMeter={pixelsPerMeter} isSelected={item.id === selectedItemId} fontSize={fontSize} />
      ))}
    </PlanCanvas>
  );
}

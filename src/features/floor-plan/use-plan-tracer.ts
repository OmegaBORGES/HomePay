import { useCallback, useState, type PointerEvent, type RefObject } from "react";
import { clamp, distanceBetween, rectFromCorners, type Point } from "@/domain/floor-plan-geometry.ts";
import type { FloorPlanRow } from "@shared/database.types.ts";
import type { FloorPlanRoom } from "@shared/floor-plan.ts";
import { toSvgPoint } from "./svg-coordinates.ts";

export type TracerMode = "selecionar" | "comodo" | "calibrar";

type Interaction =
  | { type: "idle" }
  | { type: "drawing"; start: Point; current: Point }
  | { type: "moving"; roomId: string; offset: Point };

const MIN_ROOM_SIZE = 12;

export type PlanTracer = ReturnType<typeof usePlanTracer>;

export function usePlanTracer(plan: FloorPlanRow, svgRef: RefObject<SVGSVGElement | null>) {
  const [mode, setMode] = useState<TracerMode>(plan.pixels_per_meter ? "selecionar" : "calibrar");
  const [rooms, setRooms] = useState<FloorPlanRoom[]>(plan.rooms);
  const [pixelsPerMeter, setPixelsPerMeter] = useState<number | null>(plan.pixels_per_meter);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [calibrationPoints, setCalibrationPoints] = useState<Point[]>([]);
  const [interaction, setInteraction] = useState<Interaction>({ type: "idle" });
  const [isDirty, setIsDirty] = useState(false);

  const pointOf = useCallback(
    (event: PointerEvent<SVGSVGElement>): Point => {
      const svg = svgRef.current;
      const point = svg ? toSvgPoint(svg, event.clientX, event.clientY) : { x: 0, y: 0 };
      return { x: clamp(point.x, 0, plan.image_width), y: clamp(point.y, 0, plan.image_height) };
    },
    [svgRef, plan.image_width, plan.image_height],
  );

  const updateRoom = (room: FloorPlanRoom) => {
    setRooms((current) => current.map((candidate) => (candidate.id === room.id ? room : candidate)));
    setIsDirty(true);
  };

  const deleteRoom = (roomId: string) => {
    setRooms((current) => current.filter((room) => room.id !== roomId));
    setSelectedRoomId(null);
    setIsDirty(true);
  };

  const applyCalibration = (realLengthMeters: number) => {
    const [start, end] = calibrationPoints;
    if (!start || !end || realLengthMeters <= 0) return;
    setPixelsPerMeter(distanceBetween(start, end) / realLengthMeters);
    setCalibrationPoints([]);
    setMode("comodo");
    setIsDirty(true);
  };

  const startMoving = (roomId: string, point: Point) => {
    const room = rooms.find((candidate) => candidate.id === roomId);
    if (!room) return;
    setSelectedRoomId(roomId);
    setInteraction({ type: "moving", roomId, offset: { x: point.x - room.x, y: point.y - room.y } });
  };

  const onPointerDown = (event: PointerEvent<SVGSVGElement>) => {
    const point = pointOf(event);
    if (mode === "calibrar") {
      setCalibrationPoints((current) => (current.length >= 2 ? [point] : [...current, point]));
      return;
    }
    if (mode === "comodo") {
      setInteraction({ type: "drawing", start: point, current: point });
      return;
    }
    const roomId = (event.target as Element).getAttribute("data-room-id");
    if (roomId) startMoving(roomId, point);
    else setSelectedRoomId(null);
  };

  const onPointerMove = (event: PointerEvent<SVGSVGElement>) => {
    if (interaction.type === "drawing") {
      setInteraction({ ...interaction, current: pointOf(event) });
    }
    if (interaction.type === "moving") {
      const point = pointOf(event);
      const room = rooms.find((candidate) => candidate.id === interaction.roomId);
      if (!room) return;
      updateRoom({
        ...room,
        x: clamp(point.x - interaction.offset.x, 0, plan.image_width - room.width),
        y: clamp(point.y - interaction.offset.y, 0, plan.image_height - room.height),
      });
    }
  };

  const finishDrawing = (start: Point, end: Point) => {
    const rect = rectFromCorners(start, end);
    if (rect.width < MIN_ROOM_SIZE || rect.height < MIN_ROOM_SIZE) return;
    const room: FloorPlanRoom = { id: crypto.randomUUID(), name: `Cômodo ${rooms.length + 1}`, ...rect };
    setRooms((current) => [...current, room]);
    setSelectedRoomId(room.id);
    setIsDirty(true);
  };

  const onPointerUp = () => {
    if (interaction.type === "drawing") finishDrawing(interaction.start, interaction.current);
    setInteraction({ type: "idle" });
  };

  const draftRect = interaction.type === "drawing" ? rectFromCorners(interaction.start, interaction.current) : null;

  return {
    mode,
    setMode,
    rooms,
    pixelsPerMeter,
    selectedRoomId,
    setSelectedRoomId,
    calibrationPoints,
    draftRect,
    isDirty,
    markSaved: () => setIsDirty(false),
    updateRoom,
    deleteRoom,
    applyCalibration,
    handlers: { onPointerDown, onPointerMove, onPointerUp },
  };
}

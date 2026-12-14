export type FloorPlanRoom = {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
};

export const FURNITURE_ROTATIONS = [0, 90, 180, 270] as const;

export type FurnitureRotation = (typeof FURNITURE_ROTATIONS)[number];

export type PlacedFurniture = {
  id: string;
  catalogId: string;
  label: string;
  x: number;
  y: number;
  width: number;
  depth: number;
  height: number;
  rotation: FurnitureRotation;
  roomId: string | null;
};

export type RoomInMeters = {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  depth: number;
};

export function roomToMeters(room: FloorPlanRoom, pixelsPerMeter: number): RoomInMeters {
  return {
    id: room.id,
    name: room.name,
    x: room.x / pixelsPerMeter,
    y: room.y / pixelsPerMeter,
    width: room.width / pixelsPerMeter,
    depth: room.height / pixelsPerMeter,
  };
}

export function footprintOf(item: Pick<PlacedFurniture, "width" | "depth" | "rotation">): { width: number; depth: number } {
  const isQuarterTurn = item.rotation === 90 || item.rotation === 270;
  return isQuarterTurn ? { width: item.depth, depth: item.width } : { width: item.width, depth: item.depth };
}

export function normalizeRotation(degrees: number): FurnitureRotation {
  const quarterTurns = Math.round(degrees / 90);
  const normalized = (((quarterTurns % 4) + 4) % 4) * 90;
  return normalized as FurnitureRotation;
}

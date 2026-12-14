import type { PlacedFurniture, RoomInMeters } from "@shared/floor-plan.ts";

export type Vector3Tuple = [number, number, number];

export type SceneBox = {
  key: string;
  position: Vector3Tuple;
  size: Vector3Tuple;
  rotationY: number;
};

export const WALL_THICKNESS = 0.12;

export function wallBoxesForRoom(room: RoomInMeters, wallHeight: number): SceneBox[] {
  if (wallHeight <= 0) {
    return [];
  }
  const y = wallHeight / 2;
  const centerX = room.x + room.width / 2;
  const centerZ = room.y + room.depth / 2;
  const horizontal: Vector3Tuple = [room.width + WALL_THICKNESS, wallHeight, WALL_THICKNESS];
  const vertical: Vector3Tuple = [WALL_THICKNESS, wallHeight, room.depth + WALL_THICKNESS];
  return [
    { key: `${room.id}-norte`, position: [centerX, y, room.y], size: horizontal, rotationY: 0 },
    { key: `${room.id}-sul`, position: [centerX, y, room.y + room.depth], size: horizontal, rotationY: 0 },
    { key: `${room.id}-oeste`, position: [room.x, y, centerZ], size: vertical, rotationY: 0 },
    { key: `${room.id}-leste`, position: [room.x + room.width, y, centerZ], size: vertical, rotationY: 0 },
  ];
}

export function furnitureBox(item: PlacedFurniture): SceneBox {
  return {
    key: item.id,
    position: [item.x, item.height / 2, item.y],
    size: [item.width, item.height, item.depth],
    rotationY: (-item.rotation * Math.PI) / 180,
  };
}

export function cameraDistanceFor(width: number, depth: number): number {
  return Math.max(width, depth, 4) * 1.1;
}

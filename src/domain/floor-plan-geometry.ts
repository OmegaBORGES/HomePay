import { footprintOf, type FloorPlanRoom, type PlacedFurniture } from "@shared/floor-plan.ts";

export type Point = { x: number; y: number };

export type Rect = { x: number; y: number; width: number; height: number };

export function distanceBetween(start: Point, end: Point): number {
  return Math.hypot(end.x - start.x, end.y - start.y);
}

export function pixelsPerMeterFromCalibration(start: Point, end: Point, realLengthMeters: number): number | null {
  const pixelLength = distanceBetween(start, end);
  if (realLengthMeters <= 0 || pixelLength <= 0) {
    return null;
  }
  return pixelLength / realLengthMeters;
}

export function rectFromCorners(start: Point, end: Point): Rect {
  return {
    x: Math.min(start.x, end.x),
    y: Math.min(start.y, end.y),
    width: Math.abs(end.x - start.x),
    height: Math.abs(end.y - start.y),
  };
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function rectContainsPoint(rect: Rect, point: Point): boolean {
  return point.x >= rect.x && point.x <= rect.x + rect.width && point.y >= rect.y && point.y <= rect.y + rect.height;
}

export function roomAreaInSquareMeters(room: FloorPlanRoom, pixelsPerMeter: number): number {
  return (room.width / pixelsPerMeter) * (room.height / pixelsPerMeter);
}

export function furnitureRectInPixels(item: PlacedFurniture, pixelsPerMeter: number): Rect {
  const footprint = footprintOf(item);
  const width = footprint.width * pixelsPerMeter;
  const height = footprint.depth * pixelsPerMeter;
  return { x: item.x * pixelsPerMeter - width / 2, y: item.y * pixelsPerMeter - height / 2, width, height };
}

export function findRoomAt(rooms: FloorPlanRoom[], point: Point): FloorPlanRoom | null {
  return rooms.find((room) => rectContainsPoint(room, point)) ?? null;
}

export function roomCenterInMeters(room: FloorPlanRoom, pixelsPerMeter: number): Point {
  return {
    x: (room.x + room.width / 2) / pixelsPerMeter,
    y: (room.y + room.height / 2) / pixelsPerMeter,
  };
}

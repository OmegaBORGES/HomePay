import { clamp, type Point } from "@/domain/floor-plan-geometry.ts";
import type { CatalogFurniture } from "@shared/furniture-catalog.ts";
import { footprintOf, normalizeRotation, type PlacedFurniture } from "@shared/floor-plan.ts";

export type PlanBoundsInMeters = { width: number; depth: number };

export function clampToBounds(item: PlacedFurniture, bounds: PlanBoundsInMeters): PlacedFurniture {
  const footprint = footprintOf(item);
  const halfWidth = Math.min(footprint.width / 2, bounds.width / 2);
  const halfDepth = Math.min(footprint.depth / 2, bounds.depth / 2);
  return {
    ...item,
    x: clamp(item.x, halfWidth, bounds.width - halfWidth),
    y: clamp(item.y, halfDepth, bounds.depth - halfDepth),
  };
}

export function placeCatalogItem(catalogItem: CatalogFurniture, center: Point, roomId: string | null, bounds: PlanBoundsInMeters): PlacedFurniture {
  const placed: PlacedFurniture = {
    id: crypto.randomUUID(),
    catalogId: catalogItem.id,
    label: catalogItem.label,
    x: center.x,
    y: center.y,
    width: catalogItem.width,
    depth: catalogItem.depth,
    height: catalogItem.height,
    rotation: 0,
    roomId,
  };
  return clampToBounds(placed, bounds);
}

export function moveItem(items: PlacedFurniture[], itemId: string, center: Point, bounds: PlanBoundsInMeters): PlacedFurniture[] {
  return items.map((item) => (item.id === itemId ? clampToBounds({ ...item, x: center.x, y: center.y }, bounds) : item));
}

export function rotateItem(items: PlacedFurniture[], itemId: string, bounds: PlanBoundsInMeters): PlacedFurniture[] {
  return items.map((item) => (item.id === itemId ? clampToBounds({ ...item, rotation: normalizeRotation(item.rotation + 90) }, bounds) : item));
}

export function removeItem(items: PlacedFurniture[], itemId: string): PlacedFurniture[] {
  return items.filter((item) => item.id !== itemId);
}

export function assignRoom(items: PlacedFurniture[], itemId: string, roomId: string | null): PlacedFurniture[] {
  return items.map((item) => (item.id === itemId ? { ...item, roomId } : item));
}

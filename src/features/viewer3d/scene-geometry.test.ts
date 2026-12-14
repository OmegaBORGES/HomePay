import { describe, expect, it } from "vitest";
import type { PlacedFurniture } from "@shared/floor-plan.ts";
import { WALL_THICKNESS, cameraDistanceFor, furnitureBox, wallBoxesForRoom } from "./scene-geometry.ts";

const room = { id: "sala", name: "Sala", x: 1, y: 2, width: 4, depth: 3 };

describe("wallBoxesForRoom", () => {
  it("creates four walls around the room edges", () => {
    const walls = wallBoxesForRoom(room, 2.6);
    expect(walls).toHaveLength(4);
    expect(walls[0]).toMatchObject({ position: [3, 1.3, 2], size: [4 + WALL_THICKNESS, 2.6, WALL_THICKNESS] });
    expect(walls[3]).toMatchObject({ position: [5, 1.3, 3.5], size: [WALL_THICKNESS, 2.6, 3 + WALL_THICKNESS] });
  });

  it("returns no walls when the height is zero", () => {
    expect(wallBoxesForRoom(room, 0)).toEqual([]);
  });
});

describe("furnitureBox", () => {
  it("rests the box on the floor and converts the rotation", () => {
    const item: PlacedFurniture = { id: "a", catalogId: "cama", label: "Cama", x: 2, y: 3, width: 1.6, depth: 2, height: 0.5, rotation: 90, roomId: null };
    const box = furnitureBox(item);
    expect(box.position).toEqual([2, 0.25, 3]);
    expect(box.size).toEqual([1.6, 0.5, 2]);
    expect(box.rotationY).toBeCloseTo(-Math.PI / 2);
  });
});

describe("cameraDistanceFor", () => {
  it("never gets too close for small plans", () => {
    expect(cameraDistanceFor(2, 2)).toBeCloseTo(4.4);
    expect(cameraDistanceFor(12, 8)).toBeCloseTo(13.2);
  });
});

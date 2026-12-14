import { describe, expect, it } from "vitest";
import type { PlacedFurniture } from "@shared/floor-plan.ts";
import {
  findRoomAt,
  furnitureRectInPixels,
  pixelsPerMeterFromCalibration,
  rectFromCorners,
  roomAreaInSquareMeters,
} from "./floor-plan-geometry.ts";

const living = { id: "sala", name: "Sala", x: 0, y: 0, width: 400, height: 300 };
const bedroom = { id: "quarto", name: "Quarto", x: 400, y: 0, width: 300, height: 300 };

describe("pixelsPerMeterFromCalibration", () => {
  it("derives the scale from a known distance", () => {
    expect(pixelsPerMeterFromCalibration({ x: 0, y: 0 }, { x: 300, y: 400 }, 5)).toBe(100);
  });

  it("rejects invalid lengths", () => {
    expect(pixelsPerMeterFromCalibration({ x: 0, y: 0 }, { x: 10, y: 0 }, 0)).toBeNull();
    expect(pixelsPerMeterFromCalibration({ x: 5, y: 5 }, { x: 5, y: 5 }, 2)).toBeNull();
  });
});

describe("rectFromCorners", () => {
  it("normalizes a rectangle drawn in any direction", () => {
    expect(rectFromCorners({ x: 50, y: 80 }, { x: 10, y: 20 })).toEqual({ x: 10, y: 20, width: 40, height: 60 });
  });
});

describe("roomAreaInSquareMeters", () => {
  it("converts pixel dimensions into square meters", () => {
    expect(roomAreaInSquareMeters(living, 100)).toBe(12);
  });
});

describe("findRoomAt", () => {
  it("finds the room under a point", () => {
    expect(findRoomAt([living, bedroom], { x: 500, y: 100 })?.id).toBe("quarto");
    expect(findRoomAt([living, bedroom], { x: 900, y: 100 })).toBeNull();
  });
});

describe("furnitureRectInPixels", () => {
  const bed: PlacedFurniture = {
    id: "1",
    catalogId: "cama-casal",
    label: "Cama",
    x: 2,
    y: 1.5,
    width: 1.4,
    depth: 2,
    height: 0.5,
    rotation: 90,
    roomId: "quarto",
  };

  it("swaps width and depth for quarter turns and centers the rectangle", () => {
    expect(furnitureRectInPixels(bed, 100)).toEqual({ x: 100, y: 80, width: 200, height: 140 });
  });
});

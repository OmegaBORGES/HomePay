import { describe, expect, it } from "vitest";
import type { CatalogFurniture } from "@shared/furniture-catalog.ts";
import type { PlacedFurniture } from "@shared/floor-plan.ts";
import { assignRoom, clampToBounds, moveItem, placeCatalogItem, removeItem, rotateItem } from "./layout-editing.ts";

const bounds = { width: 10, depth: 8 };

const sofa: CatalogFurniture = { id: "sofa", label: "Sofá", category: "sala", width: 2, depth: 1, height: 0.8, color: "#000" };

function placed(overrides: Partial<PlacedFurniture> = {}): PlacedFurniture {
  return { id: "a", catalogId: "sofa", label: "Sofá", x: 5, y: 4, width: 2, depth: 1, height: 0.8, rotation: 0, roomId: null, ...overrides };
}

describe("clampToBounds", () => {
  it("keeps the whole footprint inside the plan", () => {
    expect(clampToBounds(placed({ x: 0, y: 100 }), bounds)).toMatchObject({ x: 1, y: 7.5 });
  });

  it("uses the rotated footprint", () => {
    expect(clampToBounds(placed({ x: 0, y: 0, rotation: 90 }), bounds)).toMatchObject({ x: 0.5, y: 1 });
  });
});

describe("placeCatalogItem", () => {
  it("copies catalog dimensions and clamps the center", () => {
    const item = placeCatalogItem(sofa, { x: 9.9, y: 4 }, "sala", bounds);
    expect(item).toMatchObject({ catalogId: "sofa", width: 2, depth: 1, rotation: 0, roomId: "sala", x: 9, y: 4 });
    expect(item.id).toMatch(/[0-9a-f-]{36}/);
  });
});

describe("item edits", () => {
  it("moves only the targeted item", () => {
    const items = [placed(), placed({ id: "b" })];
    expect(moveItem(items, "b", { x: 2, y: 2 }, bounds).map((item) => [item.x, item.y])).toEqual([
      [5, 4],
      [2, 2],
    ]);
  });

  it("rotates in quarter turns and wraps around", () => {
    expect(rotateItem([placed({ rotation: 270 })], "a", bounds)[0].rotation).toBe(0);
    expect(rotateItem([placed()], "a", bounds)[0].rotation).toBe(90);
  });

  it("removes and reassigns items", () => {
    expect(removeItem([placed(), placed({ id: "b" })], "a").map((item) => item.id)).toEqual(["b"]);
    expect(assignRoom([placed()], "a", "quarto")[0].roomId).toBe("quarto");
  });
});

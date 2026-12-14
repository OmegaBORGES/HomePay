import { useState } from "react";
import type { FurnitureLayoutRow } from "@shared/database.types.ts";
import type { PlacedFurniture } from "@shared/floor-plan.ts";

export function useLayoutDraft(layout: FurnitureLayoutRow) {
  const [items, setItems] = useState<PlacedFurniture[]>(layout.items);
  const [name, setName] = useState(layout.name);
  const [isDirty, setIsDirty] = useState(false);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);

  return {
    items,
    name,
    isDirty,
    selectedItemId,
    setSelectedItemId,
    changeItems: (next: PlacedFurniture[]) => {
      setItems(next);
      setIsDirty(true);
    },
    rename: (next: string) => {
      setName(next);
      setIsDirty(true);
    },
    markSaved: () => setIsDirty(false),
  };
}
